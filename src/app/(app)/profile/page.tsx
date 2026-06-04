"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { 
  Bell, ChevronRight, LogOut, Shield, HelpCircle, 
  Star, Share2, LayoutDashboard, Plus, BarChart3, Clock, X, Check, Mail, ChevronDown,
  Sparkles, Zap, ShieldCheck, PieChart, Loader2
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { PostgrestError, PostgrestSingleResponse } from "@supabase/supabase-js"
import { checkWaitlistStatus, joinWaitlist, WaitlistStatus } from "@/lib/waitlist"
import { Toast, ToastType } from "@/components/shared/toast"
import { cn, withTimeout } from "@/lib/utils"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import { SkeletonCard, SkeletonText } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/error-state"

// Types & Schemas
const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
})


interface EditProfileFormValues {
  name: string
  email: string
}

interface SheetProps {
  title: string
  children: React.ReactNode
  onClose: () => void
  footer?: React.ReactNode
}

const NUTRAX_SHARE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://nutrax-iota.vercel.app"
const NUTRAX_SHARE_TITLE = "NutraX"
const NUTRAX_SHARE_TEXT = "Analyze supplement interactions and optimize your stack with NutraX."

const Sheet = ({ title, children, onClose, footer }: SheetProps) => (
  <div className="fixed inset-0 z-[60]">
      <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "linear" }}
          onClick={onClose} 
          className="absolute inset-0 bg-black/40" 
          style={{ willChange: "opacity" }}
      />
      <motion.div 
          initial={{ y: "100%" }} 
          animate={{ y: 0 }} 
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[32px] z-50 flex flex-col max-h-[92vh] overflow-hidden shadow-2xl"
          style={{ willChange: "transform" }}
      >
          <div className="pt-6 pb-2 flex-shrink-0">
            <div className="flex justify-between items-center px-6 mb-4">
                <h2 className="text-lg font-bold text-[#0F1117]">{title}</h2>
                <button 
                  onClick={onClose} 
                  className="w-10 h-10 -mr-2 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors select-none touch-manipulation"
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  <X size={20} className="text-[#9CA3AF]" />
                </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {children}
          </div>

          {footer && (
            <div className="px-6 pt-4 bg-white border-t border-gray-100/50 flex-shrink-0" style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom))' }}>
              {footer}
            </div>
          )}
      </motion.div>
  </div>
)

interface EditProfileSheetProps {
  initialName: string
  email: string
  onSave: (newName: string) => void
  onClose: () => void
  showToast: (title: string, subtitle?: string, type?: ToastType) => void
}

const EditProfileSheet = ({ initialName, email, onSave, onClose, showToast }: EditProfileSheetProps) => {
  const [isSaving, setIsSaving] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<EditProfileFormValues>({
      resolver: zodResolver(profileSchema),
      defaultValues: { name: initialName, email }
  })
  const onSubmit = async (data: EditProfileFormValues) => {
      try {
          setIsSaving(true)
          const supabase = createClient()
          await withTimeout(supabase.auth.updateUser({ data: { full_name: data.name } }))
          onSave(data.name)
          showToast("Profile updated", "Your changes have been saved")
      } catch (err: any) {
          showToast("Update failed", err.message || "Could not save profile changes", "error")
      } finally {
          setIsSaving(false)
      }
  }
  return (
      <Sheet 
        title="Edit Profile" 
        onClose={onClose}
        footer={
          <div className="flex flex-col gap-3">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isSaving}
              form="edit-profile-form" 
              type="submit" 
              className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold shadow-lg shadow-purple-100 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : "Save Changes"}
            </motion.button>
            <button type="button" disabled={isSaving} onClick={onClose} className="w-full py-2 text-[11px] font-bold text-[#9CA3AF] uppercase tracking-widest disabled:opacity-50">
              Cancel
            </button>
          </div>
        }
      >
          <form id="edit-profile-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 pt-2">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest ml-1">Full Name</label>
                <input {...register("name")} className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-50/50 focus:outline-none focus:border-[#7B61FF] transition-colors text-sm font-medium" placeholder="Name" />
                {errors.name && <span className="text-xs text-red-500 ml-1">{errors.name.message}</span>}
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest ml-1">Email Address</label>
                <input {...register("email")} disabled className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-100/50 text-gray-400 text-sm font-medium" placeholder="Email" />
              </div>
          </form>
      </Sheet>
  )
}

interface HealthGoalsSheetProps {
  initialGoals: string[]
  onSave: (newGoals: string[]) => void
  onClose: () => void
  showToast: (title: string, subtitle?: string, type?: ToastType) => void
}

const HealthGoalsSheet = ({ initialGoals, onSave, onClose, showToast }: HealthGoalsSheetProps) => {
  const allGoals = ['Energy', 'Fitness', 'Sleep', 'Focus', 'Hydration', 'Bone Health']
  const [selected, setSelected] = useState(initialGoals)
  const [isSaving, setIsSaving] = useState(false)
  const toggle = (g: string) => setSelected(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])
  const saveGoals = () => {
      if (isSaving) return
      const previousGoals = [...initialGoals]
      const nextGoals = [...selected]
      setIsSaving(true)
      onSave(nextGoals)

      void (async () => {
      try {
          const supabase = createClient()
          const { data: { user } } = await withTimeout(supabase.auth.getUser())
          if (!user) throw new Error("User not found")
          const updatePromise = await supabase.from('user_profiles').update({
            health_goals: nextGoals
          }).eq('user_id', user.id);

          const { error } = await withTimeout(Promise.resolve(updatePromise));
          if (error) throw error

          showToast("Goals saved", "Your health goals are updated")
      } catch (err: unknown) {
          onSave(previousGoals)
          const message = err instanceof Error ? err.message : "Could not save health goals"
          showToast("Action failed", message, "error")
      }
      })()
  }
  return (
      <Sheet 
        title="Health Goals" 
        onClose={onClose}
        footer={
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isSaving}
            onClick={saveGoals} 
            className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold shadow-lg shadow-purple-100 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {isSaving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : "Save Goals"}
          </motion.button>
        }
      >
          <div className="flex flex-wrap gap-2.5 mb-6 pt-2">
              {allGoals.map(g => (
                  <motion.button 
                    key={g} 
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggle(g)} 
                    className={cn(
                      "px-5 py-3 rounded-2xl border text-sm font-bold transition-all min-w-[100px] flex-1",
                      selected.includes(g) 
                        ? 'bg-[#7B61FF] text-white border-[#7B61FF] shadow-md shadow-purple-100' 
                        : 'bg-white text-[#6B7280] border-gray-100 hover:border-gray-200 shadow-sm'
                    )}
                  >
                      {g}
                  </motion.button>
              ))}
          </div>
      </Sheet>
  )
}

interface HelpSheetProps {
  onClose: () => void
}

const HelpSheet = ({ onClose }: HelpSheetProps) => {
  const [open, setOpen] = useState<number | null>(null)
  const faqs = [
      { q: "How is my score calculated?", a: "Your score is based on safety, synergy and balance of your supplements" },
      { q: "How do I add supplements?", a: "Tap the + button at the bottom to search and add supplements" },
      { q: "How often should I analyze?", a: "We recommend analyzing weekly for best tracking results" }
  ]
  return (
      <Sheet 
        title="Help & Support" 
        onClose={onClose}
        footer={
          <div className="flex flex-col gap-3">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => window.open('mailto:nutrax.support@gmail.com')} 
              className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold shadow-lg shadow-purple-100 transition-all flex items-center justify-center gap-2"
            >
              <Mail size={18} /> Contact Support
            </motion.button>
            <p className="text-[10px] leading-normal text-[#9CA3AF]/80 text-center max-w-[260px] mx-auto px-2">
              Please message us for any questions, issues, supplement concerns, feedback, or support requests. 
              We typically respond within 24 hours.
            </p>
          </div>
        }
      >
          <div className="flex flex-col gap-4 mb-2 pt-2">
              {faqs.map((f, i) => (
                  <div key={i} className="border-b border-gray-50 pb-4 last:border-0">
                      <button onClick={() => setOpen(open === i ? null : i)} className="flex justify-between w-full font-bold text-sm text-[#0F1117] text-left gap-4">
                        {f.q} 
                        <ChevronDown size={18} className={cn("text-[#9CA3AF] transition-transform", open === i && "rotate-180")} />
                      </button>
                      {open === i && <p className="text-xs text-[#6B7280] mt-3 leading-relaxed">{f.a}</p>}
                  </div>
              ))}
          </div>
      </Sheet>
  )
}

interface RateSheetProps {
  hasSubmitted: boolean
  onSubmitted: () => void
  onClose: () => void
  showToast: (title: string, subtitle?: string, type?: ToastType) => void
}

const RateSheet = ({ hasSubmitted, onSubmitted, onClose, showToast }: RateSheetProps) => {
  const [starRating, setStarRating] = useState(0)
  const [feedbackText, setFeedbackText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submitFeedback = async () => {
      if (hasSubmitted) return
      
      try {
          setIsSubmitting(true)
          const supabase = createClient()
          const { data: { user } } = await withTimeout(supabase.auth.getUser())
          if (!user) return

          // Final check before submission to prevent duplicates
          const feedbackQuery = await supabase.from('user_feedback').select('id').eq('user_id', user.id).maybeSingle();
          const { data: existing } = await withTimeout(Promise.resolve(feedbackQuery));
          if (existing) {
              onSubmitted()
              return
          }

          const feedbackPromise = await supabase.from('user_feedback').insert({
            user_id: user.id,
            rating: starRating,
            message: feedbackText
          });

          const { error } = await withTimeout(Promise.resolve(feedbackPromise));

          if (error) throw error

          showToast("Feedback sent", "Thank you for your review")
          onSubmitted()
          setStarRating(0)
          setFeedbackText('')
      } catch (err: any) {
          showToast("Action failed", err.message || "Please try again later", "error")
      } finally {
          setIsSubmitting(false)
      }
  }

  return (
      <Sheet 
        title={hasSubmitted ? "" : "Enjoying NutraX?"} 
        onClose={onClose}
        footer={
          hasSubmitted ? (
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose} 
              className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold shadow-lg shadow-purple-100 transition-all"
            >
              Done
            </motion.button>
          ) : starRating > 0 && (
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={submitFeedback}
              disabled={isSubmitting}
              className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold shadow-lg shadow-purple-100 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Sending...
                </>
              ) : (starRating >= 4 ? "Submit Review" : "Send Feedback")}
            </motion.button>
          )
        }
      >
          {hasSubmitted ? (
            <div className="flex flex-col items-center text-center py-6">
              <div className="w-20 h-20 bg-green-50 rounded-3xl flex items-center justify-center mb-6">
                <Check size={40} className="text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-[#0F1117] mb-2">Thanks for Your Feedback</h3>
              <p className="text-sm text-[#6B7280] leading-relaxed mb-8 px-4">
                Your review has already been submitted.<br />
                We appreciate you helping improve NutraX.
              </p>
              <div className="w-full p-6 bg-gray-50/50 rounded-[24px] border border-gray-100/50">
                <p className="text-xs font-bold text-[#9CA3AF] uppercase tracking-widest mb-3">Need help or want to report an issue?</p>
                <a href="mailto:nutrax.support@gmail.com" className="text-sm font-bold text-[#7B61FF] hover:underline">nutrax.support@gmail.com</a>
              </div>
            </div>
          ) : (
            <>
              <div className="flex justify-center gap-3 mb-8 pt-4">
                  {[1,2,3,4,5].map(s => (
                    <Star 
                      key={s} 
                      onClick={() => setStarRating(s)} 
                      size={32}
                      className={cn(
                        "cursor-pointer transition-all active:scale-90",
                        s <= starRating ? 'fill-[#F59E0B] text-[#F59E0B] scale-110' : 'text-gray-200'
                      )} 
                    />
                  ))}
              </div>
              {starRating > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-4"
                  >
                      <textarea 
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          className="w-full p-4 border border-gray-100 rounded-2xl bg-gray-50/50 focus:outline-none focus:border-[#7B61FF] transition-colors text-sm font-medium resize-none" 
                          placeholder="Share your experience with NutraX (optional)" 
                          rows={4}
                      />
                  </motion.div>
              )}
            </>
          )}
      </Sheet>
  )
}

interface WaitlistSheetProps {
  email: string
  userId: string
  onJoined: () => void
  onClose: () => void
  showToast: (title: string, subtitle?: string, type?: ToastType) => void
}

const WaitlistSheet = ({ email, userId, onJoined, onClose, showToast }: WaitlistSheetProps) => {
  const [status, setStatus] = useState<'idle' | 'joining'>('idle')

  const handleJoin = async () => {
    setStatus('joining')
    const success = await joinWaitlist(userId, email)
    if (success) {
      onJoined()
      showToast("You're on the list", "We'll notify you when Pro launches", "waitlist")
      onClose()
    } else {
      showToast("Unable to Submit Right Now", "Please check your connection and try again.", "error")
      setStatus('idle')
    }
  }

  return (
    <div className="fixed inset-0 z-[60]">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "linear" }}
        onClick={onClose} 
        className="absolute inset-0 bg-black/40" 
        style={{ willChange: "opacity" }}
      />
      <motion.div 
        initial={{ y: "100%" }} 
        animate={{ y: 0 }} 
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[32px] flex flex-col max-h-[92vh] overflow-hidden"
        style={{ willChange: "transform" }}
      >
        {/* Header */}
        <div className="pt-6 pb-2 flex-shrink-0">
          <div className="flex justify-between items-center px-6 mb-4">
            <h2 className="text-lg font-bold text-[#0F1117]">NutraX Pro</h2>
            <button 
              onClick={onClose} 
              className="w-10 h-10 -mr-2 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors select-none touch-manipulation"
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              <X size={20} className="text-[#9CA3AF]" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="flex flex-col items-center text-center mb-8">
            <span className="bg-[#F5F3FF] px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest text-[#7B61FF] uppercase mb-3">
              Early Access
            </span>
            <h2 className="text-2xl font-bold text-[#0F1117] mb-2 leading-tight">Unlock Advanced Insights</h2>
            <p className="text-sm text-[#6B7280] leading-relaxed">Join the waitlist for the future of intelligent supplement analysis.</p>
          </div>

          <div className="space-y-3 mb-8">
            {[
              { icon: Sparkles, title: "Smarter AI Analysis", desc: "More advanced biological reasoning and stack understanding." },
              { icon: Zap, title: "Deeper Health Insights", desc: "Personalized recommendations based on your supplement routine." },
              { icon: Star, title: "Premium Experience", desc: "Early access to upcoming AI-powered NutraX features." }
            ].map((f, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-2xl bg-[#F8F7FF] border border-gray-50/50">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                  <f.icon size={20} className="text-[#7B61FF]" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-[14px] text-[#0F1117]">{f.title}</p>
                  <p className="text-[11px] text-[#6B7280] leading-relaxed mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#F8F7FF] rounded-2xl p-5 text-center border border-dashed border-[#7B61FF]/20">
            <p className="text-[10px] text-[#9CA3AF] mb-1 font-bold uppercase tracking-widest">We&apos;ll notify you at</p>
            <p className="font-bold text-[#0F1117] text-[15px]">{email}</p>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex-shrink-0 px-6 pt-4 border-t border-gray-50 bg-white shadow-[0_-8px_30px_rgba(0,0,0,0.02)]" style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom))' }}>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleJoin}
            disabled={status === 'joining'}
            className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold text-sm shadow-lg shadow-purple-200 transition-all flex items-center justify-center disabled:opacity-70 disabled:active:scale-100"
          >
            {status === 'joining' ? 'Joining...' : 'Join Waitlist'}
          </motion.button>
          
          <p className="text-center text-[10px] text-[#9CA3AF] mt-4 font-medium uppercase tracking-wide opacity-60">
            Early access only · No payment required
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default function ProfilePage() {
  const router = useRouter()
  const pathname = usePathname()
  
  // State
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [userId, setUserId] = useState("")
  const [initial, setInitial] = useState("")
  const [goals, setGoals] = useState<string[]>([])
  const [stats, setStats] = useState({ score: 0, supplements: 0, analyses: 0 })
  const [notifications, setNotifications] = useState(true)
  const [activeSheet, setActiveSheet] = useState<string | null>(null)
  const [toast, setToast] = useState<{title: string, subtitle?: string, type: ToastType} | null>(null)
  const [waitlistStatus, setWaitlistStatus] = useState<WaitlistStatus>('not_joined')
  const [hasSubmittedReview, setHasSubmittedReview] = useState(false)

  useScrollLock(!!activeSheet)

  const loadData = useCallback(async () => {
    try {
      // Only show loading if name is not set (first load)
      if (!name) {
        setLoading(true)
      }
      const supabase = createClient()
      const { data: { user } } = await withTimeout(supabase.auth.getUser())
      if (!user) {
        setLoading(false)
        return
      }

      setUserId(user.id)
      setEmail(user.email || '')

      // Parallelize initial check queries
      const [waitlistStatusRes, feedbackRes, profileRes] = await withTimeout(Promise.all([
        checkWaitlistStatus(user.id),
        supabase.from('user_feedback').select('id').eq('user_id', user.id).maybeSingle(),
        supabase.from('user_profiles').select('*').eq('user_id', user.id).maybeSingle()
      ]))

      setWaitlistStatus(waitlistStatusRes)
      setHasSubmittedReview(!!feedbackRes.data)

      // Profile and User Info
      const profile = profileRes.data
      const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
      setName(fullName)
      setInitial(fullName.charAt(0).toUpperCase())
      setGoals(profile?.health_goals || [])

      // Stats
      const [stackRes, analysisAllRes, latestAnalysisRes] = await withTimeout(Promise.all([
        supabase.from('user_stacks').select('id').eq('user_id', user.id).eq('is_active', true).maybeSingle(),
        supabase.from('analyses').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('analyses').select('overall_score').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle()
      ]))
      
      const stack = stackRes.data
      let suppCount = 0
      if (stack) {
          const countQuery = await supabase.from('stack_items').select('*', { count: 'exact', head: true }).eq('stack_id', stack.id);
          const { count } = await withTimeout(Promise.resolve(countQuery));
          suppCount = count || 0
      }

      const analysisCount = analysisAllRes.count || 0
      const latestAnalysis = latestAnalysisRes.data
      
      // Separate CURRENT state from HISTORICAL state
      const currentScore = suppCount >= 2 ? (latestAnalysis?.overall_score || 0) : 0

      setStats({
        score: currentScore,
        supplements: suppCount,
        analyses: analysisCount || 0
      })
    } catch (err: any) {
      setError(true)
      showToast("Sync failed", err.message || "Please check your connection", "error")
    } finally {
      setLoading(false)
    }
  }, [name])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Helpers
  const showToast = (title: string, subtitle?: string, type: ToastType = 'success') => {
    setToast({ title, subtitle, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleShareNutraX = async () => {
    const shareData = {
      title: NUTRAX_SHARE_TITLE,
      text: NUTRAX_SHARE_TEXT,
      url: NUTRAX_SHARE_URL,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        return
      }

      await navigator.clipboard.writeText(NUTRAX_SHARE_URL)
      showToast("Link copied to clipboard")
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return
      showToast("Unable to Share", "Your browser does not support sharing. Please copy the link manually.", "error")
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-12 flex justify-center">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
            <Toast title={toast.title} subtitle={toast.subtitle} type={toast.type} />
        )}
      </AnimatePresence>

      {error ? (
        <div className="w-full max-w-[430px] mx-auto pt-20 px-5">
          <ErrorState />
        </div>
      ) : loading ? (
        <div className="w-full max-w-[430px] mx-auto p-5 pt-12">
          <header className="mb-8">
            <div className="h-8 w-32 bg-gray-200 rounded-lg animate-pulse mb-2" />
            <div className="h-4 w-48 bg-gray-200 rounded-lg animate-pulse" />
          </header>
          <SkeletonCard height="h-24" />
          <SkeletonCard height="h-20 mt-4" />
          <SkeletonCard height="h-32 mt-4" />
          <SkeletonCard height="h-48 mt-4" />
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-full max-w-[430px] mx-auto pb-12"
        >
          <header className="px-5 pt-12 pb-4">
            <h1 className="font-bold text-2xl text-[#0F1117]">Profile</h1>
            <p className="text-sm text-[#9CA3AF] mt-1">Manage your account</p>
          </header>

          <motion.div 
            whileTap={{ scale: 0.98 }}
            className="mx-5 mb-5 bg-white rounded-3xl p-5 shadow-sm flex items-center gap-4 overflow-hidden"
            style={{ 
              WebkitTapHighlightColor: "transparent",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(0)"
            }}
          >
            <div className="w-16 h-16 bg-[#7B61FF] rounded-2xl flex items-center justify-center text-white font-bold text-2xl shrink-0">{initial}</div>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-lg text-[#0F1117] truncate">{name}</h2>
              <p className="text-sm text-[#9CA3AF] mt-0.5 truncate">{email}</p>
              <div onClick={() => setActiveSheet('edit')} className="bg-[#EDE9FF] text-[#7B61FF] text-xs font-medium px-3 py-1 rounded-full w-fit mt-2 cursor-pointer">Edit Profile</div>
            </div>
          </motion.div>

          <div className="mx-5 mb-5 grid grid-cols-3 gap-3">
            {[ { val: stats.score.toString(), lbl: 'Current Score' }, { val: stats.supplements.toString(), lbl: 'Supplements' }, { val: stats.analyses.toString(), lbl: 'Analyses' } ].map((s, i) => (
              <motion.div 
                key={i} 
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-2xl p-3 text-center shadow-sm overflow-hidden"
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                <p className={`font-bold text-xl ${i === 0 ? 'text-[#7B61FF]' : 'text-[#0F1117]'}`}>{s.val}</p>
                <p className="text-xs text-[#9CA3AF] mt-1">{s.lbl}</p>
              </motion.div>
            ))}
          </div>

          <motion.div 
            whileTap={{ scale: 0.98 }}
            className="mx-5 mb-5 bg-white rounded-3xl p-5 shadow-sm overflow-hidden"
            style={{ 
              WebkitTapHighlightColor: "transparent",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(0)"
            }}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-[#0F1117]">Health Goals</h3>
              <span onClick={() => setActiveSheet('goals')} className="text-sm text-[#7B61FF] cursor-pointer">Edit</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {goals.map((goal, i) => (
                <span key={i} className="bg-[#EDE9FF] text-[#7B61FF] rounded-full px-3 py-1.5 text-sm font-medium">{goal}</span>
              ))}
            </div>
          </motion.div>

          <div className="mx-5 mb-5 bg-white rounded-3xl overflow-hidden shadow-sm">
            {[
              { id: 'notif', icon: Bell, title: 'Notifications', sub: notifications ? 'Weekly reminders' : 'Reminders disabled', color: '#7B61FF', toggle: true },
              { id: 'privacy', icon: Shield, title: 'Privacy', sub: 'Data & permissions', color: '#22C55E' },
              { id: 'help', icon: HelpCircle, title: 'Help & Support', sub: 'FAQ & contact us', color: '#3B82F6' },
              { id: 'rate', icon: Star, title: 'Rate NutraX', sub: 'Love the app? Rate us!', color: '#F59E0B' },
              { id: 'share', icon: Share2, title: 'Share NutraX', sub: 'Invite friends', color: '#7B61FF' },
            ].map((item) => (
              <motion.div 
                key={item.id} 
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (item.toggle) {
                    setNotifications(!notifications)
                    return
                  }

                  if (item.id === 'share') {
                    void handleShareNutraX()
                    return
                  }

                  setActiveSheet(item.id)
                }} 
                className="flex items-center gap-3 p-4 border-b border-gray-50 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors overflow-hidden"
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                <div className="w-9 h-9 bg-[#F8F7FF] rounded-xl flex items-center justify-center">
                  <item.icon size={18} color={item.color} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-[#0F1117]">{item.title}</p>
                  <p className="text-xs text-[#9CA3AF]">{item.sub}</p>
                </div>
                {item.toggle ? (
                  <div className={`w-10 h-6 rounded-full relative transition-colors ${notifications ? 'bg-[#7B61FF]' : 'bg-gray-300'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${notifications ? 'right-1' : 'left-1'}`} />
                  </div>
                ) : <ChevronRight size={16} color="#D1D5DB" />}
              </motion.div>
            ))}
          </div>

          {waitlistStatus === 'joined' ? (
            <motion.div 
              whileTap={{ scale: 0.98 }}
              className="mx-5 mb-6 bg-gradient-to-br from-[#7B61FF] to-[#4528D6] rounded-[32px] p-7 text-white relative overflow-hidden shadow-xl shadow-purple-200/30"
              style={{ 
                WebkitTapHighlightColor: "transparent",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(0)"
              }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-widest border border-white/10 uppercase">
                    Waitlist Joined
                  </span>
                  <Check size={12} className="text-[#22C55E]" />
                </div>
                <h3 className="font-bold text-xl leading-tight mb-2">You&apos;re on the list</h3>
                <p className="text-white/70 text-xs leading-relaxed mb-6">We&apos;ll notify you when NutraX Pro launches.</p>
                <button disabled className="bg-white/20 text-white font-bold text-[13px] px-6 py-2.5 rounded-xl border border-white/10 flex items-center gap-2">
                  Joined
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveSheet('pro')} 
              className="mx-5 mb-6 bg-gradient-to-br from-[#7B61FF] to-[#4528D6] rounded-[32px] p-7 text-white relative overflow-hidden shadow-xl shadow-purple-200/30 cursor-pointer group transition-all"
              style={{ 
                WebkitTapHighlightColor: "transparent",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(0)"
              }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-8 -mb-8 blur-xl" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-widest border border-white/10 uppercase">
                    Early Access
                  </span>
                  <span className="bg-[#22C55E] w-1.5 h-1.5 rounded-full animate-pulse" />
                  <span className="text-white/50 text-[10px] font-medium">Coming soon</span>
                </div>
                
                <h3 className="font-bold text-xl leading-tight mb-2 max-w-[200px]">
                  Join the NutraX Pro Waitlist
                </h3>
                
                <p className="text-white/70 text-xs leading-relaxed mb-6 max-w-[240px]">
                  Get notified when advanced AI insights, smart recommendations, and premium health tracking launch.
                </p>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-white text-[#7B61FF] font-bold text-[13px] px-6 py-2.5 rounded-xl shadow-lg shadow-black/5 flex items-center gap-2 group-hover:gap-3 transition-all overflow-hidden"
                  style={{ 
                    WebkitTapHighlightColor: "transparent",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "translateZ(0)"
                  }}
                >
                  Join Waitlist
                  <ChevronRight size={14} />
                </motion.button>
              </div>
            </motion.div>
          )}

          <div className="mx-5">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveSheet('signout')} 
                className="w-full h-12 bg-white border border-red-200 text-red-500 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 overflow-hidden"
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                  <LogOut size={16} /> Sign Out
              </motion.button>
          </div>
        </motion.div>
      )}

        {/* Sheets */}
        <AnimatePresence>
            {activeSheet === 'edit' && (
              <EditProfileSheet 
                initialName={name} 
                email={email} 
                onSave={(newName) => {
                  setName(newName)
                  setInitial(newName.charAt(0).toUpperCase())
                  setActiveSheet(null)
                }}
                onClose={() => setActiveSheet(null)}
                showToast={showToast}
              />
            )}
            {activeSheet === 'goals' && (
              <HealthGoalsSheet 
                initialGoals={goals} 
                onSave={(newGoals) => {
                  setGoals(newGoals)
                  setActiveSheet(null)
                }}
                onClose={() => setActiveSheet(null)}
                showToast={showToast}
              />
            )}
            {activeSheet === 'help' && (
              <HelpSheet 
                onClose={() => setActiveSheet(null)}
              />
            )}
            {activeSheet === 'rate' && (
              <RateSheet 
                hasSubmitted={hasSubmittedReview}
                onSubmitted={() => setHasSubmittedReview(true)}
                onClose={() => setActiveSheet(null)}
                showToast={showToast}
              />
            )}
            {activeSheet === 'pro' && (
              <WaitlistSheet 
                email={email}
                userId={userId}
                onJoined={() => setWaitlistStatus('joined')}
                onClose={() => setActiveSheet(null)}
                showToast={showToast}
              />
            )}
            {activeSheet === 'signout' && (
                <Sheet 
                  title="Sign Out?" 
                  onClose={() => setActiveSheet(null)}
                  footer={
                    <div className="flex flex-col gap-3">
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={async () => {
                            const supabase = createClient()
                            await supabase.auth.signOut()
                            router.push('/sign-in')
                        }} 
                        className="w-full h-14 bg-red-500 text-white rounded-2xl font-bold shadow-lg shadow-red-100 transition-all"
                      >
                        Sign Out
                      </motion.button>
                      <button 
                        onClick={() => setActiveSheet(null)} 
                        className="w-full py-2 text-[11px] font-bold text-[#9CA3AF] uppercase tracking-widest"
                      >
                        Cancel
                      </button>
                    </div>
                  }
                >
                    <div className="flex flex-col items-center text-center pt-4">
                      <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-6">
                        <LogOut className="text-red-500" size={32} />
                      </div>
                      <p className="text-[#6B7280] text-sm leading-relaxed px-4">
                        Are you sure you want to sign out? You&apos;ll need to sign in again to access your stack and analysis.
                      </p>
                    </div>
                </Sheet>
            )}
            {activeSheet === 'privacy' && (
                <Sheet 
                  title="Privacy" 
                  onClose={() => setActiveSheet(null)}
                  footer={
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveSheet(null)} 
                      className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold shadow-lg shadow-purple-100 transition-all"
                    >
                      I Understand
                    </motion.button>
                  }
                >
                    <div className="flex flex-col gap-4 pt-2">
                      {[
                        { title: 'Data Security', desc: 'Your health data is encrypted and never shared with third parties.' },
                        { title: 'Analysis Privacy', desc: 'Supplement analysis is processed securely to ensure your privacy.' },
                        { title: 'Personal Control', desc: 'You can delete your account and all associated data at any time.' }
                      ].map((p, i) => (
                          <div key={i} className="p-4 rounded-2xl bg-gray-50/50 border border-gray-100/50">
                              <p className="text-sm font-bold text-[#0F1117] mb-1">{p.title}</p>
                              <p className="text-xs text-[#6B7280] leading-relaxed">{p.desc}</p>
                          </div>
                      ))}
                      <p className="text-[10px] text-[#9CA3AF] text-center mt-4 px-4 leading-relaxed">
                        NutraX is committed to protecting your personal health information. Read our full Terms of Service for more details.
                      </p>
                    </div>
                </Sheet>
            )}
        </AnimatePresence>


        {/* NAV */}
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
                  className={cn(
                    "flex flex-col items-center gap-1 transition-colors",
                    isActive ? "text-[#7B61FF]" : "text-[#9CA3AF]"
                  )}
                >
                  {tab.special ? (
                    <motion.div 
                      whileTap={{ scale: 0.98 }}
                      className="w-14 h-14 bg-[#7B61FF] rounded-full shadow-lg flex items-center justify-center transition-transform"
                    >
                      <Plus size={24} color="white" />
                    </motion.div>
                  ) : (
                    <motion.div 
                      whileTap={{ scale: 0.98 }}
                      className="flex flex-col items-center gap-1"
                    >
                      <tab.icon size={22} />
                      <span className="text-[10px] font-medium">{tab.label}</span>
                    </motion.div>
                  )}
                </Link>
              )
           })}
        </nav>
      </div>
  )
}
