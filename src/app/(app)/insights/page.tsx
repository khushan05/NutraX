"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ChevronLeft, 
  AlertTriangle, 
  AlertCircle, 
  ShieldCheck,
  LayoutDashboard, 
  Plus, 
  BarChart3, 
  Star, 
  Clock 
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import ConflictSheet from "@/components/shared/conflict-sheet"
import { Toast, ToastType } from "@/components/shared/toast"
import { useAppStore } from "@/stores/app-store"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import { SkeletonCard, SkeletonText } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/error-state"

// Types
type Conflict = {
  supp_a_id: string
  supp_b_id: string
  supp_a_name: string
  supp_b_name: string
  severity: 'major' | 'moderate' | 'minor' | 'synergy'
  interaction_type: string
  explanation: string
  whatToDo: string
}

export default function InsightsPage() {
  const router = useRouter()
  const pathname = usePathname()
  
  const { 
    stackItems, 
    latestAnalysis: analysisData, 
    isAnalyzing, 
    isLoadingStack: isLoading,
    loadStackAndAnalysis,
    historyCount
  } = useAppStore()

  // Derived state to ensure insights are CURRENT
  const isStackAnalyzable = stackItems.length >= 2
  const isStackEmpty = stackItems.length === 0
  const analysis = isStackAnalyzable ? analysisData : null
  const stackCount = stackItems.length
  const hasPreviousHistory = historyCount > 0

  const [selectedConflict, setSelectedConflict] = useState<any>(null)
  useScrollLock(!!selectedConflict)
  const [toast, setToast] = useState<{title: string, subtitle?: string, type: ToastType} | null>(null)
  const [activeFilter, setActiveFilter] = useState('All')
  const [error, setError] = useState(false)

  useEffect(() => {
    loadStackAndAnalysis().catch(() => setError(true))
  }, [loadStackAndAnalysis])

  const showToast = (title: string, subtitle?: string, type: ToastType = 'success') => {
    setToast({ title, subtitle, type })
    setTimeout(() => setToast(null), 3000)
  }

  const conflicts = (analysis?.conflicts || []) as Conflict[]
  const filteredConflicts = conflicts.filter(c => {
    if (!c || !c.supp_a_id || !c.supp_b_id) return false
    if (activeFilter === 'All') return true
    return c.severity.toLowerCase() === activeFilter.toLowerCase()
  })

  if (error) return <ErrorState />

  if (isLoading && !analysis) {
    return (
      <div className="max-w-[430px] mx-auto p-5">
        <SkeletonText width="w-32" />
        <SkeletonCard height="h-32 mt-4" />
        <SkeletonCard height="h-32 mt-3" />
        <SkeletonCard height="h-32 mt-3" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-24">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
            <Toast title={toast.title} subtitle={toast.subtitle} type={toast.type} />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="max-w-[430px] mx-auto"
      >
        <header className="px-5 pt-12 pb-4 flex justify-between items-center">
          <h1 className="font-bold text-2xl text-[#0F1117]">Insights</h1>
          {isAnalyzing && (
            <div className="flex items-center gap-2 bg-[#EDE9FF] px-3 py-1 rounded-full">
              <div className="w-1.5 h-1.5 bg-[#7B61FF] rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-[#7B61FF] uppercase tracking-wider">Updating</span>
            </div>
          )}
        </header>

        {stackCount >= 2 && conflicts.length > 0 && (
          <div className="flex gap-2 px-5 mb-6 overflow-x-auto scrollbar-hide scroll-smooth flex-nowrap">
            {['All', 'Synergy', 'Minor', 'Moderate', 'Major'].map((filter) => (
              <motion.button
                key={filter}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveFilter(filter)}
                className={cn(
                  "px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 flex items-center justify-center min-w-fit",
                  activeFilter === filter 
                    ? "bg-[#7B61FF] text-white shadow-md shadow-purple-100" 
                    : "bg-white text-[#9CA3AF] border border-gray-100"
                )}
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                {filter}
              </motion.button>
            ))}
          </div>
        )}

        <section className="px-5 mt-2">
          {isLoading && !analysis ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <SkeletonCard key={i} height="h-24" />
              ))}
            </div>
          ) : stackCount < 2 ? (
            /* PREMIUM EDUCATIONAL EMPTY STATE */
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-50 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-[#F5F3FF] rounded-2xl flex items-center justify-center mb-6">
                <Star className="text-[#7B61FF]" size={32} />
              </div>
              
              <h2 className="text-xl font-bold text-[#0F1117] mb-3">Insights are waiting</h2>
              <p className="text-sm text-[#6B7280] leading-relaxed mb-6 px-2">
                NutraX analyzes supplement interactions, synergy, and timing recommendations automatically.
              </p>

              {hasPreviousHistory && isStackEmpty && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-[#F8F7FF] px-5 py-3 rounded-2xl mb-8 border border-[#7B61FF]/10 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-1 justify-center">
                    <Clock size={12} className="text-[#7B61FF]" />
                    <p className="text-[11px] font-bold text-[#7B61FF] uppercase tracking-wider">
                      Returning User
                    </p>
                  </div>
                  <p className="text-[12px] text-[#6B7280] font-medium">
                    Previous reports are still available in History.
                  </p>
                </motion.div>
              )}

              {/* INTERACTION PREVIEW SECTION */}
              <div className="w-full space-y-3 mb-10 opacity-40 grayscale-[0.5] scale-[0.95] origin-top pointer-events-none">
                <div className="bg-[#F0FDF4] border border-[#DCFCE7] rounded-xl p-3 flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#DCFCE7] rounded-lg flex items-center justify-center">
                    <ShieldCheck className="text-[#16A34A]" size={16} />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold text-[#0F1117]">Magnesium + Melatonin</p>
                    <p className="text-[10px] text-[#16A34A] font-medium">Positive Synergy</p>
                  </div>
                </div>

                <div className="bg-[#FFFBEB] border border-[#FEF3C7] rounded-xl p-3 flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#FEF3C7] rounded-lg flex items-center justify-center">
                    <AlertCircle className="text-[#92400E]" size={16} />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold text-[#0F1117]">Iron + Probiotics</p>
                    <p className="text-[10px] text-[#92400E] font-medium">Caution Recommended</p>
                  </div>
                </div>

                <div className="bg-[#FEF2F2] border border-[#FEE2E2] rounded-xl p-3 flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#FEE2E2] rounded-lg flex items-center justify-center">
                    <AlertTriangle className="text-[#EF4444]" size={16} />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold text-[#0F1117]">Vitamin E + Iron</p>
                    <p className="text-[10px] text-[#EF4444] font-medium">Major Conflict</p>
                  </div>
                </div>
              </div>

              <motion.button 
                onClick={() => router.push('/home')} 
                whileTap={{ scale: 0.98 }}
                className="w-full bg-[#7B61FF] text-white font-bold py-4 rounded-2xl shadow-lg shadow-purple-100 active:scale-[0.98] transition-all overflow-hidden"
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                Build My Stack
              </motion.button>
            </div>
          ) : filteredConflicts.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center shadow-sm border border-gray-50 mt-4">
              <div className="w-16 h-16 bg-[#F8F7FF] rounded-full flex items-center justify-center mx-auto mb-6">
                {activeFilter === 'Synergy' ? <ShieldCheck className="text-[#16A34A]" size={32} /> : <Star className="text-[#7B61FF]/20" size={32} />}
              </div>
              <p className="font-bold text-[#0F1117] text-lg">No {activeFilter === 'All' ? '' : activeFilter.toLowerCase()} insights</p>
              <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
                {activeFilter === 'All' 
                  ? "Your current stack items are working well together." 
                  : `We didn't detect any ${activeFilter.toLowerCase()} interactions in your current stack.`}
              </p>
            </div>
          ) : (
            <div className={cn("flex flex-col gap-3 transition-opacity duration-500", isAnalyzing && "opacity-60")}>    
              <AnimatePresence mode="popLayout">
                {filteredConflicts.map((c) => {
                  const isSynergy = c.severity === 'synergy';
                  const borderColor = isSynergy ? 'border-[#22C55E]' : (c.severity === 'major' ? 'border-[#EF4444]' : 'border-[#F59E0B]');
                  const bgColor = isSynergy ? 'bg-[#DCFCE7]' : (c.severity === 'major' ? 'bg-[#FEE2E2]' : 'bg-[#FEF3C7]');
                  const iconColor = isSynergy ? 'text-[#16A34A]' : (c.severity === 'major' ? 'text-[#EF4444]' : 'text-[#92400E]');
                  const Icon = isSynergy ? ShieldCheck : (c.severity === 'major' ? AlertTriangle : AlertCircle);

                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      key={`${c.supp_a_id}-${c.supp_b_id}-${c.severity}`}
                      onClick={() => setSelectedConflict(c)}
                      className={cn("cursor-pointer bg-white rounded-2xl p-4 shadow-sm flex items-start gap-3 border-l-4 select-none touch-manipulation overflow-hidden", borderColor)}
                      style={{ 
                        WebkitTapHighlightColor: "transparent",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0)"
                      }}
                    >
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", bgColor)}>
                        <Icon className={iconColor} size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#0F1117]">{c.supp_a_name || 'Supplement'} + {c.supp_b_name || 'Supplement'}</p>
                        <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">{c.explanation || "Take at least 2 hours apart"}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
            )}        </section>

        <AnimatePresence>
          {selectedConflict && (
            <ConflictSheet 
              conflict={selectedConflict} 
              onClose={() => setSelectedConflict(null)} 
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* BOTTOM NAV */}
      <nav className="fixed bottom-0 w-full max-w-[430px] bg-white/95 backdrop-blur-sm border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3 flex justify-around items-center z-50" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          {[ 
            { icon: LayoutDashboard, label: 'Home', path: '/home' }, 
            { icon: Plus, label: '', path: '/add', special: true }, 
            { icon: BarChart3, label: 'Analysis', path: '/analysis' }, 
            { icon: Star, label: 'Insights', path: '/insights' },
            { icon: Clock, label: 'History', path: '/history' } 
          ].map((tab) => {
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
    </div>
  )
}
