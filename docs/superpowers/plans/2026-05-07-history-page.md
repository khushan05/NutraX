# History Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the History page (/history) for NutraX, featuring a score trend line chart, a list of previous score records, and monthly comparison.

**Architecture:**
- Extend `AppStore` to handle score history data.
- Create `ScoreTrendChart` using `react-chartjs-2`.
- Build the `/history` page with a premium mobile-first layout, consistent with the existing app style.
- Include the Vita mascot to provide visual feedback on the current trend.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Chart.js, react-chartjs-2, Zustand, Framer Motion, Lucide icons.

---

### Task 1: Update Types and Store

**Files:**
- Modify: `src/types/index.ts`
- Modify: `src/stores/app-store.ts`

- [ ] **Step 1: Add HistoryRecord type to src/types/index.ts**

```typescript
export interface HistoryRecord {
  id: string;
  date: string; // ISO date
  score: number;
  grade: Grade;
}
```

- [ ] **Step 2: Update AppStore in src/stores/app-store.ts with history state and mock data**

```typescript
interface AppStore {
  // ... existing
  history: HistoryRecord[];
  setHistory: (history: HistoryRecord[]) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // ... existing
  history: [
    { id: '1', date: '2026-04-01', score: 65, grade: 'C' },
    { id: '2', date: '2026-04-10', score: 68, grade: 'C' },
    { id: '3', date: '2026-04-20', score: 72, grade: 'B' },
    { id: '4', date: '2026-05-01', score: 75, grade: 'B' },
  ],
  setHistory: (history) => set({ history }),
}));
```

- [ ] **Step 3: Commit changes**

```bash
git add src/types/index.ts src/stores/app-store.ts
git commit -m "feat: add history types and mock data to store"
```

---

### Task 2: Create ScoreTrendChart Component

**Files:**
- Create: `src/components/shared/score-trend-chart.tsx`

- [ ] **Step 1: Implement the ScoreTrendChart component**

```tsx
"use client"

import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from "chart.js"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
)

interface ScoreTrendChartProps {
  data: { date: string; score: number }[]
}

export function ScoreTrendChart({ data }: ScoreTrendChartProps) {
  const chartData = {
    labels: data.map(d => new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
    datasets: [
      {
        fill: true,
        label: "Stack Score",
        data: data.map(d => d.score),
        borderColor: "#7B61FF",
        backgroundColor: "rgba(123, 97, 255, 0.1)",
        tension: 0.4,
        pointBackgroundColor: "#7B61FF",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1C1F26",
        titleFont: { family: "Poppins", size: 12 },
        bodyFont: { family: "Poppins", size: 14, weight: 'bold' as const },
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { family: "Poppins", size: 10 }, color: "#9CA3AF" },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: "rgba(0, 0, 0, 0.05)", drawBorder: false },
        ticks: { stepSize: 20, font: { family: "Poppins", size: 10 }, color: "#9CA3AF" },
      },
    },
  }

  return (
    <div className="h-48 w-full">
      <Line data={chartData} options={options} />
    </div>
  )
}
```

- [ ] **Step 2: Commit changes**

```bash
git add src/components/shared/score-trend-chart.tsx
git commit -m "feat: add ScoreTrendChart component"
```

---

### Task 3: Implement History Page

**Files:**
- Create: `src/app/(app)/history/page.tsx`

- [ ] **Step 1: Build the History page layout and content**

```tsx
"use client"

import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import Image from "next/image"
import { 
  ChevronLeft, 
  TrendingUp, 
  Calendar, 
  LayoutDashboard, 
  Plus, 
  BarChart3, 
  Star, 
  Clock 
} from "lucide-react"
import { useAppStore } from "@/stores/app-store"
import { ScoreTrendChart } from "@/components/shared/score-trend-chart"
import { Card } from "@/components/ui/card"

export default function HistoryPage() {
  const router = useRouter()
  const { history } = useAppStore()
  const latestScore = history[history.length - 1]?.score || 0
  const previousScore = history[history.length - 2]?.score || 0
  const diff = latestScore - previousScore

  return (
    <div className="min-h-screen bg-[#F8F7FF]">
      <div className="max-w-[430px] mx-auto pb-28">
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 pt-12 pb-6">
          <button onClick={() => router.back()} className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center">
            <ChevronLeft size={20} className="text-[#0F1117]" />
          </button>
          <h1 className="font-semibold text-[#0F1117] text-lg">History</h1>
          <div className="w-10" />
        </div>

        {/* TREND SUMMARY */}
        <div className="mx-5 mb-6">
          <Card className="p-5 rounded-3xl border-none shadow-sm bg-white overflow-hidden relative">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[#6B7280] text-xs font-medium uppercase tracking-wider mb-1">Overall Trend</p>
                <div className="flex items-center gap-2">
                  <h2 className="text-3xl font-bold text-[#0F1117]">{latestScore}</h2>
                  <div className={`flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-bold ${diff >= 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    <TrendingUp size={12} className={diff < 0 ? 'rotate-180' : ''} />
                    {diff > 0 ? `+${diff}` : diff}
                  </div>
                </div>
              </div>
              <div className="w-12 h-12 bg-[#EDE9FF] rounded-2xl flex items-center justify-center">
                <Calendar className="text-[#7B61FF]" size={24} />
              </div>
            </div>
            
            <ScoreTrendChart data={history} />
          </Card>
        </div>

        {/* VITA INSIGHT */}
        <div className="mx-5 mb-8 bg-[#7B61FF] rounded-3xl p-5 text-white flex items-center gap-4 relative overflow-hidden">
          <div className="absolute w-32 h-32 bg-white/10 rounded-full -top-10 -right-10" />
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1">Looking good!</h3>
            <p className="text-white/80 text-xs leading-relaxed">
              Your score has improved by {diff} points this month. Keep up the consistency!
            </p>
          </div>
          <div className="flex-shrink-0">
            <Image 
              src="/assets/illustrations/vita-okay.png" 
              width={80} 
              height={100} 
              alt="Vita mascot"
              style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))' }}
            />
          </div>
        </div>

        {/* HISTORY LIST */}
        <div className="px-5 mb-4 flex justify-between items-center">
          <h2 className="font-semibold text-[#0F1117]">Previous Scores</h2>
          <span className="text-[#6B7280] text-xs">{history.length} records</span>
        </div>

        <div className="px-5 flex flex-col gap-3">
          {[...history].reverse().map((record) => (
            <div key={record.id} className="bg-white rounded-2xl p-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                  record.score >= 90 ? 'bg-green-100 text-green-600' : 
                  record.score >= 70 ? 'bg-purple-100 text-purple-600' : 
                  'bg-orange-100 text-orange-600'
                }`}>
                  {record.grade}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F1117]">{record.score} Points</p>
                  <p className="text-[11px] text-[#9CA3AF]">{new Date(record.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </div>
              <button className="text-[#7B61FF] text-xs font-medium">View Analysis</button>
            </div>
          ))}
        </div>

        {/* BOTTOM NAV */}
        <nav className="fixed bottom-0 w-full max-w-[430px] bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-4 py-3 pb-6 flex justify-around items-center">
            {[ { icon: LayoutDashboard, label: 'Home', path: '/home' }, { icon: Plus, label: '', path: '/add', special: true }, { icon: BarChart3, label: 'Analysis', path: '/analysis' }, { icon: Star, label: 'Score', path: '/score' }, { icon: Clock, label: 'History', path: '/history' } ].map((tab, i) => (
              <button key={i} onClick={() => router.push(tab.path)} className={`flex flex-col items-center gap-1 ${tab.path === '/history' ? 'text-[#7B61FF]' : 'text-[#9CA3AF]'}`}>
                {tab.special ? <div className="w-14 h-14 bg-[#7B61FF] rounded-full shadow-lg flex items-center justify-center"><Plus size={24} color="white" /></div> : <><tab.icon size={22} /><span className="text-[10px] font-medium">{tab.label}</span></>}
                {tab.path === '/history' && <div className="w-1 h-1 rounded-full bg-[#7B61FF] mt-0.5" />}
              </button>
            ))}
        </nav>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit changes**

```bash
git add src/app/(app)/history/page.tsx
git commit -m "feat: implement History page with trend chart"
```

---

### Task 4: Verification

- [ ] **Step 1: Verify the History page renders correctly**

Run: `npx next dev` and visit `/history`.
Check for:
- Line chart displaying correctly.
- History list sorted by date (newest first).
- Vita mascot visible in the insight card.
- Responsive mobile layout.

- [ ] **Step 2: Run Playwright tests if applicable**

```bash
npx playwright test tests/visual/history-page.spec.ts
```
*(Note: May need to create this test if it doesn't exist)*
