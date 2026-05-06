# NutraX Initialization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Initialize the NutraX Next.js project with all core dependencies and shadcn/ui.

**Architecture:** Next.js 14 App Router project with a centralized `@/*` alias. State management via Zustand and styling via Tailwind CSS + shadcn/ui.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Supabase, Zustand, framer-motion, lucide-react, shadcn/ui.

---

### Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, etc.

- [ ] **Step 1: Run create-next-app**

Run: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`

Expected: Next.js project structure created in the current directory.

- [ ] **Step 2: Verify initialization**

Check if `package.json` and `src` directory exist.

---

### Task 2: Install Core Dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install production dependencies**

Run: `pnpm add @supabase/supabase-js @supabase/ssr lucide-react framer-motion zustand chart.js react-chartjs-2 html2canvas canvas-confetti clsx tailwind-merge zod react-hook-form @hookform/resolvers`

- [ ] **Step 2: Install development dependencies**

Run: `pnpm add -D tailwindcss-animate`

- [ ] **Step 3: Verify node_modules**

Check if `node_modules` exists and contains the installed packages.

---

### Task 3: Initialize shadcn/ui

**Files:**
- Create: `components.json`, `src/lib/utils.ts`
- Modify: `tailwind.config.ts`, `src/app/globals.css`

- [ ] **Step 1: Run shadcn-ui init**

Run: `pnpm dlx shadcn-ui@latest init`

Instructions for prompt:
1. Style: `Default`
2. Color: `Slate`
3. CSS Variables: `Yes`

---

### Task 4: Create Environment Variables

**Files:**
- Create: `.env.local`

- [ ] **Step 1: Create .env.local with placeholders**

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
```
