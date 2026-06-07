"use client";

import { create } from "zustand";
import { createBrowserClient } from '@supabase/ssr'
import { AnalysisResult, StackItem, runAnalysis } from "@/lib/analysis/engine";
import { withTimeout } from "@/lib/utils";

interface AppStore {
  stackItems: StackItem[];
  latestAnalysis: AnalysisResult | null;
  isAnalyzing: boolean;
  isLoadingStack: boolean;
  historyCount: number;
  analysisRequestId: number;
  currentAnalysisId: string | null;
  
  // Actions
  setStackItems: (items: StackItem[]) => void;
  addStackItem: (item: Omit<StackItem, 'id'>, userId: string) => Promise<void>;
  removeStackItem: (itemId: string, userId: string) => Promise<void>;
  updateStackItem: (itemId: string, updates: Partial<Pick<StackItem, 'dosage_mg' | 'timing'>>, userId: string) => Promise<void>;
  loadStackAndAnalysis: (userId: string) => Promise<void>;
  refreshEntireStackAnalysis: (userId: string) => Promise<void>;
  syncAnalysisAfterDeletion: (deletedAnalysisId: string) => void;
}

console.log("APP_STORE_MODULE_EVALUATED", { timestamp: Date.now() });

export const useAppStore = create<AppStore>((set, get) => ({
  stackItems: [],
  latestAnalysis: null,
  isAnalyzing: false,
  isLoadingStack: false,
  historyCount: 0,
  analysisRequestId: 0,
  currentAnalysisId: null,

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
      // 1. Get the active stack
      const stackQuery = await supabase
        .from('user_stacks')
        .select('id')
        .eq('user_id', userId)
        .eq('is_active', true)
        .maybeSingle();
      
      const { data: stack } = await withTimeout(Promise.resolve(stackQuery));

      // Parallelize items and history count queries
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

      queries.push(
        supabase
          .from('analyses')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId)
      );

      const [itemsRes, historyRes] = await Promise.all(queries);

      const historyCount = historyRes.count || 0;
      set({ historyCount });

      if (stack) {
        const stackItems = (itemsRes.data as unknown as StackItem[]) || [];
        console.log("STORE_SET: stackItems (load)", { count: stackItems.length });
        set({ stackItems });
      }

      // DO NOT load latestAnalysis from history table.
      // Current state must always be fresh or empty until autoAnalyze runs.
      
    } catch (err) {
      console.error("Failed to load stack:", err);
    } finally {
      console.log("STORE_SET: isLoadingStack (false)");
      set({ isLoadingStack: false });
    }
  },

  refreshEntireStackAnalysis: async (userId) => {
    const { stackItems, analysisRequestId } = get();
    const currentRequestId = analysisRequestId + 1;
    
    set({ analysisRequestId: currentRequestId });

    // Interaction analysis requires at least 2 supplements.
    if (stackItems.length < 2) {
      console.log("STORE_SET: latestAnalysis (clear - refresh < 2)");
      set({ latestAnalysis: null, currentAnalysisId: null });
      return;
    }

    console.log("STORE_SET: isAnalyzing (true)");
    set({ isAnalyzing: true });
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
        
        // Update history count and current ID after new analysis
        const [historyRes, latestRes] = await Promise.all([
          supabase
            .from('analyses')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', userId),
          supabase
            .from('analyses')
            .select('id')
            .eq('user_id', userId)
            .eq('stack_id', stack.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()
        ]);
        
        set({ 
          historyCount: historyRes.count || 0,
          currentAnalysisId: latestRes.data?.id || null
        });
      }

    } catch (err) {
      console.error("Analysis refresh failed:", err);
    } finally {
      if (get().analysisRequestId === currentRequestId) {
        set({ isAnalyzing: false });
      }
    }
  },

  syncAnalysisAfterDeletion: (deletedAnalysisId) => {
    const { historyCount } = get();
    console.log("STORE_ACTION: syncAnalysisAfterDeletion", { deletedAnalysisId });
    
    // 1. Decrement history count
    set({ historyCount: Math.max(0, historyCount - 1) });

    // 2. History is log only. DO NOT clear latestAnalysis.
  }
}));
