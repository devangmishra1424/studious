'use client'

import { useState } from 'react'
import { envelopeSchema, transactionSchema, validateForm, type Envelope, type Transaction } from '@/lib/validation'
import { createEnvelope, updateEnvelope, createTransaction, updateTransaction } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface EnvelopeFormProps {
  defaultValues?: Envelope & { id?: string }
  onSuccess?: (envelope: Envelope & { id?: string }) => void
  onClose?: () => void
}

const EMOJI_PRESETS = ['🍱', '🚕', '📚', '❤️', '🎮', '👕', '⚡', '🏥', '✈️', '🎬', '🛒', '💰']

const COLORS = ['#3A9FD4', '#5DBE42', '#FFC800', '#F07830', '#9B6FD4', '#5BBDE0', '#E84040']

export function EnvelopeForm({ defaultValues, onSuccess, onClose }: EnvelopeFormProps) {
  const [formData, setFormData] = useState<Partial<Envelope>>(defaultValues || {})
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
          message: defaultValues?.id ? '✓ Envelope updated' : '✓ Envelope created',
          duration: 2000,
        })

        onSuccess?.(result)
        setTimeout(() => onClose?.(), 500)

        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed',
        duration: 3000,
      })
    }
  }

  const isValid = formData.name && formData.budget_amount && formData.budget_amount > 0

  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.9)',
      borderRadius: '22px',
      padding: '24px 26px',
      boxShadow: '0 4px 20px rgba(58,120,180,0.08)',
      maxWidth: '450px',
      margin: '0 auto',
    }}>
      <h2 style={{
        fontFamily: 'var(--f-display)',
        fontSize: '20px',
        fontWeight: 800,
        marginBottom: '20px',
        color: 'var(--ink-0)',
      }}>
        {defaultValues?.id ? '✏️ Edit Envelope' : '💰 Add Envelope'}
      </h2>

      {/* Emoji + Name */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            style={{
              width: '50px',
              height: '50px',
              fontSize: '32px',
              border: '2px solid #FFC800',
              borderRadius: '12px',
              background: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {formData.emoji || '💰'}
          </button>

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
                    border: formData.emoji === emoji ? '2px solid #FFC800' : '1px solid transparent',
                    borderRadius: '8px',
                    background: formData.emoji === emoji ? 'rgba(255,200,0,0.1)' : 'transparent',
                    cursor: 'pointer',
                    padding: '6px',
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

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
            placeholder="Food, Transport, Study"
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
            }}
          />
        </div>
      </div>

      {/* Budget */}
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
          Monthly Budget <span style={{ color: '#E84040' }}>*</span>
        </label>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#F07830' }}>₹</span>
          <input
            type="number"
            min="0"
            placeholder="5000"
            value={formData.budget_amount || ''}
            onChange={(e) => handleInputChange('budget_amount', parseFloat(e.target.value) || 0)}
            style={{
              flex: 1,
              padding: '12px 14px',
              border: `1px solid ${errors.budget_amount ? '#E84040' : 'rgba(91,189,224,0.25)'}`,
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'var(--f-body)',
              outline: 'none',
            }}
          />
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
            background: isValid && !loading ? 'linear-gradient(135deg, #FFC800, #F07830)' : '#ddd',
            color: 'white',
            border: 'none',
            borderRadius: '999px',
            cursor: isValid && !loading ? 'pointer' : 'not-allowed',
            fontWeight: 700,
            fontSize: '14px',
          }}
        >
          {loading ? '→' : defaultValues?.id ? 'Save' : 'Create Envelope'}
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

// ============================================
// TRANSACTION FORM
// ============================================

interface TransactionFormProps {
  defaultValues?: Transaction & { id?: string }
  envelopeId?: string
  onSuccess?: (transaction: Transaction & { id?: string }) => void
  onClose?: () => void
}

const CATEGORIES = [
  'Food', 'Transport', 'Study', 'Health', 'Entertainment', 'Utilities', 'Savings', 'Income'
]

const COMMON_MERCHANTS = ['Zepto', 'Swiggy', 'Amazon', 'Uber', 'BookMyShow', 'Spotify', 'Zomato', 'OYO']

export function TransactionForm({ defaultValues, envelopeId, onSuccess, onClose }: TransactionFormProps) {
  const [formData, setFormData] = useState<Partial<Transaction>>(defaultValues || { envelope_id: envelopeId, trans_date: new Date().toISOString().split('T')[0] })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { loading, submit } = useFormSubmit()
  const { show: showToast } = useToast()

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleSubmit = async () => {
    const validation = validateForm(transactionSchema, formData)
    if (!validation.success) {
      setErrors(validation.errors || {})
      return
    }

    try {
      await submit(async () => {
        const result = defaultValues?.id
          ? await updateTransaction(defaultValues.id, formData)
          : await createTransaction(formData)

        showToast({
          type: 'success',
          message: defaultValues?.id ? '✓ Transaction updated' : '✓ Logged',
          duration: 2000,
        })

        onSuccess?.(result)
        setTimeout(() => onClose?.(), 300)

        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed',
        duration: 3000,
      })
    }
  }

  const isValid = formData.merchant && formData.amount && formData.trans_date

  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.9)',
      borderRadius: '16px',
      padding: '20px 22px',
      boxShadow: '0 4px 12px rgba(58,120,180,0.08)',
    }}>
      <h3 style={{
        fontFamily: 'var(--f-display)',
        fontSize: '16px',
        fontWeight: 700,
        marginBottom: '14px',
        color: 'var(--ink-0)',
      }}>
        {defaultValues?.id ? 'Edit Transaction' : '➕ Log'}
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        {/* Merchant */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--ink-2)',
            marginBottom: '4px',
          }}>
            Merchant <span style={{ color: '#E84040' }}>*</span>
          </label>
          <input
            type="text"
            placeholder="Zepto, Swiggy"
            list="merchants"
            value={formData.merchant || ''}
            onChange={(e) => handleInputChange('merchant', e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: '1px solid rgba(91,189,224,0.25)',
              borderRadius: '8px',
              fontSize: '12px',
              fontFamily: 'var(--f-body)',
              outline: 'none',
            }}
          />
          <datalist id="merchants">
            {COMMON_MERCHANTS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>

        {/* Category */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--ink-2)',
            marginBottom: '4px',
          }}>
            Category <span style={{ color: '#E84040' }}>*</span>
          </label>
          <select
            value={formData.category || ''}
            onChange={(e) => handleInputChange('category', e.target.value || undefined)}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: '1px solid rgba(91,189,224,0.25)',
              borderRadius: '8px',
              fontSize: '12px',
              fontFamily: 'var(--f-body)',
              background: 'white',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="">Select...</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        {/* Amount */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--ink-2)',
            marginBottom: '4px',
          }}>
            Amount <span style={{ color: '#E84040' }}>*</span>
          </label>
          <div style={{ display: 'flex', gap: '4px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#E84040' }}>₹</span>
            <input
              type="number"
              placeholder="500"
              value={formData.amount || ''}
              onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
              style={{
                flex: 1,
                padding: '8px 10px',
                border: '1px solid rgba(91,189,224,0.25)',
                borderRadius: '8px',
                fontSize: '12px',
                fontFamily: 'var(--f-body)',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Date */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--ink-2)',
            marginBottom: '4px',
          }}>
            Date <span style={{ color: '#E84040' }}>*</span>
          </label>
          <input
            type="date"
            value={formData.trans_date || ''}
            onChange={(e) => handleInputChange('trans_date', e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: '1px solid rgba(91,189,224,0.25)',
              borderRadius: '8px',
              fontSize: '12px',
              fontFamily: 'var(--f-body)',
              background: 'white',
              cursor: 'pointer',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Note */}
      <div style={{ marginBottom: '12px' }}>
        <input
          type="text"
          placeholder="Optional note (groceries, etc)"
          value={formData.note || ''}
          onChange={(e) => handleInputChange('note', e.target.value)}
          style={{
            width: '100%',
            padding: '8px 10px',
            border: '1px solid rgba(91,189,224,0.25)',
            borderRadius: '8px',
            fontSize: '12px',
            fontFamily: 'var(--f-body)',
            outline: 'none',
          }}
        />
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={handleSubmit}
          disabled={!isValid || loading}
          style={{
            flex: 1,
            padding: '8px 12px',
            background: isValid && !loading ? 'linear-gradient(135deg, #7AD660, #5DBE42)' : '#ddd',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: isValid && !loading ? 'pointer' : 'not-allowed',
            fontWeight: 700,
            fontSize: '12px',
          }}
        >
          {loading ? '→' : defaultValues?.id ? 'Save' : 'Log'}
        </button>

        {onClose && (
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '8px 12px',
              background: 'rgba(255,255,255,0.88)',
              color: 'var(--ink-0)',
              border: '1px solid rgba(255,255,255,0.9)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px',
            }}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
