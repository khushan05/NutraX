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
  historyCount: number;
  analysisRequestId: number;
  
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
  historyCount: 0,
  analysisRequestId: 0,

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

      // Parallelize stack, analysis head, and history count queries
      const [stackRes, analysisRes, historyRes] = await Promise.all([
        supabase
          .from('user_stacks')
          .select('id')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .maybeSingle(),
        supabase
          .from('analyses')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('analyses')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
      ]);

      const stack = stackRes.data;
      const analysis = analysisRes.data;
      const historyCount = historyRes.count || 0;
      set({ historyCount });

      // Parallelize items and conflicts queries
      const queries: any[] = [];
      if (stack) {
        queries.push(
          supabase
            .from('stack_items')
            .select(`id, supplement_id, dosage_mg, timing, supplements_master(id, name, category, max_safe_dose_mg)`)
            .eq('stack_id', stack.id)
        );
      } else {
        queries.push(Promise.resolve({ data: [] }));
      }

      if (analysis && (historyCount > 0)) {
        queries.push(
          supabase
            .from('analysis_conflicts')
            .select(`severity, ai_explanation, supp_a:supp_a_id(id, name), supp_b:supp_b_id(id, name)`)
            .eq('analysis_id', analysis.id)
        );
      } else {
        queries.push(Promise.resolve({ data: [] }));
      }

      const [itemsRes, conflictsRes] = await Promise.all(queries);

      if (stack) {
        const stackItems = (itemsRes.data as unknown as StackItem[]) || [];
        set({ stackItems });
      }

      // Interaction analysis requires at least 2 supplements.
      // Do not load "latestAnalysis" if current stack size is < 2.
      if (analysis && (itemsRes.data?.length || 0) >= 2) {
        const conflictRows = (conflictsRes.data || []) as unknown as ConflictRow[];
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
              severity: c.severity as any,
              interaction_type: '',
              explanation: c.ai_explanation || '',
              whatToDo: ''
            };
          })
        };
        set({ latestAnalysis: mappedAnalysis });
      }
    } catch (err) {
      console.error("Failed to load stack and analysis:", err);
    } finally {
      set({ isLoadingStack: false });
    }
  },

  refreshEntireStackAnalysis: async () => {
    const { stackItems, analysisRequestId } = get();
    const currentRequestId = analysisRequestId + 1;
    
    set({ analysisRequestId: currentRequestId });

    // Interaction analysis requires at least 2 supplements.
    // Explicitly set null if < 2 to avoid stale historical data.
    if (stackItems.length < 2) {
      set({ latestAnalysis: null });
      return;
    }

    set({ isAnalyzing: true }); // Preserve previous state to ensure UI stability during recalculation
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
      
      // Sequencing Check: Only update if this is still the latest request
      if (get().analysisRequestId === currentRequestId) {
        set({ latestAnalysis: result });
        
        // Update history count after new analysis
        const { count } = await supabase
          .from('analyses')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id);
        set({ historyCount: count || 0 });
      }

    } catch (err) {
      console.error("Analysis refresh failed:", err);
    } finally {
      if (get().analysisRequestId === currentRequestId) {
        set({ isAnalyzing: false });
      }
    }
  }
}));
