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
- **History Chart Labeling:**
  - Implemented range-first labeling logic for the History chart.
  - **7 DAYS view:** Displays weekday labels (Mon, Tue, Wed) for a wellness-tracking feel.
  - **30 DAYS view:** Displays date labels (May 16, May 22).
  - Prioritizes UI range selection over raw data density to ensure consistent UX.
- **State Logic Standard (Current vs. Historical):**
  - Formally decoupled the application's current state from the historical analysis records.
  - **Current State:** Always derived fresh from `stack_items`. Dashboard scores and conflicts are calculated in real-time and stored in memory.
  - **Historical Log:** The `analyses` table is now purely a read-only log. Deleting records has zero effect on the current app state or metrics.
  - **On-Mount Synchronization:** Home, Analysis, and Insights screens automatically trigger a fresh analysis if missing on mount, ensuring real-time accuracy without DB history dependency.
  - **Threshold:** Interaction analysis and current scores require at least **2 supplements**.
- **State Decoupling & Integrity:**
  - Refactored AppStore to focus exclusively on current stack items and history counts during initial load.
  - Removed cross-dependencies between history deletion and active dashboard state.
  - Eliminated the "latest record" deletion guard, granting users full control over their historical logs.
- **Performance & Input Optimization:**
  - **Add Supplement Screen:** Isolated search state with a 150ms debounce and memoized supplement list items (`SupplementItem`).
  - Achieved instant typing feedback and 60fps category switching by preventing heavy re-renders during active user input.
  - **Filtering UX:** Search now acts as an internal global filter that ignores category selection during active typing, with automatic context restoration upon clearing.
- **Premium Sheet Experience:**
  - **Scroll Locking:** Implemented `useScrollLock` to prevent background "scroll bleed", rubber-banding, and overscroll chaining when sheets are open.
  - **UX Refinement:** Removed top drag handles from all sheets to align with a clean "modal panel" aesthetic.
  - **Animation Tuning:** Optimized transitions using high-performance `translateY` and `opacity` with hardware acceleration (`translateZ(0)`).
  - **Accessibility:** Added consistent cross (`X`) icons to the top-right of all bottom sheets and standardized safe-area bottom padding (`32px + env(safe-area-inset-bottom)`).
- **Auth Screen Polish:**
  - Standardized the use of the new white-background `app-icon.png` in sign-in/sign-up flows.
  - Refined the "Create Account" layout with improved vertical balance, wellness-focused subtitles, and softened Google button styling.
- **UI Responsiveness:**
  - Fixed text clipping and horizontal scrolling for filter/category pills on small Android and narrow mobile screens using `min-w-fit` and `flex-shrink-0`.
- **Empty-State Simplification:** Removed the "Returning User" system to provide a single, premium standard empty-state for all users on Analysis and Insights pages, reducing cognitive load and simplifying state logic.
- **Onboarding Performance:** Eliminated image "pop-in" lag by implementing background preloading for feature slides and adding explicit `decoding="async"` to critical assets (logo, app-icon, illustrations).
- **Auth Redirect Stability:** Resolved "local-to-production" redirect leaks by implementing relative URL generation in `auth/callback` and prioritizing `NEXT_PUBLIC_APP_URL` for server-side redirects.
- **Home Sheet Interaction:** Fixed intermittent sheet closure failures by moving the `AnimatePresence` outside the transformed main container and increasing header z-index to `z-20` to prevent event hijacking.
- **Insights & Profile Alignment:** Standardized layout centering for desktop viewports across Insights and Profile screens, ensuring the bottom navbar remains centered and aligned with the core dashboard design.
- **Timing Label Formatting:** Implemented a centralized `formatTiming` utility in `src/lib/utils.ts` to convert raw database timing keys (e.g., `with_food`) into user-friendly display labels (e.g., `With Food`) across all screens.
- **Micro-Interaction Snappiness:** 
  - Reduced root transition durations from **0.3s to 0.2s** for faster navigation.
  - Standardized tap feedback to a consistent **0.98 scale** across all interactive elements.
  - Added staggered **0.1s entrance sequencing** to dashboard metrics for a more polished feel.
- **Mobile Responsive Standard:** Applied `w-full` standardized containers and horizontal scroll spacers across all screens to ensure a consistent, non-clipped experience on narrow 360px devices.
- **Mascot Sizing:** Finalized the Home hero card mascot at **155x180** for optimal visual balance against the main headline on both mobile and desktop.
- **PWA Implementation:** Configured a web manifest and Apple-specific metadata, enabling NutraX to be installed as a standalone PWA on Android and iOS.
- **Auth Redirect Reliability:** Refactored the authentication callback to dynamically derive the base URL from the request origin, ensuring that redirects correctly remain on localhost during development and on the production domain after deployment.
- **UI Scaling Stability:** Implemented explicit viewport metadata in the root layout to resolve discrepancies where production environments rendered at an incorrect scale compared to localhost.
- **Onboarding Asset Preloading:** Optimized the onboarding experience by implementing native `<link rel="preload">` for critical slide illustrations, eliminating "pop-in" lag during initial feature discovery.
- **Re-render Loop Mitigation:** Stabilized Supabase client instances using `useMemo` across all critical application routes. This resolved an infinite re-render loop that was causing main-thread locking and unresponsive "Finish Setup" buttons on mobile PWA environments.
- **Profile Avatar Stability:** Fixed horizontal compression of the profile avatar on narrow mobile screens by applying `shrink-0` to the container and `min-w-0` with `truncate` to the name/email text fields, ensuring a consistent square appearance regardless of content length.
  - **Flicker-Free Profile Avatar:** Implemented a size-stable placeholder container for the profile avatar on the Home screen that prevents layout collapse and flickering while user authentication data is loading.
- **Startup Performance Optimization:** Eliminated redundant `supabase.auth.getUser()` network calls during application startup and interaction actions by refactoring Zustand store to consume authenticated user context provided by the `useUser()` hook, significantly reducing startup latency.
- **Analysis Architecture Refactoring:** 
  - Strictly decoupled live analysis calculation from historical records. The `analyses` table now acts as a write-only log for history views.
  - Live dashboard score (`latestAnalysis`) is now cached in `localStorage` for instant load, ensuring history deletion has zero impact on the live state.
  - Analysis recalculation triggers restricted *only* to explicit `addSupplement()` and `removeSupplement()` actions, removing all mount-time or navigation-based triggers.
- **UI Stability & Consistency:**
  - **Initial Flash Prevention:** Refactored global store initialization to set `isLoadingStack` to `true` by default. This ensures skeletons are displayed instantly on app boot, eliminating the 1-second "empty state" flash before data synchronization.
  - **Profile Data Integrity:** Refactored the Profile screen to consume the `latestAnalysis` from the global store instead of direct database queries. This ensures the profile score is always accurate and perfectly synced with the Home dashboard, even after history deletion.
  - **Skeleton Standardization:** Unified the Home screen loading experience by implementing full-page skeletons that match the project's premium aesthetic used on History and Profile pages.
  - **PWA Installation Support:**
  - Implemented production-grade service worker (`public/sw.js`) for full PWA installability and offline support.
  - Implemented global `beforeinstallprompt` event capture via Zustand store.
  - Created reusable `InstallPWAButton` component that triggers the native Android system installation dialog.
  - Standardized PWA infrastructure, enabling proactive installation journeys from landing pages or within the app.
- **Root Route Stability & PWA Reliability:**
  - Resolved `ERR_FAILED` on the root domain by removing the redirecting `/` path from the service worker's pre-cache list.
  - Implemented robust error handling in `sw.js` to prevent fetch failures from interrupting browser navigation.
  - Migrated root redirect logic (`/` to `/home` or `/welcome`) to `middleware.ts` for high-performance handling and improved SEO/PWA stability.
  - Enhanced middleware redirect logic to ensure Supabase session cookies are preserved during all redirect cycles, preventing session loss.
- **Click Interception Fix:** Resolved intermittent unresponsiveness on header buttons (e.g., Profile) by ensuring `AnimatePresence` sheet backdrop containers set `pointerEvents: 'none'` during exit animations. This prevents invisible overlays from blocking pointer events before the animation completes. Always apply this pattern when using `fixed inset-0` overlays within `AnimatePresence`.

