"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { 
  LayoutDashboard, 
  Plus, 
  BarChart3, 
  Star, 
  Clock,
  ArrowUp,
  ArrowDown,
  Minus,
  X,
  History,
  Check,
  AlertCircle
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { ScoreTrendChart } from "@/components/shared/score-trend-chart"
import { Card } from "@/components/ui/card"
import { cn, getVitaImage, withTimeout } from "@/lib/utils"
import { Toast, ToastType } from "@/components/shared/toast"
import { SkeletonCard, SkeletonText } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog"

export default function HistoryPage() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = useMemo(() => createClient(), [])
  const [analyses, setAnalyses] = useState<any[]>([])
  const [range, setRange] = useState<'7d' | '30d'>('30d')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<any>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  useScrollLock(!!selectedRecord || showDeleteConfirm)
  const [conflicts, setConflicts] = useState<any[]>([])
  const [isConflictsLoading, setIsConflictsLoading] = useState(false)
  const [toast, setToast] = useState<{title: string, subtitle?: string, type: ToastType} | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const loadHistory = useCallback(async () => {
    // Only show loading if history is currently empty
    if (analyses.length === 0) {
      setIsLoading(true)
    }
    setError(false)
    try {
      const { data: { user } } = await withTimeout(supabase.auth.getUser())
      if (!user) { if (mounted) router.push('/sign-in'); return }

      const analysesQuery = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const { data, error } = await withTimeout(Promise.resolve(analysesQuery));

      if (error) throw error
      setAnalyses(data || [])
    } catch (err: any) {
      if (analyses.length === 0) {
        setError(true)
      } else {
        showToast("Sync failed", err.message || "Please check your connection", "error")
      }
    } finally {
      setIsLoading(false)
    }
  }, [supabase, router, mounted, analyses.length])

  useEffect(() => {
    if (mounted) loadHistory()
  }, [loadHistory, mounted])

  const showToast = (title: string, subtitle?: string, type: ToastType = 'success') => {
    setToast({ title, subtitle, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleDelete = async () => {
    if (!selectedRecord) return
    
    // Store previous state for rollback
    const previousAnalyses = [...analyses]
    const recordToDelete = selectedRecord
    
    // Optimistic Update
    setAnalyses(prev => prev.filter(a => a.id !== recordToDelete.id))
    setSelectedRecord(null)
    setShowDeleteConfirm(false)
    showToast("Deleting record...", "Cleaning up data", "info")

    try {
      await withTimeout(Promise.all([
        supabase.from('analysis_conflicts').delete().eq('analysis_id', recordToDelete.id),
        supabase.from('analyses').delete().eq('id', recordToDelete.id)
      ]))
      showToast("Record deleted", "The analysis has been removed")
    } catch (err: any) {
      // Rollback
      setAnalyses(previousAnalyses)
      showToast("Unable to Save Changes", "Please check your connection and try again.", "error")
    }
  }

  const latestScore = analyses[0]?.overall_score || 0
  const latest = analyses[0]
  const prev = analyses[1]
  const diff = latest && prev ? (latest.overall_score - prev.overall_score) : 0
  
  const getAverageScore = () => {
    if (analyses.length === 0) return 0
    const sum = analyses.reduce((acc, a) => acc + a.overall_score, 0)
    return Math.round(sum / analyses.length)
  }

  const getTrend = (current: number, prev: number | undefined) => {
    if (prev === undefined) return '→'
    if (current > prev) return '↑'
    if (current < prev) return '↓'
    return '→'
  }

  const fetchConflicts = async (analysisId: string) => {
    setIsConflictsLoading(true)
    try {
      const conflictsQuery = await supabase
          .from('analysis_conflicts')
          .select(`severity, ai_explanation, what_to_do, supp_a:supp_a_id(id, name), supp_b:supp_b_id(id, name)`)
          .eq('analysis_id', analysisId);

      const { data } = await withTimeout(Promise.resolve(conflictsQuery));
      setConflicts(data || [])
    } catch (err) {
      // Error handled silently for interaction snapshot
    } finally {
      setIsConflictsLoading(false)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const filteredAnalyses = analyses.filter(a => {
    const days = range === '30d' ? 30 : 7
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)
    return new Date(a.created_at) >= cutoff
  })

  const chartData = [...filteredAnalyses].reverse().map(a => ({
    date: a.created_at,
    score: a.overall_score
  }))

  if (error) return <ErrorState />

  if (isLoading || !mounted) {
    return (
      <div className="max-w-[430px] mx-auto p-5">
        <SkeletonCard height="h-[200px]" />
        <SkeletonCard height="h-24 mt-4" />
        <SkeletonText width="w-40 mt-6" />
        <SkeletonCard height="h-16 mt-3" />
        <SkeletonCard height="h-16 mt-3" />
        <SkeletonCard height="h-16 mt-3" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] flex justify-center">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
            <Toast title={toast.title} subtitle={toast.subtitle} type={toast.type} />
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="w-full max-w-[430px] mx-auto pb-28"
      >
        {/* HEADER */}
        <header className="px-5 pt-12 pb-4">
          <h1 className="font-bold text-2xl text-[#0F1117]">History</h1>
        </header>

        {analyses.length === 0 && !isLoading ? (
          <div className="mx-5 mt-10 bg-white rounded-3xl p-10 text-center shadow-sm flex flex-col items-center border border-gray-100">
            <div className="w-20 h-20 bg-[#F8F7FF] rounded-full flex items-center justify-center mb-6">
              <History size={40} className="text-[#7B61FF]/20" />
            </div>
            <h2 className="text-xl font-bold text-[#0F1117] mb-2">No analysis history yet</h2>
            <p className="text-[#6B7280] text-sm leading-relaxed">Your stack scores will appear here over time as you analyze your supplement stacks.</p>
            <motion.button 
              onClick={() => router.push('/home')}
              whileTap={{ scale: 0.98 }}
              className="mt-8 bg-[#7B61FF] text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-purple-100 active:scale-95 transition-transform overflow-hidden"
              style={{ 
                WebkitTapHighlightColor: "transparent",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(0)"
              }}
            >
              Start First Analysis
            </motion.button>
          </div>
        ) : (
          <>
            {/* TREND SUMMARY */}
            <div className="mx-5 mb-6">
              <Card className="p-5 rounded-3xl border-none shadow-sm bg-white overflow-hidden relative">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-[#6B7280] text-[10px] font-bold uppercase tracking-widest mb-1">Overall Trend</p>
                    <div className="flex items-center gap-2">
                      <h2 className="text-3xl font-bold text-[#0F1117]">{latestScore}</h2>
                      {analyses.length > 1 && (
                        <div className={cn(
                          "flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-bold",
                          diff > 0 ? 'bg-green-100 text-green-600' : diff < 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                        )}>
                          {diff > 0 ? <ArrowUp size={12} /> : diff < 0 ? <ArrowDown size={12} /> : <Minus size={12} />}
                          {Math.abs(diff)}
                        </div>
                      )}
                    </div>
                    <p className="text-[10px] text-[#9CA3AF] mt-1 font-medium">Avg Score: {getAverageScore()}</p>
                  </div>
                  <div className="flex bg-[#F8F7FF] rounded-lg p-0.5 border border-gray-100">
                    {['30d', '7d'].map((r) => (
                        <motion.button 
                          key={r} 
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setRange(r as any)} 
                          className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${range === r ? 'bg-[#7B61FF] text-white shadow-sm' : 'text-[#9CA3AF]'}`}
                        >
                            {r === '30d' ? '30 Days' : '7 Days'}
                        </motion.button>
                    ))}
                  </div>
                </div>
                
                <div className="h-[160px] w-full mt-2">
                  <ScoreTrendChart data={chartData} range={range} />
                </div>
              </Card>
            </div>

            {/* PREVIOUS SCORES SECTION */}
            <div className="px-5 mb-4 flex justify-between items-center">
              <h2 className="font-bold text-[#0F1117] text-base">Previous Scores</h2>
              <span className="text-[#9CA3AF] text-[11px] font-medium">{analyses.length} records</span>
            </div>

            <div className="px-5 flex flex-col gap-3">
              {analyses.map((record, idx) => {
                const next = analyses[idx + 1]
                const trend = next ? getTrend(record.overall_score, next.overall_score) : '→'
                return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      whileTap={{ scale: 0.98 }}
                      transition={{ delay: idx * 0.05 }}
                      key={record.id} 
                      onClick={() => { setSelectedRecord(record); fetchConflicts(record.id); }}
                      className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50 flex items-center justify-between cursor-pointer active:bg-gray-50 transition-colors select-none touch-manipulation overflow-hidden"
                      style={{ 
                        WebkitTapHighlightColor: "transparent",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0)"
                      }}
                    >
                        <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm",
                              record.overall_score >= 90 ? 'bg-[#DCFCE7] text-[#16A34A]' : 
                              record.overall_score >= 75 ? 'bg-[#EDE9FF] text-[#7B61FF]' : 
                              record.overall_score >= 60 ? 'bg-[#FEF3C7] text-[#92400E]' : 
                              'bg-[#FEE2E2] text-[#EF4444]'
                            )}>
                                {record.grade}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-[#0F1117]">
                                  {record.overall_score} Points 
                                  <span className={cn("ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded", trend === '↑' ? 'text-green-500 bg-green-50' : trend === '↓' ? 'text-red-500 bg-red-50' : 'text-gray-400 bg-gray-50')}>
                                    {trend}
                                  </span>
                                </p>
                                <p className="text-[11px] text-[#9CA3AF] font-medium mt-0.5">{formatDate(record.created_at)}</p>
                            </div>
                        </div>
                        <div className="text-[#7B61FF] bg-[#EDE9FF] p-2 rounded-xl">
                          <BarChart3 size={18} />
                        </div>
                    </motion.div>
                )
              })}
            </div>
          </>
        )}

        {/* BOTTOM SHEET */}
        <AnimatePresence>
            {selectedRecord && (
                <div className="fixed inset-0 z-[100]">
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }} 
                      transition={{ duration: 0.2, ease: "linear" }}
                      onClick={() => setSelectedRecord(null)} 
                      className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
                      style={{ willChange: "opacity" }}
                    />
                    <motion.div 
                      initial={{ y: '100%', opacity: 0.9 }} 
                      animate={{ y: 0, opacity: 1 }} 
                      exit={{ y: '100%', opacity: 0.9 }} 
                      transition={{ type: "spring", damping: 30, stiffness: 350, mass: 0.8 }}
                      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[40px] z-50 flex flex-col max-h-[85vh] overflow-hidden shadow-2xl"
                      style={{ 
                        willChange: "transform, opacity", 
                        overscrollBehaviorY: 'contain',
                        transform: "translateZ(0)"
                      }}
                    >
                        {/* FIXED HEADER */}
                        <div className="pt-6 pb-2 flex-shrink-0 bg-white">
                          <div className="flex justify-between items-center px-6">
                              <div>
                                <h2 className="text-xl font-bold text-[#0F1117]">Analysis Report</h2>
                                <p className="text-xs text-[#9CA3AF] font-medium mt-0.5">{formatDate(selectedRecord.created_at)}</p>
                              </div>
                              <button 
                                onClick={() => setSelectedRecord(null)} 
                                className="w-12 h-12 -mr-2 rounded-full bg-[#F8F7FF] flex items-center justify-center text-gray-400 active:scale-90 transition-transform select-none touch-manipulation"
                                style={{ WebkitTapHighlightColor: "transparent" }}
                              >
                                <X size={20} />
                              </button>
                          </div>
                        </div>

                        {/* SCROLLABLE CONTENT */}
                        <div className="flex-1 overflow-y-auto px-6 pt-2 pb-6">
                          {/* SCORE ROW */}
                          <div className="bg-gradient-to-br from-[#7B61FF] to-[#5B3DF1] rounded-3xl p-6 mb-6 flex justify-between items-center text-white shadow-lg shadow-purple-100">
                              <div className="flex flex-col">
                                <span className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Stack Score</span>
                                <span className="font-bold text-3xl">{selectedRecord.overall_score}<span className="text-lg opacity-50">/100</span></span>
                              </div>
                              <div className="flex flex-col items-end">
                                <span className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Grade</span>
                                <span className="font-bold text-3xl">{selectedRecord.grade}</span>
                              </div>
                          </div>

                          <div className="grid grid-cols-3 gap-3 mb-6">
                            {[
                              { label: 'Safety', val: selectedRecord.safety_score, color: '#22C55E' },
                              { label: 'Synergy', val: selectedRecord.synergy_score, color: '#7B61FF' },
                              { label: 'Balance', val: selectedRecord.balance_score, color: '#F59E0B' }
                            ].map((s, i) => (
                              <div key={i} className="bg-white border border-gray-100 rounded-2xl p-3 text-center shadow-sm">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{s.label}</p>
                                <p className="text-sm font-bold text-gray-800">{s.val}%</p>
                              </div>
                            ))}
                          </div>

                          {/* CONFLICTS */}
                          <div className="mb-4">
                            <h3 className="font-bold text-[#0F1117] text-sm mb-3 flex items-center gap-2">
                              <History size={16} className="text-[#7B61FF]" />
                              Interaction Snapshot
                            </h3>
                            {isConflictsLoading ? (
                              <div className="flex flex-col gap-2">
                                <div className="h-14 bg-gray-50 animate-pulse rounded-2xl" />
                                <div className="h-14 bg-gray-50 animate-pulse rounded-2xl" />
                              </div>
                            ) : conflicts.length === 0 ? (
                              <div className="bg-green-50 text-green-600 text-xs font-medium rounded-2xl px-5 py-3 flex items-center gap-3">
                                <span className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                  <Check size={14} className="text-green-600" />
                                </span> 
                                Your supplements were working well together.
                              </div>
                            ) : (
                              <div className="flex flex-col gap-2">
                                {conflicts.map((c, i) => (
                                  <div key={i} className={cn(
                                    "p-3 rounded-2xl border-l-4 flex items-start gap-3 shadow-sm",
                                    c.severity === 'major' ? "bg-red-50 border-red-200 border-l-red-500" : 
                                    c.severity === 'synergy' ? "bg-green-50 border-green-200 border-l-green-500" :
                                    "bg-orange-50 border-orange-200 border-l-orange-500"
                                  )}>
                                    <div className={cn(
                                      "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                                      c.severity === 'major' ? "bg-red-100 text-red-600" : 
                                      c.severity === 'synergy' ? "bg-green-100 text-green-600" :
                                      "bg-orange-100 text-orange-600"
                                    )}>
                                      {c.severity === 'major' ? <X size={14} /> : <Clock size={14} />}
                                    </div>
                                    <div>
                                      <p className="text-[11px] font-bold text-gray-900">{c.supp_a.name} + {c.supp_b.name}</p>
                                      <p className="text-[10px] text-gray-600 mt-0.5 leading-relaxed">{c.ai_explanation}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <p className="text-[10px] text-[#9CA3AF] text-center mt-6 px-4 font-medium italic">
                            Report snapshot based on your stack composition on {formatDate(selectedRecord.created_at)}.
                          </p>
                        </div>

                        {/* STICKY FOOTER */}
                        <div 
                          className="p-6 pt-3 bg-white/80 backdrop-blur-md border-t border-gray-100 flex-shrink-0"
                          style={{ paddingBottom: 'calc(32px + env(safe-area-inset-bottom))' }}
                        >
                            <button onClick={() => { setSelectedRecord(null); router.push('/analysis'); }} className="w-full h-14 rounded-2xl bg-[#7B61FF] text-white font-bold text-sm shadow-lg shadow-purple-200 active:scale-[0.98] transition-all">
                                Re-analyze current stack
                            </button>
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="w-full h-12 text-red-500 font-bold text-[11px] uppercase tracking-wider mt-1 hover:bg-red-50 rounded-xl transition-colors"
                            >
                                Delete Record
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>

        <ConfirmationDialog 
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
          isLoading={isDeleting}
          isDestructive={true}
          title="Delete Analysis?"
          description="This will permanently remove this analysis from your history. This action cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
        />
        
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
                  className={`flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-[#7B61FF]' : 'text-[#9CA3AF]'}`}
                >
                  <motion.div
                    whileTap={{ scale: 0.98 }}
                    className="flex flex-col items-center gap-1"
                  >
                    {tab.special ? (
                      <div className="w-14 h-14 bg-[#7B61FF] rounded-full shadow-lg flex items-center justify-center transition-transform">
                        <Plus size={24} color="white" />
                      </div>
                    ) : (
                      <>
                        <tab.icon size={22} />
                        <span className="text-[10px] font-medium">{tab.label}</span>
                      </>
                    )}
                  </motion.div>
                  {isActive && <div className="w-1 h-1 rounded-full bg-[#7B61FF] mt-0.5" />}
                </Link>
              )
            })}
        </nav>
      </motion.div>
    </div>
  )
}
