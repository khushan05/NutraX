"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { motion } from "framer-motion"
import { createClient } from "@/lib/supabase/client"

export default function WelcomePage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        router.push('/home')
      }
    }
    checkAuth()
  }, [router, supabase])

  return (
    <div className="min-h-svh w-full bg-[#E5E7EB] flex items-center justify-center font-sans">
      <div className="w-full max-w-[430px] h-[100dvh] bg-gradient-to-b from-[#7B61FF] to-[#4528D6] relative overflow-hidden md:rounded-3xl md:shadow-2xl">
        <motion.main 
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="flex flex-col items-center justify-center p-6 h-full w-full -mt-10"
        >

          {/* 1. Logo */}
          <div className="flex flex-col items-center relative top-10">
            <Image
              src="/assets/logo.webp"
              width={300}
              height={300}
              alt="NutraX"
              priority
              decoding="async"
            />
          </div>

          <div className="flex flex-col items-center gap-4 mt-1">
            {/* 3. Subtitle */}
            <div className="flex flex-col items-center">
              <p className="text-[17px] font-normal text-white/80 text-center leading-relaxed">
                Know what goes into your body.
              </p>
            </div>

            <div className="flex flex-col items-center gap-3 w-full">
              {/* 4. Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => router.push('/features')}
                className="flex h-15 w-full max-w-xs items-center justify-center rounded-2xl bg-white text-lg font-semibold text-[#7B61FF] shadow-lg transition-all cursor-pointer overflow-hidden"
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                Get Started
              </motion.button>

              {/* 5. Sign in */}
              <div className="text-white">
                <p className="text-[15px] font-normal text-white/60 text-center">
                  Already have an account?{" "}
                  <button
                    onClick={() => router.push('/sign-in')}
                    className="text-white underline font-medium hover:text-white/80 transition-colors"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </div>
          </div>
        </motion.main>
      </div>
    </div>
  )
}
