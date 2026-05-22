# NutraX Project Context

## Project Overview
NutraX is a premium supplement stack analyzer built with a focus on high-end design quality. It provides users with analytical insights into their supplement combinations, including safety, synergy, and balance scores.

## Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (Strict)
- **Styling:** Tailwind CSS, Framer Motion
- **UI Components:** shadcn/ui
- **Backend:** Supabase (Auth & Database)
- **State Management:** Zustand
- **Charting:** Chart.js, react-chartjs-2
- **Icons:** lucide-react

## File Structure
- `src/app/(app)/`: Core application routes (home, analysis, history, profile, etc.)
- `src/app/(auth)/`: Authentication routes
- `src/app/(onboarding)/`: Onboarding experience screens
- `src/components/ui/`: shadcn/ui shared components
- `src/components/shared/`: Custom shared application components (e.g., charts)
- `src/lib/`: Utilities and API clients (Supabase)
- `src/stores/`: Global Zustand state management
- `src/types/`: TypeScript interface definitions
- `tests/visual/`: Playwright visual regression tests
- `docs/superpowers/plans/`: Implementation plans for features

## Building and Running
- **Development Server:** `npm run dev`
- **Build:** `npm run build`
- **Linting:** `npm run lint`
- **Testing (Playwright):** `npm run pw:test` or `npx playwright test`

## Development Conventions
- **Mobile-First:** All pages are designed for a mobile-first approach.
- **Design System:** Use established tokens and adhere to premium startup aesthetic standards.
- **Component Quality:** Every component must include loading, error, and empty states.
- **Animations:** Use Framer Motion for entrance and hover effects.
- **TypeScript:** Strict typing is required (no `any`).

## Recent Improvements
- **Request a Supplement:** Users can now request new supplements directly from the Add screen if a search yields no results.
- **Vita Mascot Unification:** All mascot reactions are now centrally controlled via `getVitaImage` in `src/lib/utils.ts`. 
  - **Empty Stack State:** Users with no supplements always see `vita-hello.png`.
  - **Analyzed State:** Mascots update reactively based on score thresholds (>=90, >=70, >=60, <60).
- **Home Screen Refinement:** Established a locked, premium 2-zone Hero card layout and vertical header hierarchy, ensuring stable, production-ready dashboard aesthetics.
- **Router Stability:** Refactored all critical routes to use `mounted` state guards, resolving "Router action dispatched before initialization" errors.
- **Analysis Screen Polish:** Aligned Analysis UI with the Home screen's design language, standardized icons, and enhanced bottom sheet interactions.
- **Score Page Polish:** 
  - Integrated high-quality image export (`dom-to-image-more`) with dynamic color function sanitization and decorative layer filtering.
  - Stabilized and component-contained the Score screen dependencies.
  - Finalized vertical density and visual polish for the Score card to ensure premium consistency.
- **Performance & Smoothness:**
  - **Hydration Guards:** Implemented loading skeletons and store-aware hydration checks on the Home screen to eliminate "empty state" flashing.
  - **Navigation Optimization:** Migrated all manual `router.push` navbar triggers to Next.js `Link` components, enabling background prefetching and instant tab switching.
  - **Animation Tuning:** Optimized all bottom sheets and backdrops with hardware acceleration (`will-change`) and performance-tuned spring settings for a lag-free mobile experience.
- **Profile Screen & Sheets:**
  - **Enhanced Sheet Layout:** Refactored the generic `Sheet` component to support sticky footers and independent content scrolling, ensuring CTA buttons are always visible on mobile.
  - **NutraX Pro Waitlist:** Implemented a specialized, high-z-index waitlist sheet with optimized safe-area padding and a permanent action area.
  - **MVP Privacy Section:** Simplified the Privacy sheet into an honest, informational layout, removing interactive toggles for a cleaner MVP approach.
- **Insights Experience:**
  - **Interactive Filtering:** Added a horizontal filter bar to the Insights screen, allowing users to instantly scan interactions by severity (Synergy, Minor, Moderate, Major) with smooth layout transitions.
- **Logic & Interaction:**
  - Standardized conflict/watch/good pair status logic across all components, prioritizing correct severity evaluation.
  - Removed browser-default mobile tap highlights using `-webkit-tap-highlight-color: transparent` and `touch-manipulation`.
  - Polished touch interactions and animations across Home and Analysis screens.
- **Analysis Engine:** Updated score calculation logic to include balance dosage penalties and a refined synergy score bonus.

