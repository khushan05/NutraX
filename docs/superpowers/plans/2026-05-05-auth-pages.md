# Authentication Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create premium Sign In and Sign Up pages with Supabase integration, Zod validation, and Framer Motion animations.

**Architecture:** Client-side forms using `react-hook-form` and `zod` for validation. Supabase Auth for identity management.

**Tech Stack:** Next.js 14, Supabase Auth, Tailwind CSS, Framer Motion, Lucide React, Zod, React Hook Form.

---

### Task 1: Create Sign In Page

**Files:**
- Create: `src/app/(auth)/sign-in/page.tsx`

- [ ] **Step 1: Implement Sign In layout and form logic**
  - Use `createClient` from `@/lib/supabase/client`
  - Implement Zod schema for email and password
  - Build UI with NutraX branding, Google OAuth button, and email/password fields
  - Add loading states and error handling

### Task 2: Create Sign Up Page

**Files:**
- Create: `src/app/(auth)/sign-up/page.tsx`

- [ ] **Step 1: Implement Sign Up layout and form logic**
  - Similar design to Sign In but with "Create account" title
  - Add a "Name" field above email
  - Implement Zod schema with name, email, and password
  - Use `supabase.auth.signUp` for registration
  - Redirect to `/onboarding/welcome` upon success

### Task 3: Verify Navigation and Integration

- [ ] **Step 1: Test redirects**
  - Sign in -> `/app/home`
  - Sign up -> `/onboarding/welcome`
  - Switch between Sign In and Sign Up pages
