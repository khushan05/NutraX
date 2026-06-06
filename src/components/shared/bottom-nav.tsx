"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { LayoutDashboard, Plus, BarChart3, Star, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

export function BottomNav() {
  const pathname = usePathname()

  const tabs = [
    { icon: LayoutDashboard, label: 'Home', path: '/home' },
    { icon: Plus, label: '', path: '/add', special: true },
    { icon: BarChart3, label: 'Analysis', path: '/analysis' },
    { icon: Star, label: 'Insights', path: '/insights' },
    { icon: Clock, label: 'History', path: '/history' }
  ]

  return (
    <nav 
      className="fixed bottom-0 w-full max-w-[430px] bg-white/95 backdrop-blur-sm border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3 flex justify-around items-center z-50" 
      style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      {tabs.map((tab) => {
        const isActive = pathname === tab.path
        return (
          <Link 
            key={tab.path} 
            href={tab.path} 
            prefetch={true}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              isActive ? "text-[#7B61FF]" : "text-[#9CA3AF]"
            )}
          >
            {tab.special ? (
              <motion.div 
                whileTap={{ scale: 0.95 }}
                className="w-14 h-14 bg-[#7B61FF] rounded-full shadow-lg flex items-center justify-center transition-transform"
              >
                <Plus size={24} color="white" />
              </motion.div>
            ) : (
              <motion.div 
                whileTap={{ scale: 0.92 }}
                className="flex flex-col items-center gap-1"
              >
                <tab.icon size={22} />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </motion.div>
            )}        
            {isActive && !tab.special && <div className="w-1 h-1 rounded-full bg-[#7B61FF] mt-0.5" />}
          </Link>
        )
      })}
    </nav>
  )
}
