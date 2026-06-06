"use client";

import { create } from "zustand";
import { createBrowserClient } from '@supabase/ssr'
import { AnalysisResult, StackItem, runAnalysis } from "@/lib/analysis/engine";
import { withTimeout } from "@/lib/utils";
import { PostgrestError, PostgrestSingleResponse } from "@supabase/supabase-js";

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
  addStackItem: (item: Omit<StackItem, 'id'>, userId: string) => Promise<void>;
  removeStackItem: (itemId: string, userId: string) => Promise<void>;
  updateStackItem: (itemId: string, updates: Partial<Pick<StackItem, 'dosage_mg' | 'timing'>>, userId: string) => Promise<void>;
  loadStackAndAnalysis: (userId: string) => Promise<void>;
  refreshEntireStackAnalysis: (userId: string) => Promise<void>;
}

console.log("APP_STORE_MODULE_EVALUATED", { timestamp: Date.now() });

export const useAppStore = create<AppStore>((set, get) => ({
  stackItems: [],
  latestAnalysis: null,
  isAnalyzing: false,
  isLoadingStack: false,
  historyCount: 0,
  analysisRequestId: 0,

  setStackItems: (items) => {
    console.log("STORE_ACTION: setStackItems", { itemsLength: items.length });
    set({ stackItems: items });
  },

  addStackItem: async (itemData, userId) => {
    console.log("STORE_ACTION: addStackItem", { itemData });
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    
    // 1. Get current active stack
    const stackQuery = await supabase
      .from('user_stacks')
      .select('id')
      .eq('user_id', userId)
      .eq('is_active', true)
      .single();

    const { data: stack } = await withTimeout(Promise.resolve(stackQuery));

    if (!stack) throw new Error("No active stack");

    // 2. Perform Insert
    const insertPromise = await supabase
      .from('stack_items')
      .insert({
        stack_id: stack.id,
        supplement_id: itemData.supplement_id,
        dosage_mg: itemData.dosage_mg,
        timing: itemData.timing
      })
      .select(`id, supplement_id, dosage_mg, timing, supplements_master(id, name, category, max_safe_dose_mg)`)
      .single();

    const { data, error } = await withTimeout(Promise.resolve(insertPromise));

    if (error) throw error;

    // 3. Update Store
    if (data) {
      const newItems = [...get().stackItems, data as unknown as StackItem];
      console.log("STORE_SET: stackItems (add)", { newLength: newItems.length });
      set({ stackItems: newItems });
      void get().refreshEntireStackAnalysis(userId).catch((err) => {
        console.error("Background analysis refresh failed:", err);
      });
    }
  },

  removeStackItem: async (itemId, userId) => {
    console.log("STORE_ACTION: removeStackItem", { itemId });
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const deleteQuery = await supabase
      .from('stack_items')
      .delete()
      .eq('id', itemId);

    const { error } = await withTimeout(Promise.resolve(deleteQuery));

    if (error) throw error;

    // Update Store
    const filteredItems = get().stackItems.filter(i => i.id !== itemId);
    console.log("STORE_SET: stackItems (remove)", { newLength: filteredItems.length });
    set({ stackItems: filteredItems });
    
    // Refresh analysis or clear if < 2
    if (filteredItems.length >= 2) {
      void get().refreshEntireStackAnalysis(userId).catch((err) => {
        console.error("Background analysis refresh failed:", err);
      });
    } else {
      console.log("STORE_SET: latestAnalysis (clear - remove < 2)");
      set({ latestAnalysis: null });
    }
  },

  updateStackItem: async (itemId, updates, userId) => {
    console.log("STORE_ACTION: updateStackItem", { itemId, updates });
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    
    const updateQuery = await supabase
      .from('stack_items')
      .update(updates)
      .eq('id', itemId);

    const response = await withTimeout(Promise.resolve(updateQuery));

    if (response.error) {
      console.error("UPDATE STACK ITEM - ERROR:", response.error);
      throw response.error;
    }

    const updatedItems = get().stackItems.map(item => 
      item.id === itemId ? { ...item, ...updates } : item
    );
    console.log("STORE_SET: stackItems (update)", { count: updatedItems.length });
    set({ stackItems: updatedItems });
    
    void get().refreshEntireStackAnalysis(userId).catch((err) => {
      console.error("Background analysis refresh failed:", err);
    });
  },

  loadStackAndAnalysis: async (userId) => {
    // Only show skeleton if stack is currently empty
    if (get().stackItems.length === 0) {
      set({ isLoadingStack: true });
    }

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    try {
      // Parallelize stack, analysis head, and history count queries
      const [stackRes, analysisRes, historyRes] = await withTimeout(Promise.all([
        supabase
          .from('user_stacks')
          .select('id')
          .eq('user_id', userId)
          .eq('is_active', true)
          .maybeSingle(),
        supabase
          .from('analyses')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('analyses')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId)
      ]));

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
            .select(`severity, ai_explanation, what_to_do, supp_a:supp_a_id(id, name), supp_b:supp_b_id(id, name)`)
            .eq('analysis_id', analysis.id)
        );
      } else {
        queries.push(Promise.resolve({ data: [] }));
      }

      const [itemsRes, conflictsRes] = await Promise.all(queries);

      if (stack) {
        const stackItems = (itemsRes.data as unknown as StackItem[]) || [];
        console.log("STORE_SET: stackItems (load)", { count: stackItems.length });
        set({ stackItems });
      }

      // Interaction analysis requires at least 2 supplements.
      // Do not load "latestAnalysis" if current stack size is < 2.
      if (analysis && (itemsRes.data?.length || 0) >= 2) {
        const conflictRows = (conflictsRes.data || []) as unknown as any[];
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
              whatToDo: c.what_to_do || ''
            };
          })
        };
        console.log("STORE_SET: latestAnalysis (load)", { score: mappedAnalysis.overall_score });
        set({ latestAnalysis: mappedAnalysis });
      }
    } catch (err) {
      console.error("Failed to load stack and analysis:", err);
    } finally {
      console.log("LOAD_END", {
        userId,
        newStackLength: get().stackItems.length,
        hasAnalysis: !!get().latestAnalysis,
        timestamp: Date.now()
      });
      console.log("STORE_SET: isLoadingStack (false)");
      set({ isLoadingStack: false });
    }
  },

  refreshEntireStackAnalysis: async (userId) => {
    const { stackItems, analysisRequestId } = get();
    const currentRequestId = analysisRequestId + 1;
    
    set({ analysisRequestId: currentRequestId });

    // Interaction analysis requires at least 2 supplements.
    // Explicitly set null if < 2 to avoid stale historical data.
    if (stackItems.length < 2) {
      console.log("STORE_SET: latestAnalysis (clear - refresh < 2)");
      set({ latestAnalysis: null });
      return;
    }

    console.log("STORE_SET: isAnalyzing (true)");
    set({ isAnalyzing: true }); // Preserve previous state to ensure UI stability during recalculation
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    try {
      const stackQuery = await supabase
        .from('user_stacks')
        .select('id')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      const { data: stack } = await withTimeout(Promise.resolve(stackQuery));

      if (!stack) return;

      const result = await withTimeout(runAnalysis(userId, stack.id, stackItems), 15000);
      
      // Sequencing Check: Only update if this is still the latest request
      if (get().analysisRequestId === currentRequestId) {
        set({ latestAnalysis: result });
        
        // Update history count after new analysis
        const { count } = await supabase
          .from('analyses')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId);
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
