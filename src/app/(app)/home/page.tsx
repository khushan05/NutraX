"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ShieldCheck, 
  Zap, 
  BarChart3, 
  Pill,
  AlertTriangle,
  AlertCircle,
  LayoutDashboard,
  Plus,
  Star,
  Clock,
  ChevronRight,
  X
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Card } from "@/components/ui/card"
import { cn, getVitaImage } from "@/lib/utils"
import { Toast, ToastType } from "@/components/shared/toast"
import { useAppStore } from "@/stores/app-store"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import { SkeletonCard, SkeletonText } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/error-state"

// Types
type StackItem = {
  id: string
  dosage_mg: number
  timing: string
  supplements_master: {
    id: string
    name: string
    category: string
  }
}

type Conflict = {
  id: string
  severity: 'major' | 'moderate' | 'minor' | 'synergy'
  supp_a: { id: string; name: string }
  supp_b: { id: string; name: string }
  supp_a_name: string
  supp_b_name: string
  explanation: string
  whatToDo?: string
}


const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

const getHomeHeadline = (score: number) => {
  if (score >= 90) return 'Optimized Routine'
  if (score >= 75) return 'Strong Balance'
  if (score >= 60) return 'Good Foundation'
  return 'Needs Review'
}

const getHomeSubtitle = (score: number) => {
  if (score >= 90) return 'Your stack is currently well optimized.'
  if (score >= 75) return 'Your routine appears well balanced.'
  if (score >= 60) return 'Your stack provides a solid baseline.'
  return 'Some combinations may need adjustment.'
}

export default function HomePage() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  
  const { 
    stackItems, 
    latestAnalysis: analysis, 
    isAnalyzing, 
    isLoadingStack: isLoading,
    loadStackAndAnalysis,
    refreshEntireStackAnalysis,
    setStackItems,
    historyCount
  } = useAppStore()

  // Derived state to ensure we only show analysis data relevant to CURRENT stack
  const isStackAnalyzable = stackItems.length >= 2
  const isStackEmpty = stackItems.length === 0
  const hasPreviousHistory = historyCount > 0
  const score = isStackAnalyzable ? (analysis?.overall_score ?? null) : null
  const conflicts = isStackAnalyzable ? ((analysis?.conflicts || []) as unknown as Conflict[]) : []
  
  // Specific Health Metrics derived from current stack context
  const safetyScore = isStackAnalyzable ? analysis?.safety_score : null
  const synergyScore = isStackAnalyzable ? analysis?.synergy_score : null
  const balanceScore = isStackAnalyzable ? analysis?.balance_score : null

  const [userName, setUserName] = useState('')
  const [userInitial, setUserInitial] = useState('U')
  const [mounted, setMounted] = useState(true)
  const [selectedItem, setSelectedItem] = useState<StackItem | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  useScrollLock(sheetOpen)
  const [isRemoving, setIsRemoving] = useState(false)
  const [toast, setToast] = useState<{title: string, subtitle?: string, type: ToastType} | null>(null)
  const [error, setError] = useState(false)

  const showToast = (title: string, subtitle?: string, type: ToastType = 'success') => {
    setToast({ title, subtitle, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      const initPage = async () => {
        try {
          await Promise.all([
            loadStackAndAnalysis(),
            (async () => {
              const { data: { user }, error: userError } = await supabase.auth.getUser()
              if (userError) throw userError
              if (user) {
                const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
                setUserName(fullName)
                setUserInitial(fullName.charAt(0).toUpperCase())
              }
            })()
          ])
        } catch (err) {
          setError(true)
        }
      }
      
      initPage()
    }
  }, [mounted, loadStackAndAnalysis, supabase])


  const getConflictBadge = (name: string) => {
    const relevant = conflicts.filter(c => c.supp_a_name === name || c.supp_b_name === name)

    if (relevant.some(c => c.severity === 'major')) {
      return { label: 'Conflict', class: 'bg-[#FEE2E2] text-[#991B1B]', icon: AlertTriangle }
    }

    if (relevant.some(c => c.severity === 'moderate' || c.severity === 'minor')) {
      return { label: 'Watch', class: 'bg-[#FEF3C7] text-[#92400E]', icon: AlertCircle }
    }

    return { label: 'Good Pair', class: 'bg-[#DCFCE7] text-[#16A34A]', icon: ShieldCheck }
  }

  if (error) return <ErrorState />

  if (isLoading) return (
    <div className="max-w-[430px] mx-auto p-5 bg-[#F8F7FF] min-h-screen">
      <SkeletonText width="w-48" />
      <div className="mt-2 mb-6">
        <SkeletonText width="w-64" />
      </div>
      <SkeletonCard height="h-[155px]" />
      <div className="mt-6 mb-3">
        <SkeletonText width="w-32" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <SkeletonCard height="h-24" />
        <SkeletonCard height="h-24" />
        <SkeletonCard height="h-24" />
      </div>
      <div className="mt-6 mb-3">
        <SkeletonText width="w-40" />
      </div>
      <SkeletonCard height="h-16" />
      <SkeletonCard height="h-16 mt-3" />
      <SkeletonCard height="h-16 mt-3" />
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F8F7FF] flex justify-center pb-24 font-sans">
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
        className="w-full max-w-[430px] flex flex-col min-h-screen pb-safe"
      >

        <header className="px-5 pt-10 pb-5 flex flex-col gap-2">
          <div
            onClick={() => router.push('/profile')}
            className="w-9 h-9 bg-[#7B61FF] rounded-full flex items-center justify-center cursor-pointer shadow-md select-none touch-manipulation"
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            <span className="text-white font-bold text-[13px]">{userInitial}</span>
          </div>
          <div>
            <h1 className="text-[#0F1117] text-2xl font-bold">{getGreeting()}, {userName.split(' ')[0]}</h1>
            <p className="text-[#6B7280] text-sm mt-0.5">
              {!isStackAnalyzable ? 'Analyze your stack to see insights.' :
               score !== null && score >= 80 ? 'Your stack looks balanced today.' :
               score !== null && score >= 60 ? 'A few interactions need attention.' :
               'Your stack needs a quick review.'}
            </p>
          </div>
        </header>

        {/* HERO CARD */}
        {score !== null && stackItems.length > 0 ? (
          <div className="mx-5 mb-6">
            <motion.div
              onClick={() => { if (!isAnalyzing) router.push('/analysis') }}
              whileTap={{ scale: isAnalyzing ? 1 : 0.98 }}
              className={cn(
                "bg-gradient-to-br from-[#7B61FF] to-[#4528D6] rounded-[32px] p-6 text-white relative overflow-hidden shadow-xl shadow-purple-200/30 transition-all",
                isAnalyzing ? "cursor-default opacity-90" : "cursor-pointer group"
              )}
              style={{ minHeight: '160px' }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-8 -mb-8 blur-2xl pointer-events-none" />

              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-widest border border-white/10 uppercase">
                    {isAnalyzing ? 'Updating...' : 'Stack Status'}
                  </span>
                  <div className={cn("w-1.5 h-1.5 rounded-full", isAnalyzing ? "bg-yellow-400 animate-pulse" : (score >= 70 ? "bg-[#22C55E]" : "bg-[#F59E0B]"))} />
                </div>

                <div className="mb-6">
                  <h2 className="text-white font-bold text-[22px] leading-tight mb-1.5">
                    {isAnalyzing ? 'Reviewing interactions' : getHomeHeadline(score)}
                  </h2>
                  <p className="text-white/70 text-[12px] leading-relaxed max-w-[240px]">
                    {isAnalyzing ? 'Refreshing your stack analysis...' : getHomeSubtitle(score)}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-baseline gap-1">
                    <span className={cn("text-2xl font-bold transition-all duration-500", isAnalyzing && "opacity-40 blur-[1px]")}>{score}</span>
                    <span className="text-[11px] font-medium opacity-60">Score</span>
                  </div>

                  <button 
                    disabled={isAnalyzing}
                    className={cn(
                      "bg-white text-[#7B61FF] font-bold text-[12px] px-5 py-2.5 rounded-xl shadow-lg shadow-black/5 flex items-center gap-1.5 transition-all",
                      isAnalyzing && "opacity-80"
                    )}
                  >
                    {isAnalyzing ? 'Analyzing...' : 'View Analysis'}
                    {!isAnalyzing && <ChevronRight size={13} />}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        ) : (
          /* EMPTY STATE */
          <div className="mx-5 mb-5">
            <div className="bg-gradient-to-br from-[#7B61FF] to-[#6344FF] rounded-[32px] p-7 flex flex-col relative overflow-hidden shadow-xl shadow-purple-200/40" style={{ minHeight: '240px' }}>
              <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
                <div className="absolute top-8 right-12 bg-white/30 text-[9px] font-bold text-white px-3 py-1 rounded-full border border-white/10 blur-[0.4px] transform rotate-12">Magnesium</div>
                <div className="absolute bottom-16 left-6 bg-white/30 text-[9px] font-bold text-white px-3 py-1 rounded-full border border-white/10 blur-[0.6px] transform -rotate-6">Vitamin D3</div>
                <div className="absolute top-28 right-1/3 bg-white/30 text-[9px] font-bold text-white px-3 py-1 rounded-full border border-white/10 blur-[0.3px] transform rotate-45">Omega 3</div>
                <div className="absolute bottom-4 right-10 bg-white/30 text-[9px] font-bold text-white px-3 py-1 rounded-full border border-white/10 blur-[0.5px] transform -rotate-12">Iron</div>
              </div>

              <div className="relative z-10 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="max-w-[190px]">
                    <h2 className="text-white font-bold text-[24px] leading-[1.1] mb-2.5">Build your supplement stack</h2>
                    <p className="text-white/70 text-[12px] leading-relaxed max-w-[170px]">Analyze interactions, synergy, and balance in seconds.</p>
                  </div>

                  <div className="absolute -top-3 -right-3 w-[130px] h-[150px] flex items-center justify-center">
                    <Image
                      src={getVitaImage(null, false)}
                      width={130}
                      height={150}
                      className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.12)]"
                      alt="Vita"
                      priority
                    />
                  </div>
                </div>

                <div className="mt-auto">
                  <motion.button
                    onClick={() => router.push('/add')}
                    whileTap={{ scale: 0.98 }}
                    className="bg-white text-[#7B61FF] text-[13px] font-bold rounded-2xl px-7 py-3.5 shadow-[0_8px_20px_rgba(0,0,0,0.1)] active:scale-[0.97] transition-all select-none touch-manipulation flex items-center justify-center overflow-hidden"
                    style={{ 
                      WebkitTapHighlightColor: "transparent",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "translateZ(0)"
                    }}
                  >
                    Build My Stack
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        )}

        <section className="mb-4">
          <div className="px-5 flex justify-between items-center mb-2.5">
            <h2 className="text-[#0F1117] font-bold text-base">Health Metrics</h2>
            {!isStackAnalyzable && !isLoading && (
              <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider bg-gray-100/50 px-2 py-0.5 rounded-md">
                No active analysis
              </span>
            )}
          </div>
          <div className="flex gap-3 px-5 pb-1">
            {[ { icon: ShieldCheck, val: safetyScore, lbl: 'Safety', color: '#EDE9FF', iconColor: '#7B61FF' },   
               { icon: Zap, val: synergyScore, lbl: 'Synergy', color: '#DCFCE7', iconColor: '#16A34A' },
               { icon: BarChart3, val: balanceScore, lbl: 'Balance', color: '#FEF3C7', iconColor: '#92400E' }    
            ].map((m, i) => (
              <Card key={i} className="flex-1 p-3.5 rounded-[24px] shadow-sm border-none bg-white">
                {isLoading ? <div className="h-24 bg-gray-100 animate-pulse rounded-2xl" /> : (
                  <>
                    <div 
                      style={{ backgroundColor: m.color }} 
                      className="w-8 h-8 rounded-xl mb-3 flex items-center justify-center transition-colors duration-500 flex-shrink-0"
                    >
                      <m.icon style={{ color: m.iconColor }} size={16} className="flex-shrink-0" />
                    </div>
                    <p className={cn("font-bold text-xl transition-all duration-500", isAnalyzing && "opacity-40 blur-[1px]", m.val === null ? "text-[#0F1117]/10" : "text-[#0F1117]")}> 
                      {m.val ?? '0'}
                    </p>
                    <p className="text-[11px] text-[#9CA3AF] font-medium mt-0.5">{m.lbl}</p>
                  </>
                )}
              </Card>
            ))}
          </div>
          {!isStackAnalyzable && !isLoading && stackItems.length > 0 && (
            <p className="px-5 text-[10px] text-[#9CA3AF] mt-2 italic">
              Add at least 2 supplements to see interaction analysis.
            </p>
          )}
        </section>

        <section className="mb-5 px-5 flex-1">
          <div className="flex justify-between mb-2.5">
            <h2 className="text-[#0F1117] font-bold text-base">Your Supplements</h2>
            <button onClick={() => router.push('/add')} className="text-[#7B61FF] text-sm font-bold">Add</button>
          </div>
          <div className="flex flex-col gap-2.5">
            {isLoading ? Array(3).fill(0).map((_, i) => <div key={i} className="h-16 bg-gray-100 animate-pulse rounded-2xl" />) :   
            stackItems.length === 0 ? (
              <div className="flex flex-col items-center gap-3.5 py-9 bg-white rounded-[28px] border border-gray-50 shadow-sm">     
                <div className="w-12 h-12 bg-[#F8F7FF] rounded-2xl flex items-center justify-center">
                  <Plus size={22} className="text-[#7B61FF]/40" />
                </div>
                <div className="text-center px-6">
                  <p className="font-bold text-[#0F1117] text-[15px]">No supplements yet</p>
                  <p className="text-[#9CA3AF] text-[12px] mt-1 leading-relaxed">Add your first supplement to start tracking your daily routine.</p>
                </div>
                <button
                  onClick={() => router.push('/add')}
                  className="bg-[#7B61FF] text-white text-[13px] font-bold rounded-xl px-7 py-2.5 shadow-lg shadow-purple-100 active:scale-[0.97] transition-all"
                >
                  + Add Supplement
                </button>
              </div>
            ) : (
              stackItems.map((item) => {
                const badge = getConflictBadge(item.supplements_master.name)
                return (
                  <motion.div
                    layout
                    key={item.id}
                    onClick={() => { setSelectedItem(item); setSheetOpen(true) }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm cursor-pointer select-none touch-manipulation overflow-hidden"
                    style={{ 
                      WebkitTapHighlightColor: "transparent",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "translateZ(0)"
                    }}
                  >
                    <div className="w-11 h-11 bg-[#EDE9FF] rounded-xl flex items-center justify-center flex-shrink-0">      
                      <Pill className="text-[#7B61FF]" size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#0F1117]">{item.supplements_master.name}</p>
                      <p className="text-xs text-[#9CA3AF] mt-0.5">{item.dosage_mg}mg · {item.timing}</p>
                    </div>
                    {/* Updated severity badge */}
                    <span className={cn("text-[10px] px-2 py-1 rounded-full font-medium transition-all duration-300", isAnalyzing && "opacity-30 blur-[0.5px]", badge.class)}>
                      {badge.label}
                    </span>
                  </motion.div>
                )
              })
            )}
          </div>
        </section>

            {/* SUPPLEMENT DETAIL SHEET */}
            <AnimatePresence>
              {sheetOpen && selectedItem && (
                <>
                  <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: "linear" }}
                  onClick={() => setSheetOpen(false)}
                  className="fixed inset-0 bg-black/40 z-40"
                  style={{ willChange: "opacity" }}
                />

                <motion.div
                  initial={{ y: '100%', opacity: 0.9 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0.9 }}
                  transition={{ type: "spring", damping: 30, stiffness: 350, mass: 0.8 }}
                  onClick={(e) => e.stopPropagation()}
                  className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[32px] z-50 flex flex-col max-h-[85vh] overflow-hidden"
                  style={{ 
                    willChange: "transform, opacity", 
                    overscrollBehaviorY: "contain",
                    transform: "translateZ(0)"
                  }}
                >
                  {/* Subtle Top Accent Glow */}
                  {(() => {
                    const name = selectedItem.supplements_master.name
                    const relevant = conflicts.filter(c => c.supp_a_name === name || c.supp_b_name === name)
                    const statusColor = relevant.some(c => c.severity === 'major') ? 'rgba(239, 68, 68, 0.08)' :
                                      relevant.some(c => c.severity === 'moderate' || c.severity === 'minor') ? 'rgba(245, 158, 11, 0.08)' :
                                      'rgba(34, 197, 94, 0.08)'
                    return <div className="absolute top-0 left-0 right-0 h-24 rounded-t-[32px] pointer-events-none z-0" style={{ background: `linear-gradient(to bottom, ${statusColor}, transparent)` }} />
                  })()}

                  {/* FIXED HEADER */}
                  <div className="pt-6 pb-2 flex-shrink-0 relative z-10">
                    <button 
                      onClick={() => setSheetOpen(false)}
                      className="absolute top-4 right-6 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 active:scale-90 transition-transform select-none touch-manipulation"
                      style={{ WebkitTapHighlightColor: "transparent" }}
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* SCROLLABLE CONTENT */}
                  <div className="flex-1 overflow-y-auto px-6 py-4 pb-10 relative z-10">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 bg-[#EDE9FF] rounded-2xl flex items-center justify-center">
                        <Pill className="text-[#7B61FF]" size={28} />
                      </div>
                      <div>
                        <p className="font-bold text-[#0F1117] text-xl">
                          {selectedItem.supplements_master.name}
                        </p>
                        <p className="text-[#9CA3AF] text-sm font-medium capitalize">
                          {selectedItem.supplements_master.category}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1 mb-8">
                      <div className="flex justify-between items-center py-3.5 border-b border-gray-50">
                        <span className="text-[#4B5563] text-sm font-medium">Dosage</span>
                        <span className="font-semibold text-[#0F1117] text-sm">
                          {selectedItem.dosage_mg}mg
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-3.5 border-b border-gray-50">
                        <span className="text-[#4B5563] text-sm font-medium">Timing</span>
                        <span className="font-semibold text-[#0F1117] text-sm">
                          {selectedItem.timing === 'AM' ? 'Morning' :
                          selectedItem.timing === 'PM' ? 'Evening' :
                          selectedItem.timing === 'both' ? 'Morning & Evening' :
                          'With Food'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-3.5 border-b border-gray-50">
                        <span className="text-[#4B5563] text-sm font-medium">Individual Score</span>
                        <span className="font-semibold text-[#0F1117] text-sm">
                          {(() => {
                            const name = selectedItem.supplements_master.name
                            const suppConflicts = conflicts.filter(c =>
                              c.supp_a_name === name ||
                              c.supp_b_name === name
                            )
                            const deduction = suppConflicts.reduce((acc, c) => {
                              if (c.severity === 'major') return acc + 30
                              if (c.severity === 'moderate') return acc + 15
                              return acc + 5
                            }, 0)
                            return `${Math.max(0, 100 - deduction)}/100`
                          })()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-3.5 border-b border-gray-50">
                        <span className="text-[#4B5563] text-sm font-medium">Conflict Status</span>
                        {(() => {
                          const name = selectedItem.supplements_master.name
                          const relevant = conflicts.filter(c =>
                            c.supp_a_name === name || c.supp_b_name === name
                          )

                          if (relevant.some(c => c.severity === 'major')) {
                            return <span className="bg-[#FEE2E2] text-[#EF4444] text-[11px] font-bold px-3 py-1.5 rounded-full">Conflict</span>
                          }
                          if (relevant.some(c => c.severity === 'moderate' || c.severity === 'minor')) {
                            return <span className="bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold px-3 py-1.5 rounded-full">Watch</span>
                          }
                          return <span className="bg-[#DCFCE7] text-[#16A34A] text-[11px] font-bold px-3 py-1.5 rounded-full">Good Pair</span>
                        })()}
                      </div>
                    </div>

                    <p className="text-[10px] leading-relaxed text-[#9CA3AF] text-center mb-6 px-4">
                      AI-generated guidance. Always consult a healthcare
                      professional before changing your supplement routine.
                    </p>
                  </div>

                  {/* STICKY FOOTER */}
                  <div
                    className="p-6 pt-0 bg-white flex-shrink-0 relative z-10"
                    style={{ paddingBottom: 'calc(32px + env(safe-area-inset-bottom))' }}
                  >
                    <button
                      disabled={isAnalyzing}
                      onClick={async () => {
                        if (isAnalyzing) return
                        setIsRemoving(true)
                        // 1. Optimistic UI update
                        const itemToRemove = selectedItem
                        const previousItems = [...stackItems]
                        setStackItems(stackItems.filter(i => i.id !== itemToRemove.id))
                        setSheetOpen(false)
                        showToast("Removing...", "Updating your stack analysis", "info")

                        try {
                          const { error: deleteError } = await supabase
                            .from('stack_items')
                            .delete()
                            .eq('id', itemToRemove.id)

                          if (deleteError) throw deleteError

                          // 2. Global background analysis or cleanup
                          const currentItems = useAppStore.getState().stackItems
                          if (currentItems.length >= 2) {
                            await refreshEntireStackAnalysis()
                          } else {
                            // Clear analysis if not enough items for interaction
                            useAppStore.setState({ latestAnalysis: null })
                          }

                        } catch (err) {
                          // Rollback on failure
                          setStackItems(previousItems)
                          showToast("Action failed", `Could not remove ${itemToRemove.supplements_master.name}`, "error")
                        } finally {
                          setIsRemoving(false)
                        }
                      }}
                      className={cn(
                        "w-full h-14 bg-red-50 border border-red-100 text-red-500 rounded-2xl font-bold text-sm flex items-center justify-center select-none touch-manipulation active:scale-[0.98] transition-all",
                        isAnalyzing && "opacity-70 cursor-default"
                      )}
                      style={{ WebkitTapHighlightColor: "transparent" }}
                    >
                      {isRemoving ? 'Removing...' : (isAnalyzing ? 'Processing...' : 'Remove from Stack')}
                    </button>
                    <button
                      onClick={() => setSheetOpen(false)}
                      className="w-full h-12 bg-white text-[#6B7280] font-medium text-sm mt-2 active:scale-[0.98] transition-all"   
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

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
      </motion.div>
    </div>
  )
}
