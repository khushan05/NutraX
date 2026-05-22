"use client";

import { create } from "zustand";
import { createBrowserClient } from '@supabase/ssr'
import { AnalysisResult, StackItem, runAnalysis } from "@/lib/analysis/engine";

type RelatedSupplement = {
  id?: string
  name?: string
}

type ConflictRow = {
  severity: string
  ai_explanation: string | null
  supp_a: RelatedSupplement | RelatedSupplement[] | null
  supp_b: RelatedSupplement | RelatedSupplement[] | null
}

const getRelatedSupplement = (
  value: ConflictRow["supp_a"]
): RelatedSupplement => {
  if (Array.isArray(value)) return value[0] || {}
  return value || {}
}

interface AppStore {
  stackItems: StackItem[];
  latestAnalysis: AnalysisResult | null;
  isAnalyzing: boolean;
  isLoadingStack: boolean;
  
  // Actions
  setStackItems: (items: StackItem[]) => void;
  loadStackAndAnalysis: () => Promise<void>;
  refreshEntireStackAnalysis: () => Promise<void>;
}

export const useAppStore = create<AppStore>((set, get) => ({
  stackItems: [],
  latestAnalysis: null,
  isAnalyzing: false,
  isLoadingStack: true,

  setStackItems: (items) => set({ stackItems: items }),

  loadStackAndAnalysis: async () => {
    set({ isLoadingStack: true });
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: stack } = await supabase
        .from('user_stacks')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (stack) {
        const { data: items } = await supabase
          .from('stack_items')
          .select(`id, supplement_id, dosage_mg, timing, supplements_master(id, name, category, max_safe_dose_mg)`)
          .eq('stack_id', stack.id);
        
        const stackItems = (items as unknown as StackItem[]) || [];
        set({ stackItems });

        const { data: analysis } = await supabase
          .from('analyses')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (analysis) {
          const { data: conflicts } = await supabase
            .from('analysis_conflicts')
            .select(`severity, ai_explanation, supp_a:supp_a_id(id, name), supp_b:supp_b_id(id, name)`)
            .eq('analysis_id', analysis.id);

          const conflictRows = (conflicts || []) as unknown as ConflictRow[];
          const mappedAnalysis: AnalysisResult = {
            overall_score: analysis.overall_score,
            safety_score: analysis.safety_score,
            synergy_score: analysis.synergy_score,
            balance_score: analysis.balance_score,
            grade: analysis.grade,
            conflicts: conflictRows.map(c => {
              const suppA = getRelatedSupplement(c.supp_a);
              const suppB = getRelatedSupplement(c.supp_b);

              return {
                supp_a_id: suppA.id || '',
                supp_b_id: suppB.id || '',
                supp_a_name: suppA.name || 'Supplement',
                supp_b_name: suppB.name || 'Supplement',
                severity: c.severity,
                interaction_type: '',
                explanation: c.ai_explanation || '',
                whatToDo: ''
              };
            })
          };
          set({ latestAnalysis: mappedAnalysis });
        }
      }
    } catch (err) {
      console.error('Error loading stack and analysis:', err);
    } finally {
      set({ isLoadingStack: false });
    }
  },

  refreshEntireStackAnalysis: async () => {
    const { stackItems } = get();
    if (stackItems.length === 0) {
      set({ latestAnalysis: null });
      return;
    }

    set({ isAnalyzing: true });
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: stack } = await supabase
        .from('user_stacks')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (!stack) return;

      const result = await runAnalysis(user.id, stack.id, stackItems);
      set({ latestAnalysis: result });
    } catch (err) {
      console.error('Refresh analysis error:', err);
    } finally {
      set({ isAnalyzing: false });
    }
  }
}));
