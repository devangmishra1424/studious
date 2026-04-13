/**
 * API client for Phase 1 forms
 * Handles CRUD for Tasks, Habits, Envelopes, Transactions
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ============================================
// TASKS API
// ============================================

export async function createTask(data: any) {
  const response = await fetch(`${API_BASE}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to create task')
  }

  return response.json()
}

export async function updateTask(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Failed to update task')
  }

  return response.json()
}

export async function deleteTask(id: string) {
  const response = await fetch(`${API_BASE}/api/tasks/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error('Failed to delete task')
  }

  return { success: true }
}

export async function getTasks() {
  const response = await fetch(`${API_BASE}/api/tasks`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch tasks')
  return response.json()
}

// ============================================
// HABITS API
// ============================================

export async function createHabit(data: any) {
  const response = await fetch(`${API_BASE}/api/habits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error('Failed to create habit')
  }

  return response.json()
}

export async function updateHabit(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/habits/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to update habit')
  return response.json()
}

export async function deleteHabit(id: string) {
  const response = await fetch(`${API_BASE}/api/habits/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to delete habit')
  return { success: true }
}

export async function getHabits() {
  const response = await fetch(`${API_BASE}/api/habits`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch habits')
  return response.json()
}

// ============================================
// HABIT LOGS API
// ============================================

export async function logHabitEntry(habitId: string, data: any) {
  const response = await fetch(`${API_BASE}/api/habits/${habitId}/logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to log habit')
  return response.json()
}

export async function getHabitLogs(habitId: string, days: number = 7) {
  const response = await fetch(`${API_BASE}/api/habits/${habitId}/logs?days=${days}`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch habit logs')
  return response.json()
}

// ============================================
// ENVELOPES API
// ============================================

export async function createEnvelope(data: any) {
  const response = await fetch(`${API_BASE}/api/envelopes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to create envelope')
  return response.json()
}

export async function updateEnvelope(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/envelopes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to update envelope')
  return response.json()
}

export async function deleteEnvelope(id: string) {
  const response = await fetch(`${API_BASE}/api/envelopes/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to delete envelope')
  return { success: true }
}

export async function getEnvelopes() {
  const response = await fetch(`${API_BASE}/api/envelopes`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch envelopes')
  return response.json()
}

// ============================================
// TRANSACTIONS API
// ============================================

export async function createTransaction(data: any) {
  const response = await fetch(`${API_BASE}/api/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to create transaction')
  return response.json()
}

export async function updateTransaction(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/transactions/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to update transaction')
  return response.json()
}

export async function deleteTransaction(id: string) {
  const response = await fetch(`${API_BASE}/api/transactions/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to delete transaction')
  return { success: true }
}

export async function getTransactions(envelopeId?: string) {
  const url = envelopeId 
    ? `${API_BASE}/api/transactions?envelope_id=${envelopeId}`
    : `${API_BASE}/api/transactions`
  
  const response = await fetch(url, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch transactions')
  return response.json()
}

// ============================================
// GOALS API
// ============================================

export async function getGoals() {
  const response = await fetch(`${API_BASE}/api/goals`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch goals')
  return response.json()
}

export async function createGoal(data: any) {
  const response = await fetch(`${API_BASE}/api/goals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to create goal')
  return response.json()
}

export async function updateGoal(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/goals/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to update goal')
  return response.json()
}

export async function deleteGoal(id: string) {
  const response = await fetch(`${API_BASE}/api/goals/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to delete goal')
  return { success: true }
}

// ============================================
// DIARY ENTRIES API
// ============================================

export async function getDiaryEntries() {
  const response = await fetch(`${API_BASE}/api/diary`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch diary entries')
  return response.json()
}

export async function createDiaryEntry(data: any) {
  const response = await fetch(`${API_BASE}/api/diary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to create diary entry')
  return response.json()
}

export async function updateDiaryEntry(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/diary/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to update diary entry')
  return response.json()
}

export async function deleteDiaryEntry(id: string) {
  const response = await fetch(`${API_BASE}/api/diary/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to delete diary entry')
  return { success: true }
}

// ============================================
// CALENDAR EVENTS API
// ============================================

export async function getCalendarEvents() {
  const response = await fetch(`${API_BASE}/api/calendar`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch calendar events')
  return response.json()
}

export async function createCalendarEvent(data: any) {
  const response = await fetch(`${API_BASE}/api/calendar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to create calendar event')
  return response.json()
}

export async function updateCalendarEvent(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/calendar/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to update calendar event')
  return response.json()
}

export async function deleteCalendarEvent(id: string) {
  const response = await fetch(`${API_BASE}/api/calendar/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to delete calendar event')
  return { success: true }
}

// ============================================
// FOCUS SESSIONS API
// ============================================

export async function getFocusSessions() {
  const response = await fetch(`${API_BASE}/api/focus/sessions`, {
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to fetch focus sessions')
  return response.json()
}

export async function createFocusSession(data: any) {
  const response = await fetch(`${API_BASE}/api/focus/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to create focus session')
  return response.json()
}

export async function updateFocusSession(id: string, data: any) {
  const response = await fetch(`${API_BASE}/api/focus/sessions/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to update focus session')
  return response.json()
}

export async function deleteFocusSession(id: string) {
  const response = await fetch(`${API_BASE}/api/focus/sessions/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })

  if (!response.ok) throw new Error('Failed to delete focus session')
  return { success: true }
}
