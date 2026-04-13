'use client'

import { useState } from 'react'
import { Task } from '@/lib/validation'
import { updateTask, deleteTask } from '@/lib/api-forms'
import { useToast } from '@/lib/hooks'

interface TaskCardProps {
  task: Task & { id: string }
  onEdit?: (task: Task & { id: string }) => void
  onDelete?: (id: string) => void
  onUpdate?: (task: Task & { id: string }) => void
  onClick?: (task: Task & { id: string }) => void
}

const PRIORITY_COLORS: Record<string, string> = {
  urgent: '#E84040',
  high: '#F07830',
  medium: '#3A9FD4',
  low: '#B0D0E8',
}

export default function TaskCard({ task, onEdit, onDelete, onUpdate, onClick }: TaskCardProps) {
  const [hovered, setHovered] = useState(false)
  const [loading, setLoading] = useState(false)
  const { show: showToast } = useToast()

  const handleToggleComplete = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation()
    setLoading(true)
    try {
      const updated = await updateTask(task.id!, { completed: !task.completed })
      onUpdate?.(updated)
      showToast({
        type: 'success',
        message: task.completed ? '✓ Task reopened' : '✓ Task completed',
        duration: 2000,
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to update task',
        duration: 2000,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Delete this task? This can\'t be undone.')) return

    setLoading(true)
    try {
      await deleteTask(task.id!)
      onDelete?.(task.id!)
      showToast({
        type: 'success',
        message: '✓ Task deleted',
        duration: 2000,
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Failed to delete task',
        duration: 2000,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    onEdit?.(task)
  }

  const dueDisplay = task.due_date
    ? new Date(task.due_date + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : null

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick?.(task)}
      style={{
        background: task.completed ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.78)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.9)',
        borderRadius: '16px',
        padding: '16px 18px',
        boxShadow: hovered ? '0 12px 28px rgba(58,120,180,0.15)' : '0 4px 12px rgba(58,120,180,0.08)',
        opacity: task.completed ? 0.7 : 1,
        cursor: 'pointer',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
      }}
    >
      {/* Header with title + actions */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '10px' }}>
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={task.completed || false}
          onChange={handleToggleComplete}
          disabled={loading}
          style={{
            width: '20px',
            height: '20px',
            cursor: loading ? 'not-allowed' : 'pointer',
            marginTop: '2px',
            accentColor: PRIORITY_COLORS[task.priority || 'medium'],
          }}
        />

        {/* Title + Domain */}
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '14px',
            fontWeight: 600,
            color: task.completed ? 'var(--ink-3)' : 'var(--ink-0)',
            textDecoration: task.completed ? 'line-through' : 'none',
            marginBottom: '4px',
          }}>
            {task.title}
          </div>
          {task.domain && (
            <span style={{
              display: 'inline-block',
              fontSize: '10px',
              fontWeight: 600,
              color: '#5BBDE0',
              background: 'rgba(91,189,224,0.15)',
              padding: '2px 6px',
              borderRadius: '4px',
              marginRight: '6px',
            }}>
              {task.domain}
            </span>
          )}
        </div>

        {/* Edit + Delete icons */}
        <div style={{ display: 'flex', gap: '4px', opacity: hovered ? 1 : 0.3, transition: 'opacity 0.2s' }}>
          <button
            onClick={handleEdit}
            title="Edit"
            style={{
              width: '28px',
              height: '28px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#3A9FD4',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(58,159,212,0.15)'
              e.currentTarget.style.borderRadius = '6px'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent'
            }}
          >
            ✎
          </button>
          <button
            onClick={handleDelete}
            title="Delete"
            disabled={loading}
            style={{
              width: '28px',
              height: '28px',
              background: 'transparent',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E84040',
              opacity: loading ? 0.5 : 1,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.background = 'rgba(232,64,64,0.15)'
                e.currentTarget.style.borderRadius = '6px'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent'
            }}
          >
            🗑
          </button>
        </div>
      </div>

      {/* Metadata row */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', fontSize: '12px', color: 'var(--ink-3)' }}>
        {/* Priority badge */}
        <span style={{
          background: PRIORITY_COLORS[task.priority || 'medium'],
          color: 'white',
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '10px',
          fontWeight: 600,
          textTransform: 'capitalize',
        }}>
          {task.priority || 'medium'}
        </span>

        {/* Energy badge */}
        {task.energy && (
          <span style={{
            background: 'rgba(91,189,224,0.2)',
            color: '#5BBDE0',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '10px',
            fontWeight: 600,
          }}>
            {task.energy === 'high' ? '⚡ High' : task.energy === 'medium' ? '→ Medium' : '😴 Low'}
          </span>
        )}

        {/* Due date */}
        {dueDisplay && (
          <span style={{
            background: 'rgba(93,190,66,0.2)',
            color: '#5DBE42',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '10px',
            fontWeight: 600,
          }}>
            {dueDisplay}
          </span>
        )}
      </div>

      {/* Description preview */}
      {task.description && (
        <div style={{
          marginTop: '10px',
          fontSize: '12px',
          color: 'var(--ink-2)',
          lineHeight: 1.4,
          maxHeight: '60px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {task.description}
        </div>
      )}
    </div>
  )
}
