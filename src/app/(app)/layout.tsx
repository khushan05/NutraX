"use client"

import { BottomNav } from "@/components/shared/bottom-nav"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#F8F7FF] flex justify-center pb-24 font-sans">
      <div className="w-full max-w-[430px] flex flex-col min-h-screen">
        {children}
        <BottomNav />
      </div>
    </div>
  )
}
