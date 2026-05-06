"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { ChevronLeft, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

const GOALS = [
  { id: "energy", label: "Energy ⚡" },
  { id: "immunity", label: "Immunity 🛡️" },
  { id: "sleep", label: "Sleep 😴" },
  { id: "fitness", label: "Fitness 💪" },
  { id: "focus", label: "Focus 🧠" },
  { id: "general", label: "General ❤️" },
]

const CONDITIONS = [
  { id: "diabetes", label: "Diabetes" },
  { id: "heart", label: "Heart Disease" },
  { id: "hypertension", label: "Hypertension" },
  { id: "kidney", label: "Kidney Disease" },
  { id: "thyroid", label: "Thyroid" },
  { id: "none", label: "None of these" },
]

const FREQUENCIES = [
  { id: "daily", title: "Daily", sub: "Every single day" },
  { id: "often", title: "Often", sub: "4-6 times a week" },
  { id: "sometimes", title: "Sometimes", sub: "2-3 times a week" },
  { id: "rarely", title: "Rarely", sub: "Once a week or less" },
]

export default function ProfileSetupPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [selectedGoals, setSelectedGoals] = useState<string[]>([])
  const [selectedConditions, setSelectedConditions] = useState<string[]>([])
  const [frequency, setFrequency] = useState<string | null>(null)
  
  const router = useRouter()
  const supabase = createClient()

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    } else {
      router.back()
    }
  }

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    )
  }

  const toggleCondition = (id: string) => {
    if (id === "none") {
      setSelectedConditions(["none"])
      return
    }
    setSelectedConditions(prev => {
      const filtered = prev.filter(c => c !== "none")
      return filtered.includes(id) ? filtered.filter(c => c !== id) : [...filtered, id]
    })
  }

  const handleFinish = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/sign-in')
        return
      }

      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          health_goals: selectedGoals,
          conditions: selectedConditions,
          supplement_freq: frequency,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' })

      if (error) {
        console.error('Supabase error:', error.message)
        alert('Error: ' + error.message)
        return
      }

      router.push('/home')
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('Error saving profile: ' + error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      background: "inherit"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "430px",
        position: "relative"
      }}>
        <main className="min-h-screen bg-gradient-to-b from-[#7B61FF] to-[#4528D6] font-sans flex flex-col">
          {/* TOP HEADER */}
          <header className="pt-14 px-6 flex items-center justify-between w-full">
            <button 
              onClick={handleBack}
              className="p-2 -ml-2 text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="text-white/60 text-sm font-medium">
              {step} of 3
            </span>
          </header>

          {/* CONTENT AREA */}
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="w-full flex flex-col items-center gap-8"
                >
                  <div className="text-center space-y-2">
                    <h1 className="text-white font-bold text-2xl">
                      What are your health goals?
                    </h1>
                    <p className="text-white/65 text-sm">
                      Select all that apply
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full mt-4">
                    {GOALS.map((goal) => (
                      <button
                        key={goal.id}
                        onClick={() => toggleGoal(goal.id)}
                        className={cn(
                          "rounded-2xl py-4 px-4 text-center transition-all border",
                          selectedGoals.includes(goal.id)
                            ? "bg-white text-[#7B61FF] font-semibold border-white shadow-lg"
                            : "bg-white/15 text-white border-white/20 hover:bg-white/20"
                        )}
                      >
                        {goal.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="w-full flex flex-col items-center gap-8"
                >
                  <div className="text-center space-y-2">
                    <h1 className="text-white font-bold text-2xl">
                      Any health conditions?
                    </h1>
                    <p className="text-white/65 text-sm max-w-[280px] mx-auto">
                      Optional — helps us flag relevant conflicts
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full mt-4">
                    {CONDITIONS.map((condition) => (
                      <button
                        key={condition.id}
                        onClick={() => toggleCondition(condition.id)}
                        className={cn(
                          "rounded-2xl py-4 px-4 text-center transition-all border",
                          selectedConditions.includes(condition.id)
                            ? "bg-white text-[#7B61FF] font-semibold border-white shadow-lg"
                            : "bg-white/15 text-white border-white/20 hover:bg-white/20"
                        )}
                      >
                        {condition.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="w-full flex flex-col items-center gap-8"
                >
                  <div className="text-center">
                    <h1 className="text-white font-bold text-2xl">
                      How often do you take supplements?
                    </h1>
                  </div>

                  <div className="flex flex-col gap-3 w-full mt-4">
                    {FREQUENCIES.map((freq) => (
                      <button
                        key={freq.id}
                        onClick={() => setFrequency(freq.id)}
                        className={cn(
                          "rounded-2xl py-4 px-5 flex flex-col items-start gap-1 transition-all border",
                          frequency === freq.id
                            ? "bg-white text-[#7B61FF] border-white shadow-lg"
                            : "bg-white/15 text-white border-white/20 hover:bg-white/20"
                        )}
                      >
                        <span className="font-semibold text-base">{freq.title}</span>
                        <span className={cn(
                          "text-sm opacity-60",
                          frequency === freq.id ? "text-[#7B61FF]" : "text-white"
                        )}>
                          {freq.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* BOTTOM ACTION */}
          <footer className="pb-12 px-6 w-full">
            <button
              onClick={step === 3 ? handleFinish : () => setStep(step + 1)}
              disabled={loading || (step === 3 && !frequency)}
              className={cn(
                "flex h-14 w-full items-center justify-center rounded-2xl bg-white",
                "text-base font-bold text-[#7B61FF] transition-all",
                "active:scale-95 shadow-lg shadow-black/10 disabled:opacity-50"
              )}
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                step === 3 ? "Finish Setup" : "Continue"
              )}
            </button>
          </footer>
        </main>
      </div>
    </div>
  )
}
