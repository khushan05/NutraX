"use client"

import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { cn } from "@/lib/utils"

export default function WelcomePage() {
  const router = useRouter()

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
        <main
          className={cn(
            "flex min-h-screen flex-col items-center justify-center gap-10 px-6",
            "bg-gradient-to-b from-[#7B61FF] to-[#4528D6] font-sans relative overflow-hidden"
          )}
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-4 w-full max-w-xs relative z-[20]"
          >
            {/* 1. Image - Increased size and moved closer to title */}
            <div className="relative w-[260px] h-[260px] -mb-2">
              <Image
                src="/assets/illustrations/splash-hero.png"
                alt="NutraX Hero"
                fill
                className="object-contain"
                priority
              />
            </div>

            <div className="flex flex-col items-center gap-2">
              {/* 2. Title - Poppins Bold */}
              <h1 className="text-[38px] font-bold text-white text-center tracking-tight leading-tight">
                NutraX
              </h1>
              {/* 3. Subtitle - Poppins Regular */}
              <p className="text-[17px] font-normal text-white/65 text-center leading-relaxed">
                Know what goes into your body.
              </p>
            </div>

            <div className="flex flex-col items-center gap-6 w-full mt-6">
              {/* 4. Button - Poppins SemiBold */}
              <button
                onClick={() => router.push('/features')}
                className={cn(
                  "flex h-15 w-full items-center justify-center rounded-2xl bg-white",
                  "text-lg font-semibold text-[#7B61FF] transition-all active:scale-95 shadow-lg shadow-black/10"
                )}
              >
                Get Started
              </button>

              {/* 5. Sign in text */}
              <p className="text-[15px] font-normal text-white/50 text-center">
                Already have an account?{" "}
                <button
                  onClick={() => router.push('/sign-in')}
                  className="text-white underline opacity-100 font-medium hover:text-white/80 transition-colors"
                >
                  Sign in
                </button>
              </p>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  )
}
