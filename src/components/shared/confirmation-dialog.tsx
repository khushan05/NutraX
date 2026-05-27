"use client"

import { motion, AnimatePresence } from "framer-motion"
import { AlertCircle, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConfirmationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  isDestructive?: boolean
  isLoading?: boolean
}

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isDestructive = false,
  isLoading = false
}: ConfirmationDialogProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            style={{ willChange: "opacity" }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.8 }}
            className="relative w-full max-w-[340px] bg-white rounded-[32px] p-6 shadow-2xl flex flex-col items-center text-center overflow-hidden"
            style={{ 
              willChange: "transform, opacity",
              transform: "translateZ(0)"
            }}
          >
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center mb-4",
              isDestructive ? "bg-red-50 text-red-500" : "bg-[#F5F3FF] text-[#7B61FF]"
            )}>
              <AlertCircle size={28} />
            </div>

            <h3 className="text-xl font-bold text-[#0F1117] mb-2">{title}</h3>
            <p className="text-sm text-[#6B7280] leading-relaxed mb-8">
              {description}
            </p>

            <div className="w-full flex flex-col gap-2">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onConfirm}
                disabled={isLoading}
                className={cn(
                  "w-full h-14 rounded-2xl font-bold text-sm shadow-lg transition-all flex items-center justify-center",
                  isDestructive 
                    ? "bg-red-500 text-white shadow-red-100" 
                    : "bg-[#7B61FF] text-white shadow-purple-100",
                  isLoading && "opacity-70 cursor-not-allowed"
                )}
              >
                {isLoading ? "Processing..." : confirmLabel}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                disabled={isLoading}
                className="w-full h-12 text-[#9CA3AF] font-bold text-sm transition-colors hover:text-[#6B7280]"
              >
                {cancelLabel}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
