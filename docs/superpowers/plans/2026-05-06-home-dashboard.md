# Home Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the premium Home Dashboard for NutraX according to the design system.

**Architecture:** A single-file dashboard component using Framer Motion for entrance animations, shadcn/ui Card components for layout, and Lucide React for icons. The dashboard will be mobile-first and centered with a 430px max-width.

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS, Framer Motion, Lucide React, shadcn/ui.

---

### Task 1: Setup Home Dashboard Structure and Top Bar

**Files:**
- Modify: `src/app/(app)/home/page.tsx`

- [ ] **Step 1: Implement basic layout and top bar**

```tsx
"use client"

import { motion } from "framer-motion"
import { LayoutDashboard, Plus, BarChart3, Star, Clock } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-white flex justify-center">
      <div className="w-full max-w-[430px] flex flex-col min-h-screen bg-white pb-24">
        {/* TOP BAR */}
        <header className="px-5 pt-12 pb-4 flex justify-between items-center">
          <div>
            <p className="text-[#6B7280] text-sm">Good morning 👋</p>
            <h1 className="text-[#0F1117] font-bold text-2xl">Your Stack</h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#7B61FF] flex items-center justify-center text-white font-bold">
            U
          </div>
        </header>

        {/* Placeholder for remaining sections */}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/(app)/home/page.tsx
git commit -m "feat: setup home dashboard layout and top bar"
```

### Task 2: Implement Score Ring Card

**Files:**
- Modify: `src/app/(app)/home/page.tsx`

- [ ] **Step 1: Add Score Ring Card with SVG and Stats**

```tsx
        {/* SCORE RING CARD */}
        <Card className="mx-5 mb-4 rounded-2xl p-6">
          <div className="relative flex justify-center items-center">
            <svg className="w-[128px] h-[128px] -rotate-90">
              <circle cx="64" cy="64" r="54" stroke="#EDE9FF" strokeWidth="10" fill="none" />
              <circle cx="64" cy="64" r="54" stroke="#7B61FF" strokeWidth="10" fill="none" strokeDasharray="339" strokeDashoffset="85" strokeLinecap="round" />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-[#0F1117] font-bold text-3xl">75</span>
              <span className="text-[#6B7280] text-sm">/100</span>
            </div>
          </div>
          <p className="text-[#7B61FF] font-semibold text-center mt-2">B — Good Stack</p>
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="bg-[#F9F9F9] rounded-xl p-3 text-center">
              <p className="text-[#9CA3AF] text-xs">Safety</p>
              <p className="text-[#0F1117] font-bold text-lg">87</p>
            </div>
            <div className="bg-[#F9F9F9] rounded-xl p-3 text-center">
              <p className="text-[#9CA3AF] text-xs">Synergy</p>
              <p className="text-[#0F1117] font-bold text-lg">71</p>
            </div>
            <div className="bg-[#F9F9F9] rounded-xl p-3 text-center">
              <p className="text-[#9CA3AF] text-xs">Balance</p>
              <p className="text-[#0F1117] font-bold text-lg">68</p>
            </div>
          </div>
        </Card>
```

- [ ] **Step 2: Commit**

```bash
git commit -am "feat: add score ring card"
```

### Task 3: Supplements List and Conflicts Section

**Files:**
- Modify: `src/app/(app)/home/page.tsx`

- [ ] **Step 1: Implement Supplement List and Conflicts Card**

```tsx
        {/* SUPPLEMENTS SECTION */}
        <div className="px-5 mb-2 flex justify-between items-center">
          <h2 className="text-[#0F1117] font-semibold text-base">Your Supplements</h2>
          <button onClick={() => router.push('/add')} className="text-[#7B61FF] text-sm font-medium">+ Add</button>
        </div>
        
        <div className="px-5 flex flex-col gap-3">
          {/* Mock Supplement Cards */}
          <Card className="flex items-center gap-3 p-4 rounded-2xl">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FF] flex items-center justify-center">
              <span className="text-[#7B61FF]">💊</span>
            </div>
            <div className="flex-1">
              <p className="text-[#0F1117] font-medium">Vitamin D3</p>
              <p className="text-[#9CA3AF] text-xs">2000 IU · Morning</p>
            </div>
            <Badge className="bg-[#DCFCE7] text-[#16A34A] hover:bg-[#DCFCE7]/80">No Conflict</Badge>
          </Card>
          {/* Add more cards here following same structure */}
        </div>

        {/* CONFLICTS SECTION */}
        <div className="px-5 mt-4">
          <h3 className="text-[#0F1117] font-semibold mb-3">⚠️ Conflicts Found</h3>
          <Card className="p-4 rounded-2xl border-l-4 border-[#EF4444]">
            <p className="text-[#0F1117] font-medium">Vitamin C + Magnesium</p>
            <p className="text-[#6B7280] text-sm mt-1">Take 2 hours apart for best absorption</p>
          </Card>
        </div>
```

- [ ] **Step 2: Commit**

```bash
git commit -am "feat: add supplements list and conflicts section"
```

### Task 4: Bottom Navigation Bar

**Files:**
- Modify: `src/app/(app)/home/page.tsx`

- [ ] **Step 1: Implement Bottom Navigation Bar**

```tsx
        {/* BOTTOM NAV */}
        <nav className="fixed bottom-0 w-full max-w-[430px] bg-white border-t border-gray-100 px-2 py-2 flex justify-around">
            <button onClick={() => router.push('/home')} className="flex flex-col items-center gap-1 py-2 px-4 rounded-xl text-[#7B61FF]">
                <LayoutDashboard size={20} />
                <span className="text-[10px] font-medium">Home</span>
            </button>
            <button onClick={() => router.push('/add')} className="flex flex-col items-center justify-center rounded-full w-11 h-11 bg-[#7B61FF] text-white">
                <Plus size={24} />
            </button>
            <button onClick={() => router.push('/analysis')} className="flex flex-col items-center gap-1 py-2 px-4 rounded-xl text-[#9CA3AF]">
                <BarChart3 size={20} />
                <span className="text-[10px] font-medium">Analysis</span>
            </button>
            <button onClick={() => router.push('/score')} className="flex flex-col items-center gap-1 py-2 px-4 rounded-xl text-[#9CA3AF]">
                <Star size={20} />
                <span className="text-[10px] font-medium">Score</span>
            </button>
            <button onClick={() => router.push('/history')} className="flex flex-col items-center gap-1 py-2 px-4 rounded-xl text-[#9CA3AF]">
                <Clock size={20} />
                <span className="text-[10px] font-medium">History</span>
            </button>
        </nav>
```

- [ ] **Step 2: Commit**

```bash
git commit -am "feat: add bottom navigation"
```
