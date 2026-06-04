# Optimize NutraX Startup Performance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate redundant `supabase.auth.getUser()` calls by passing authenticated user information from UI components to store actions.

**Architecture:** Refactor `AppStore` actions to accept `user` or `user_id` as parameters, removing redundant fetch logic within the store. UI components will use `useUser()` hook and pass the user context to the store actions.

**Tech Stack:** Next.js, Zustand, Supabase

---

### Task 1: Update AppStore Interface and Methods

**Files:**
- Modify: `src/stores/app-store.ts`

- [ ] **Step 1: Update AppStore Interface**
Modify `AppStore` interface to accept `userId` in `addStackItem`, `loadStackAndAnalysis`, `refreshEntireStackAnalysis`.

- [ ] **Step 2: Update AppStore Actions**
Refactor the actions to remove `supabase.auth.getUser()` and use the passed `userId`.

---

### Task 2: Refactor UI Components to Pass User Context

**Files:**
- Modify: `src/app/(app)/home/page.tsx`
- Modify: `src/app/(app)/add/page.tsx`
- Modify: `src/app/(app)/profile/page.tsx`

- [ ] **Step 1: Update Home Page**
Use `useUser()` hook to get `user` and pass `user.id` to `loadStackAndAnalysis`.

- [ ] **Step 2: Update Add Page**
Use `useUser()` hook to get `user` and pass `user.id` to store actions.

- [ ] **Step 3: Update Profile Page**
Ensure it already uses the passed user context or refactor as needed.

---

### Task 3: Verification

**Files:**
- None

- [ ] **Step 1: Run npm run build**
Expected: Build passes.

- [ ] **Step 2: Run npx tsc --noEmit**
Expected: Build passes.
