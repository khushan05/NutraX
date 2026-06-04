"use client"

import { useState, useEffect, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { User } from "@supabase/supabase-js"
import { 
  ChevronLeft, 
  Loader2, 
  Check, 
  Zap, 
  Shield, 
  Moon, 
  Dumbbell, 
  Brain, 
  Heart, 
  Droplets, 
  Activity, 
  Stethoscope, 
  Dna, 
  CalendarDays, 
  RefreshCw, 
  Hourglass 
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Toast, ToastType } from "@/components/shared/toast"
import { cn } from "@/lib/utils"

const GOALS = [
  { id: "energy", label: "Energy", icon: Zap },
  { id: "immunity", label: "Immunity", icon: Shield },
  { id: "sleep", label: "Sleep", icon: Moon },
  { id: "fitness", label: "Fitness", icon: Dumbbell },
  { id: "focus", label: "Focus", icon: Brain },
  { id: "general", label: "General", icon: Heart },
]

const CONDITIONS = [
  { id: "diabetes", label: "Diabetes", icon: Droplets },
  { id: "heart", label: "Heart Disease", icon: Heart },
  { id: "hypertension", label: "Hypertension", icon: Activity },
  { id: "kidney", label: "Kidney Disease", icon: Stethoscope },
  { id: "thyroid", label: "Thyroid", icon: Dna },
  { id: "none", label: "None of these", icon: Check },
]

const FREQUENCIES = [
  { id: "daily", title: "Daily", sub: "Every single day", icon: CalendarDays },
  { id: "often", title: "Often", sub: "4-6 times a week", icon: RefreshCw },
  { id: "sometimes", title: "Sometimes", sub: "2-3 times a week", icon: Hourglass },
  { id: "rarely", title: "Rarely", sub: "Once a week or less", icon: Moon },
]

export default function ProfileSetupPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [direction, setDirection] = useState(1)
  const [selectedGoals, setSelectedGoals] = useState<string[]>([])
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [frequency, setFrequency] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [toast, setToast] = useState<{title: string, subtitle?: string, type: ToastType} | null>(null)
  
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const showToast = (title: string, subtitle?: string, type: ToastType = 'success') => {
    setToast({ title, subtitle, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/sign-in')
        return
      }
      setUser(user)

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('supplement_freq')
        .eq('user_id', user.id)
        .single()

      if (profile?.supplement_freq) {
        router.push('/home')
      }
    }
    getUser()
  }, [router, supabase])

  const navigate = (newStep: number) => {
    setDirection(newStep > step ? 1 : -1)
    setStep(newStep)
  }

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev => prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id])
  }

  const toggleCondition = (id: string) => {
    if (id === "none") {
      setSelectedConditions(["none"])
    } else {
      setSelectedConditions(prev => {
        const filtered = prev.filter(c => c !== "none")
        return filtered.includes(id) ? filtered.filter(c => c !== id) : [...filtered, id]
      })
    }
  }

  const handleFinish = async () => {
    if (!user) return
    setLoading(true)
    
    try {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          health_goals: selectedGoals,
          conditions: selectedConditions,
          supplement_freq: frequency,
          is_pro: false,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' })

      if (profileError) {
        throw new Error(`Profile Update Failed: ${profileError.message}`)
      }

      const { data: existingStack } = await supabase
        .from('user_stacks')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!existingStack) {
        const { error: stackError } = await supabase
          .from('user_stacks')
          .insert({
            user_id: user.id,
            name: 'My Stack',
            is_active: true
          })

        if (stackError) {
          throw new Error('Stack creation failed')
        }
      }

      router.push('/home')
    } catch (error) {
      const err = error as Error
      showToast("Unable to Save Profile", "Please check your connection and try again.", "error")
    } finally {
      setLoading(false)
    }
  }

  const isStepValid = () => {
    if (step === 1) return selectedGoals.length > 0
    if (step === 2) return selectedConditions.length > 0
    return !!frequency
  }

  return (
    <main className="h-[100dvh] w-full bg-gradient-to-br from-[#7B61FF] to-[#4528D6] font-sans flex flex-col items-center overflow-hidden">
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
        className="w-full max-w-[430px] flex flex-col flex-1 relative overflow-hidden"
      >
        <header className="pt-6 px-6 flex items-center justify-between w-full">
            <button onClick={() => step > 1 ? navigate(step - 1) : router.back()} className="p-2 -ml-2 text-white hover:bg-white/10 rounded-full transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="bg-white/20 rounded-full px-3 py-1 text-white/90 text-xs font-semibold tracking-wide">{step} of 3</div>
        </header>

        <div className="px-6 mt-3 mb-6">
            <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                <motion.div className="h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" initial={{ width: 0 }} animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.4, ease: "easeInOut" }} />
            </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-6 -mt-8">
          <div className="flex flex-col items-center text-center mb-8">
            {step === 1 && (
              <>
                <h1 className="text-[22px] font-bold text-white mb-3 tracking-tight">What’s your main health goal?</h1>
                <p className="text-white/80 text-[15px] font-normal leading-relaxed">Choose the area you want to improve most.</p>
              </>
            )}
            {step === 2 && (
              <>
                <h1 className="text-[22px] font-bold text-white mb-3 tracking-tight">Do you have any health conditions?</h1>
                <p className="text-white/80 text-[15px] font-normal leading-relaxed">This helps us detect possible supplement conflicts.</p>
              </>
            )}
            {step === 3 && (
              <>
                <h1 className="text-[20px] font-bold text-white mb-2 leading-tight tracking-tight">How often do you take supplements?</h1>
                <p className="text-white/80 text-[14px] font-normal leading-relaxed px-4">Your routine helps personalize your stack analysis.</p>
              </>
            )}
          </div>
          
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={{
                enter: (dir: number) => ({ x: dir > 0 ? 30 : -30, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (dir: number) => ({ x: dir > 0 ? -30 : 30, opacity: 0 })
              }}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="w-full flex flex-col items-center"
            >
              {step === 1 && (
                <div className="w-full grid grid-cols-2 gap-3">
                  {GOALS.map((g, i) => (
                    <motion.button 
                      key={g.id} 
                      whileHover={{ scale: 1.02 }} 
                      whileTap={{ scale: 0.97 }} 
                      initial={{ opacity: 0, y: 10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      transition={{ delay: i * 0.05 }} 
                      onClick={() => toggleGoal(g.id)} 
                      className={cn("rounded-2xl py-5 border-2 transition-all relative overflow-hidden flex flex-col items-center gap-2", selectedGoals.includes(g.id) ? "bg-white border-white text-[#7B61FF] shadow-[0_4px_20px_rgba(0,0,0,0.15)]" : "bg-white/10 border-white/20 text-white hover:bg-white/20")}
                      style={{ 
                        WebkitTapHighlightColor: "transparent",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0)"
                      }}
                    >
                      <g.icon size={20} />
                      <span className="font-semibold text-sm">{g.label}</span>
                      {selectedGoals.includes(g.id) && <div className="absolute top-2 right-2 w-5 h-5 bg-[#7B61FF] text-white rounded-full flex items-center justify-center shadow-md"><Check size={12} /></div>}
                    </motion.button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="w-full grid grid-cols-2 gap-3">
                  {CONDITIONS.map((c, i) => (
                    <motion.button 
                      key={c.id} 
                      whileHover={{ scale: 1.02 }} 
                      whileTap={{ scale: 0.97 }} 
                      initial={{ opacity: 0, y: 10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      transition={{ delay: i * 0.05 }} 
                      onClick={() => toggleCondition(c.id)} 
                      className={cn("rounded-2xl py-5 border-2 transition-all relative overflow-hidden flex flex-col items-center gap-2", selectedConditions.includes(c.id) ? "bg-white border-white text-[#7B61FF] shadow-[0_4px_20px_rgba(0,0,0,0.15)]" : "bg-white/10 border-white/20 text-white hover:bg-white/20")}
                      style={{ 
                        WebkitTapHighlightColor: "transparent",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0)"
                      }}
                    >
                      <c.icon size={20} />
                      <span className="font-semibold text-sm">{c.label}</span>
                      {selectedConditions.includes(c.id) && <div className="absolute top-2 right-2 w-5 h-5 bg-[#7B61FF] text-white rounded-full flex items-center justify-center shadow-md"><Check size={12} /></div>}
                    </motion.button>
                  ))}
                </div>
              )}

              {step === 3 && (
                <div className="w-full flex flex-col gap-2.5">
                    {FREQUENCIES.map((f, i) => (
                        <motion.button 
                          key={f.id} 
                          whileHover={{ scale: 1.02 }} 
                          whileTap={{ scale: 0.97 }} 
                          initial={{ opacity: 0, y: 10 }} 
                          animate={{ opacity: 1, y: 0 }} 
                          transition={{ delay: i * 0.04 }} 
                          onClick={() => setFrequency(f.id)} 
                          className={cn("rounded-2xl px-5 py-4 flex items-center justify-between border-2 transition-all overflow-hidden", frequency === f.id ? "bg-white border-white text-[#7B61FF] shadow-lg" : "bg-white/10 border-white/10 text-white hover:bg-white/15")}
                          style={{ 
                            WebkitTapHighlightColor: "transparent",
                            WebkitBackfaceVisibility: "hidden",
                            transform: "translateZ(0)"
                          }}
                        >
                            <div className="flex items-center gap-3">
                                <f.icon size={20} className={cn(frequency === f.id ? "text-[#7B61FF]" : "text-white/80")} />
                                <div>
                                    <p className="font-semibold text-sm">{f.title}</p>
                                    <p className={cn("text-[12px] opacity-70 mt-0.5", frequency === f.id ? "text-[#7B61FF]/80" : "text-white/70")}>{f.sub}</p>
                                </div>
                            </div>
                            <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors", frequency === f.id ? "bg-[#7B61FF] border-transparent" : "border-white/30")}>
                                {frequency === f.id && <Check size={10} className="text-white" />}
                            </div>
                        </motion.button>
                    ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="px-6 pb-10 w-full">
            <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={step === 3 ? handleFinish : () => navigate(step + 1)} 
                disabled={!isStepValid() || loading}
                className="h-14 w-full rounded-2xl bg-white text-[17px] font-bold text-[#7B61FF] shadow-[0_8px_24px_rgba(0,0,0,0.2)] disabled:bg-white/50 disabled:text-[#7B61FF]/50 transition-all flex items-center justify-center gap-2 overflow-hidden"
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
            >
                {loading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Saving...
                    </>
                ) : (
                    step === 3 ? "Finish Setup" : "Continue"
                )}
            </motion.button>
        </footer>
      </motion.div>
    </main>
  )
}
