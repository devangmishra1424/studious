'use client'

import { useState } from 'react'
import { goalSchema, validateForm, type Goal } from '@/lib/validation'
import { createGoal, updateGoal } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface GoalFormProps {
  defaultValues?: Goal
  onSuccess?: (goal: Goal) => void
  onClose?: () => void
}

const CATEGORIES = ['Career', 'Health', 'Finance', 'Learning', 'Personal', 'Other']
const STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'on_hold', label: 'On Hold' },
]

export default function GoalForm({ defaultValues, onSuccess, onClose }: GoalFormProps) {
  const [formData, setFormData] = useState<Partial<Goal>>(defaultValues || { key_results: [] })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [krList, setKrList] = useState(defaultValues?.key_results || [])
  const [newKr, setNewKr] = useState('')
  const { loading, submit } = useFormSubmit()
  const { show: showToast } = useToast()

  const handleInputChange = (field: string, value: string | number) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleAddKR = () => {
    if (!newKr.trim()) return
    const kr = { title: newKr, target: 0, current: 0 }
    setKrList([...krList, kr])
    setNewKr('')
  }

  const handleRemoveKR = (index: number) => {
    setKrList(krList.filter((_, i) => i !== index))
  }

  const handleUpdateKR = (index: number, field: string, value: string | number) => {
    const updated = [...krList]
    ;(updated[index] as Record<string, string | number>)[field] = value
    setKrList(updated)
  }

  const handleSubmit = async () => {
    const submitData = { ...formData, key_results: krList }
    const validation = validateForm(goalSchema, submitData)
    if (!validation.success) {
      setErrors(validation.errors || {})
      return
    }

    try {
      await submit(async () => {
        const result = defaultValues?.id
          ? await updateGoal(defaultValues.id, submitData)
          : await createGoal(submitData)

        showToast({
          type: 'success',
          message: defaultValues?.id ? 'Goal updated' : 'Goal created',
          duration: 2000,
        })

        onSuccess?.(result)
        setTimeout(() => onClose?.(), 300)
        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save goal',
        duration: 3000,
      })
    }
  }

  const isValid = formData.title && formData.title.length >= 3

  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.9)',
      borderRadius: '22px',
      padding: '24px 26px',
      boxShadow: '0 4px 20px rgba(58,120,180,0.08)',
      maxWidth: '600px',
      margin: '0 auto',
    }}>
      <h2 style={{
        fontFamily: 'var(--f-display)', fontSize: '20px', fontWeight: 800,
        marginBottom: '20px', color: 'var(--ink-0)',
      }}>
        {defaultValues?.id ? 'Edit Goal' : 'New Goal'}
      </h2>

      {/* Title */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block', fontFamily: 'var(--f-mono)', fontSize: '11px',
          fontWeight: 600, color: 'var(--ink-2)', marginBottom: '6px', textTransform: 'uppercase',
        }}>Title *</label>
        <input
          type="text"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="e.g., Land an ML internship by June"
          style={{
            width: '100%', padding: '10px 12px',
            border: `1px solid ${errors.title ? '#E84040' : 'rgba(176,208,232,0.3)'}`,
            borderRadius: '8px', fontFamily: 'var(--f-body)', fontSize: '14px',
            color: 'var(--ink-0)', background: 'rgba(255,255,255,0.6)', boxSizing: 'border-box',
          }}
        />
        {errors.title && <span style={{ color: '#E84040', fontSize: '11px' }}>{errors.title}</span>}
      </div>

      {/* Description */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block', fontFamily: 'var(--f-mono)', fontSize: '11px',
          fontWeight: 600, color: 'var(--ink-2)', marginBottom: '6px', textTransform: 'uppercase',
        }}>Description</label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Why does this goal matter to you?"
          style={{
            width: '100%', padding: '10px 12px',
            border: '1px solid rgba(176,208,232,0.3)', borderRadius: '8px',
            fontFamily: 'var(--f-body)', fontSize: '14px', color: 'var(--ink-0)',
            background: 'rgba(255,255,255,0.6)', minHeight: '80px', resize: 'vertical', boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Category & Status */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
        <div>
          <label style={{
            display: 'block', fontFamily: 'var(--f-mono)', fontSize: '11px',
            fontWeight: 600, color: 'var(--ink-2)', marginBottom: '6px', textTransform: 'uppercase',
          }}>Category</label>
          <select
            value={formData.category || ''}
            onChange={(e) => handleInputChange('category', e.target.value)}
            style={{
              width: '100%', padding: '10px 12px',
              border: '1px solid rgba(176,208,232,0.3)', borderRadius: '8px',
              fontFamily: 'var(--f-body)', fontSize: '14px', color: 'var(--ink-0)',
              background: 'rgba(255,255,255,0.6)', boxSizing: 'border-box',
            }}
          >
            <option value="">Select category</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{
            display: 'block', fontFamily: 'var(--f-mono)', fontSize: '11px',
            fontWeight: 600, color: 'var(--ink-2)', marginBottom: '6px', textTransform: 'uppercase',
          }}>Status</label>
          <select
            value={formData.status || 'active'}
            onChange={(e) => handleInputChange('status', e.target.value)}
            style={{
              width: '100%', padding: '10px 12px',
              border: '1px solid rgba(176,208,232,0.3)', borderRadius: '8px',
              fontFamily: 'var(--f-body)', fontSize: '14px', color: 'var(--ink-0)',
              background: 'rgba(255,255,255,0.6)', boxSizing: 'border-box',
            }}
          >
            {STATUSES.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Target Date */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block', fontFamily: 'var(--f-mono)', fontSize: '11px',
          fontWeight: 600, color: 'var(--ink-2)', marginBottom: '6px', textTransform: 'uppercase',
        }}>Target Date</label>
        <input
          type="date"
          value={formData.target_date || ''}
          onChange={(e) => handleInputChange('target_date', e.target.value)}
          style={{
            width: '100%', padding: '10px 12px',
            border: '1px solid rgba(176,208,232,0.3)', borderRadius: '8px',
            fontFamily: 'var(--f-body)', fontSize: '14px', color: 'var(--ink-0)',
            background: 'rgba(255,255,255,0.6)', boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Key Results */}
      <div style={{ marginBottom: '16px', paddingTop: '12px', borderTop: '1px solid rgba(176,208,232,0.2)' }}>
        <label style={{
          display: 'block', fontFamily: 'var(--f-mono)', fontSize: '11px',
          fontWeight: 600, color: 'var(--ink-2)', marginBottom: '8px', textTransform: 'uppercase',
        }}>Key Results / Milestones</label>

        {krList.map((kr, idx) => (
          <div key={idx} style={{
            background: 'rgba(91,189,224,0.05)', border: '1px solid rgba(91,189,224,0.2)',
            borderRadius: '8px', padding: '10px 12px', marginBottom: '8px',
            display: 'flex', gap: '8px', alignItems: 'center',
          }}>
            <input type="text" value={kr.title}
              onChange={(e) => handleUpdateKR(idx, 'title', e.target.value)}
              placeholder="KR title" style={{
                flex: 1, padding: '6px 8px', border: '1px solid rgba(176,208,232,0.3)',
                borderRadius: '4px', fontFamily: 'var(--f-body)', fontSize: '12px', boxSizing: 'border-box',
              }}
            />
            <input type="number" value={kr.current || 0}
              onChange={(e) => handleUpdateKR(idx, 'current', parseFloat(e.target.value))}
              style={{
                width: '60px', padding: '6px 8px', border: '1px solid rgba(176,208,232,0.3)',
                borderRadius: '4px', fontFamily: 'var(--f-body)', fontSize: '12px',
              }}
            />
            <span style={{ color: 'var(--ink-4)' }}>/</span>
            <input type="number" value={kr.target || 0}
              onChange={(e) => handleUpdateKR(idx, 'target', parseFloat(e.target.value))}
              style={{
                width: '60px', padding: '6px 8px', border: '1px solid rgba(176,208,232,0.3)',
                borderRadius: '4px', fontFamily: 'var(--f-body)', fontSize: '12px',
              }}
            />
            <button onClick={() => handleRemoveKR(idx)} style={{
              padding: '6px 10px', border: 'none', background: 'rgba(232,64,64,0.1)',
              color: '#E84040', borderRadius: '4px', cursor: 'pointer',
              fontFamily: 'var(--f-mono)', fontSize: '11px', fontWeight: 600,
            }}>×</button>
          </div>
        ))}

        <div style={{ display: 'flex', gap: '8px' }}>
          <input type="text" value={newKr}
            onChange={(e) => setNewKr(e.target.value)}
            placeholder="Add key result..."
            onKeyDown={(e) => e.key === 'Enter' && handleAddKR()}
            style={{
              flex: 1, padding: '8px 10px',
              border: '1px solid rgba(176,208,232,0.3)', borderRadius: '6px',
              fontFamily: 'var(--f-body)', fontSize: '13px', boxSizing: 'border-box',
            }}
          />
          <button onClick={handleAddKR} style={{
            padding: '8px 12px', background: 'rgba(91,189,224,0.1)',
            border: '1px solid rgba(91,189,224,0.3)', borderRadius: '6px',
            color: '#3A9FD4', cursor: 'pointer', fontFamily: 'var(--f-mono)',
            fontSize: '12px', fontWeight: 600,
          }}>+ Add</button>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
        <button onClick={onClose} style={{
          padding: '10px 16px', border: '1px solid rgba(176,208,232,0.3)',
          background: 'transparent', borderRadius: '8px', fontFamily: 'var(--f-body)',
          fontSize: '13px', fontWeight: 600, color: 'var(--ink-2)', cursor: 'pointer',
        }}>Cancel</button>
        <button
          onClick={handleSubmit}
          disabled={!isValid || loading}
          style={{
            padding: '10px 16px',
            background: isValid && !loading ? 'linear-gradient(135deg,#5BBDE0,#3A9FD4)' : 'rgba(176,208,232,0.2)',
            color: 'white', border: 'none', borderRadius: '8px',
            fontFamily: 'var(--f-body)', fontSize: '13px', fontWeight: 600,
            cursor: isValid && !loading ? 'pointer' : 'not-allowed',
            opacity: isValid && !loading ? 1 : 0.5,
          }}
        >{loading ? 'Saving...' : defaultValues?.id ? 'Update' : 'Create'}</button>
      </div>
    </div>
  )
}
