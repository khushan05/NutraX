# PWA Installation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable full Android PWA installability for NutraX with a native-triggered installation prompt.

**Architecture:** 
1. A manual service worker in `public/sw.js` to satisfy Chrome's installability requirements and provide basic offline support.
2. A global state management integration (Zustand) to capture and trigger the `beforeinstallprompt` event.
3. A reusable UI component for triggering the installation.

**Tech Stack:** Next.js 16, TypeScript, Zustand, Service Worker API.

---

### Task 1: Create Service Worker

**Files:**
- Create: `public/sw.js`

- [ ] **Step 1: Create `public/sw.js`**
Write a production-grade minimal service worker that handles caching for the start URL and satisfies the `fetch` requirement.

```javascript
const CACHE_NAME = 'nutrax-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/manifest.json',
  '/assets/icons/android-chrome-192x192.png',
  '/assets/icons/android-chrome-512x512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Pass-through for most requests, but ensures we pass the PWA installability check
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

- [ ] **Step 2: Verify file creation**
Check `public/sw.js` exists.

### Task 2: Update App Store for PWA State

**Files:**
- Modify: `src/stores/app-store.ts`

- [ ] **Step 1: Add PWA state and actions**

```typescript
// Add to AppStore interface
  deferredPrompt: any | null;
  setDeferredPrompt: (prompt: any | null) => void;

// Add to store implementation
  deferredPrompt: null,
  setDeferredPrompt: (prompt) => set({ deferredPrompt: prompt }),
```

### Task 3: Create PWA Registration & Listener Component

**Files:**
- Create: `src/components/shared/pwa-registry.tsx`

- [ ] **Step 1: Implement registration and event listener**

```tsx
"use client";

import { useEffect } from "react";
import { useAppStore } from "@/stores/app-store";

export function PWARegistry() {
  const setDeferredPrompt = useAppStore((state) => state.setDeferredPrompt);

  useEffect(() => {
    // Register Service Worker
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log("SW registered:", registration);
          })
          .catch((error) => {
            console.log("SW registration failed:", error);
          });
      });
    }

    // Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      console.log("Captured beforeinstallprompt");
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, [setDeferredPrompt]);

  return null;
}
```

### Task 4: Integrate PWA Registry into Layout

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Add PWARegistry to the root layout**

```tsx
import { PWARegistry } from "@/components/shared/pwa-registry";

// Inside RootLayout children
<body className={poppins.className}>
  <PWARegistry />
  {children}
</body>
```

### Task 5: Implement Install Button Component

**Files:**
- Create: `src/components/shared/install-pwa-button.tsx`

- [ ] **Step 1: Create the button component**

```tsx
"use client";

import { useAppStore } from "@/stores/app-store";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useState } from "react";

export function InstallPWAButton() {
  const { deferredPrompt, setDeferredPrompt } = useAppStore();
  const [isInstalled, setIsInstalled] = useState(false);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the native install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);

    // Clear the deferredPrompt
    setDeferredPrompt(null);
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
  };

  if (!deferredPrompt || isInstalled) {
    return null;
  }

  return (
    <Button 
      onClick={handleInstallClick}
      className="w-full flex items-center justify-center gap-2 bg-[#7B61FF] hover:bg-[#6a52e6] text-white"
    >
      <Download size={18} />
      Install NutraX App
    </Button>
  );
}
```

### Task 6: Add Install Button to Profile Screen

**Files:**
- Modify: `src/app/(app)/profile/page.tsx`

- [ ] **Step 1: Add the button to the Profile UI**
Find a suitable location (e.g., above Logout or in a new section).

### Task 7: Final Audit & Verification

- [ ] **Step 1: Verify Manifest**
Ensure `manifest.json` is served correctly at `/manifest.json`.

- [ ] **Step 2: Verify Service Worker**
Check DevTools Application tab -> Service Workers.

- [ ] **Step 3: Verify Installability**
Check DevTools Lighthouse -> PWA.

- [ ] **Step 4: Verify Custom Button**
Simulate `beforeinstallprompt` in DevTools (Application -> Manifest -> Add to shelf / Install) or use a real Android device.

- [ ] **Step 5: Document Testing Steps**
Provide the user with clear steps for verification on Android Chrome.
