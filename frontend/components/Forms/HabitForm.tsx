'use client'

import { useState } from 'react'
import { habitSchema, validateForm, type Habit } from '@/lib/validation'
import { createHabit, updateHabit } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface HabitFormProps {
  defaultValues?: Habit & { id?: string }
  onSuccess?: (habit: Habit & { id?: string }) => void
  onClose?: () => void
}

const EMOJI_PRESETS = ['💧', '🏃', '📖', '🧘', '💻', '😴', '🥗', '✍️', '🎵', '🚴', '📺', '⏰']

const FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: '3xweek', label: '3x per week' },
  { value: 'weekly', label: 'Weekly' },
]

const COLORS = [
  '#3A9FD4',
  '#5DBE42',
  '#FFC800',
  '#F07830',
  '#9B6FD4',
  '#5BBDE0',
  '#E84040',
  '#B0D0E8',
]

export default function HabitForm({ defaultValues, onSuccess, onClose }: HabitFormProps) {
  const [formData, setFormData] = useState<Partial<Habit>>(defaultValues || {})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const { loading, submit } = useFormSubmit()
  const { show: showToast } = useToast()

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleSubmit = async () => {
    const validation = validateForm(habitSchema, formData)
    if (!validation.success) {
      setErrors(validation.errors || {})
      return
    }

    try {
      await submit(async () => {
        const result = defaultValues?.id
          ? await updateHabit(defaultValues.id, formData)
          : await createHabit(formData)

        showToast({
          type: 'success',
          message: defaultValues?.id ? '✓ Habit updated' : '✓ Habit created',
          duration: 2000,
        })

        onSuccess?.(result)
        setTimeout(() => onClose?.(), 500)

        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to create habit',
        duration: 3000,
      })
    }
  }

  const isValid = formData.name && formData.frequency && formData.target && formData.unit

  return (
    <div style={{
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
        marginBottom: '20px',
        color: 'var(--ink-0)',
      }}>
        {defaultValues?.id ? '✏️ Edit Habit' : '🏃 Start Habit'}
      </h2>

      {/* Emoji + Name Row */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {/* Emoji Picker Button */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            style={{
              width: '50px',
              height: '50px',
              fontSize: '32px',
              border: `2px solid ${formData.color || '#5BBDE0'}`,
              borderRadius: '12px',
              background: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'all 0.2s',
            }}
          >
            {formData.emoji || '😊'}
          </button>

          {/* Emoji Picker Grid */}
          {showEmojiPicker && (
            <div style={{
              position: 'absolute',
              top: '60px',
              left: 0,
              background: 'white',
              border: '1px solid rgba(91,189,224,0.3)',
              borderRadius: '12px',
              padding: '12px',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '6px',
              zIndex: 100,
              boxShadow: '0 8px 24px rgba(91,189,224,0.15)',
            }}>
              {EMOJI_PRESETS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    handleInputChange('emoji', emoji)
                    setShowEmojiPicker(false)
                  }}
                  style={{
                    fontSize: '24px',
                    border: formData.emoji === emoji ? '2px solid #5BBDE0' : '1px solid transparent',
                    borderRadius: '8px',
                    background: formData.emoji === emoji ? 'rgba(91,189,224,0.1)' : 'transparent',
                    cursor: 'pointer',
                    padding: '6px',
                    transition: 'all 0.2s',
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Name Input */}
        <div style={{ flex: 1 }}>
          <label style={{
            display: 'block',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--ink-2)',
            marginBottom: '6px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}>
            Name <span style={{ color: '#E84040' }}>*</span>
          </label>
          <input
            type="text"
            placeholder="Morning Run"
            value={formData.name || ''}
            onChange={(e) => handleInputChange('name', e.target.value)}
            style={{
              width: '100%',
              padding: '12px 14px',
              border: `1px solid ${errors.name ? '#E84040' : 'rgba(91,189,224,0.25)'}`,
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'var(--f-body)',
              boxSizing: 'border-box',
              outline: 'none',
              background: errors.name ? 'rgba(232,64,64,0.04)' : 'white',
            }}
          />
          {errors.name && <span style={{ fontSize: '10px', color: '#E84040' }}>{errors.name}</span>}
        </div>
      </div>

      {/* Frequency + Color Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
        {/* Frequency */}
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
            Frequency <span style={{ color: '#E84040' }}>*</span>
          </label>
          <select
            value={formData.frequency || ''}
            onChange={(e) => handleInputChange('frequency', e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: `1px solid ${errors.frequency ? '#E84040' : 'rgba(91,189,224,0.25)'}`,
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'var(--f-body)',
              background: 'white',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="">Select...</option>
            {FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Color */}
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
            Color
          </label>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => handleInputChange('color', color)}
                style={{
                  width: '32px',
                  height: '32px',
                  background: color,
                  border: formData.color === color ? '2px solid #000' : '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                title={color}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Target + Unit Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
        {/* Target */}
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
            Target <span style={{ color: '#E84040' }}>*</span>
          </label>
          <input
            type="number"
            min="1"
            placeholder="8"
            value={formData.target || ''}
            onChange={(e) => handleInputChange('target', parseInt(e.target.value) || 0)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: `1px solid ${errors.target ? '#E84040' : 'rgba(91,189,224,0.25)'}`,
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'var(--f-body)',
              background: 'white',
              outline: 'none',
            }}
          />
          {errors.target && <span style={{ fontSize: '10px', color: '#E84040' }}>{errors.target}</span>}
        </div>

        {/* Unit */}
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
            Unit <span style={{ color: '#E84040' }}>*</span>
          </label>
          <input
            type="text"
            placeholder="glasses, km, mins"
            value={formData.unit || ''}
            onChange={(e) => handleInputChange('unit', e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: `1px solid ${errors.unit ? '#E84040' : 'rgba(91,189,224,0.25)'}`,
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'var(--f-body)',
              background: 'white',
              outline: 'none',
            }}
          />
          {errors.unit && <span style={{ fontSize: '10px', color: '#E84040' }}>{errors.unit}</span>}
        </div>
      </div>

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
          {loading ? '→' : defaultValues?.id ? 'Save Changes' : 'Start Habit'}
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
    </div>
  )
}
