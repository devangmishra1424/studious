'use client'

import { useState, useEffect } from 'react'
import { calendarEventSchema, validateForm, type CalendarEvent, doEventsOverlap } from '@/lib/validation'
import { createCalendarEvent, updateCalendarEvent, getCalendarEvents } from '@/lib/api-forms'
import { useFormSubmit, useToast } from '@/lib/hooks'

interface CalendarEventFormProps {
  defaultValues?: CalendarEvent & { id?: string }
  onSuccess?: (event: CalendarEvent & { id?: string }) => void
  onClose?: () => void
}

const COLORS = [
  '#3A9FD4', // Blue
  '#5DBE42', // Grass
  '#FFC800', // Sun
  '#F07830', // Orange
  '#9B6FD4', // Purple
  '#E84040', // Red
]

export default function CalendarEventForm({ defaultValues, onSuccess, onClose }: CalendarEventFormProps) {
  const [formData, setFormData] = useState<Partial<CalendarEvent>>(defaultValues || {
    start_time: new Date().toISOString(),
    end_time: new Date(Date.now() + 3600000).toISOString(),
    color: COLORS[0],
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([])
  const [conflict, setConflict] = useState<CalendarEvent | null>(null)
  const { loading, submit } = useFormSubmit()
  const { show: showToast } = useToast()

  // Load existing events to check for collisions
  useEffect(() => {
    const loadEvents = async () => {
      try {
        const data = await getCalendarEvents()
        setAllEvents(data || [])
      } catch (err) {
        console.error('Failed to load events for collision check', err)
      }
    }
    loadEvents()
  }, [])

  // Check for collisions whenever times change
  useEffect(() => {
    if (formData.start_time && formData.end_time) {
      const overlapping = allEvents.find(ev => 
        ev.id !== defaultValues?.id && 
        doEventsOverlap(
          { start: formData.start_time!, end: formData.end_time! },
          { start: ev.start_time, end: ev.end_time }
        )
      )
      setConflict(overlapping || null)
    }
  }, [formData.start_time, formData.end_time, allEvents, defaultValues?.id])

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleSubmit = async () => {
    const validation = validateForm(calendarEventSchema, formData)
    if (!validation.success) {
      setErrors(validation.errors || {})
      return
    }

    try {
      await submit(async () => {
        const result = defaultValues?.id
          ? await updateCalendarEvent(defaultValues.id, formData)
          : await createCalendarEvent(formData)

        showToast({
          type: 'success',
          message: defaultValues?.id ? '✓ Event updated' : '✓ Event scheduled',
        })

        onSuccess?.(result)
        onClose?.()
        return result
      })
    } catch (error) {
      showToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save event',
      })
    }
  }

  const startDate = formData.start_time ? formData.start_time.split('T')[0] : ''
  const startTime = formData.start_time ? formData.start_time.split('T')[1].substring(0, 5) : ''
  const endDate = formData.end_time ? formData.end_time.split('T')[0] : ''
  const endTime = formData.end_time ? formData.end_time.split('T')[1].substring(0, 5) : ''

  const handleTimeChange = (type: 'start' | 'end', date: string, time: string) => {
    const isoString = `${date}T${time}:00.000Z`
    handleInputChange(type === 'start' ? 'start_time' : 'end_time', isoString)
  }

  return (
    <div style={{ padding: '24px', background: 'white', borderRadius: '24px', maxWidth: '400px' }}>
      <h2 style={{ fontFamily: 'var(--f-display)', fontSize: '20px', fontWeight: 800, marginBottom: '20px' }}>
        {defaultValues?.id ? 'Edit Event' : 'New Event'}
      </h2>

      {/* Collision Warning Banner */}
      {conflict && (
        <div style={{
          background: 'rgba(232,64,64,0.05)',
          border: '1px solid rgba(232,64,64,0.2)',
          borderRadius: '12px',
          padding: '12px',
          marginBottom: '20px',
          display: 'flex',
          gap: '12px',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '20px' }}>⚠️</span>
          <div>
            <div style={{ fontFamily: 'var(--f-body)', fontSize: '12px', fontWeight: 700, color: '#E84040' }}>
              Collision Detected!
            </div>
            <div style={{ fontFamily: 'var(--f-body)', fontSize: '11px', color: 'var(--ink-2)' }}>
              Overlaps with "{conflict.title}"
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Title */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Title</label>
          <input
            type="text"
            value={formData.title || ''}
            onChange={e => handleInputChange('title', e.target.value)}
            style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '14px' }}
            placeholder="Deep Work Session"
          />
          {errors.title && <div style={{ color: '#E84040', fontSize: '10px', marginTop: '4px' }}>{errors.title}</div>}
        </div>

        {/* Start Time */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '8px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={e => handleTimeChange('start', e.target.value, startTime)}
              style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Time</label>
            <input
              type="time"
              value={startTime}
              onChange={e => handleTimeChange('start', startDate, e.target.value)}
              style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px' }}
            />
          </div>
        </div>

        {/* End Time */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '8px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={e => handleTimeChange('end', e.target.value, endTime)}
              style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '4px', textTransform: 'uppercase' }}>Time</label>
            <input
              type="time"
              value={endTime}
              onChange={e => handleTimeChange('end', endDate, e.target.value)}
              style={{ width: '100%', padding: '10px', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '10px', fontSize: '13px' }}
            />
          </div>
        </div>

        {/* Color Selection */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--ink-3)', marginBottom: '8px', textTransform: 'uppercase' }}>Color</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {COLORS.map(c => (
              <button
                key={c}
                onClick={() => handleInputChange('color', c)}
                style={{
                  width: '24px', height: '24px', borderRadius: '50%',
                  background: c, border: formData.color === c ? '2px solid black' : 'none',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>
        </div>

        {/* Footer Buttons */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: 1, padding: '12px', borderRadius: '12px', border: 'none',
              background: conflict ? '#F07830' : 'var(--grass)', color: 'white',
              fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Saving...' : conflict ? 'Schedule Anyway' : (defaultValues?.id ? 'Save Changes' : 'Create Event')}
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
