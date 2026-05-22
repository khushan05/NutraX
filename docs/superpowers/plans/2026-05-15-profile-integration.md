# Profile Page Supabase Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect the Profile page to real Supabase data, enabling real-time user profile management, statistics, and health goal persistence.

**Architecture:** Refactor the `ProfilePage` component to fetch user data on mount. This involves replacing mock state with real database queries for health goals, analysis stats, and user profile data. Implement auth and database update handlers for profile editing, goal setting, and signing out.

**Tech Stack:** Next.js (App Router), Supabase (Auth/Client), Framer Motion, react-hook-form, zod.

---

### Task 1: Initialize Supabase and State

**Files:**
- Modify: `src/app/(app)/profile/page.tsx`

- [ ] **Step 1: Update imports and state definitions**
Add `createClient` from `@/lib/supabase/client`. Initialize `useState` for `userName`, `userEmail`, `userInitial`, `healthGoals`, and `stats`.

```typescript
import { createClient } from "@/lib/supabase/client"
// ...
const [userName, setUserName] = useState("Loading...")
const [userEmail, setUserEmail] = useState("")
const [userInitial, setUserInitial] = useState("")
const [healthGoals, setHealthGoals] = useState<string[]>([])
const [stats, setStats] = useState({ score: 0, supplements: 0, analyses: 0 })
```

- [ ] **Step 2: Implement `useEffect` for Data Fetching**
Add the hook to fetch `user_profiles`, `stack_items`, and `analyses` data.

```typescript
useEffect(() => {
  const loadData = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Profile and User Info
    const { data: profile } = await supabase.from('user_profiles').select('*').eq('user_id', user.id).single()
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
    setUserName(fullName)
    setUserEmail(user.email || '')
    setUserInitial(fullName.charAt(0).toUpperCase())
    setHealthGoals(profile?.health_goals || [])

    // Stats
    const { data: stack } = await supabase.from('user_stacks').select('id').eq('user_id', user.id).eq('is_active', true).single()
    const { count: suppCount } = await supabase.from('stack_items').select('*', { count: 'exact', head: true }).eq('stack_id', stack?.id)
    const { count: analysisCount } = await supabase.from('analyses').select('*', { count: 'exact', head: true }).eq('user_id', user.id)
    const { data: latestAnalysis } = await supabase.from('analyses').select('overall_score').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).single()
    
    setStats({
      score: latestAnalysis?.overall_score || 0,
      supplements: suppCount || 0,
      analyses: analysisCount || 0
    })
  }
  loadData()
}, [])
```

- [ ] **Step 3: Commit**
```bash
git add src/app/(app)/profile/page.tsx
git commit -m "feat: profile page data fetching"
```

### Task 2: Implement Edit Profile and Health Goals Logic

**Files:**
- Modify: `src/app/(app)/profile/page.tsx`

- [ ] **Step 1: Implement `handleSaveProfile` and `handleSaveGoals`**

```typescript
const handleSaveProfile = async () => {
  const supabase = createClient()
  await supabase.auth.updateUser({ data: { full_name: name } })
  setUserName(name)
  setActiveSheet(null)
  showToast("Profile updated!")
}

const handleSaveGoals = async () => {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('user_profiles').update({ health_goals: goals }).eq('user_id', user.id)
  setHealthGoals(goals)
  setActiveSheet(null)
  showToast("Goals saved!")
}
```

- [ ] **Step 2: Commit**
```bash
git add src/app/(app)/profile/page.tsx
git commit -m "feat: profile and goals update logic"
```

### Task 3: Implement Sign Out

**Files:**
- Modify: `src/app/(app)/profile/page.tsx`

- [ ] **Step 1: Implement `handleSignOut`**

```typescript
const handleSignOut = async () => {
  const supabase = createClient()
  await supabase.auth.signOut()
  router.push('/sign-in')
}
```

- [ ] **Step 2: Commit**
```bash
git add src/app/(app)/profile/page.tsx
git commit -m "feat: implement sign out"
```
