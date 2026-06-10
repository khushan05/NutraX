"use client";

import { create } from "zustand";
import { createBrowserClient } from '@supabase/ssr'
import { AnalysisResult, StackItem, calculateAnalysis, persistAnalysis } from "@/lib/analysis/engine";
import { withTimeout } from "@/lib/utils";

const ANALYSIS_CACHE_KEY = 'nutrax_latest_analysis';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface AppStore {
  stackItems: StackItem[];
  latestAnalysis: AnalysisResult | null;
  isRefreshing: boolean; // Concurrency lock
  isLoadingStack: boolean;
  historyCount: number;
  analysisRequestId: number;
  currentAnalysisId: string | null;
  deferredPrompt: BeforeInstallPromptEvent | null;
  setDeferredPrompt: (prompt: BeforeInstallPromptEvent | null) => void;
  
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
  isRefreshing: false, // Concurrency lock
  isLoadingStack: true,
  historyCount: 0,
  analysisRequestId: 0,
  currentAnalysisId: null,
  deferredPrompt: null,
  setDeferredPrompt: (prompt) => set({ deferredPrompt: prompt }),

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
    
    const stackQuery = await supabase
      .from('user_stacks')
      .select('id')
      .eq('user_id', userId)
      .eq('is_active', true)
      .single();

    const { data: stack } = await withTimeout(Promise.resolve(stackQuery));

    if (!stack) throw new Error("No active stack");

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

    if (data) {
      const newItems = [...get().stackItems, data as unknown as StackItem];
      console.log("STORE_SET: stackItems (add)", { newLength: newItems.length });
      set({ stackItems: newItems });
      
      // Clear cache before refresh
      localStorage.removeItem(ANALYSIS_CACHE_KEY);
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

    const filteredItems = get().stackItems.filter(i => i.id !== itemId);
    console.log("STORE_SET: stackItems (remove)", { newLength: filteredItems.length });
    set({ stackItems: filteredItems });
    
    // Clear cache
    localStorage.removeItem(ANALYSIS_CACHE_KEY);

    if (filteredItems.length >= 2) {
      void get().refreshEntireStackAnalysis(userId).catch((err) => {
        console.error("Background analysis refresh failed:", err);
      });
    } else {
      console.log("STORE_SET: latestAnalysis (clear - remove < 2)");
      set({ latestAnalysis: null });
    }
  },

  updateStackItem: async (itemId, updates, _userId) => {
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
  },

  loadStackAndAnalysis: async (userId) => {
    // Check localStorage cache first
    const cached = localStorage.getItem(ANALYSIS_CACHE_KEY);
    if (cached) {
        set({ latestAnalysis: JSON.parse(cached) });
    }

    if (get().stackItems.length === 0) {
      set({ isLoadingStack: true });
    }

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
        .maybeSingle();
      
      const { data: stack } = await withTimeout(Promise.resolve(stackQuery));

      if (stack) {
        const { data: itemsRes, error: itemsError } = await supabase
            .from('stack_items')
            .select(`id, supplement_id, dosage_mg, timing, supplements_master(id, name, category, max_safe_dose_mg)`)
            .eq('stack_id', stack.id);

        if (itemsError) throw itemsError;
        const stackItems = (itemsRes as unknown as StackItem[]) || [];
        set({ stackItems });
      } else {
        set({ stackItems: [] });
      }

    } catch (err) {
      console.error("Failed to load stack:", err);
    } finally {
      set({ isLoadingStack: false });
    }
  },

  refreshEntireStackAnalysis: async (userId) => {
    const { stackItems, latestAnalysis, isRefreshing } = get();
    
    if (isRefreshing) return;

    if (stackItems.length < 2) {
      set({ latestAnalysis: null, currentAnalysisId: null });
      localStorage.removeItem(ANALYSIS_CACHE_KEY);
      return;
    }

    const currentIds = stackItems.map(i => i.supplement_id).sort().join(',');
    const previousIds = latestAnalysis?.stack_snapshot ?? '';
    
    const stackChanged = currentIds !== previousIds;

    if (!stackChanged && latestAnalysis) {
      console.log("ANALYSIS: Stack unchanged. Skipping refresh.");
      return;
    }

    set({ isRefreshing: true });
    
    try {
      const freshResult = await calculateAnalysis(stackItems);
      const resultWithSnapshot = { ...freshResult, stack_snapshot: currentIds };
      set({ latestAnalysis: resultWithSnapshot });
      localStorage.setItem(ANALYSIS_CACHE_KEY, JSON.stringify(resultWithSnapshot));

      if (stackChanged) {
         const supabase = createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
         );
         const { data: stack } = await supabase
            .from('user_stacks')
            .select('id')
            .eq('user_id', userId)
            .eq('is_active', true)
            .single();

         if (stack) {
             const analysisId = await persistAnalysis(userId, stack.id, freshResult);
             console.log("ANALYSIS: Stack changed, history record created.", { analysisId });
             set({ historyCount: get().historyCount + 1, currentAnalysisId: analysisId });
         }
      }

    } catch (err) {
      console.error("Analysis refresh failed:", err);
    } finally {
      set({ isRefreshing: false });
    }
  },

  syncAnalysisAfterDeletion: (deletedAnalysisId) => {
    const { historyCount } = get();
    console.log("STORE_ACTION: syncAnalysisAfterDeletion", { deletedAnalysisId });
    set({ historyCount: Math.max(0, historyCount - 1) });
  }
}));
