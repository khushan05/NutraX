"use client"

import { motion } from "framer-motion"
import { LayoutDashboard, Plus, BarChart3, Star, Clock } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

const COLORS = {
  primary: '#7B61FF',
  backgroundLight: '#EDE9FF',
  textSecondary: '#6B7280',
  textPrimary: '#0F1117',
  cardBackground: '#F9F9F9',
  textMuted: '#9CA3AF',
}

export default function HomePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {
    // Simulate initial data loading
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p style={{ color: COLORS.textSecondary }}>Loading...</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-white flex justify-center"
    >
      <div className="w-full max-w-[430px] flex flex-col min-h-screen bg-white pb-24">
        {/* TOP BAR */}
        <header className="px-5 pt-12 pb-4 flex justify-between items-center">
          <div>
            <p className="text-[#6B7280] text-sm">Good morning 👋</p>
            <h1 className="text-[#0F1117] font-bold text-2xl">Your Stack</h1>
          </div>
          <div 
            role="img"
            aria-label="User profile avatar"
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: COLORS.primary }}
          >
            U
          </div>
        </header>

        {/* SCORE RING CARD */}
        <Card className="mx-5 mb-4 rounded-2xl p-6">
          <div className="relative flex justify-center items-center">
            <svg 
              className="w-[128px] h-[128px] -rotate-90"
              role="img"
              aria-label="Score ring chart showing 75 out of 100"
            >
              <circle cx="64" cy="64" r="54" stroke={COLORS.backgroundLight} strokeWidth="10" fill="none" pathLength="100" />
              <circle 
                cx="64" cy="64" r="54" 
                stroke={COLORS.primary} 
                strokeWidth="10" 
                fill="none" 
                strokeDasharray="75 100" 
                strokeLinecap="round" 
                pathLength="100" 
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-[#0F1117] font-bold text-3xl">75</span>
              <span className="text-[#6B7280] text-sm">/100</span>
            </div>
          </div>
          <p style={{ color: COLORS.primary }} className="font-semibold text-center mt-2">B — Good Stack</p>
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

        {/* SUPPLEMENTS SECTION */}
        <div className="px-5 mb-2 flex justify-between items-center">
          <h2 className="text-[#0F1117] font-semibold text-base">Your Supplements</h2>
          <button onClick={() => router.push('/add')} className="text-[#7B61FF] text-sm font-medium">+ Add</button>
        </div>
        
        <div className="px-5 flex flex-col gap-3">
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
        </div>

        {/* CONFLICTS SECTION */}
        <div className="px-5 mt-4">
          <h3 className="text-[#0F1117] font-semibold mb-3">⚠️ Conflicts Found</h3>
          <Card className="p-4 rounded-2xl border-l-4 border-[#EF4444]">
            <p className="text-[#0F1117] font-medium">Vitamin C + Magnesium</p>
            <p className="text-[#6B7280] text-sm mt-1">Take 2 hours apart for best absorption</p>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
