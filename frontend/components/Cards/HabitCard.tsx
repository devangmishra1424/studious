'use client'

import { useState, useEffect } from 'react'
import { Habit, HabitLog } from '@/lib/validation'
import { updateHabit, deleteHabit, logHabitEntry, getHabitLogs } from '@/lib/api-forms'
import { useToast } from '@/lib/hooks'

interface HabitCardProps {
  habit: Habit & { id: string }
  onEdit?: (habit: Habit & { id: string }) => void
  onDelete?: (id: string) => void
  onUpdate?: (habit: Habit & { id: string }) => void
  onClick?: (habit: Habit & { id: string }) => void
}

const RING_R = 34
const RING_C = 2 * Math.PI * RING_R

export default function HabitCard({ habit, onEdit, onDelete, onUpdate, onClick }: HabitCardProps) {
  const [hovered, setHovered] = useState(false)
  const [loading, setLoading] = useState(false)
  const [last7, setLast7] = useState<HabitLog[]>([])
  const { show: showToast } = useToast()

  const TODAY = new Date().toISOString().split('T')[0]
  const doneToday = last7.some(l => l.log_date === TODAY && l.completed)

  // Load last 7 days logs
  useEffect(() => {
    const loadLogs = async () => {
      try {
        const logs = await getHabitLogs(habit.id, 7)
        setLast7(logs || [])
      } catch (error) {
        console.error('Failed to load habit logs', error)
      }
    }
    loadLogs()
  }, [habit.id])

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setLoading(true)
    try {
      const newValue = doneToday ? 0 : (habit.target || 1)
      const completed = !doneToday

      await logHabitEntry(habit.id, {
        log_date: TODAY,
        value: newValue,
        completed
      })

      // Update local state by re-fetching or optimistic update
      const newLogs = [...last7.filter(l => l.log_date !== TODAY)]
      newLogs.push({ log_date: TODAY, completed, value: newValue } as any)
      setLast7(newLogs)

      // Update streak (simplified)
      const newStreak = completed ? (habit.streak || 0) + 1 : Math.max(0, (habit.streak || 1) - 1)
      const updated = { ...habit, current: newValue, streak: newStreak }
      onUpdate?.(updated)

      showToast({
        type: 'success',
        message: completed ? '🔥 Habit completed today!' : '✓ Habit reset',
        duration: 2000,
      })
    } catch (error) {
      showToast({ type: 'error', message: 'Failed to log habit' })
    } finally {
      setLoading(false)
    }
  }

  const p = Math.min(100, Math.round(((habit.current || 0) / (habit.target || 1)) * 100))
  const offset = RING_C * (1 - p / 100)
  const habitColor = habit.color || '#3A9FD4'

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick?.(habit)}
      style={{
        background: 'rgba(255,255,255,0.78)',
        backdropFilter: 'blur(20px)',
        border: doneToday
          ? `1px solid ${habitColor}4d`
          : '1px solid rgba(255,255,255,0.9)',
        borderRadius: '22px',
        boxShadow: hovered 
          ? `0 12px 30px ${habitColor}15` 
          : '0 4px 20px rgba(58,120,180,0.08)',
        padding: '20px',
        display: 'flex', flexDirection: 'column', gap: '14px',
        opacity: doneToday ? 1 : 0.92,
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px',
            background: `${habitColor}15`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px', flexShrink: 0,
          }}>{habit.emoji || '✨'}</div>
          <div>
            <div style={{
              fontFamily: 'var(--f-display)', fontSize: '15px', fontWeight: 700,
              color: 'var(--ink-0)', lineHeight: 1.2, marginBottom: '5px',
            }}>{habit.name}</div>
            <span style={{
              fontFamily: 'var(--f-mono)', fontSize: '9px',
              color: habitColor,
              background: `${habitColor}12`,
              padding: '2px 8px', borderRadius: '999px',
              letterSpacing: '0.5px', textTransform: 'uppercase',
            }}>{habit.frequency}</span>
          </div>
        </div>

        {/* Done toggle */}
        <button
          onClick={handleToggle}
          disabled={loading}
          style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: doneToday
              ? `linear-gradient(135deg,${habitColor},${habitColor}cc)`
              : 'transparent',
            border: doneToday
              ? 'none'
              : '2px solid rgba(176,208,232,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: loading ? 'not-allowed' : 'pointer', flexShrink: 0,
            boxShadow: doneToday ? `0 4px 12px ${habitColor}40` : 'none',
            transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
          }}
        >
          {doneToday
            ? <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '20px', color: 'white', fontVariationSettings: "'FILL' 1", lineHeight: 1 }}>check_circle</span>
            : <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '20px', color: 'var(--ink-4)', lineHeight: 1 }}>radio_button_unchecked</span>
          }
        </button>
      </div>

      {/* Middle — ring + value */}
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '6px', padding: '4px 0',
      }}>
        <div style={{ position: 'relative', width: '80px', height: '80px' }}>
          <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="40" cy="40" r={RING_R}
              fill="none" stroke={`${habitColor}15`} strokeWidth="6"/>
            <circle cx="40" cy="40" r={RING_R}
              fill="none" stroke={habitColor} strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34,1.56,0.64,1)' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{
              fontFamily: 'var(--f-display)', fontSize: '16px',
              fontWeight: 800, color: 'var(--ink-0)',
            }}>{p}%</span>
          </div>
        </div>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: '11px', color: 'var(--ink-2)',
          fontWeight: 500,
        }}>
          {habit.current || 0} / {habit.target} {habit.unit}
        </span>
      </div>

      {/* Bottom — 7-day dots + streak */}
      <div style={{
        paddingTop: '12px',
        borderTop: '1px solid rgba(0,0,0,0.05)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        {/* Week dots */}
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date()
            date.setDate(date.getDate() - (6 - i))
            const dStr = date.toISOString().split('T')[0]
            const isDone = last7.some(l => l.log_date === dStr && l.completed)
            const isToday = dStr === TODAY

            return (
              <div key={i} style={{
                width: '10px', height: '10px', borderRadius: '50%',
                background: isToday
                  ? (isDone ? habitColor : 'var(--sun)')
                  : isDone
                  ? habitColor
                  : 'rgba(176,208,232,0.3)',
                border: isToday && !isDone ? '2px solid rgba(255,200,0,0.5)' : 'none',
                boxShadow: isToday ? '0 0 6px rgba(255,200,0,0.3)' : 'none',
                transition: 'all 0.2s ease',
              }}/>
            )
          })}
        </div>

        {/* Streak */}
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontFamily: 'var(--f-display)', fontSize: '14px',
            fontWeight: 800, color: 'var(--ink-0)', lineHeight: 1,
            display: 'flex', alignItems: 'center', gap: 4
          }}>
            🔥 {habit.streak || 0}d
          </div>
          <div style={{
            fontFamily: 'var(--f-mono)', fontSize: '8px',
            color: 'var(--ink-4)', marginTop: '2px',
          }}>
            Best {habit.best_streak || 0}d
          </div>
        </div>
      </div>
    </div>
  )
}
