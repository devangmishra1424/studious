'use client'

import { useState } from 'react'
import { taskSchema, parseQuickTask, validateForm, type Task } from '@/lib/validation'
import { createTask, updateTask } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface TaskFormProps {
  defaultValues?: Task
  onSuccess?: (task: Task) => void
  onClose?: () => void
}

const PRIORITIES = [
  { value: 'urgent', label: 'Urgent', color: '#E84040' },
  { value: 'high', label: 'High', color: '#F07830' },
  { value: 'medium', label: 'Medium', color: '#3A9FD4' },
  { value: 'low', label: 'Low', color: '#B0D0E8' },
]

const DOMAINS = ['Dev', 'Finance', 'Work', 'College', 'Career', 'Personal', 'Learning']

const ENERGY_LEVELS = [
  { value: 'high', label: 'High ⚡', emoji: '⚡' },
  { value: 'medium', label: 'Medium →', emoji: '→' },
  { value: 'low', label: 'Low 😴', emoji: '😴' },
]

export default function TaskForm({ defaultValues, onSuccess, onClose }: TaskFormProps) {
  const [expandedMode, setExpandedMode] = useState(false)
  const [quickText, setQuickText] = useState('')
  const [formData, setFormData] = useState<Partial<Task>>(defaultValues || {})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [keepOpen, setKeepOpen] = useState(false)
  const { loading, submit } = useFormSubmit()
  const { show: showToast } = useToast()

  const handleQuickAdd = () => {
    if (!quickText.trim()) {
      setErrors({ quickText: 'Task title required' })
      return
    }

    const parsed = parseQuickTask(quickText)
    setFormData({ ...parsed, title: parsed.title || quickText })
    setQuickText('')
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleSubmit = async () => {
    const validation = validateForm(taskSchema, formData)
    if (!validation.success) {
      setErrors(validation.errors || {})
      return
    }

    try {
      await submit(async () => {
        const payload = { ...formData, bucket: formData.bucket || 'today' }
        const result = defaultValues?.id
          ? await updateTask(defaultValues.id, formData)
          : await createTask(payload)

        showToast({
          type: 'success',
          message: defaultValues?.id ? '✓ Task updated' : '✓ Task created',
          duration: 2000,
        })

        onSuccess?.(result)

        if (!keepOpen && !defaultValues?.id) {
          setFormData({})
          setQuickText('')
          setTimeout(() => onClose?.(), 500)
        } else if (!defaultValues?.id) {
          setFormData({})
          setQuickText('')
        }

        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to create task',
        duration: 3000,
      })
    }
  }

  const isValid = formData.title && formData.title.length >= 3

  return (
    <div className="task-form" style={{
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.9)',
      borderRadius: '22px',
      padding: '24px 26px',
      boxShadow: '0 4px 20px rgba(58,120,180,0.08)',
      maxWidth: '500px',
      margin: '0 auto',
    }}>
      <h2 style={{
        fontFamily: 'var(--f-display)',
        fontSize: '20px',
        fontWeight: 800,
        marginBottom: '16px',
        color: 'var(--ink-0)',
      }}>
        {defaultValues?.id ? '✓ Edit Task' : '✓ Create Task'}
      </h2>

      {!expandedMode ? (
        // Quick-add mode
        <>
          <div style={{ marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Type task, e.g., 'Submit report Friday 5pm urgent #finance'"
              value={quickText || formData.title || ''}
              onChange={(e) => {
                setQuickText(e.target.value)
                setFormData({ ...formData, title: e.target.value })
              }}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid rgba(91,189,224,0.25)',
                borderRadius: '12px',
                fontSize: '14px',
                fontFamily: 'var(--f-body)',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#5BBDE0'
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(91,189,224,0.2)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(91,189,224,0.25)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            />
            {errors.quickText && <span style={{ fontSize: '11px', color: '#E84040' }}>{errors.quickText}</span>}
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              onClick={handleQuickAdd}
              disabled={loading}
              style={{
                flex: 1,
                padding: '10px 16px',
                background: isValid ? 'linear-gradient(135deg, #7AD660, #5DBE42)' : '#ddd',
                color: 'white',
                border: 'none',
                borderRadius: '999px',
                cursor: isValid ? 'pointer' : 'not-allowed',
                fontWeight: 700,
                transition: 'all 0.14s ease',
                fontSize: '13px',
              }}
            >
              {loading ? '→' : '→ More options'}
            </button>
          </div>

          <button
            onClick={() => setExpandedMode(true)}
            style={{
              width: '100%',
              padding: '10px',
              background: 'transparent',
              color: '#3A9FD4',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            → Full form
          </button>
        </>
      ) : (
        // Detailed form mode
        <>
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--ink-2)',
              marginBottom: '6px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Title <span style={{ color: '#E84040' }}>*</span>
            </label>
            <input
              type="text"
              value={formData.title || ''}
              onChange={(e) => handleInputChange('title', e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: `1px solid ${errors.title ? '#E84040' : 'rgba(91,189,224,0.25)'}`,
                borderRadius: '12px',
                fontSize: '14px',
                fontFamily: 'var(--f-body)',
                boxSizing: 'border-box',
                outline: 'none',
                background: errors.title ? 'rgba(232,64,64,0.04)' : 'white',
              }}
              onFocus={(e) => {
                if (!errors.title) {
                  e.currentTarget.style.borderColor = '#5BBDE0'
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(91,189,224,0.2)'
                }
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = errors.title ? '#E84040' : 'rgba(91,189,224,0.25)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            />
            {errors.title && <span style={{ fontSize: '11px', color: '#E84040' }}>{errors.title}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
            {/* Priority */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--ink-2)',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                Priority <span style={{ color: '#E84040' }}>*</span>
              </label>
              <select
                value={formData.priority || 'medium'}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid rgba(91,189,224,0.25)',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontFamily: 'var(--f-body)',
                  background: 'white',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Domain */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--ink-2)',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                Domain
              </label>
              <select
                value={formData.domain || ''}
                onChange={(e) => handleInputChange('domain', e.target.value || undefined)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid rgba(91,189,224,0.25)',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontFamily: 'var(--f-body)',
                  background: 'white',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="">Select domain...</option>
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
            {/* Due Date */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--ink-2)',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                Due Date
              </label>
              <input
                type="date"
                value={formData.due_date || ''}
                onChange={(e) => handleInputChange('due_date', e.target.value || undefined)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid rgba(91,189,224,0.25)',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontFamily: 'var(--f-body)',
                  background: 'white',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              />
            </div>

            {/* Due Time */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--ink-2)',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                Time
              </label>
              <input
                type="time"
                value={formData.due_time || ''}
                onChange={(e) => handleInputChange('due_time', e.target.value || undefined)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid rgba(91,189,224,0.25)',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontFamily: 'var(--f-body)',
                  background: 'white',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          {/* Energy */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--ink-2)',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Energy
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {ENERGY_LEVELS.map((e) => (
                <button
                  key={e.value}
                  onClick={() => handleInputChange('energy', e.value)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    background: formData.energy === e.value ? 'linear-gradient(135deg, #7AD660, #5DBE42)' : 'rgba(255,255,255,0.88)',
                    color: formData.energy === e.value ? 'white' : 'var(--ink-1)',
                    border: formData.energy === e.value ? 'none' : '1px solid rgba(255,255,255,0.9)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                    transition: 'all 0.14s ease',
                  }}
                >
                  {e.emoji} {e.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--ink-2)',
              marginBottom: '6px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Description
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid rgba(91,189,224,0.25)',
                borderRadius: '12px',
                fontSize: '13px',
                fontFamily: 'var(--f-body)',
                boxSizing: 'border-box',
                outline: 'none',
                resize: 'vertical',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#5BBDE0'
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(91,189,224,0.2)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(91,189,224,0.25)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            />
          </div>

          {/* Checkbox: Keep open */}
          {!defaultValues?.id && (
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: 'var(--ink-2)',
                cursor: 'pointer',
              }}>
                <input
                  type="checkbox"
                  checked={keepOpen}
                  onChange={(e) => setKeepOpen(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                Add another task
              </label>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleSubmit}
              disabled={!isValid || loading}
              style={{
                flex: 1,
                padding: '10px 16px',
                background: isValid && !loading ? 'linear-gradient(135deg, #7AD660, #5DBE42)' : '#ddd',
                color: 'white',
                border: 'none',
                borderRadius: '999px',
                cursor: isValid && !loading ? 'pointer' : 'not-allowed',
                fontWeight: 700,
                transition: 'all 0.14s ease',
                fontSize: '14px',
              }}
            >
              {loading ? '→' : defaultValues?.id ? 'Save Changes' : 'Create Task'}
            </button>

            <button
              onClick={onClose}
              style={{
                flex: 1,
                padding: '10px 16px',
                background: 'rgba(255,255,255,0.88)',
                color: 'var(--ink-0)',
                border: '1px solid rgba(255,255,255,0.9)',
                borderRadius: '999px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14px',
              }}
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  )
}
