'use client'

import { useState } from 'react'
import { envelopeSchema, validateForm, type Envelope } from '@/lib/validation'
import { createEnvelope, updateEnvelope } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface EnvelopeFormProps {
  defaultValues?: Envelope & { id?: string }
  onSuccess?: (env: Envelope & { id?: string }) => void
  onClose?: () => void
}

const EMOJI_PRESETS = ['🍔', '🚌', '📚', '💊', '🎬', '💡', '💰', '🏦', '🏠', '👕', '📱', '🎁']

export default function EnvelopeForm({ defaultValues, onSuccess, onClose }: EnvelopeFormProps) {
  const [formData, setFormData] = useState<Partial<Envelope>>(defaultValues || {
    name: '',
    emoji: '💰',
    budget_amount: 0,
  })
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
    const validation = validateForm(envelopeSchema, formData)
    if (!validation.success) {
      setErrors(validation.errors || {})
      return
    }

    try {
      await submit(async () => {
        const result = defaultValues?.id
          ? await updateEnvelope(defaultValues.id, formData)
          : await createEnvelope(formData)

        showToast({
          type: 'success',
          message: defaultValues?.id ? 'Budget updated' : 'Budget created',
        })

        onSuccess?.(result)
        onClose?.()
        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save budget',
      })
    }
  }

  return (
    <div style={{ padding: '24px', background: 'white', borderRadius: '24px', maxWidth: '400px' }}>
      <h2 style={{ fontFamily: 'var(--f-display)', fontSize: '20px', fontWeight: 800, marginBottom: '20px' }}>
        {defaultValues?.id ? 'Edit Budget Category' : 'New Budget Category'}
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Emoji + Name */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              style={{
                width: '50px', height: '50px', fontSize: '28px',
                border: '1.5px solid rgba(0,0,0,0.1)', borderRadius: '14px',
                background: 'white', cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center'
              }}
            >
              {formData.emoji}
            </button>
            {showEmojiPicker && (
              <div style={{
                position: 'absolute', top: '60px', left: 0, zIndex: 10,
                background: 'white', border: '1px solid rgba(0,0,0,0.1)',
                borderRadius: '12px', padding: '8px', display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
              }}>
                {EMOJI_PRESETS.map(e => (
                  <button
                    key={e}
                    onClick={() => { handleInputChange('emoji', e); setShowEmojiPicker(false) }}
                    style={{ fontSize: '20px', padding: '6px', border: 'none', background: 'transparent', cursor: 'pointer' }}
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Category Name</label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={e => handleInputChange('name', e.target.value)}
              style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '14px' }}
              placeholder="Groceries"
            />
            {errors.name && <div style={{ color: '#E84040', fontSize: '10px', marginTop: '4px' }}>{errors.name}</div>}
          </div>
        </div>

        {/* Budget Amount */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Monthly Budget</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--ink-2)' }}>₹</span>
            <input
              type="number"
              value={formData.budget_amount || ''}
              onChange={e => handleInputChange('budget_amount', parseFloat(e.target.value))}
              style={{ width: '100%', padding: '10px 10px 10px 24px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '16px', fontWeight: 700 }}
              placeholder="0"
            />
          </div>
          {errors.budget_amount && <div style={{ color: '#E84040', fontSize: '10px', marginTop: '4px' }}>{errors.budget_amount}</div>}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: 1, padding: '12px', borderRadius: '12px', border: 'none',
              background: 'var(--blue)', color: 'white',
              fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Saving...' : (defaultValues?.id ? 'Update Envelope' : 'Create Envelope')}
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
