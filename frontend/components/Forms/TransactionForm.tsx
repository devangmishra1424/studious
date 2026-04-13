'use client'

import { useState } from 'react'
import { transactionSchema, validateForm, type Transaction } from '@/lib/validation'
import { createTransaction, updateTransaction } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface TransactionFormProps {
  defaultValues?: Transaction & { id?: string }
  onSuccess?: (tx: Transaction & { id?: string }) => void
  onClose?: () => void
}

const CATEGORIES = ['Food', 'Transport', 'Study', 'Health', 'Entertainment', 'Utilities', 'Savings', 'Income']

export default function TransactionForm({ defaultValues, onSuccess, onClose }: TransactionFormProps) {
  const [formData, setFormData] = useState<Partial<Transaction>>(defaultValues || {
    amount: 0,
    merchant: '',
    category: 'Food',
    trans_date: new Date().toISOString().split('T')[0],
    note: '',
  })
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
    // Amount should be negative for expenses, positive for income?
    // The validation schema says amount != 0.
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
          message: defaultValues?.id ? 'Transaction updated' : 'Transaction recorded',
        })

        onSuccess?.(result)
        onClose?.()
        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save transaction',
      })
    }
  }

  return (
    <div style={{ padding: '24px', background: 'white', borderRadius: '24px', maxWidth: '400px' }}>
      <h2 style={{ fontFamily: 'var(--f-display)', fontSize: '20px', fontWeight: 800, marginBottom: '20px' }}>
        {defaultValues?.id ? 'Edit Transaction' : 'New Transaction'}
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Merchant */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Merchant / Source</label>
          <input
            type="text"
            value={formData.merchant || ''}
            onChange={e => handleInputChange('merchant', e.target.value)}
            style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '14px' }}
            placeholder="Starbucks"
          />
          {errors.merchant && <div style={{ color: '#E84040', fontSize: '10px', marginTop: '4px' }}>{errors.merchant}</div>}
        </div>

        {/* Amount */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Amount</label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--ink-2)' }}>₹</span>
            <input
              type="number"
              step="0.01"
              value={formData.amount || ''}
              onChange={e => handleInputChange('amount', parseFloat(e.target.value))}
              style={{ width: '100%', padding: '10px 10px 10px 24px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '16px', fontWeight: 700 }}
              placeholder="0.00"
            />
          </div>
          <p style={{ fontSize: '10px', color: 'var(--ink-4)', marginTop: '4px' }}>Use negative for expenses, positive for income.</p>
          {errors.amount && <div style={{ color: '#E84040', fontSize: '10px', marginTop: '4px' }}>{errors.amount}</div>}
        </div>

        {/* Category */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Category</label>
          <select
            value={formData.category || ''}
            onChange={e => handleInputChange('category', e.target.value)}
            style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px', background: 'white' }}
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Date */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Date</label>
          <input
            type="date"
            value={formData.trans_date || ''}
            onChange={e => handleInputChange('trans_date', e.target.value)}
            style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px' }}
          />
        </div>

        {/* Note */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Note</label>
          <textarea
            value={formData.note || ''}
            onChange={e => handleInputChange('note', e.target.value)}
            style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px', height: '60px', resize: 'none' }}
            placeholder="Lunch with the team..."
          />
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: 1, padding: '12px', borderRadius: '12px', border: 'none',
              background: 'var(--ink-0)', color: 'white',
              fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Saving...' : (defaultValues?.id ? 'Save Changes' : 'Add Transaction')}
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
