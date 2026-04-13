'use client'

import { useState } from 'react'
import { deleteGoal } from '@/lib/api-forms'
import { useToast } from '@/lib/hooks'
import type { Goal } from '@/lib/validation'

interface GoalCardProps {
  goal: Goal
  onEdit?: (goal: Goal) => void
  onDelete?: (id: string) => void
}

export default function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const [loading, setLoading] = useState(false)
  const { show: showToast } = useToast()

  const progress = goal.key_results?.length
    ? Math.round(
        goal.key_results.reduce((sum, kr) => sum + ((kr.current || 0) / (kr.target || 1)), 0) / goal.key_results.length * 100
      )
    : goal.progress_percent || 0

  const statusColors: Record<string, { bg: string; color: string; label: string }> = {
    'draft': { bg: 'rgba(176,208,232,0.1)', color: '#5BBDE0', label: 'Draft' },
    'active': { bg: 'rgba(93,190,66,0.1)', color: '#5DBE42', label: 'Active' },
    'completed': { bg: 'rgba(91,189,224,0.1)', color: '#3A9FD4', label: 'Completed' },
    'on_hold': { bg: 'rgba(240,120,48,0.1)', color: '#F07830', label: 'On Hold' },
  }

  const status = statusColors[goal.status || 'active'] || statusColors.active

  const handleDelete = async () => {
    if (!confirm('Delete this goal?')) return
    try {
      setLoading(true)
      await deleteGoal(goal.id)
      showToast({ type: 'success', message: 'Goal deleted', duration: 2000 })
      onDelete?.(goal.id)
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to delete goal',
        duration: 2000,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.9)',
      borderRadius: '18px',
      boxShadow: '0 3px 14px rgba(58,120,180,0.08)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      opacity: loading ? 0.7 : 1,
    }}
      onMouseEnter={(e) => {
        if (!loading) {
          (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(58,120,180,0.14)'
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 3px 14px rgba(58,120,180,0.08)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontFamily: 'var(--f-display)', fontSize: '15px', fontWeight: 700,
            color: 'var(--ink-0)', marginBottom: '4px', lineHeight: 1.3,
          }}>{goal.title}</h3>
          {goal.category && (
            <span style={{
              fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-3)',
              textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>{goal.category}</span>
          )}
        </div>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: '10px', fontWeight: 600,
          background: status.bg, color: status.color,
          padding: '4px 10px', borderRadius: '999px', whiteSpace: 'nowrap',
        }}>{status.label}</span>
      </div>

      {goal.description && (
        <p style={{
          fontFamily: 'var(--f-body)', fontSize: '13px', color: 'var(--ink-2)',
          lineHeight: 1.4, margin: 0,
        }}>{goal.description}</p>
      )}

      {/* Progress Bar */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: '10px', color: 'var(--ink-3)', textTransform: 'uppercase' }}>Progress</span>
          <span style={{ fontFamily: 'var(--f-display)', fontSize: '13px', fontWeight: 700, color: 'var(--ink-0)' }}>{progress}%</span>
        </div>
        <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(176,208,232,0.2)', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${progress}%`,
            background: progress >= 80 ? '#5DBE42' : progress >= 50 ? '#FFC800' : '#F07830',
            transition: 'width 0.6s ease',
          }} />
        </div>
      </div>

      {/* Target Date */}
      {goal.target_date && (
        <div style={{
          fontFamily: 'var(--f-mono)', fontSize: '11px', color: 'var(--ink-3)',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          <span style={{ fontFamily: 'var(--f-body)', fontSize: '14px' }}>📅</span>
          {new Date(goal.target_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '8px', paddingTop: '8px', borderTop: '1px solid rgba(176,208,232,0.2)' }}>
        <button
          onClick={() => onEdit?.(goal)}
          disabled={loading}
          style={{
            flex: 1, padding: '8px 12px',
            background: 'rgba(91,189,224,0.08)', border: '1px solid rgba(91,189,224,0.2)',
            borderRadius: '6px', color: '#3A9FD4', fontFamily: 'var(--f-body)',
            fontSize: '12px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.5 : 1, transition: 'all 0.15s',
          }}
        >Edit</button>
        <button
          onClick={handleDelete}
          disabled={loading}
          style={{
            flex: 1, padding: '8px 12px',
            background: 'rgba(232,64,64,0.08)', border: '1px solid rgba(232,64,64,0.2)',
            borderRadius: '6px', color: '#E84040', fontFamily: 'var(--f-body)',
            fontSize: '12px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.5 : 1, transition: 'all 0.15s',
          }}
        >Delete</button>
      </div>
    </div>
  )
}
