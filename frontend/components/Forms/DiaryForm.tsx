'use client'

import { useState } from 'react'
import { diarySchema, validateForm, type DiaryEntry } from '@/lib/validation'
import { createDiaryEntry, updateDiaryEntry } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface DiaryFormProps {
  defaultValues?: DiaryEntry & { id?: string }
  onSuccess?: (entry: DiaryEntry & { id?: string }) => void
  onClose?: () => void
}

const MOODS = [
  { emoji: '😊', label: 'Good' },
  { emoji: '😐', label: 'Neutral' },
  { emoji: '😔', label: 'Low' },
  { emoji: '⚡', label: 'Energised' },
  { emoji: '🔥', label: 'On fire' },
]

export default function DiaryForm({ defaultValues, onSuccess, onClose }: DiaryFormProps) {
  const [formData, setFormData] = useState<Partial<DiaryEntry>>(defaultValues || {
    content: '',
    mood: '😊',
    tags: [],
    entry_date: new Date().toISOString().split('T')[0],
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [tagInput, setTagInput] = useState(defaultValues?.tags?.join(', ') || '')
  const { loading, submit } = useFormSubmit()
  const { show: showToast } = useToast()

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleTagChange = (input: string) => {
    setTagInput(input)
    const tags = input.split(',').map(t => t.trim()).filter(Boolean)
    handleInputChange('tags', tags)
  }

  const handleSubmit = async () => {
    const validation = validateForm(diarySchema, formData)
    if (!validation.success) {
      setErrors(validation.errors || {})
      return
    }

    try {
      await submit(async () => {
        const result = defaultValues?.id
          ? await updateDiaryEntry(defaultValues.id, formData)
          : await createDiaryEntry(formData)

        showToast({
          type: 'success',
          message: defaultValues?.id ? '✓ Page updated' : '✓ Thoughts recorded',
        })

        onSuccess?.(result)
        onClose?.()
        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save entry',
      })
    }
  }

  const wordCount = formData.content ? formData.content.trim().split(/\s+/).filter(Boolean).length : 0

  return (
    <div style={{ padding: '24px', background: 'white', borderRadius: '24px', maxWidth: '600px', width: '100%' }}>
      <h2 style={{ fontFamily: 'var(--f-display)', fontSize: '20px', fontWeight: 800, marginBottom: '20px' }}>
        {defaultValues?.id ? 'Edit Entry' : 'New Journal Entry'}
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Mood Selector */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '8px', textTransform: 'uppercase' }}>How are you feeling?</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {MOODS.map(m => (
              <button
                key={m.emoji}
                onClick={() => handleInputChange('mood', m.emoji)}
                style={{
                  width: '40px', height: '40px', borderRadius: '12px',
                  background: formData.mood === m.emoji ? 'rgba(91,189,224,0.1)' : 'rgba(0,0,0,0.03)',
                  border: formData.mood === m.emoji ? '1.5px solid var(--blue)' : '1px solid transparent',
                  fontSize: '20px', cursor: 'pointer', transition: 'all 0.12s'
                }}
                title={m.label}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '8px', textTransform: 'uppercase' }}>The Entry</label>
          <textarea
            value={formData.content || ''}
            onChange={e => handleInputChange('content', e.target.value)}
            style={{
              width: '100%', height: '300px', padding: '16px',
              border: '1px solid rgba(0,0,0,0.1)', borderRadius: '14px',
              fontSize: '15px', fontFamily: 'var(--f-body)', lineHeight: 1.6,
              resize: 'none', outline: 'none'
            }}
            placeholder="What's on your mind?..."
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: '10px', color: 'var(--ink-4)' }}>{wordCount} words</span>
            {errors.content && <div style={{ color: '#E84040', fontSize: '10px' }}>{errors.content}</div>}
          </div>
        </div>

        {/* Tags */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Tags (comma separated)</label>
          <input
            type="text"
            value={tagInput}
            onChange={e => handleTagChange(e.target.value)}
            style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px' }}
            placeholder="reflections, github, win"
          />
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
          <button
            onClick={handleSubmit}
            disabled={loading || !formData.content}
            style={{
              flex: 1, padding: '12px', borderRadius: '12px', border: 'none',
              background: 'var(--blue)', color: 'white',
              fontWeight: 700, cursor: 'pointer', opacity: (loading || !formData.content) ? 0.7 : 1
            }}
          >
            {loading ? 'Saving...' : (defaultValues?.id ? 'Update Entry' : 'Finish Entry')}
          </button>
          <button
            onClick={onClose}
            style={{
              padding: '12px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)',
              background: 'transparent', color: 'var(--ink-2)', fontWeight: 600, cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
