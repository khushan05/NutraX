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
