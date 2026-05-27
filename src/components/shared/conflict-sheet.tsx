"use client"

import { motion, AnimatePresence } from "framer-motion"
import { AlertTriangle, AlertCircle, ShieldCheck, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConflictData {
  severity: string
  supp_a_name?: string
  supp_a?: { name: string }
  supp_b_name?: string
  supp_b?: { name: string }
  ai_explanation?: string
  explanation?: string
  whatToDo?: string
}

interface ConflictSheetProps {
  conflict: ConflictData
  onClose: () => void
}

export default function ConflictSheet({ conflict, onClose }: ConflictSheetProps) {
  const isMajor = conflict.severity === 'major'
  const isSynergy = conflict.severity === 'synergy'
  
  const styles = {
    bg: isMajor ? 'bg-[#FEE2E2]' : (isSynergy ? 'bg-[#DCFCE7]' : 'bg-[#FEF3C7]'),
    iconColor: isMajor ? 'text-[#EF4444]' : (isSynergy ? 'text-[#16A34A]' : 'text-[#92400E]'),
    textColor: isMajor ? 'text-[#EF4444]' : (isSynergy ? 'text-[#16A34A]' : 'text-[#92400E]'),
    cardBg: isMajor ? 'bg-[#FFF8F8]' : (isSynergy ? 'bg-[#F8FDF9]' : 'bg-[#FFFBEB]'),
    label: isMajor ? 'Conflict Detected' : (isSynergy ? 'Synergy Detected' : 'Watch Interaction')
  }

  const getIcon = () => {
    if (isMajor) return <AlertTriangle className={styles.iconColor} size={24} />
    if (isSynergy) return <ShieldCheck className={styles.iconColor} size={24} />
    return <AlertCircle className={styles.iconColor} size={24} />
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100]">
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
          initial={{ y: '100%', opacity: 0.9 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0.9 }}
          transition={{ type: "spring", damping: 30, stiffness: 350, mass: 0.8 }}
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-[32px] z-50 p-6 max-h-[85vh] overflow-y-auto"
          style={{ 
            willChange: "transform, opacity",
            paddingBottom: 'calc(32px + env(safe-area-inset-bottom))',
            overscrollBehaviorY: 'contain',
            transform: "translateZ(0)"
          }}
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-6 w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 active:scale-90 transition-transform select-none touch-manipulation"
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div className={cn("w-[52px] h-[52px] rounded-2xl flex items-center justify-center flex-shrink-0", styles.bg)}>
              {getIcon()}
            </div>
            <div>
              <p className="font-bold text-lg text-[#0F1117]">{styles.label}</p>
              <p className={cn("text-xs font-medium capitalize", styles.textColor)}>{conflict.severity} severity</p>
            </div>
          </div>

          <div className={cn("rounded-2xl p-4 mb-6 flex items-center justify-center gap-3", styles.cardBg)}>
            <span className="bg-white/60 text-[#7B61FF] px-3 py-1.5 rounded-lg font-medium text-sm">
              {conflict.supp_a_name || conflict.supp_a?.name}
            </span>
            <span className="text-[#9CA3AF] font-bold">+</span>
            <span className="bg-white/60 text-[#7B61FF] px-3 py-1.5 rounded-lg font-medium text-sm">
              {conflict.supp_b_name || conflict.supp_b?.name}
            </span>
          </div>

          <div className="mb-4">
            <p className="font-semibold text-sm text-[#0F1117] mb-2">Why this happens</p>
            <p className="text-sm text-[#6B7280] leading-relaxed">
              {conflict.ai_explanation || conflict.explanation}
            </p>
          </div>

          {!isMajor && (
            <div className="bg-[#F8FDF9] rounded-2xl p-4 mb-6">
              <p className="font-semibold text-sm text-[#16A34A] mb-1">What to do</p>
              <p className="text-sm text-[#374151] leading-relaxed">
                {conflict.whatToDo || 'Please review your supplement routine or consult with a professional.'}
              </p>
            </div>
          )}

          <p className="text-[10px] text-[#9CA3AF] text-center mt-4 mb-6 px-4">
            Always consult a healthcare professional before changing your supplement routine.
          </p>

          <motion.button 
            whileTap={{ scale: 0.98 }}
            onClick={onClose} 
            className="w-full h-14 bg-[#7B61FF] text-white rounded-2xl font-bold text-sm shadow-lg shadow-purple-200 active:scale-[0.98] transition-all overflow-hidden"
            style={{ 
              WebkitTapHighlightColor: "transparent",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(0)"
            }}
          >
            Got it
          </motion.button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
