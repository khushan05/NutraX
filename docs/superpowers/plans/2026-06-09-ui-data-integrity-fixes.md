# NutraX UI & Data Integrity Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the Profile screen's score accuracy by using cached store data and eliminate Home screen loading flashes using skeletons.

**Architecture:** 
- **Profile:** Migrate from direct Supabase historical fetching to store-based reactive state.
- **Home:** Implement conditional skeleton rendering based on the `isLoadingStack` state to ensure a smooth transition from loading to data.

**Tech Stack:** Next.js, Tailwind CSS, Zustand, Lucide React

---

### Task 1: Fix Profile Current Score Accuracy

**Files:**
- Modify: `src/app/(app)/profile/page.tsx`

- [ ] **Step 1: Import store and extract state**
  Add the `useAppStore` import and get `latestAnalysis` inside the component.

- [ ] **Step 2: Update stats state type and initialization**
  Update the `stats` state to allow `number | null` for the score.

- [ ] **Step 3: Refactor loadData to use store data**
  Remove the Supabase query for `latestAnalysis` and update `setStats` to use `latestAnalysis?.overall_score ?? null`.

- [ ] **Step 4: Update JSX rendering for the score**
  Ensure the score display handles the potential `null` value gracefully (e.g., using `?? 0`).

---

### Task 2: Eliminate Home Screen Loading Flash

**Files:**
- Modify: `src/app/(app)/home/page.tsx`

- [ ] **Step 1: Identify loading state**
  Confirm usage of `isLoading` (aliased from `isLoadingStack`) from `useAppStore`.

- [ ] **Step 2: Implement Skeleton for Stack Status Card**
  Wrap the Stack Status card in a conditional that shows a purple skeleton when `isLoading` is true.

- [ ] **Step 3: Implement Skeletons for Health Metrics**
  Update the Health Metrics section to show 3 skeletons when `isLoading` is true.

- [ ] **Step 4: Implement Skeletons for Supplements List**
  Update the Supplements section to show 3 skeleton rows when `isLoading` is true.

- [ ] **Step 5: Fix Empty State Visibility**
  Ensure the "Build your supplement stack" card is ONLY shown when `!isLoading && stackItems.length === 0`.

- [ ] **Step 6: Verify no flash occurs on reload**
  Manually trigger reloads to confirm skeletons appear before data, and the empty state doesn't flicker.
