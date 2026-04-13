# Week 1: Database Setup Guide

## Step 1: Create Database Schema (15 minutes)

### Option A: Via Supabase Dashboard (Recommended)
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project: **studious-aaochbwhqjodrercampo**
3. Navigate to **SQL Editor** (left sidebar)
4. Click **+ New Query**
5. Open the file: `database_init.sql`
6. Copy entire content and paste into Supabase SQL editor
7. Click **Run** button
8. Wait for "Success" message (tables created)

### Option B: Via Terminal (Advanced)
```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Push database migrations
supabase db push
```

---

## Step 2: Verify Database Creation (5 minutes)

After running the SQL, verify in Supabase dashboard:

1. **Table Explorer** (left sidebar)
   - Should see 16 tables:
     - ✅ readiness_scores
     - ✅ dashboard_preferences  
     - ✅ morning_briefs
     - ✅ tasks
     - ✅ goals
     - ✅ key_results
     - ✅ habits
     - ✅ habit_completions
     - ✅ focus_sessions
     - ✅ focus_streaks
     - ✅ diary_entries
     - ✅ transactions
     - ✅ budgets
     - ✅ ai_suggestions
     - ✅ ai_extractions
     - ✅ analytics_daily_snapshots

2. **Check RLS Policies**
   - Click any table
   - Select **RLS Policies** tab
   - Should see one policy per table

3. **Check Indexes**
   - Click any table
   - Select **Indexes** tab
   - Verify performance indexes exist

---

## Step 3: Test Database Connection (10 minutes)

Once tables exist, test the connection from the frontend:

### Create a test file: `frontend/lib/db-test.ts`
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

export async function testConnection() {
  try {
    const { data, error } = await supabase
      .from('readiness_scores')
      .select('count(*)')
      .single()

    if (error) throw error
    
    console.log('✅ Database connection successful!')
    return true
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    return false
  }
}
```

### Test from Next.js Route Handler: `frontend/app/api/test-db/route.ts`
```typescript
import { testConnection } from '@/lib/db-test'

export async function GET() {
  const success = await testConnection()
  return Response.json({ success })
}
```

### Run the test:
```bash
cd frontend
npm run dev

# In another terminal:
curl http://localhost:3000/api/test-db

# Should see: {"success":true}
```

---

## Step 4: Supabase Auth Configuration (20 minutes)

### A. Enable Auth Providers in Supabase
1. Go to **Authentication** → **Providers**
2. Ensure **Email** is enabled (default)
3. Configure:
   - Email confirmations: **Confirm email** (recommended)
   - Auto confirm new user: OFF (for production)

### B. Set Auth Redirects
1. Go to **Authentication** → **URL Configuration**  
2. Set **Site URL**: `http://localhost:3000` (development)
3. Add **Redirect URLs**:
   ```
   http://localhost:3000/auth/callback
   http://localhost:3000/dashboard
   ```

### C. Update `.env` (Frontend)
Verify these exist in `frontend/.env.local`:
```env
# Supabase - already configured ✅
NEXT_PUBLIC_SUPABASE_URL=https://aaochbwhqjodrercampo.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[your-anon-key]

# Add for auth callback
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Step 5: Create Auth Context (Frontend) - 25 minutes

### Create: `frontend/lib/auth-context.tsx`
```typescript
'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { User } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

interface AuthContextType {
  user: User | null
  loading: boolean
  signUp: (email: string, password: string) => Promise<any>
  signIn: (email: string, password: string) => Promise<any>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Check logged-in user on mount
  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user ?? null)
      setLoading(false)
    }

    checkUser()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription?.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signUp,
        signIn,
        signOut,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
```

### Update: `frontend/app/layout.tsx`
```typescript
import type { Metadata } from 'next'
import { AuthProvider } from '@/lib/auth-context'
import './globals.css'

export const metadata: Metadata = {
  title: 'Studious',
  description: 'Life OS for Indian CS Students',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
```

---

## Step 6: Create Auth Pages (Week 1 - 45 minutes)

### Create: `frontend/app/auth/login/page.tsx`
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await signIn(email, password)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6">Studious</h1>
        <p className="text-center text-gray-600 mb-8">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium transition"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account?{' '}
          <a href="/auth/signup" className="text-blue-600 hover:underline">
            Sign up
          </a>
        </p>
      </div>
    </div>
  )
}
```

### Create: `frontend/app/auth/signup/page.tsx`
```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await signUp(email, password)
      // Redirect to login (user needs to confirm email)
      router.push('/auth/login?message=Check your email to confirm your account')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6">Studious</h1>
        <p className="text-center text-gray-600 mb-8">Create your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-medium transition"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{' '}
          <a href="/auth/login" className="text-green-600 hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  )
}
```

---

## Step 7: Create Protected Routes (10 minutes)

### Create: `frontend/lib/protected-route.tsx`
```typescript
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export function ProtectedRoute({
  children,
}: {
  children: React.ReactNode
}) {
  const { isAuthenticated, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/auth/login')
    }
  }, [isAuthenticated, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}
```

---

## Week 1 Checklist - Execute in Order

- [ ] **Day 1 (Monday):**
  - [ ] Copy SQL from `database_init.sql` to Supabase SQL Editor (15 min)
  - [ ] Run SQL and verify 16 tables created (5 min)
  - [ ] Test database connection via API endpoint (10 min)

- [ ] **Day 2 (Tuesday):**
  - [ ] Enable Email auth in Supabase → Authentication → Providers (5 min)
  - [ ] Configure auth redirect URLs (5 min)
  - [ ] Create `frontend/lib/auth-context.tsx` (10 min)
  - [ ] Update `frontend/app/layout.tsx` with AuthProvider (5 min)

- [ ] **Day 3 (Wednesday):**
  - [ ] Create login page `/auth/login` (15 min)
  - [ ] Create signup page `/auth/signup` (15 min)
  - [ ] Test login/signup flow (15 min)

- [ ] **Day 4 (Thursday):**
  - [ ] Create protected route wrapper (10 min)
  - [ ] Create dashboard placeholder `/dashboard` (20 min)
  - [ ] Test redirection: unauthenticated → login (10 min)
  - [ ] Test redirection: authenticated → dashboard (10 min)

- [ ] **Day 5 (Friday):**
  - [ ] Deploy to Vercel and test production auth (30 min)
  - [ ] Add error handling and validation (20 min)
  - [ ] Week 1 review and sign-off (30 min)

---

## Timeline
- **Total Week 1 Hours:** 5 hours
- **Database Setup:** 1 hour
- **Auth Context & Pages:** 2 hours  
- **Testing & Deployment:** 2 hours

**Status:** Ready to execute Monday morning
