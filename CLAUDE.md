# NutraX — AI Agent Instructions

## Project

NutraX is a premium supplement stack analyzer. Think Apple Health meets Stripe's design quality.
Every screen must feel like a $10M funded startup built it.

## Tech Stack

- Next.js 14 App Router, TypeScript (strict), Tailwind CSS
- shadcn/ui components, Framer Motion animations
- Supabase (auth + database), Zustand (state), Chart.js
- Poppins font (already configured), lucide-react icons

## Design System (NEVER deviate from this)

- Primary: #7B61FF | Dark: #5B3DF1 | Darker: #4528D6
- Secondary fills: #EDE9FF | #D8D2FF
- Success: #22C55E | Warning: #F59E0B | Danger: #EF4444 | Info: #3B82F6
- Neutral: #0F1117 | #1C1F26 | #2C313A | #6B7280
- Font: Poppins — headings SemiBold, body Regular, labels Medium
- Border radius: 8px buttons/inputs, 12px cards, 16px modals, 24px bottom sheets
- Shadows: 0 2px 8px rgba(0,0,0,0.06) cards | 0 8px 24px rgba(0,0,0,0.08) modals

## Quality Bar — EVERY component must have:

- Loading state (skeleton or spinner)
- Error state (red message, not console.log)
- Empty state (illustration + helpful message)
- Mobile responsive (mobile-first, then desktop)
- Hover + active + focus states on all interactive elements
- Framer Motion entrance animation (fadeUp or fadeIn, 0.3s max)

## File Structure

- Pages: src/app/(auth)/ | src/app/(onboarding)/ | src/app/(app)/
- Components: src/components/ui/ | src/components/layout/ | src/components/shared/
- Logic: src/lib/ | src/hooks/ | src/stores/ | src/types/

## Animation Rules

- Page entrance: fade up from y:10 to y:0, opacity 0→1, duration 0.4s
- Stagger children: 0.08s delay between each
- Hover: scale(1.02) on cards, scale(1.05) on buttons — ease-out 0.15s
- Never animate layout shifts — only opacity and transform

## Code Rules

- Always use TypeScript with full types — no `any`
- Always use `cn()` from src/lib/utils for className merging
- Always handle loading + error states
- Use Server Components by default, add "use client" only when needed
- Use Next.js Image component for all images
- All forms use react-hook-form + zod validation

## Assets

- Logo: src/assets/logo.svg
- Illustrations: public/assets/illustrations/splash-hero.png etc
- Icons: public/assets/icons/icon-192.png etc

## CURRENT BUILD STATUS

### Completed Screens ✅

- S1: /onboarding/welcome — splash screen
- S2: /onboarding/features — 3 slide carousel
- S3: /sign-in + /sign-up — auth screens
- S4: /onboarding/profile-setup — 3 step stepper
- S7: /home — dashboard with arc gauge, vita mascot, bottom sheets
- S8: /add — supplement search + add bottom sheet
- S9: /analysis — dark charts, radar, bar, donut
- S10: /score — score card with share + vita mascot

### In Progress 🔄

- S10: Adding Vita mascot to score card and home hero card
- Need remove.bg on vita images first

### Remaining ❌

- S11: /history — score trend line chart
- S12: /profile — settings, health goals edit

### After Screens Done

- Connect real Supabase data (replace mock data)
- Build analysis engine in src/lib/analysis/engine.ts
- Add Gemini API for AI explanations
- PWA setup + Vercel deploy

### Key Technical Notes

- Dev server: run "npx next dev" in PowerShell terminal
- Never use curl/wget — doesn't work on Windows PowerShell
- Route groups: (app), (auth), (onboarding) — URLs don't include folder name
- All pages max-w-[430px] mx-auto for mobile-first
- Vita mascot images in public/assets/illustrations/
- Score → Vita: 90+=aplus, 70-89=good, 60-69=okay, <60=bad, home=hello

### Design Tokens

- Primary: #7B61FF | Dark: #4528D6
- Background: #F8F7FF
- Font: Poppins
- Bottom nav on all app screens
- Active nav color: #7B61FF
