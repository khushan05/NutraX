"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { cn } from "@/lib/utils"

const SLIDES = [
  {
    image: "/assets/illustrations/slide-analyze.png",
    title: "Analyze Your Stack",
    sub: "See exactly which supplements conflict with each other.",
  },
  {
    image: "/assets/illustrations/slide-shield.png",
    title: "Safety First",
    sub: "Get science-backed safety scores for your combination.",
  },
  {
    image: "/assets/illustrations/slide-trophy.png",
    title: "Your Stack Score",
    sub: "Share your grade and compete with friends.",
  },
]

export default function FeaturesPage() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const router = useRouter()

  const isLastSlide = currentSlide === SLIDES.length - 1

  const handleNext = () => {
    if (isLastSlide) {
      router.push("/sign-up")
    } else {
      setCurrentSlide((prev) => prev + 1)
    }
  }

  const handleSkip = () => {
    router.push("/sign-up")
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
        <main
          className={cn(
            "flex min-h-screen flex-col justify-between px-6 py-16",
            "bg-gradient-to-b from-[#7B61FF] to-[#4528D6] font-sans"
          )}
        >
          {/* TOP: Skip Button */}
          <div className="flex justify-end w-full">
            <button
              onClick={handleSkip}
              className="text-sm font-medium text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>

          {/* MIDDLE: Slides */}
          <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex flex-col items-center gap-6 w-full"
              >
                <div className="relative w-[180px] h-[180px]">
                  <Image
                    src={SLIDES[currentSlide].image}
                    alt={SLIDES[currentSlide].title}
                    fill
                    className="object-contain"
                    priority
                  />
                </div>

                <div className="flex flex-col items-center gap-2">
                  <h2 className="text-[28px] font-bold text-white text-center leading-tight">
                    {SLIDES[currentSlide].title}
                  </h2>
                  <p className="text-[15px] font-normal text-white/65 text-center max-w-[280px] leading-relaxed">
                    {SLIDES[currentSlide].sub}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* BOTTOM: Indicators and Button */}
          <div className="flex flex-col items-center w-full">
            {/* Dot Indicators */}
            <div className="flex justify-center items-center gap-2 mb-8">
              {SLIDES.map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "rounded-full transition-all duration-300",
                    index === currentSlide
                      ? "w-2 h-2 bg-white"
                      : "w-1.5 h-1.5 bg-white/30"
                  )}
                />
              ))}
            </div>

            {/* Primary Action Button */}
            <button
              onClick={handleNext}
              className={cn(
                "flex h-14 w-full max-w-xs items-center justify-center rounded-2xl bg-white",
                "text-base font-bold text-[#7B61FF] transition-all",
                "active:scale-95 hover:scale-[1.02] shadow-lg shadow-black/10 cursor-pointer"
              )}
            >
              {isLastSlide ? "Let's Start" : "Next"}
            </button>
          </div>
        </main>
      </div>
    </div>
  )
}
