"use client"

import React, { useState, useEffect, useMemo, useCallback, memo } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ChevronLeft, 
  Search, 
  Pill, 
  ChevronRight, 
  Plus, 
  X, 
  Check, 
  Star,
  LayoutDashboard,
  BarChart3,
  Clock,
  Loader2
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { PostgrestError, PostgrestSingleResponse } from "@supabase/supabase-js"
import { cn, withTimeout } from "@/lib/utils"
import { Toast, ToastType } from "@/components/shared/toast"
import { useAppStore } from "@/stores/app-store"
import { useScrollLock } from "@/hooks/use-scroll-lock"

const categories = ['All', 'Vitamin', 'Mineral', 'Herb', 'Omega', 'Protein', 'Probiotic', 'Amino']

type Supplement = {
  id: string
  name: string
  category: string
  max_safe_dose_mg: number
}

// 1. Memoized HighlightMatch for performance
const HighlightMatch = memo(({ text, query }: { text: string, query: string }) => {
  if (!query.trim()) return <span>{text}</span>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <span>{text}</span>
  return (
    <span>
      {text.slice(0, idx)}
      <span className="text-[#7B61FF] font-bold">
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </span>
  )
})
HighlightMatch.displayName = 'HighlightMatch'

// 2. Memoized Supplement Item to prevent re-renders while typing
const SupplementItem = memo(({ 
  s, 
  query, 
  isAdded, 
  onClick 
}: { 
  s: Supplement, 
  query: string, 
  isAdded: boolean, 
  onClick: (s: Supplement) => void 
}) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.15 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(s)}
      className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm cursor-pointer active:bg-gray-50 transition-colors overflow-hidden"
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
        <p className="font-medium text-sm text-[#0F1117]">
          <HighlightMatch text={s.name} query={query} />
        </p>
        <p className="text-xs text-[#9CA3AF] mt-0.5">{s.category ? (s.category.charAt(0).toUpperCase() + s.category.slice(1)) : 'General'} · {s.max_safe_dose_mg ?? 0}mg</p>
      </div>
      {isAdded ? <span className="text-[10px] px-2 py-1 bg-green-100 text-green-600 rounded-full font-medium">Added ✓</span> : <ChevronRight className="text-[#D1D5DB]" size={16} />}
    </motion.div>
  )
})
SupplementItem.displayName = 'SupplementItem'

export default function AddPage() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = useMemo(() => createClient(), [])
  
  const { 
    stackItems, 
    addStackItem,
    updateStackItem,
  } = useAppStore()

  const [supplements, setSupplements] = useState<Supplement[]>([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  // 1. Debounce search query to decouple typing from filtering
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 150)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // 2. Memoize filtered list to prevent expensive recalculations on every render
  const filtered = useMemo(() => {
    let results = supplements

    if (!debouncedQuery.trim()) {
      if (activeCategory !== 'All') {
        results = results.filter(s => s.category.toLowerCase() === activeCategory.toLowerCase())
      }
    } else {
      const q = debouncedQuery.toLowerCase()
      const startMatches = results.filter(s => s.name.toLowerCase().startsWith(q))
      const containsMatches = results.filter(s => !s.name.toLowerCase().startsWith(q) && s.name.toLowerCase().includes(q))
      results = [...startMatches, ...containsMatches]
    }

    return results
  }, [supplements, activeCategory, debouncedQuery])

  const [isLoading, setIsLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [selectedSupp, setSelectedSupp] = useState<Supplement | null>(null)
  const [stackId, setStackId] = useState<string | null>(null)
  const [dosage, setDosage] = useState('')
  const [timing, setTiming] = useState('AM')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toast, setToast] = useState<{title: string, subtitle?: string, type: ToastType} | null>(null)
  const [requestName, setRequestName] = useState('')
  const [requestSheet, setRequestSheet] = useState(false)
  useScrollLock(sheetOpen || requestSheet)
  const [isRequesting, setIsRequesting] = useState(false)

  const existingItem = useMemo(() => {
    if (!selectedSupp) return null
    return stackItems.find(item => item.supplement_id === selectedSupp.id)
  }, [selectedSupp, stackItems])

  const stackIds = useMemo(() => stackItems.map(i => i.supplement_id), [stackItems])

  const showToast = useCallback((title: string, subtitle?: string, type: ToastType = 'success') => {
    setToast({ title, subtitle, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { if (mounted) router.push('/sign-in'); return }

      const { data: supps, error: suppsError } = await supabase
        .from('supplements_master')
        .select('id, name, category, max_safe_dose_mg')
        .order('name')

      setSupplements(supps || [])

      const { data: stack } = await supabase
        .from('user_stacks')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle()

      if (stack) {
        setStackId(stack.id)
      }

      setIsLoading(false)
    }
    if (mounted) load()
  }, [router, supabase, mounted])

  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    if (!selectedSupp || !stackId || !dosage || isSaving) return

    const doseVal = parseFloat(dosage)
    if (isNaN(doseVal)) return

    try {
      setIsSaving(true)
      if (existingItem) {
        // UPDATE FLOW
        setSheetOpen(false)
        showToast("Updating...", `Saving changes for ${selectedSupp.name}`, "info")
        await withTimeout(updateStackItem(existingItem.id, {
          dosage_mg: doseVal,
          timing: timing
        }))
        showToast("Supplement updated", `${selectedSupp.name} has been updated`)
        setSelectedSupp(null)
      } else {
        // ADD FLOW
        setSheetOpen(false)
        showToast("Adding...", `Adding ${selectedSupp.name} to stack`, "info")

        await withTimeout(addStackItem({
          supplement_id: selectedSupp.id,
          dosage_mg: doseVal,
          timing: timing,
          supplements_master: selectedSupp
        }))

        showToast("Supplement added", `${selectedSupp.name} is now in your stack`)
        setSelectedSupp(null)
      }
    } catch (err: any) {
      console.error("SAVE FAILED:", err);
      showToast("Action failed", err.message || `Could not save ${selectedSupp.name}`, "error")
    } finally {
      setIsSaving(false)
    }
  }
  const handleItemClick = useCallback((s: Supplement) => {
    setSelectedSupp(s)
    const existing = stackItems.find(item => item.supplement_id === s.id)
    if (existing) {
      setDosage(existing.dosage_mg.toString())
      setTiming(existing.timing)
    } else {
      setDosage((s.max_safe_dose_mg ?? 0).toString())
      setTiming('AM')
    }
    setSheetOpen(true)
  }, [stackItems])

  return (
    <div className="h-[100dvh] w-full bg-[#F8F7FF] flex justify-center font-sans overflow-hidden">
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
        className="w-full max-w-[430px] flex flex-col h-[100dvh] overflow-hidden"
      >
        <header className="px-5 pt-12 pb-4 flex items-center gap-3 flex-shrink-0">
          <ChevronLeft className="text-[#0F1117] cursor-pointer" size={24} onClick={() => router.back()} />
          <h1 className="font-bold text-xl text-[#0F1117]">Add Supplement</h1>
        </header>

        <div className="px-5 mb-4 relative flex-shrink-0">
          <Search className="absolute left-9 top-3.5 text-[#9CA3AF]" size={18} />
          <input 
            autoFocus
            className="w-full h-12 bg-white rounded-2xl pl-11 pr-10 text-sm text-[#0F1117] border border-gray-100 shadow-sm outline-none focus:border-[#7B61FF]"
            placeholder="Search supplements..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-9 top-3.5 text-[#9CA3AF] hover:text-[#7B61FF]">
              <X size={18} />
            </button>
          )}
          {searchQuery && (
            <p className="text-xs text-[#6B7280] mt-2 px-1">{filtered.length} supplements found</p>
          )}
        </div>

        <div className="flex gap-2 px-5 mb-4 overflow-x-auto scrollbar-hide pb-1 flex-shrink-0 flex-nowrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn("px-4 py-2 rounded-full text-sm font-medium flex-shrink-0 cursor-pointer transition-colors min-w-fit flex items-center justify-center", activeCategory === cat ? 'bg-[#7B61FF] text-white' : 'bg-white text-[#6B7280] border border-gray-100')}
              style={{ 
                WebkitTapHighlightColor: "transparent",
              }}
            >
              {cat}
            </button>
          ))}
          {/* Spacer to prevent clipping on the right side during scroll */}
          <div className="flex-shrink-0 w-3" />
        </div>

        <div className="px-5 flex flex-col gap-2 flex-1 overflow-y-auto pb-24">
          {isLoading ? Array(6).fill(0).map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse"/>) : 
          filtered.length === 0 ? (
            <div className="flex flex-col items-center py-10 gap-3">
              <p className="text-[#6B7280] font-medium">No supplements found</p>
              <p className="text-[#9CA3AF] text-sm">Try a different search term</p>
              <motion.button
                whileTap={{ scale: 0.98 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => { setRequestName(searchQuery); setRequestSheet(true) }}
                className="mt-2 bg-[#EDE9FF] text-[#7B61FF] text-sm font-semibold rounded-2xl px-5 py-2.5 overflow-hidden"
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                + Request this supplement
              </motion.button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {filtered.map(s => (
                  <SupplementItem 
                    key={s.id}
                    s={s}
                    query={debouncedQuery}
                    isAdded={stackIds.includes(s.id)}
                    onClick={handleItemClick}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
          
          {!isLoading && filtered.length > 0 && (
             <div className="mx-4 mt-4 mb-8 p-4 bg-[#F8F7FF] rounded-2xl border border-[#EDE9FF] flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-bold text-[#0F1117]">Can&apos;t find your supplement?</p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5">Request it and we&apos;ll add it soon</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => { setRequestName(searchQuery); setRequestSheet(true) }}
                  className="bg-[#7B61FF] text-white text-[13px] font-bold rounded-xl px-4 py-2 flex-shrink-0 overflow-hidden"
                  style={{ 
                    WebkitTapHighlightColor: "transparent",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "translateZ(0)"
                  }}
                >
                  Request
                </motion.button>
              </div>
          )}
        </div>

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

      <AnimatePresence>
        {sheetOpen && selectedSupp && (
          <div className="fixed inset-0 z-[60]">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: "linear" }}
              onClick={() => setSheetOpen(false)} 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
              style={{ willChange: "opacity" }}
            />
            <motion.div 
              initial={{ y: '100%', opacity: 0.9 }} 
              animate={{ y: 0, opacity: 1 }} 
              exit={{ y: '100%', opacity: 0.9 }} 
              transition={{ type: "spring", damping: 30, stiffness: 350, mass: 0.8 }}
              className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white z-[70] rounded-t-[32px] px-6 pt-4"
              style={{ 
                willChange: "transform, opacity",
                paddingBottom: 'calc(32px + env(safe-area-inset-bottom))',
                overscrollBehaviorY: 'contain',
                transform: "translateZ(0)"
              }}
            >
              <div className="pt-6 pb-2 flex-shrink-0 relative z-10">
                <button 
                  onClick={() => setSelectedSupp(null)}
                  className="absolute top-4 right-6 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 active:scale-90 transition-transform select-none touch-manipulation"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="font-bold text-xl text-[#0F1117] mt-4">{selectedSupp.name}</p>
              <p className="text-sm text-[#9CA3AF] mb-5">{selectedSupp.category.charAt(0).toUpperCase() + selectedSupp.category.slice(1)}</p>
              
              <label className="text-sm font-bold text-[#0F1117] mb-2 mt-5 block">Dosage (mg)</label>
              <input type="number" className="w-full h-12 border border-gray-100 rounded-xl px-4 text-sm font-medium outline-none focus:border-[#7B61FF] bg-gray-50" value={dosage} onChange={e => setDosage(e.target.value)} />

              <label className="text-sm font-bold text-[#0F1117] mb-2 mt-4 block">Timing</label>
              <div className="grid grid-cols-2 gap-2">
                {[ { id: 'AM', label: 'Morning' }, { id: 'PM', label: 'Evening' }, { id: 'both', label: 'Both' }, { id: 'with_food', label: 'With Food' } ].map(t => (
                  <button key={t.id} onClick={() => setTiming(t.id as any)} className={cn("py-3 rounded-xl text-sm font-bold transition-all", timing === t.id ? 'bg-[#7B61FF] text-white shadow-md' : 'bg-[#F8F7FF] text-[#7B61FF]')}>
                    {t.label}
                  </button>
                ))}
              </div>

              <motion.button 
                whileTap={{ scale: isSaving ? 1 : 0.98 }}
                whileHover={{ scale: isSaving ? 1 : 1.02 }}
                disabled={isSaving}
                onClick={handleSave} 
                className={cn(
                  "w-full h-14 mt-6 bg-[#7B61FF] text-white rounded-2xl font-bold text-sm shadow-lg shadow-purple-200 flex items-center justify-center gap-2 transition-all overflow-hidden",
                  isSaving && "opacity-80 cursor-default"
                )}
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (existingItem ? "Update Supplement" : "Add to Stack")}
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {requestSheet && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setRequestSheet(false)} 
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ y: '100%', opacity: 0.9 }} 
              animate={{ y: 0, opacity: 1 }} 
              exit={{ y: '100%', opacity: 0.9 }} 
              transition={{ type: "spring", damping: 30, stiffness: 350, mass: 0.8 }}
              className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[32px] z-[70] p-6 pt-10"
              style={{ 
                willChange: "transform, opacity",
                paddingBottom: 'calc(32px + env(safe-area-inset-bottom))',
                overscrollBehaviorY: "contain",
                transform: "translateZ(0)"
              }}
            >
              <button 
                onClick={() => setRequestSheet(false)}
                className="absolute top-4 right-6 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 active:scale-90 transition-transform select-none touch-manipulation"
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                <X size={18} />
              </button>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-[#EDE9FF] rounded-2xl flex items-center justify-center">
                  <Plus className="text-[#7B61FF]" size={24} />
                </div>
                <div>
                  <p className="font-bold text-lg text-[#0F1117]">Request a Supplement</p>
                  <p className="text-xs text-[#6B7280]">We&apos;ll review and add it to our database</p>
                </div>
              </div>

              <input
                type="text"
                value={requestName}
                onChange={e => setRequestName(e.target.value)}
                placeholder="Supplement name (e.g. Berberine)"
                className="w-full border border-gray-100 rounded-2xl px-4 py-3.5 text-sm text-[#0F1117] mb-6 focus:outline-none focus:border-[#7B61FF] bg-gray-50"
              />

              <div className="bg-[#F8F7FF] rounded-2xl p-4 mb-8 flex items-center gap-3 border border-[#EDE9FF]">
                <Star size={18} className="text-[#7B61FF]" />
                <p className="text-[11px] text-[#7B61FF] font-bold uppercase tracking-wider">Early Access Intelligence</p>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                whileHover={{ scale: 1.02 }}
                disabled={isRequesting}
                onClick={async () => {
                  if (!requestName.trim() || isRequesting) return
                  setIsRequesting(true)
                  try {
                    const { data: { user } } = await withTimeout(supabase.auth.getUser())
                    if (!user) return
                    
                    const insertResult = await supabase
                      .from('supplement_requests')
                      .insert({
                        user_id: user.id,
                        supplement_name: requestName
                      });
                    
                    const { error } = await withTimeout(Promise.resolve(insertResult));

                    if (error) throw error
                    
                    showToast("Request sent", "Thank you for helping us grow!")
                    setRequestSheet(false)
                    setRequestName('')
                  } catch (err: any) {
                    showToast("Unable to Submit Right Now", "Please check your connection and try again.", "error")
                  } finally {
                    setIsRequesting(false)
                  }
                }}
                className={cn("w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold text-sm shadow-lg shadow-purple-200 flex items-center justify-center gap-2", isRequesting && "opacity-70")}
              >
                {isRequesting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Sending...
                  </>
                ) : 'Send Request'}
              </motion.button>

              <button onClick={() => setRequestSheet(false)} className="w-full text-center text-sm font-bold text-[#9CA3AF] mt-4 py-2">
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
