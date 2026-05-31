import { motion } from "framer-motion"
import { Check, AlertCircle, Info, Star, LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToastType = 'success' | 'error' | 'info' | 'waitlist'

interface ToastProps {
  title: string
  subtitle?: string
  type?: ToastType
}

const typeConfigs: Record<ToastType, { icon: LucideIcon; iconClass: string; bgColor: string }> = {
  success: {
    icon: Check,
    iconClass: 'text-[#22C55E]',
    bgColor: 'bg-[#F0FDF4]'
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-[#EF4444]',
    bgColor: 'bg-[#FEF2F2]'
  },
  info: {
    icon: Info,
    iconClass: 'text-[#3B82F6]',
    bgColor: 'bg-[#EFF6FF]'
  },
  waitlist: {
    icon: Star,
    iconClass: 'text-[#7B61FF]',
    bgColor: 'bg-[#F5F3FF]'
  }
}

export function Toast({ title, subtitle, type = 'success' }: ToastProps) {
  const config = typeConfigs[type]
  const Icon = config.icon

  return (
    <motion.div
      initial={{ y: -100, x: "-50%", opacity: 0 }}
      animate={{ y: 0, x: "-50%", opacity: 1 }}
      exit={{ y: -100, x: "-50%", opacity: 0 }}
      transition={{ type: "spring", damping: 30, stiffness: 350 }}
      className="fixed top-8 left-1/2 z-[1000] w-[90%] max-w-[400px] bg-white/80 backdrop-blur-xl border border-white/20 shadow-[0_20px_50px_rgba(123,97,255,0.15)] rounded-[24px] p-4 flex items-center gap-4 overflow-hidden"
    >
      {/* Background soft glow */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
      
      <div className={cn("w-11 h-11 rounded-[16px] flex items-center justify-center flex-shrink-0 shadow-sm relative z-10", config.bgColor)}>
        <Icon className={config.iconClass} size={22} strokeWidth={2.5} />
      </div>
      
      <div className="flex flex-col relative z-10">
        <p className="text-[15px] font-bold text-[#0F1117] leading-tight tracking-tight">
          {title}
        </p>
        {subtitle && (
          <p className="text-[12px] text-[#6B7280] font-medium mt-1 leading-snug opacity-90">
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  )
}
