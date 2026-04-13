'use client'

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

// TASKS API
export const tasksAPI = {
  async getAll(userId: string) {
    try {
      console.log('📋 tasksAPI.getAll called for user:', userId)
      
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('❌ Tasks API Error:', {
          message: error.message,
          code: error.code,
          hint: error.hint,
          details: error.details
        })
        
        // Check if error is about missing table
        if (error.message?.includes('relation "public.tasks" does not exist')) {
          throw new Error('Tasks table not found. Please run the database setup script.')
        }
        
        // Check if it's an RLS policy error
        if (error.message?.includes('new row violates row-level security policy')) {
          console.error('RLS Policy issue - user may not have permission')
          throw new Error('Permission denied: Check RLS policy configuration')
        }
        
        throw error
      }
      
      console.log('✅ Tasks loaded:', data?.length || 0, 'tasks')
      return data || []
    } catch (error: any) {
      console.error('❌ Failed to fetch tasks:', {
        message: error?.message || error,
        code: error?.code,
        details: error?.details
      })
      throw error
    }
  },

  async create(task: any) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{
          ...task,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
      
      if (error) {
        console.error('Create task error:', error.message)
        throw error
      }
      return data?.[0] || null
    } catch (error: any) {
      console.error('Failed to create task:', error?.message || error)
      throw error
    }
  },

  async update(taskId: string, updates: any) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', taskId)
        .select()
      
      if (error) throw error
      return data?.[0] || null
    } catch (error: any) {
      console.error('Failed to update task:', error?.message || error)
      throw error
    }
  },

  async complete(taskId: string, completed: boolean) {
    return this.update(taskId, { completed })
  },

  async delete(taskId: string) {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
      
      if (error) throw error
      return true
    } catch (error: any) {
      console.error('Failed to delete task:', error?.message || error)
      throw error
    }
  },
}

// HABITS API
export const habitsAPI = {
  async getAll(userId: string) {
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true })
    if (error) throw error
    return data || []
  },

  async create(habit: any) {
    const { data, error } = await supabase
      .from('habits')
      .insert([habit])
      .select()
    if (error) throw error
    return data?.[0] || null
  },

  async logCompletion(habitId: string, userId: string, note?: string) {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('habit_completions')
      .insert([
        {
          habit_id: habitId,
          user_id: userId,
          completed_date: today,
          note,
        },
      ])
      .select()
    if (error) throw error
    return data?.[0] || null
  },

  async getTodayCompletions(userId: string) {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('habit_completions')
      .select('*')
      .eq('user_id', userId)
      .eq('completed_date', today)
    if (error) throw error
    return data || []
  },
}

// FOCUS SESSIONS API
export const focusAPI = {
  async create(session: any) {
    const { data, error } = await supabase
      .from('focus_sessions')
      .insert([session])
      .select()
    if (error) throw error
    return data?.[0] || null
  },

  async endSession(sessionId: string, actualDuration: number, quality: string) {
    const { data, error } = await supabase
      .from('focus_sessions')
      .update({
        actual_duration: actualDuration,
        focus_quality: quality,
        ended_at: new Date().toISOString(),
      })
      .eq('id', sessionId)
      .select()
    if (error) throw error
    return data?.[0] || null
  },

  async getTodaySessions(userId: string) {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('focus_sessions')
      .select('*')
      .eq('user_id', userId)
      .gte('started_at', `${today}T00:00:00`)
      .lte('started_at', `${today}T23:59:59`)
    if (error) throw error
    return data || []
  },

  async getStreak(userId: string) {
    const { data, error } = await supabase
      .from('focus_streaks')
      .select('*')
      .eq('user_id', userId)
      .single()
    if (error) throw error
    return data
  },
}

// DIARY API
export const diaryAPI = {
  async create(entry: any) {
    const { data, error } = await supabase
      .from('diary_entries')
      .insert([entry])
      .select()
    if (error) throw error
    return data?.[0] || null
  },

  async getTodayEntry(userId: string) {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('diary_entries')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', `${today}T00:00:00`)
      .lte('created_at', `${today}T23:59:59`)
      .single()
    if (error) return null
    return data
  },

  async getAll(userId: string, limit = 30) {
    const { data, error } = await supabase
      .from('diary_entries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return data || []
  },
}

// GOALS API
export const goalsAPI = {
  async getAll(userId: string) {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create(goal: any) {
    const { data, error } = await supabase
      .from('goals')
      .insert([goal])
      .select()
    if (error) throw error
    return data?.[0] || null
  },

  async updateProgress(goalId: string, progressPercent: number) {
    const { data, error } = await supabase
      .from('goals')
      .update({ progress_percent: progressPercent })
      .eq('id', goalId)
      .select()
    if (error) throw error
    return data?.[0] || null
  },
}

// FINANCE API
export const financeAPI = {
  async logTransaction(transaction: any) {
    const { data, error } = await supabase
      .from('transactions')
      .insert([transaction])
      .select()
    if (error) throw error
    return data?.[0] || null
  },

  async getTransactions(userId: string, days = 30) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .gte('transaction_date', startDate.toISOString().split('T')[0])
      .order('transaction_date', { ascending: false })
    if (error) throw error
    return data || []
  },

  async getMonthlySpent(userId: string) {
    const startDate = new Date()
    startDate.setDate(1)
    const { data, error } = await supabase
      .from('transactions')
      .select('amount')
      .eq('user_id', userId)
      .gte('transaction_date', startDate.toISOString().split('T')[0])
    
    if (error) throw error
    const total = (data || []).reduce((sum, t) => sum + (t.amount || 0), 0)
    return total
  },
}

// READINESS SCORE CALCULATION
export const readinessAPI = {
  async calculateScore(userId: string) {
    const today = new Date().toISOString().split('T')[0]

    // Get today's data
    const [tasksRes, habitsRes, focusRes, diaryRes] = await Promise.all([
      supabase
        .from('tasks')
        .select('completed')
        .eq('user_id', userId)
        .eq('completed', true)
        .gte('updated_at', `${today}T00:00:00`),
      supabase
        .from('habit_completions')
        .select('*')
        .eq('user_id', userId)
        .eq('completed_date', today),
      supabase
        .from('focus_sessions')
        .select('actual_duration')
        .eq('user_id', userId)
        .gte('started_at', `${today}T00:00:00`),
      supabase
        .from('diary_entries')
        .select('mood, energy')
        .eq('user_id', userId)
        .gte('created_at', `${today}T00:00:00`)
        .single(),
    ])

    // Calculate metrics (0-100 scale)
    const moodScore = diaryRes.data?.mood ? Math.min((diaryRes.data.mood as number) * 20, 100) : 50
    const energyScore = diaryRes.data?.energy ? Math.min((diaryRes.data.energy as number) * 20, 100) : 50
    const focusMinutes = (focusRes.data || []).reduce((sum, s) => sum + (s.actual_duration || 0), 0)
    const habitsCompleted = (habitsRes.data || []).length
    const tasksCompleted = (tasksRes.data || []).length

    // Readiness formula: (Mood×0.25) + (Energy×0.25) + (Focus×0.25) + (Habits×0.25)
    const focusRate = Math.min((focusMinutes / 60) * 100, 100) // Convert minutes to percentage
    const habitRate = Math.min(habitsCompleted * 20, 100) // 5 habits = 100%

    const calculatedScore = Math.round(
      (moodScore * 0.25 + energyScore * 0.25 + focusRate * 0.25 + habitRate * 0.25)
    )

    // Save score
    const { data, error } = await supabase
      .from('readiness_scores')
      .upsert(
        {
          user_id: userId,
          date: today,
          mood_score: moodScore,
          energy_score: energyScore,
          focus_completion_rate: focusRate,
          habit_completion_rate: habitRate,
          calculated_score: calculatedScore,
        },
        { onConflict: 'user_id,date' }
      )
      .select()

    if (error) throw error
    return data?.[0] || null
  },

  async getTodayScore(userId: string) {
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('readiness_scores')
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .single()
    if (error) return null
    return data
  },
}

// ANALYTICS API
export const analyticsAPI = {
  async recordSnapshot(userId: string) {
    const today = new Date().toISOString().split('T')[0]

    // Get today's data
    const [tasksRes, habitsRes, focusRes, diaryRes] = await Promise.all([
      supabase
        .from('tasks')
        .select('completed')
        .eq('user_id', userId)
        .eq('completed', true)
        .gte('updated_at', `${today}T00:00:00`),
      supabase
        .from('habit_completions')
        .select('*')
        .eq('user_id', userId)
        .eq('completed_date', today),
      supabase
        .from('focus_sessions')
        .select('actual_duration')
        .eq('user_id', userId)
        .gte('started_at', `${today}T00:00:00`),
      supabase
        .from('diary_entries')
        .select('mood')
        .eq('user_id', userId)
        .gte('created_at', `${today}T00:00:00`)
        .single(),
    ])

    const focusMinutes = (focusRes.data || []).reduce((sum, s) => sum + (s.actual_duration || 0), 0)

    const { data, error } = await supabase
      .from('analytics_daily_snapshots')
      .upsert(
        {
          user_id: userId,
          date: today,
          tasks_completed: tasksRes.data?.length || 0,
          focus_minutes: Math.round(focusMinutes / 60),
          habits_completed: habitsRes.data?.length || 0,
          avg_mood: diaryRes.data?.mood || 0,
        },
        { onConflict: 'user_id,date' }
      )
      .select()

    if (error) throw error
    return data?.[0] || null
  },

  async getWeekly(userId: string) {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 7)
    const { data, error } = await supabase
      .from('analytics_daily_snapshots')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: true })
    if (error) throw error
    return data || []
  },
}
