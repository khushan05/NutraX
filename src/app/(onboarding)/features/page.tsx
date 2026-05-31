"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { cn } from "@/lib/utils"

const SLIDES = [
  {
    image: "/assets/illustrations/slide-analyze.webp",
    title: "Analyze Your Stack",
    sub: "See exactly which supplements conflict with each other.",
  },
  {
    image: "/assets/illustrations/slide-shield.webp",
    title: "Safety First",
    sub: "Get science-backed safety scores for your combination.",
  },
  {
    image: "/assets/illustrations/slide-trophy.webp",
    title: "Optimize Your Routine",
    sub: "See how your stack performs as a complete system.",
  },
]

export default function FeaturesPage() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const router = useRouter()

  // Surgical Preload: Warm the browser cache for all slide images on mount
  useEffect(() => {
    SLIDES.forEach((slide) => {
      const img = new window.Image()
      img.src = slide.image
    })
  }, [])

  const isLastSlide = currentSlide === SLIDES.length - 1

  const handleNext = () => {
    if (isLastSlide) {
      router.push("/sign-up")
    } else {
      setCurrentSlide((prev) => prev + 1)
    }
  }


  return (
    <div className="min-h-svh w-full bg-[#E5E7EB] flex items-center justify-center font-sans">
      <div className="w-full max-w-[430px] h-[100dvh] bg-gradient-to-b from-[#7B61FF] to-[#4528D6] relative overflow-hidden md:rounded-3xl md:shadow-2xl flex flex-col">
        <motion.main 
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="flex flex-col flex-1 justify-between px-6 py-8 -mt-10"
        >

          {/* TOP: Empty space placeholder for removed Skip button */}
          <div className="h-6"></div>

          {/* MIDDLE: Slides */}
          <div className="flex-1 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex flex-col items-center gap-4 w-full"
              >
                <div className="relative w-[180px] h-[180px]">
                  <Image
                    src={SLIDES[currentSlide].image}
                    alt={SLIDES[currentSlide].title}
                    fill
                    sizes="180px"
                    className="object-contain"
                    priority
                    decoding="async"
                  />
                </div>

                <div className="flex flex-col items-center gap-1">
                  <h2 className="text-[28px] font-bold text-white text-center leading-tight">
                    {SLIDES[currentSlide].title}
                  </h2>
                  <p className="text-[15px] font-normal text-white/70 text-center max-w-[280px] leading-relaxed">
                    {SLIDES[currentSlide].sub}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* BOTTOM: Indicators and Button */}
          <div className="flex flex-col items-center w-full mt-4">
            {/* Dot Indicators */}
            <div className="flex justify-center items-center gap-2 mb-6">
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
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleNext}
              className={cn(
                "flex h-14 w-full max-w-xs items-center justify-center rounded-2xl bg-white",
                "text-base font-bold text-[#7B61FF] transition-all",
                "shadow-lg shadow-black/10 cursor-pointer overflow-hidden"
              )}
              style={{ 
                WebkitTapHighlightColor: "transparent",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(0)"
              }}
            >
              {isLastSlide ? "Let's Start" : "Next"}
            </motion.button>
          </div>
        </motion.main>
      </div>
    </div>
  )
}
