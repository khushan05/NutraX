# Fix TypeScript `unknown` error typing in withTimeout() Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix TypeScript build errors where `withTimeout` returns `unknown` type, causing issues when destructuring `error` from Supabase responses.

**Architecture:** Update `withTimeout` to be generic and correctly typed to preserve the return type of the promise passed to it, or handle the `unknown` type in callers if necessary.

**Tech Stack:** TypeScript, Next.js, Supabase

---

### Task 1: Update withTimeout in src/lib/utils.ts

**Files:**
- Modify: `src/lib/utils.ts`

- [ ] **Step 1: Update withTimeout signature**

Modify `src/lib/utils.ts`:

```typescript
export async function withTimeout<T>(promise: Promise<T>, timeoutMs: number = 10000): Promise<T> {
  let timeoutId: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Connection Lost. Please check your internet connection and try again."));
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    return result;
  } finally {
    clearTimeout(timeoutId);
  }
}
```

(The signature already seems generic `withTimeout<T>(promise: Promise<T>, ...): Promise<T>`, I need to verify why it's returning `unknown` in callers).

Wait, the error reported is `Property 'error' does not exist on type 'unknown'`. This suggests that the result of `await withTimeout(...)` is `unknown`.

Let's check the callers again.

---

### Task 2: Analyze Callers and Fix Typing

**Files:**
- Modify: `src/stores/app-store.ts`
- Modify: `src/app/(app)/profile/page.tsx`
- Modify: `src/app/(app)/add/page.tsx`

- [ ] **Step 1: Update callers to typecast the result**

Example for `src/app/(app)/add/page.tsx`:

```typescript
const { error } = await withTimeout(supabase
  .from('supplement_requests')
  .insert({
    user_id: user.id,
    supplement_name: requestName
  })) as any; // Temporary fix to allow destructuring while keeping functionality
```

(Actually, a better fix is to ensure the promise passed to `withTimeout` is correctly typed, or type the result).

Let's do a proper search and fix.
