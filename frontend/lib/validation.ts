import { z } from 'zod'

// ============================================
// TASK VALIDATION SCHEMA
// ============================================
export const taskSchema = z.object({
  title: z.string().min(3, 'Min 3 characters').max(200, 'Max 200 characters'),
  priority: z.enum(['urgent', 'high', 'medium', 'low']).default('medium'),
  domain: z.enum(['Dev', 'Finance', 'Work', 'College', 'Career', 'Personal', 'Learning']).optional(),
  due_date: z.string().date().optional(),
  due_time: z.string().regex(/^\d{2}:\d{2}$/, 'HH:MM format').optional(),
  energy: z.enum(['high', 'medium', 'low']).optional(),
  description: z.string().max(5000).optional(),
  goal_ids: z.array(z.string().uuid()).optional().default([]),
  completed: z.boolean().optional().default(false),
}).refine(
  (data) => !data.due_time || data.due_date,
  { message: 'Date required if time is set', path: ['due_time'] }
)

export type Task = z.infer<typeof taskSchema> & { 
  id?: string; 
  created_at?: string; 
  updated_at?: string;
  bucket?: 'today' | 'upcoming' | 'anytime' | 'someday';
  deleted_at?: string | null;
}

// ============================================
// HABIT VALIDATION SCHEMA
// ============================================
export const habitSchema = z.object({
  name: z.string().min(2, 'Min 2 characters').max(100, 'Max 100 characters'),
  emoji: z.string().length(2, 'Single emoji required').optional(),
  frequency: z.enum(['daily', '3xweek', 'weekly']),
  target: z.number().positive('Must be > 0'),
  unit: z.string().min(1, 'Unit required').max(50),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Valid hex color').optional(),
  current: z.number().min(0).optional().default(0),
})

export type Habit = z.infer<typeof habitSchema> & { 
  id?: string
  streak?: number
  best_streak?: number
  created_at?: string
  updated_at?: string
}

// ============================================
// HABIT LOG VALIDATION SCHEMA
// ============================================
export const habitLogSchema = z.object({
  log_date: z.string().date(),
  value: z.number().min(0).optional(),
  completed: z.boolean().default(false),
})

export type HabitLog = z.infer<typeof habitLogSchema> & { id?: string; habit_id?: string }

// ============================================
// ENVELOPE VALIDATION SCHEMA
// ============================================
export const envelopeSchema = z.object({
  name: z.string().min(2, 'Min 2 characters').max(100),
  emoji: z.string().length(2, 'Single emoji').optional(),
  budget_amount: z.number().positive('Budget must be > 0'),
})

export type Envelope = z.infer<typeof envelopeSchema> & {
  id?: string
  spent?: number
  pct?: number
  created_at?: string
}

// ============================================
// TRANSACTION VALIDATION SCHEMA
// ============================================
export const transactionSchema = z.object({
  merchant: z.string().min(1, 'Merchant required').max(100),
  amount: z.number().refine((val) => val !== 0, 'Amount cannot be 0'),
  category: z.enum(['Food', 'Transport', 'Study', 'Health', 'Entertainment', 'Utilities', 'Savings', 'Income']).optional(),
  trans_date: z.string().date().default(() => new Date().toISOString().split('T')[0]),
  note: z.string().max(500).optional(),
  envelope_id: z.string().uuid().optional(),
})

export type Transaction = z.infer<typeof transactionSchema> & {
  id?: string
  user_id?: string
  created_at?: string
}

// ============================================
// GOAL VALIDATION SCHEMA
// ============================================
export const goalSchema = z.object({
  title: z.string().min(3, 'Min 3 characters').max(200, 'Max 200 characters'),
  description: z.string().max(5000).optional(),
  category: z.enum(['Career', 'Health', 'Finance', 'Learning', 'Personal', 'Other']).optional(),
  status: z.enum(['draft', 'active', 'completed', 'on_hold']).default('active'),
  target_date: z.string().optional(),
  progress_percent: z.number().min(0).max(100).optional().default(0),
  key_results: z.array(z.object({
    title: z.string(),
    target: z.number().optional().default(0),
    current: z.number().optional().default(0),
  })).optional().default([]),
})

export type Goal = z.infer<typeof goalSchema> & {
  id: string
  created_at?: string
  updated_at?: string
}

// ============================================
// DIARY ENTRY VALIDATION SCHEMA
// ============================================
export const diarySchema = z.object({
  title: z.string().max(200).optional(),
  content: z.string().min(1, 'Content cannot be empty'),
  mood: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
  entry_date: z.string().date().default(() => new Date().toISOString().split('T')[0]),
})

export type DiaryEntry = z.infer<typeof diarySchema> & {
  id?: string
  created_at?: string
  updated_at?: string
}

// ============================================
// CALENDAR EVENT VALIDATION SCHEMA
// ============================================
export const calendarEventSchema = z.object({
  title: z.string().min(3, 'Min 3 characters').max(200),
  description: z.string().max(1000).optional(),
  start_time: z.string().datetime(),
  end_time: z.string().datetime(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  location: z.string().max(200).optional(),
  is_all_day: z.boolean().default(false),
})

export type CalendarEvent = z.infer<typeof calendarEventSchema> & {
  id?: string
  created_at?: string
}

/**
 * Check if two events overlap
 */
export function doEventsOverlap(a: { start: string, end: string }, b: { start: string, end: string }) {
  return new Date(a.start) < new Date(b.end) && new Date(b.start) < new Date(a.end)
}

// ============================================
// PARSING UTILITIES
// ============================================

/**
 * Smart text parsing for quick-add task
 * Example: "Submit report Friday 5pm urgent #finance"
 */
export function parseQuickTask(text: string): Partial<Task> {
  const result: Partial<Task> = { title: text }

  // Extract priority (urgent, high, medium, low)
  const priorityMatch = text.match(/\b(urgent|high|medium|low)\b/i)
  if (priorityMatch) {
    result.priority = priorityMatch[1].toLowerCase() as any
  }

  // Extract domain (#domain)
  const domainMatch = text.match(/#(Dev|Finance|Work|College|Career|Personal|Learning)/i)
  if (domainMatch) {
    result.domain = domainMatch[1]
  }

  // Extract time (5pm, 14:00, etc)
  const timeMatch = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i)
  if (timeMatch) {
    let hour = parseInt(timeMatch[1])
    const minute = timeMatch[2] ? parseInt(timeMatch[2]) : 0
    const ampm = timeMatch[3]?.toLowerCase()

    if (ampm === 'pm' && hour !== 12) hour += 12
    if (ampm === 'am' && hour === 12) hour = 0

    result.due_time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  }

  // Extract relative dates
  const dateMatch = text.match(/\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i)
  if (dateMatch) {
    const today = new Date()
    const dayName = dateMatch[1].toLowerCase()

    if (dayName === 'today') {
      result.due_date = today.toISOString().split('T')[0]
    } else if (dayName === 'tomorrow') {
      today.setDate(today.getDate() + 1)
      result.due_date = today.toISOString().split('T')[0]
    } else {
      // Find next occurrence of day
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
      const targetDay = days.indexOf(dayName)
      const currentDay = today.getDay()
      let daysAhead = targetDay - currentDay
      if (daysAhead <= 0) daysAhead += 7
      today.setDate(today.getDate() + daysAhead)
      result.due_date = today.toISOString().split('T')[0]
    }
  }

  // Clean title (remove extracted elements)
  result.title = text
    .replace(/\b(urgent|high|medium|low)\b/i, '')
    .replace(/#(Dev|Finance|Work|College|Career|Personal|Learning)/i, '')
    .replace(/\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, '')
    .replace(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i, '')
    .trim()

  return result
}

/**
 * Validate form data with zod schema
 */
export function validateForm<T>(schema: z.ZodSchema, data: unknown): { success: boolean; data?: T; errors?: Record<string, string> } {
  try {
    const validData = schema.parse(data)
    return { success: true, data: validData as T }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {}
      ;(error.errors || []).forEach((err) => {
        const path = err.path.join('.')
        errors[path] = err.message
      })
      return { success: false, errors }
    }
    return { success: false, errors: { _: 'Validation error' } }
  }
}
