"use client"

import { useState, useEffect } from 'react'
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AlertTriangle, AlertCircle, LayoutDashboard, Plus, BarChart3, Star, Clock, 
  ChevronRight, ShieldCheck, ShieldAlert, Trophy, Zap, X 
} from "lucide-react"
import { cn, getVitaImage } from "@/lib/utils"
import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import NextImage from "next/image"
import ConflictSheet from "@/components/shared/conflict-sheet"
import { ErrorState } from "@/components/shared/error-state"
import { SkeletonCard, SkeletonText } from "@/components/ui/skeleton"
import { useAppStore } from "@/stores/app-store"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import type { ConflictResult } from "@/lib/analysis/engine"

ChartJS.register(ArcElement, Tooltip, Legend)

const getGradeLabel = (grade: string | null) => {
  const map: Record<string, string> = {
    'A+': 'Optimal Stack', 'A': 'Great Stack',
    'B': 'Good Stack', 'C': 'Needs Work',
    'D': 'Review Now', 'F': 'Critical Issues'
  }
  return grade ? map[grade] || 'Good Stack' : 'Not Analyzed'
}

export default function AnalysisPage() {
  const router = useRouter()
  const pathname = usePathname()
  
  const { 
    stackItems, 
    latestAnalysis: analysis, 
    isAnalyzing, 
    isLoadingStack: isLoading,
    loadStackAndAnalysis,
    historyCount
  } = useAppStore()

  // Derived state for current stack context
  const isStackEmpty = stackItems.length === 0
  const result = isStackEmpty ? null : analysis
  const hasPreviousHistory = historyCount > 0

  const [selectedConflict, setSelectedConflict] = useState<ConflictResult | null>(null)
  const [activePairSheet, setActivePairSheet] = useState<'good' | 'watch' | 'conflict' | null>(null)
  useScrollLock(!!activePairSheet || !!selectedConflict)
  const [error, setError] = useState(false)

  useEffect(() => {
    loadStackAndAnalysis().catch(() => {
      setError(true)
    })
  }, [loadStackAndAnalysis])

  if (error) return <div className="max-w-[430px] mx-auto p-5"><ErrorState /></div>

  const allPairs = result?.conflicts || []
  const synergyCount = allPairs.filter(c => c.severity === 'synergy').length
  const watchCount = allPairs.filter(c => c.severity === 'moderate' || c.severity === 'minor').length
  const majorCount = allPairs.filter(c => c.severity === 'major').length
  const totalPairs = synergyCount + watchCount + majorCount

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-[#22C55E]'
    if (score >= 70) return 'bg-[#7B61FF]'
    if (score >= 60) return 'bg-[#F59E0B]'
    return 'bg-[#EF4444]'
  }

  const score = result?.overall_score ?? null
  const grade = result?.grade ?? '?'
  const vitaImage = getVitaImage(score, stackItems.length > 0)

  return (
    <div className="min-h-screen bg-[#F8F7FF] text-[#0F1117] pb-24 flex justify-center font-sans">
      <div className="w-full max-w-[430px] flex flex-col min-h-screen">
        <header className="px-5 pt-12 pb-2 flex justify-between items-center">
          <h1 className="font-bold text-2xl text-[#0F1117]">Analysis</h1>
          {isAnalyzing && (
            <div className="flex items-center gap-2 bg-[#EDE9FF] px-3 py-1 rounded-full">
              <div className="w-1.5 h-1.5 bg-[#7B61FF] rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-[#7B61FF] uppercase tracking-wider">Updating</span>
            </div>
          )}
        </header>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="flex-1 flex flex-col"
        >
          <section className="pt-2 pb-6">
            {isLoading ? (
               <div className="max-w-[430px] mx-auto p-5">
                 <SkeletonText width="w-32" />
                 <SkeletonCard height="h-[200px] mt-4" />
                 <SkeletonCard height="h-[150px] mt-4" />
                 <SkeletonCard height="h-[200px] mt-4" />
               </div>
            ) : !result && !isAnalyzing ? (
              <div className="mx-5 bg-white rounded-[32px] px-6 py-9 shadow-sm border border-gray-50 flex flex-col items-center text-center h-auto min-h-fit">
                <div className="w-16 h-16 bg-[#F5F3FF] rounded-2xl flex items-center justify-center mb-6 flex-shrink-0">
                  <BarChart3 className="text-[#7B61FF]" size={32} />
                </div>
                
                <h2 className="text-xl font-bold text-[#0F1117] mb-3">Your analysis is waiting</h2>
                <p className="text-sm text-[#6B7280] leading-relaxed mb-4 px-2 max-w-[280px]">
                  NutraX generates a complete stack analysis including safety, synergy, balance, and interaction insights.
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

                <div className="w-full grid grid-cols-3 gap-3 mb-6 opacity-40 grayscale-[0.5] scale-[0.95] origin-top pointer-events-none">
                  {[
                    { lbl: 'Safety', val: '82', icon: ShieldCheck, color: '#22C55E', bgColor: '#DCFCE7' },
                    { lbl: 'Synergy', val: '74', icon: Zap, color: '#7B61FF', bgColor: '#EDE9FF' },
                    { lbl: 'Balance', val: '91', icon: BarChart3, color: '#F59E0B', bgColor: '#FEF3C7' }
                  ].map((m, i) => (
                    <div key={i} className="bg-white border border-gray-100 rounded-2xl p-3 text-center shadow-sm">
                      <div style={{ backgroundColor: m.bgColor }} className="w-7 h-7 rounded-lg mx-auto mb-2 flex items-center justify-center">
                        <m.icon style={{ color: m.color }} size={14} />
                      </div>
                      <p className="text-xs font-bold text-[#0F1117]">{m.val}</p>
                      <p className="text-[9px] text-[#9CA3AF] font-medium mt-0.5">{m.lbl}</p>
                    </div>
                  ))}
                </div>

                <div className="w-full mt-auto">
                  <button 
                    onClick={() => router.push('/home')} 
                    className="w-full bg-[#7B61FF] text-white font-bold py-4 rounded-2xl shadow-lg shadow-purple-100 active:scale-[0.98] transition-all flex items-center justify-center"
                  >
                    Build My Stack
                  </button>
                </div>
              </div>
            ) : (
              <div className={cn("mx-5 mb-6 bg-gradient-to-br from-[#7B61FF] to-[#4528D6] rounded-3xl pt-6 px-6 pb-5 relative overflow-hidden shadow-lg shadow-purple-200 transition-opacity duration-500", isAnalyzing && "opacity-80")}>
                {/* Background Glows */}
                <div className="absolute inset-0 overflow-hidden z-0">
                  <div className="absolute w-[200px] h-[200px] bg-white/5 rounded-full -top-10 -right-10" />
                  <div className="absolute w-[150px] h-[150px] bg-white/5 rounded-full -bottom-10 -left-10" />
                </div>

                {/* Main Content */}
                <div className="relative z-10 text-white">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <p className="font-bold text-lg">NutraX</p>
                      <p className="text-white/60 text-xs">Stack Score Card</p>
                    </div>
                    <Trophy className="text-white/80" size={24} />
                  </div>

                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-1 flex flex-col items-center">
                      <svg className="w-[110px] h-[110px]" viewBox="0 0 180 180">
                        <path d="M 20 140 A 75 75 0 1 1 160 140" stroke="white" strokeWidth="18" fill="none" strokeLinecap="round" strokeOpacity="0.3" />
                        <path d="M 20 140 A 75 75 0 1 1 160 140" stroke="white" strokeWidth="18" fill="none" strokeLinecap="round" strokeDasharray="330" strokeDashoffset={82 + ((100 - (score ?? 0)) * 2.48)} className="drop-shadow-lg transition-all duration-1000" />
                        <text x="90" y="115" textAnchor="middle" fill="white" fontSize="42" fontWeight="bold" className="transition-all duration-500">{score ?? 0}</text>
                        <text x="90" y="140" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="14">/100</text>
                      </svg>
                      <div className="bg-white/20 rounded-xl px-3 py-1 mt-2 font-bold text-sm text-white whitespace-nowrap">
                        {grade} — {getGradeLabel(grade)}
                      </div>
                    </div>
                    <div className="flex-shrink-0 -mt-6 -mr-2 w-[140px] h-[170px] flex items-center justify-center transition-all duration-500">
                      <NextImage
                        src={vitaImage}
                        width={140}
                        height={170}
                        style={{ objectFit: 'contain', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.15))' }}
                        alt="Vita mascot"
                        priority
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      {l:'Safety', v:result?.safety_score || 0, border:'rgba(255,255,255,0.3)'},
                      {l:'Synergy', v:result?.synergy_score || 0, border:'rgba(255,255,255,0.3)'},
                      {l:'Balance', v:result?.balance_score || 0, border:'rgba(255,255,255,0.3)'}
                    ].map((s, i) => (
                      <div
                        key={i}
                        className="bg-white/10 rounded-xl p-2 text-center border transition-all duration-500"
                        style={{ borderColor: s.border }}
                      >
                        <p className="font-bold text-base text-white">{s.v}</p>
                        <p className="text-[9px] uppercase tracking-wide text-white/60">{s.l}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-[10px] text-white/50 mb-2">My Stack</p>
                  <div className="flex flex-wrap gap-1.5">
                    {stackItems.slice(0, 4).map((item, i) => (
                      <span key={i} className="bg-white/15 rounded-full px-3 py-1 text-[11px] text-white font-medium">
                        {item.supplements_master.name}
                      </span>
                    ))}
                    {stackItems.length > 4 && (
                      <span className="bg-white/15 rounded-full px-3 py-1 text-[11px] text-white font-medium">
                        +{stackItems.length - 4}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          }
          </section>

          {result && (
            <div className="px-5 space-y-4">
              <section className="bg-white rounded-3xl p-5 shadow-sm">
                <h2 className="text-[#0F1117] font-semibold mb-4">My Stack Scores</h2>
                {[ { label: 'Safety', score: result.safety_score }, { label: 'Synergy', score: result.synergy_score }, { label: 'Balance', score: result.balance_score } ].map((r) => (
                  <div key={r.label} className="mb-4 last:mb-0">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-[#6B7280]">{r.label}</span>
                      <span className="text-sm font-semibold text-[#0F1117]">{r.score}/100</span>
                    </div>
                    <div className="w-full h-2 bg-[#F3F4F6] rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all duration-1000", getScoreColor(r.score))} style={{ width: `${r.score}%` }} />
                    </div>
                  </div>
                ))}
              </section>

              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-semibold text-[#0F1117]">Conflicts Detected</h2>
                  <span className="text-xs bg-[#FEE2E2] text-[#EF4444] px-2 py-1 rounded-full font-medium">
                      {result.conflicts.filter(c => c.severity !== 'synergy').length} found
                  </span>
                </div>
                
                {result.conflicts.filter(c => c.severity !== 'synergy').length > 0 ? (
                  result.conflicts
                    .filter(c => c.severity !== 'synergy')
                    .map((c) => {
                      const iconMap = { major: AlertTriangle, moderate: AlertCircle, minor: AlertCircle }
                      const colorMap = {
                        major: 'bg-[#FEE2E2] text-[#991B1B]',
                        moderate: 'bg-[#FEF3C7] text-[#92400E]',
                        minor: 'bg-[#FEF3C7] text-[#92400E]'
                      }
                      const Icon = iconMap[c.severity as keyof typeof iconMap] || AlertCircle
                      return (
                        <motion.div 
                          key={`${c.supp_a_id}-${c.supp_b_id}-${c.severity}`} 
                          onClick={() => setSelectedConflict(c)} 
                          whileTap={{ scale: 0.98 }}
                          className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm cursor-pointer mb-2 select-none touch-manipulation overflow-hidden"
                          style={{ 
                            WebkitTapHighlightColor: "transparent",
                            WebkitBackfaceVisibility: "hidden",
                            transform: "translateZ(0)"
                          }}
                        >
                          <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0", c.severity === 'major' ? 'bg-[#FEE2E2]' : 'bg-[#FEF3C7]')}>
                            <Icon className={c.severity === 'major' ? 'text-[#EF4444]' : 'text-[#92400E]'} size={20} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-[#0F1117]">{c.supp_a_name} + {c.supp_b_name}</p>
                            <p className="text-xs text-[#9CA3AF] mt-0.5 capitalize">{c.severity} conflict</p>
                          </div>
                          <span className={cn("text-[10px] px-2 py-1 rounded-full font-medium", colorMap[c.severity as keyof typeof colorMap] || 'bg-gray-100')}>
                            {c.severity === 'major' ? 'Conflict' : 'Watch'}
                          </span>
                        </motion.div>
                      )
                    })
                ) : (
                  <p className="text-sm text-[#6B7280]">No conflicts found.</p>
                )}              </div>

              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <h2 className="font-semibold text-[#0F1117] mb-4">Per Supplement Score</h2>
                {stackItems.map((item) => {
                  const name = item.supplements_master.name
                  const relevantInteractions = result.conflicts.filter(c => c.supp_a_name === name || c.supp_b_name === name)
                  
                  // Only deduct points for actual conflicts, not synergies
                  const indivDeduction = relevantInteractions.reduce((acc, c) => {
                    if (c.severity === 'major') return acc + 30
                    if (c.severity === 'moderate') return acc + 15
                    if (c.severity === 'minor') return acc + 5
                    return acc // synergy = 0 deduction
                  }, 0)
                  
                  const indivScore = Math.max(0, 100 - indivDeduction)
                  const barColor = indivScore >= 90 ? '#22C55E' : indivScore >= 70 ? '#7B61FF' : indivScore >= 60 ? '#F59E0B' : '#EF4444'
                  
                  const shortName = name.length > 10 ? name.substring(0, 8) + '...' : name

                  return (
                    <div key={item.id} className="mb-3 last:mb-0">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-[#374151]">{shortName}</span>
                        <span className="text-sm font-semibold text-[#0F1117]">{indivScore}</span>
                      </div>
                      <div className="w-full h-2 bg-[#F3F4F6] rounded-full">
                        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${indivScore}%`, backgroundColor: barColor }} />
                      </div>
                    </div>
                  )
                })}
              </div>

              <section className="bg-white rounded-3xl p-5 shadow-sm">
                <h2 className="text-[#0F1117] font-semibold mb-4">Pair Distribution</h2>
                <div className="flex items-center gap-6">
                  <div className="w-[100px] h-[100px] flex-shrink-0 relative">
                    <Doughnut data={{
                      labels: ['Good', 'Watch', 'Conflicts'].filter((_, i) => [synergyCount, watchCount, majorCount][i] > 0),
                      datasets: [{
                        data: [synergyCount, watchCount, majorCount].filter(val => val > 0),
                        backgroundColor: ['#22C55E', '#F59E0B', '#EF4444'].filter((_, i) => [synergyCount, watchCount, majorCount][i] > 0),
                        borderWidth: 0,
                      }]
                    }} options={{ cutout: '70%', plugins: { legend: { display: false } } }} />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-bold text-xl text-[#0F1117]">{totalPairs}</span>
                      <span className="text-[10px] text-[#9CA3AF]">Pairs</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-1">
                    <motion.div 
                      whileHover={{ scale: 1.01 }} 
                      whileTap={{ scale: 0.98 }} 
                      onClick={() => setActivePairSheet('good')} 
                      className="flex items-center justify-between bg-[#F0FDF4]/50 rounded-2xl px-4 py-3 cursor-pointer border border-[#DCFCE7]/50 select-none touch-manipulation overflow-hidden"
                      style={{ 
                        WebkitTapHighlightColor: "transparent",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0)"
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#22C55E] flex-shrink-0"/>
                        <p className="text-sm font-medium text-[#0F1117]">Good Pairs</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-[#16A34A] text-sm">{synergyCount}</p>
                        <ChevronRight size={16} className="text-[#16A34A] opacity-70"/>
                      </div>
                    </motion.div>

                    <motion.div 
                      whileHover={{ scale: 1.01 }} 
                      whileTap={{ scale: 0.98 }} 
                      onClick={() => setActivePairSheet('watch')} 
                      className="flex items-center justify-between bg-[#FFFBEB]/50 rounded-2xl px-4 py-3 cursor-pointer border border-[#FEF3C7]/50 select-none touch-manipulation overflow-hidden"
                      style={{ 
                        WebkitTapHighlightColor: "transparent",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0)"
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#F59E0B] flex-shrink-0"/>
                        <p className="text-sm font-medium text-[#0F1117]">Watch Pairs</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-[#92400E] text-sm">{watchCount}</p>
                        <ChevronRight size={16} className="text-[#92400E] opacity-70"/>
                      </div>
                    </motion.div>

                    <motion.div 
                      whileHover={{ scale: 1.01 }} 
                      whileTap={{ scale: 0.98 }} 
                      onClick={() => setActivePairSheet('conflict')} 
                      className="flex items-center justify-between bg-[#FEF2F2]/50 rounded-2xl px-4 py-3 cursor-pointer border border-[#FEE2E2]/50 select-none touch-manipulation overflow-hidden"
                      style={{ 
                        WebkitTapHighlightColor: "transparent",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0)"
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#EF4444] flex-shrink-0"/>
                        <p className="text-sm font-medium text-[#0F1117]">Conflicts</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-[#991B1B] text-sm">{majorCount}</p>
                        <ChevronRight size={16} className="text-[#991B1B] opacity-70"/>
                      </div>
                    </motion.div>
                  </div>              </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <p className="text-xs text-[#9CA3AF]">Total pairs analyzed</p>
                  <p className="text-sm font-bold text-[#0F1117]">{totalPairs} pairs</p>
                </div>
              </section>
            </div>
          )}
        </motion.div>

        <AnimatePresence>
          {activePairSheet && (
            <>
              <motion.div
                key="pair-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActivePairSheet(null)}
                className="fixed inset-0 bg-black/40 z-[60]"
              />
              <motion.div
                initial={{ y: '100%', opacity: 0.9 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0.9 }}
                transition={{ type: 'spring', damping: 30, stiffness: 350, mass: 0.8 }}
                className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[32px] z-[70] flex flex-col max-h-[85vh] overflow-hidden"
                style={{ 
                  willChange: "transform, opacity", 
                  overscrollBehaviorY: 'contain',
                  transform: "translateZ(0)"
                }}
              >
              {/* FIXED HEADER */}
              <div className="pt-6 pb-2 flex-shrink-0 relative">
                <button 
                  onClick={() => setActivePairSheet(null)}
                  className="absolute top-4 right-6 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 active:scale-90 transition-transform select-none touch-manipulation"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* SCROLLABLE CONTENT */}
              <div className="flex-1 overflow-y-auto px-6 py-4 pb-10">
                {activePairSheet === 'good' && (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-11 h-11 bg-[#DCFCE7] rounded-xl flex items-center justify-center">
                        <ShieldCheck className="text-[#16A34A]" size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-[#0F1117] text-lg">Good Pairs</p>
                        <p className="text-xs text-[#6B7280]">These work better together</p>
                      </div>
                    </div>
                    {allPairs
                      .filter(c => c.severity === 'synergy')
                      .map((c) => (
                        <div key={`${c.supp_a_id}-${c.supp_b_id}-${c.severity}`} className="bg-[#F8FDF9] border border-[#DCFCE7]/50 rounded-2xl p-4 mb-3 flex items-center justify-between">
                          <p className="font-semibold text-[#0F1117] text-sm">{c.supp_a_name} + {c.supp_b_name}</p>
                          <span className="bg-[#DCFCE7] text-[#16A34A] text-[10px] px-2.5 py-1 rounded-full font-semibold">Synergy</span>
                        </div>
                      ))}
                  </>
                )}

                {activePairSheet === 'watch' && (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-11 h-11 bg-[#FEF3C7] rounded-xl flex items-center justify-center">
                        <AlertCircle className="text-[#92400E]" size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-[#0F1117] text-lg">Watch Pairs</p>
                        <p className="text-xs text-[#6B7280]">Take these at different times</p>
                      </div>
                    </div>
                    {allPairs
                      .filter(c => c.severity === 'moderate' || c.severity === 'minor')
                      .map((c) => (
                        <div key={`${c.supp_a_id}-${c.supp_b_id}-${c.severity}`} className="bg-[#FFFDF6] border border-[#FEF3C7]/50 rounded-2xl p-4 mb-3 flex items-center justify-between">
                          <p className="font-semibold text-[#0F1117] text-sm">{c.supp_a_name} + {c.supp_b_name}</p>
                          <span className="bg-[#FEF3C7] text-[#92400E] text-[10px] px-2.5 py-1 rounded-full font-semibold capitalize">
                            {c.severity}
                          </span>
                        </div>
                      ))}
                  </>
                )}

                {activePairSheet === 'conflict' && (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-11 h-11 bg-[#FEE2E2] rounded-xl flex items-center justify-center">
                        <ShieldAlert className="text-[#EF4444]" size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-[#0F1117] text-lg">Conflicts</p>
                        <p className="text-xs text-[#6B7280]">Avoid taking these together</p>
                      </div>
                    </div>
                    {allPairs
                      .filter(c => c.severity === 'major')
                      .map((c) => (
                        <div key={`${c.supp_a_id}-${c.supp_b_id}-${c.severity}`} className="bg-[#FDF2F2] border border-[#FEE2E2]/50 rounded-2xl p-4 mb-3 flex items-center justify-between">
                          <p className="font-semibold text-[#0F1117] text-sm">{c.supp_a_name} + {c.supp_b_name}</p>
                          <span className="bg-[#FEE2E2] text-[#991B1B] text-[10px] px-2.5 py-1 rounded-full font-semibold">Conflict</span>
                        </div>
                      ))}
                  </>
                )}
              </div>

              {/* STICKY FOOTER */}
              <div 
                className="p-6 pt-2 bg-white flex-shrink-0"
                style={{ paddingBottom: 'calc(32px + env(safe-area-inset-bottom))' }}
              >
                <motion.button 
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActivePairSheet(null)} 
                  className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold text-sm shadow-lg shadow-purple-200 active:scale-[0.98] transition-all overflow-hidden"
                  style={{ 
                    WebkitTapHighlightColor: "transparent",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "translateZ(0)"
                  }}
                >
                  Got it
                </motion.button>
              </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
        {selectedConflict && (
          <ConflictSheet conflict={selectedConflict} onClose={() => setSelectedConflict(null)} />
        )}

        <nav className="fixed bottom-0 w-full max-w-[430px] bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-4 py-3 flex justify-around items-center z-50" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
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
                  className={cn("flex flex-col items-center gap-1 transition-colors", isActive ? 'text-[#7B61FF]' : 'text-[#9CA3AF]')}
                >
                  {tab.special ? (
                    <motion.div 
                      whileTap={{ scale: 0.95 }}
                      className="w-14 h-14 bg-[#7B61FF] rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform"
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
    </div>
  )
}
