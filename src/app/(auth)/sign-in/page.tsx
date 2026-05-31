"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"

const signInSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

type SignInValues = z.infer<typeof signInSchema>

export default function SignInPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
  })

  const onSubmit = async (data: SignInValues) => {
    setLoading(true)
    setError(null)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (signInError) throw signInError

      router.push("/home")
    } catch (err) {
      setError((err as Error).message || "Invalid email or password")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      const origin = window.location.origin;
      const redirectTo = `${origin}/auth/callback`;
      
      const { error: googleError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectTo,
        },
      })
      if (googleError) throw googleError
    } catch (err) {
      setError((err as Error).message || "Failed to sign in with Google")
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
        <main className="min-h-screen bg-white flex items-center justify-center px-6 font-sans">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-full max-w-sm flex flex-col gap-6 mt-[-40px]"
          >
            {/* 1. Logo + Title */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-6 overflow-hidden rounded-2xl shadow-lg shadow-purple-500/20">
                <Image
                  src="/assets/app-icon.png"
                  width={80}
                  height={80}
                  alt="NutraX"
                  className="rounded-2xl"
                  priority
                  decoding="async"
                />
              </div>
              <h2 className="text-[28px] font-semibold text-[#0F1117] leading-tight">
                Welcome back
              </h2>
              <p className="text-[#6B7280] text-sm mt-1">
                Sign in to your account
              </p>
            </div>

            {/* 2. Google Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleGoogleSignIn}
              className={cn(
                "flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white transition-all overflow-hidden",
                "hover:bg-gray-50 cursor-pointer"
              )}
              style={{ 
                WebkitTapHighlightColor: "transparent",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(0)"
              }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path
                  fill="#4285F4"
                  d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
                />
                <path
                  fill="#34A853"
                  d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"
                />
                <path
                  fill="#FBBC05"
                  d="M3.964 10.706c-.18-.54-.282-1.117-.282-1.706s.102-1.166.282-1.706V4.962H.957A8.996 8.996 0 000 9c0 1.497.366 2.91 1.008 4.156l2.956-2.45z"
                />
                <path
                  fill="#EA4335"
                  d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.443 2.048.957 4.962l3.007 2.332C4.672 5.164 6.656 3.58 9 3.58z"
                />
              </svg>
              <span className="text-[15px] font-medium text-[#0F1117]">
                Continue with Google
              </span>
            </motion.button>

            {/* 3. Divider */}
            <div className="flex items-center gap-3">
              <hr className="flex-1 border-gray-200" />
              <span className="text-sm text-[#9CA3AF]">or</span>
              <hr className="flex-1 border-gray-200" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <input
                  {...register("email")}
                  type="email"
                  placeholder="Email address"
                  className={cn(
                    "h-12 w-full rounded-xl border border-gray-200 px-4 text-sm transition-all outline-none",
                    "focus:border-[#7B61FF] focus:ring-1 focus:ring-[#7B61FF]/20",
                    errors.email && "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                  )}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 ml-1">{errors.email.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="relative">
                  <input
                    {...register("password")}
                    type="password"
                    placeholder="Password"
                    className={cn(
                      "h-12 w-full rounded-xl border border-gray-200 px-4 text-sm transition-all outline-none",
                      "focus:border-[#7B61FF] focus:ring-1 focus:ring-[#7B61FF]/20",
                      errors.password && "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    )}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500 ml-1">{errors.password.message}</p>
                )}
                <div className="flex justify-end mt-1">
                  <button
                    type="button"
                    className="text-sm text-[#7B61FF] font-medium hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm text-center">
                  {error}
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                disabled={loading}
                type="submit"
                className={cn(
                  "flex h-12 w-full items-center justify-center rounded-xl bg-[#7B61FF] text-white font-semibold transition-all overflow-hidden",
                  "shadow-md shadow-[#7B61FF]/20 disabled:opacity-70 disabled:cursor-not-allowed"
                )}
                style={{ 
                  WebkitTapHighlightColor: "transparent",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(0)"
                }}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  "Sign In"
                )}
              </motion.button>
            </form>

            {/* Bottom Text */}
            <p className="text-center text-sm text-[#6B7280]">
              Don&apos;t have an account?{" "}
              <button
                onClick={() => router.push("/sign-up")}
                className="text-[#7B61FF] font-semibold underline cursor-pointer"
              >
                Sign up
              </button>
            </p>
          </motion.div>
        </main>
      </div>
    </div>
  )
}
