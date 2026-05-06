"use client";

import { create } from "zustand";

import type { Analysis, StackItem } from "@/types";

interface AppStore {
  currentStack: StackItem[];
  currentAnalysis: Analysis | null;
  isLoading: boolean;
  setStack: (stack: StackItem[]) => void;
  setAnalysis: (analysis: Analysis | null) => void;
  setLoading: (isLoading: boolean) => void;
  addToStack: (item: StackItem) => void;
  removeFromStack: (itemId: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  currentStack: [],
  currentAnalysis: null,
  isLoading: false,
  setStack: (stack) => set({ currentStack: stack }),
  setAnalysis: (analysis) => set({ currentAnalysis: analysis }),
  setLoading: (isLoading) => set({ isLoading }),
  addToStack: (item) =>
    set((state) => ({ currentStack: [...state.currentStack, item] })),
  removeFromStack: (itemId) =>
    set((state) => ({
      currentStack: state.currentStack.filter((item) => item.id !== itemId),
    })),
}));
