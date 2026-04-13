'use client'
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '@/components/Sidebar'

// ─────────────────────────────────────────────
// CONSTANTS & TYPES
// ─────────────────────────────────────────────
type View = 'day' | 'week' | 'month' | 'year'

const HOUR_PX   = 60   // px per hour
const START_HR  = 6    // 6 AM
const END_HR    = 24   // midnight
const HOURS     = Array.from({ length: END_HR - START_HR }, (_, i) => i + START_HR)
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS    = ['January','February','March','April','May','June',
  'July','August','September','October','November','December']
const MONTHS_S  = ['Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec']
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface Ev {
  id: number; title: string; date: string
  start: number; end: number   // minutes from midnight
  color: string; dim: string; icon: string
  start_time?: string
  end_time?: string
  description?: string
  event_type?: string
  link?: string
  subject?: string
  location?: string
}

// Logic state will manage these dynamically

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function ds(d: Date) { return d.toISOString().split('T')[0] }
function addDays(d: Date, n: number) { const r = new Date(d); r.setDate(r.getDate()+n); return r }
function startOfWeek(d: Date) {
  const r = new Date(d)
  r.setDate(r.getDate() - ((r.getDay()+6)%7))
  return r
}
function daysInMonth(y: number, m: number) { return new Date(y, m+1, 0).getDate() }
function fmt(mins: number) {
  const h = Math.floor(mins/60), m = mins%60
  const s = h >= 12 ? 'PM' : 'AM'
  return `${h%12||12}:${m.toString().padStart(2,'0')} ${s}`
}
function minToY(mins: number) { return ((mins - START_HR*60) / 60) * HOUR_PX }
function dur(ev: Ev) { return Math.max(18, ((ev.end - ev.start)/60)*HOUR_PX) }

// ─────────────────────────────────────────────
// EVENT CHIP — positioned within its day column
// ─────────────────────────────────────────────
function Chip({ ev, onSelect }: { ev: Ev; onSelect?: (ev: Ev) => void }) {
  const top    = minToY(ev.start)
  const height = dur(ev)
  const tiny   = height < 32
  const small  = height < 50

  return (
    <div style={{
      position: 'absolute',
      top, left: 4, right: 4, height,
      background: ev.dim,
      borderLeft: `3px solid ${ev.color}`,
      borderRadius: 8,
      padding: tiny ? '3px 7px' : small ? '5px 8px' : '7px 9px',
      cursor: 'pointer',
      overflow: 'hidden',
      transition: 'all 0.14s ease',
      zIndex: 2,
      boxShadow: `0 1px 6px ${ev.color}18`,
    }}
      onClick={() => onSelect?.(ev)}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.filter = 'brightness(0.96)'
        el.style.zIndex = '10'
        el.style.boxShadow = `0 4px 14px ${ev.color}30`
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.filter = ''
        el.style.zIndex = '2'
        el.style.boxShadow = `0 1px 6px ${ev.color}18`
      }}
    >
      {!tiny && (
        <div style={{
          fontFamily: 'var(--f-display)', fontSize: small ? 11 : 12,
          fontWeight: 700, color: 'var(--ink-0)', lineHeight: 1.25,
          marginBottom: tiny ? 0 : 2,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{ev.title}</div>
      )}
      {tiny && (
        <div style={{
          fontFamily: 'var(--f-display)', fontSize: 10,
          fontWeight: 700, color: 'var(--ink-0)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{ev.title}</div>
      )}
      {!small && (
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: ev.color, fontWeight: 600 }}>
          {fmt(ev.start)}{ev.location ? ` · ${ev.location}` : ''}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// DAY COLUMN — each column is self-contained
// ─────────────────────────────────────────────
function DayCol({ date, isToday, showNow, events, onSelectEvent }: {
  date: Date; isToday: boolean; showNow: boolean, events: Ev[]; onSelectEvent?: (ev: Ev) => void
}) {
  const dateStr   = ds(date)
  const evs       = events.filter(e => e.date === dateStr)
  const totalH    = HOURS.length * HOUR_PX
  const nowMins   = 10*60 + 42   // 10:42 AM mock
  const nowY      = minToY(nowMins)

  return (
    <div style={{
      flex: 1, position: 'relative', height: totalH,
      background: isToday ? 'rgba(58,159,212,0.04)' : 'transparent',
      borderRight: '1px solid rgba(91,189,224,0.1)',
    }}>
      {/* Hour lines */}
      {HOURS.map((_, i) => (
        <div key={i} style={{
          position: 'absolute', top: i * HOUR_PX, left: 0, right: 0,
          borderTop: '1px solid rgba(91,189,224,0.1)',
        }} />
      ))}
      {/* Half-hour lines */}
      {HOURS.map((_, i) => (
        <div key={`h${i}`} style={{
          position: 'absolute', top: i * HOUR_PX + HOUR_PX/2, left: 0, right: 0,
          borderTop: '1px dashed rgba(91,189,224,0.06)',
        }} />
      ))}
      {/* Events */}
      {evs.map(ev => <Chip key={ev.id} ev={ev} onSelect={onSelectEvent} />)}
      {/* Now line */}
      {showNow && nowY >= 0 && nowY <= totalH && (
        <div style={{
          position: 'absolute', top: nowY, left: 0, right: 0,
          height: 2, background: '#E84040', zIndex: 5, pointerEvents: 'none',
        }}>
          <div style={{
            position: 'absolute', left: -4, top: -4,
            width: 10, height: 10, borderRadius: '50%',
            background: '#E84040', boxShadow: '0 0 6px rgba(232,64,64,0.5)',
          }} />
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// TIME GRID
// ─────────────────────────────────────────────
function TimeGrid({ dates, events, TODAY, onSelectEvent }: { dates: Date[], events: Ev[], TODAY: string; onSelectEvent?: (ev: Ev) => void }) {
  const totalH    = HOURS.length * HOUR_PX
  const scrollRef = useRef<HTMLDivElement>(null)

  // Scroll to 8 AM on mount
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = (8 - START_HR) * HOUR_PX - 20
    }
  }, [])

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* Column headers */}
      <div style={{
        display: 'flex',
        flexShrink: 0,
        borderBottom: '1px solid rgba(91,189,224,0.15)',
        background: 'rgba(255,255,255,0.55)',
      }}>
        {/* Time gutter header */}
        <div style={{
          width: 64, flexShrink: 0,
          borderRight: '1px solid rgba(91,189,224,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          height: 56,
        }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8,
            color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            GMT+5:30
          </span>
        </div>

        {/* Day headers */}
        {dates.map((d, i) => {
          const isToday = ds(d) === TODAY
          const dow     = (d.getDay() + 6) % 7
          const evs     = events.filter(e => e.date === ds(d))
          return (
            <div key={i} style={{
              flex: 1,
              height: 56,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 2,
              borderRight: '1px solid rgba(91,189,224,0.1)',
              background: isToday ? 'rgba(58,159,212,0.07)' : 'transparent',
              position: 'relative',
            }}>
              {isToday && (
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                  background: 'linear-gradient(90deg,#3A9FD4,#5BBDE0)',
                }} />
              )}
              <div style={{
                fontFamily: 'var(--f-mono)', fontSize: 9,
                color: isToday ? 'var(--blue)' : 'var(--ink-3)',
                textTransform: 'uppercase', letterSpacing: '0.8px',
                fontWeight: isToday ? 700 : 400,
              }}>{DAY_NAMES[dow]}</div>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isToday ? 'var(--blue)' : 'transparent',
                fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 800,
                color: isToday ? 'white' : 'var(--ink-0)', lineHeight: 1,
                boxShadow: isToday ? '0 2px 10px rgba(58,159,212,0.35)' : 'none',
              }}>{d.getDate()}</div>
              {/* Event dots */}
              {evs.length > 0 && (
                <div style={{ display: 'flex', gap: 3, position: 'absolute', bottom: 4 }}>
                  {evs.slice(0,4).map(ev => (
                    <div key={ev.id} style={{
                      width: 4, height: 4, borderRadius: '50%', background: ev.color,
                    }} />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Scrollable body */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', display: 'flex', alignItems: 'flex-start', minHeight: 0 }}
        className="thin-scroll">

        {/* Time labels */}
        <div style={{
          width: 64, flexShrink: 0,
          borderRight: '1px solid rgba(91,189,224,0.12)',
          height: totalH, position: 'relative', flexShrink: 0,
        }}>
          {HOURS.map((h, i) => (
            <div key={h} style={{
              position: 'absolute', top: i * HOUR_PX - 7, left: 0, right: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{
                fontFamily: 'var(--f-mono)', fontSize: 9,
                color: 'var(--ink-4)',
              }}>
                {h > 12 ? `${h-12} PM` : h === 12 ? '12 PM' : `${h} AM`}
              </span>
            </div>
          ))}
        </div>

        {/* Day columns — each self-contained */}
        <div style={{ flex: 1, display: 'flex', height: totalH }}>
          {dates.map((d, i) => (
            <DayCol
              key={i}
              date={d}
              isToday={ds(d) === TODAY}
              showNow={ds(d) === TODAY}
              events={events}
              onSelectEvent={onSelectEvent}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// MONTH VIEW
// ─────────────────────────────────────────────
function MonthView({ anchor, events, TODAY, onSelectEvent }: { anchor: Date, events: Ev[], TODAY: string; onSelectEvent?: (ev: Ev) => void }) {
  const y = anchor.getFullYear(), m = anchor.getMonth()
  const total = daysInMonth(y, m)
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7
  const cells: (number|null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ]
  while (cells.length % 7) cells.push(null)

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Headers */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(7,1fr)',
        borderBottom: '1px solid rgba(91,189,224,0.15)',
        background: 'rgba(255,255,255,0.55)', flexShrink: 0,
      }}>
        {DAY_NAMES.map(d => (
          <div key={d} style={{
            padding: '12px 0', textAlign: 'center',
            fontFamily: 'var(--f-mono)', fontSize: 9,
            color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '1px',
            borderRight: '1px solid rgba(91,189,224,0.08)',
          }}>{d}</div>
        ))}
      </div>
      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto' }} className="thin-scroll">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
          {cells.map((day, i) => {
            if (!day) return (
              <div key={i} style={{
                minHeight: 110,
                borderRight: '1px solid rgba(91,189,224,0.08)',
                borderBottom: '1px solid rgba(91,189,224,0.08)',
                background: 'rgba(176,208,232,0.04)',
              }} />
            )
            const dStr = `${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
            const isToday = dStr === TODAY
            const evs = events.filter(e => e.date === dStr)
            return (
              <div key={i} style={{
                minHeight: 110, padding: 8,
                borderRight: '1px solid rgba(91,189,224,0.08)',
                borderBottom: '1px solid rgba(91,189,224,0.08)',
                background: isToday ? 'rgba(58,159,212,0.05)' : 'transparent',
                transition: 'background 0.12s', cursor: 'pointer',
              }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.5)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = isToday ? 'rgba(58,159,212,0.05)' : 'transparent'}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: isToday ? 'var(--blue)' : 'transparent',
                  fontFamily: 'var(--f-display)', fontSize: 14, fontWeight: isToday ? 800 : 600,
                  color: isToday ? 'white' : 'var(--ink-0)',
                  marginBottom: 6,
                  boxShadow: isToday ? '0 2px 8px rgba(58,159,212,0.35)' : 'none',
                }}>{day}</div>
                {evs.slice(0, 3).map(ev => (
                  <div key={ev.id} style={{
                    padding: '2px 7px', borderRadius: 5, marginBottom: 3,
                    background: ev.dim, borderLeft: `2px solid ${ev.color}`,
                    fontFamily: 'var(--f-display)', fontSize: 10, fontWeight: 700,
                    color: 'var(--ink-0)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectEvent?.(ev)
                    }}
                  >{ev.title}</div>
                ))}
                {evs.length > 3 && (
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-3)', paddingLeft: 4 }}>
                    +{evs.length - 3} more
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// YEAR VIEW
// ─────────────────────────────────────────────
function YearView({ anchor, events, TODAY }: { anchor: Date, events: Ev[], TODAY: string }) {
  const y = anchor.getFullYear()
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }} className="thin-scroll">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        {Array.from({ length: 12 }, (_, mi) => {
          const dm = daysInMonth(y, mi)
          const fd = (new Date(y, mi, 1).getDay() + 6) % 7
          const cells: (number|null)[] = [...Array(fd).fill(null), ...Array.from({length:dm},(_,i)=>i+1)]
          while (cells.length % 7) cells.push(null)
          const monthEvs = events.filter(e => e.date.startsWith(`${y}-${String(mi+1).padStart(2,'0')}`))

          return (
            <div key={mi} style={{
              background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255,255,255,0.92)', borderRadius: 18,
              padding: '14px 12px',
              boxShadow: '0 3px 14px rgba(58,120,180,0.08)',
            }}>
              <div style={{
                fontFamily: 'var(--f-display)', fontSize: 13, fontWeight: 800,
                color: 'var(--ink-0)', marginBottom: 10,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                {MONTHS_S[mi]}
                {monthEvs.length > 0 && (
                  <span style={{
                    fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--blue)',
                    background: 'rgba(58,159,212,0.1)', padding: '1px 6px', borderRadius: 999,
                  }}>{monthEvs.length}</span>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 1 }}>
                {['M','T','W','T','F','S','S'].map((d,i) => (
                  <div key={i} style={{ fontFamily: 'var(--f-mono)', fontSize: 7,
                    color: 'var(--ink-4)', textAlign: 'center', paddingBottom: 3 }}>{d}</div>
                ))}
                {cells.map((day, i) => {
                  if (!day) return <div key={i} />
                  const dStr = `${y}-${String(mi+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
                  const isToday = dStr === TODAY
                  const hasEv = events.some(e => e.date === dStr)
                  const evColor = events.find(e => e.date === dStr)?.color
                  return (
                    <div key={i} style={{
                      aspectRatio: '1', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', borderRadius: '50%', cursor: 'pointer',
                      background: isToday ? 'var(--blue)' : 'transparent',
                      fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: isToday ? 700 : 400,
                      color: isToday ? 'white' : 'var(--ink-1)',
                      position: 'relative', transition: 'background 0.1s',
                    }}>
                      {day}
                      {hasEv && !isToday && (
                        <div style={{
                          position: 'absolute', bottom: 0, left: '50%',
                          transform: 'translateX(-50%)',
                          width: 3, height: 3, borderRadius: '50%',
                          background: evColor,
                        }} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// MINI CALENDAR (right panel)
// ─────────────────────────────────────────────
function MiniCal({ anchor, events, TODAY }: { anchor: Date, events: Ev[], TODAY: string }) {
  const y = anchor.getFullYear(), m = anchor.getMonth()
  const total = daysInMonth(y, m)
  const fd    = (new Date(y, m, 1).getDay() + 6) % 7
  const cells: (number|null)[] = [...Array(fd).fill(null), ...Array.from({length:total},(_,i)=>i+1)]
  while (cells.length % 7) cells.push(null)

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginBottom: 4 }}>
        {['M','T','W','T','F','S','S'].map((d,i) => (
          <div key={i} style={{
            fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)',
            textAlign: 'center', padding: '2px 0', textTransform: 'uppercase',
          }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px 0' }}>
        {cells.map((day, i) => {
          if (!day) return <div key={i} />
          const dStr = `${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
          const isToday = dStr === TODAY
          const evs = events.filter(e => e.date === dStr)
          return (
            <div key={i} style={{
              aspectRatio: '1', display: 'flex', alignItems: 'center',
              justifyContent: 'center', borderRadius: '50%', cursor: 'pointer',
              background: isToday ? 'var(--grass)' : 'transparent',
              fontFamily: 'var(--f-display)', fontSize: 11,
              fontWeight: isToday ? 800 : 500,
              color: isToday ? 'white' : 'var(--ink-1)',
              position: 'relative', transition: 'background 0.12s',
            }}
              onMouseEnter={e => { if (!isToday) (e.currentTarget as HTMLElement).style.background = 'rgba(58,159,212,0.1)' }}
              onMouseLeave={e => { if (!isToday) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              {day}
              {evs.length > 0 && !isToday && (
                <div style={{
                  position: 'absolute', bottom: 0, left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex', gap: 2,
                }}>
                  {evs.slice(0, 2).map(ev => (
                    <div key={ev.id} style={{ width: 3, height: 3, borderRadius: '50%', background: ev.color }} />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
export default function CalendarPage() {
  const TODAY = ds(new Date())  // Calculate today's date dynamically
  const [view,   setView]   = useState<View>('week')
  const [anchor, setAnchor] = useState(new Date())
  const [input,  setInput]  = useState('')
  const [events, setEvents] = useState<Ev[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [selDay, setSelDay] = useState(ds(new Date()))
  const [evType, setEvType] = useState('other')
  const [evStart, setEvStart] = useState('10:00')
  const [evEnd, setEvEnd] = useState('11:00')
  const [evDesc, setEvDesc] = useState('')
  const [evColor, setEvColor] = useState('#3A9FD4')
  const [evLink, setEvLink] = useState('')
  const [evSubject, setEvSubject] = useState('')
  const [evLocation, setEvLocation] = useState('')
  const [saveError, setSaveError] = useState('')
  const [selectedEvent, setSelectedEvent] = useState<Ev | null>(null)
  const [eventDraft, setEventDraft] = useState<Partial<Ev> | null>(null)

  const resetForm = () => {
    setNewTitle(''); setEvType('other'); setEvStart('10:00'); setEvEnd('11:00')
    setEvDesc(''); setEvColor('#3A9FD4'); setEvLink(''); setEvSubject(''); setEvLocation('')
    setSaveError('')
  }

  // API FETCH
  useEffect(() => {
    fetch(`${API_BASE}/api/calendar`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(data => {
        if (data && data.length > 0) {
          setEvents(data.map((e: any) => ({
            id: e.id,
            title: e.title,
            date: e.date,
            start: e.start_minutes || 600,
            end: e.end_minutes || 660,
            color: e.color || '#3A9FD4',
            dim: `${e.color || '#3A9FD4'}13`,
            icon: e.icon || 'event',
            start_time: e.start_time,
            end_time: e.end_time,
            description: e.description,
            event_type: e.event_type,
            link: e.link,
            subject: e.subject,
            location: e.location
          })))
        }
      })
      .catch(err => {
        console.warn('[Calendar] Failed to fetch events:', err)
        // Page continues with empty events array
      })
  }, [])

  const saveEvent = async () => {
    const [sh, sm] = evStart.split(':').map(Number)
    const [eh, em] = evEnd.split(':').map(Number)
    const startMins = sh * 60 + sm
    const endMins = eh * 60 + em
    setSaveError('')
    if (endMins <= startMins) {
      setSaveError('End time must be after start time.')
      return
    }
    const overlapsExisting = events.some(ev =>
      ev.date === selDay &&
      startMins < ev.end &&
      endMins > ev.start
    )
    if (overlapsExisting) {
      const proceed = window.confirm('This time slot overlaps with an existing event. Press OK to still save this event, or Cancel to adjust the time.')
      if (!proceed) return
    }

    try {
      const response = await fetch(`${API_BASE}/api/calendar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle || 'New Event',
          date: selDay,
          start_time: evStart,
          end_time: evEnd,
          start_minutes: startMins,
          end_minutes: endMins,
          description: evDesc || undefined,
          color: evColor,
          event_type: evType,
          link: evLink || undefined,
          subject: evSubject || undefined,
          location: evLocation || undefined,
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const res = await response.json()
      setEvents(prev => [...prev, {
        id: res.id,
        title: res.title,
        date: res.date || selDay,
        start: startMins,
        end: endMins,
        color: evColor,
        dim: `${evColor}13`,
        icon: evType,
        start_time: evStart,
        end_time: evEnd,
        description: evDesc || '',
        event_type: evType,
        link: evLink || '',
        subject: evSubject || '',
        location: evLocation || ''
      }])
      setShowAdd(false)
      resetForm()
    } catch (err) {
      console.error('Failed to save event:', err)
      setSaveError(`Unable to save event. Ensure backend is running at ${API_BASE}.`)
    }
  }

  const openEventDetails = (ev: Ev) => {
    setSelectedEvent(ev)
    setEventDraft({ ...ev })
  }

  const updateEvent = async () => {
    if (!selectedEvent || !eventDraft) return
    const nextStart = Number(eventDraft.start ?? selectedEvent.start)
    const nextEnd = Number(eventDraft.end ?? selectedEvent.end)
    const payload = {
      title: eventDraft.title || selectedEvent.title,
      date: eventDraft.date || selectedEvent.date,
      start_minutes: nextStart,
      end_minutes: nextEnd,
      start_time: fmt(nextStart).replace(' AM', '').replace(' PM', ''),
      end_time: fmt(nextEnd).replace(' AM', '').replace(' PM', ''),
      description: eventDraft.description || '',
      event_type: eventDraft.event_type || 'other',
      link: eventDraft.link || '',
      subject: eventDraft.subject || '',
      location: eventDraft.location || '',
      color: eventDraft.color || selectedEvent.color
    }
    if (nextEnd <= nextStart) {
      setSaveError('End time must be after start time.')
      return
    }
    const overlapOnUpdate = events.some(ev =>
      ev.id !== selectedEvent.id &&
      ev.date === payload.date &&
      nextStart < ev.end &&
      nextEnd > ev.start
    )
    if (overlapOnUpdate) {
      const proceed = window.confirm('This update overlaps with another event. Press OK to continue anyway, or Cancel to change the time.')
      if (!proceed) return
    }

    try {
      const response = await fetch(`${API_BASE}/api/calendar/${selectedEvent.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const updated = await response.json()
      setEvents(prev => prev.map(ev => ev.id === selectedEvent.id ? {
        ...ev,
        title: updated.title ?? payload.title,
        date: updated.date ?? payload.date,
        start: updated.start_minutes ?? payload.start_minutes,
        end: updated.end_minutes ?? payload.end_minutes,
        color: updated.color ?? payload.color,
        dim: `${updated.color ?? payload.color}13`,
        description: updated.description ?? payload.description,
        event_type: updated.event_type ?? payload.event_type,
        link: updated.link ?? payload.link,
        subject: updated.subject ?? payload.subject,
        location: updated.location ?? payload.location
      } : ev))
      setSelectedEvent(null)
      setEventDraft(null)
    } catch (err) {
      console.error('Failed to update event', err)
      setSaveError('Failed to update this event.')
    }
  }

  const deleteEvent = async () => {
    if (!selectedEvent) return
    const proceed = window.confirm('Delete this event? This cannot be undone.')
    if (!proceed) return
    try {
      const response = await fetch(`${API_BASE}/api/calendar/${selectedEvent.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setEvents(prev => prev.filter(ev => ev.id !== selectedEvent.id))
      setSelectedEvent(null)
      setEventDraft(null)
    } catch (err) {
      console.error('Failed to delete event', err)
      setSaveError('Failed to delete this event.')
    }
  }


  // Week dates
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(anchor), i))

  // Nav label
  function label() {
    const y = anchor.getFullYear(), m = MONTHS[anchor.getMonth()]
    if (view === 'year')  return `${y}`
    if (view === 'month') return `${m} ${y}`
    if (view === 'day') {
      const dow = DAY_NAMES[(anchor.getDay()+6)%7]
      return `${dow}, ${anchor.getDate()} ${m} ${y}`
    }
    const ws = startOfWeek(anchor), we = addDays(ws, 6)
    const sm = MONTHS_S[ws.getMonth()], em = MONTHS_S[we.getMonth()]
    if (ws.getMonth() === we.getMonth()) return `${sm} ${ws.getDate()}–${we.getDate()}, ${y}`
    return `${sm} ${ws.getDate()} – ${em} ${we.getDate()}, ${y}`
  }

  function go(dir: -1|1) {
    const d = new Date(anchor)
    if (view==='day')   d.setDate(d.getDate()+dir)
    if (view==='week')  d.setDate(d.getDate()+dir*7)
    if (view==='month') d.setMonth(d.getMonth()+dir)
    if (view==='year')  d.setFullYear(d.getFullYear()+dir)
    setAnchor(d)
  }

  const upcoming = events
    .filter(e => e.date >= ds(new Date()))
    .sort((a,b) => a.date.localeCompare(b.date) || a.start - b.start)
    .slice(0, 5)

  const VIEW_COL: Record<View, string> = {
    day: '#3A9FD4', week: '#5DBE42', month: '#9B6FD4', year: '#FFC800',
  }

  return (
    <>
      <style>{`
        .thin-scroll::-webkit-scrollbar { width:4px; height:4px }
        .thin-scroll::-webkit-scrollbar-thumb { background:rgba(91,189,224,0.28); border-radius:2px }
      `}</style>

      <div className="scene-hills">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0,120 Q120,40 280,70 Q440,95 560,30 Q680,-10 820,45 Q940,80 1100,20 Q1260,-20 1440,50 L1440,120 Z" fill="rgba(62,139,40,0.35)"/>
          <path d="M0,120 Q160,55 340,80 Q520,100 660,45 Q780,10 920,60 Q1060,95 1200,40 Q1330,0 1440,55 L1440,120 Z" fill="rgba(77,172,50,0.5)"/>
          <path d="M0,120 Q200,70 400,90 Q560,105 700,65 Q840,30 980,75 Q1120,105 1280,60 Q1380,30 1440,70 L1440,120 Z" fill="rgba(93,190,66,0.75)"/>
          <rect x="0" y="105" width="1440" height="15" fill="rgba(62,139,40,0.6)"/>
        </svg>
      </div>

      <div className="layout">
        <Sidebar />
        <div className="main" style={{ overflow: 'hidden' }}>
          <div style={{
            display: 'flex', gap: 12,
            height: '100vh',
            padding: '14px 14px 80px 14px',
            boxSizing: 'border-box',
          }}>

            {/* ── MAIN CALENDAR ─────────────── */}
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              overflow: 'hidden', minWidth: 0,
              background: 'rgba(255,255,255,0.75)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.92)',
              borderRadius: 20,
              boxShadow: '0 4px 24px rgba(58,120,180,0.1)',
            }}>

              {/* Header */}
              <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 20px', flexShrink: 0,
                borderBottom: '1px solid rgba(91,189,224,0.12)',
                background: 'rgba(255,255,255,0.6)',
              }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {/* Prev / Next */}
                  <div style={{ display: 'flex', gap: 3 }}>
                    {[-1, 1].map(d => (
                      <button key={d} onClick={() => go(d as -1|1)} style={{
                        width: 32, height: 32, borderRadius: 9, border: 'none',
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.8)',
                        border: '1px solid rgba(255,255,255,0.95)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'var(--ink-2)', transition: 'all 0.12s',
                        boxShadow: '0 1px 6px rgba(58,120,180,0.08)',
                      }}>
                        <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 18, lineHeight: 1 }}>
                          {d === -1 ? 'chevron_left' : 'chevron_right'}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Title */}
                  <div style={{
                    fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 800,
                    color: 'var(--ink-0)', letterSpacing: '-0.3px',
                  }}>{label()}</div>

                  {/* Today */}
                  <button onClick={() => setAnchor(new Date(TODAY))} style={{
                    padding: '4px 13px', borderRadius: 999, border: 'none', cursor: 'pointer',
                    background: 'rgba(255,255,255,0.8)',
                    border: '1px solid rgba(91,189,224,0.25)',
                    fontFamily: 'var(--f-mono)', fontSize: 9,
                    color: 'var(--blue)', fontWeight: 700,
                    letterSpacing: '0.5px', textTransform: 'uppercase',
                  }}>Today</button>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {/* View toggle */}
                  <div style={{
                    display: 'flex', gap: 2, padding: 3, borderRadius: 999,
                    background: 'rgba(255,255,255,0.8)',
                    border: '1px solid rgba(255,255,255,0.95)',
                    boxShadow: '0 1px 6px rgba(58,120,180,0.08)',
                  }}>
                    {(['day', 'week', 'month', 'year'] as View[]).map(v => (
                      <button key={v} onClick={() => setView(v)} style={{
                        padding: '5px 14px', borderRadius: 999, border: 'none',
                        cursor: 'pointer', fontFamily: 'var(--f-mono)', fontSize: 9,
                        letterSpacing: '0.5px', textTransform: 'uppercase',
                        background: view === v
                          ? `linear-gradient(135deg,${VIEW_COL[v]}bb,${VIEW_COL[v]})`
                          : 'transparent',
                        color: view === v ? 'white' : 'var(--ink-2)',
                        fontWeight: view === v ? 700 : 400,
                        transition: 'all 0.14s ease',
                        boxShadow: view === v ? `0 2px 8px ${VIEW_COL[v]}40` : 'none',
                      }}>{v}</button>
                    ))}
                  </div>

                  {/* New Event */}
                  <button 
                    onClick={() => { setShowAdd(true); setSelDay(ds(new Date())) }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
                      color: 'white', border: 'none', borderRadius: 999,
                      padding: '7px 18px', fontFamily: 'var(--f-body)',
                      fontSize: 12, fontWeight: 700, cursor: 'pointer',
                      boxShadow: '0 3px 12px rgba(93,190,66,0.3)',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 15, lineHeight: 1 }}>add</span>
                    New Event
                  </button>
                </div>
              </div>

              {/* View content */}
              {view === 'day'   && <TimeGrid dates={[anchor]} events={events} TODAY={TODAY} onSelectEvent={openEventDetails} />}
              {view === 'week'  && <TimeGrid dates={weekDates} events={events} TODAY={TODAY} onSelectEvent={openEventDetails} />}
              {view === 'month' && <MonthView anchor={anchor} events={events} TODAY={TODAY} onSelectEvent={openEventDetails} />}
              {view === 'year'  && <YearView anchor={anchor} events={events} TODAY={TODAY} />}
            </div>

            {/* ── RIGHT PANEL ───────────────── */}
            <div style={{
              width: 220, flexShrink: 0,
              display: 'flex', flexDirection: 'column', gap: 12,
              overflowY: 'auto',
            }} className="thin-scroll">

              {/* Mini cal */}
              <div style={{
                background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.92)', borderRadius: 18,
                padding: '14px 12px',
                boxShadow: '0 3px 14px rgba(58,120,180,0.08)',
              }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  marginBottom: 10,
                }}>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 14,
                    fontWeight: 800, color: 'var(--ink-0)' }}>
                    {MONTHS_S[anchor.getMonth()]} {anchor.getFullYear()}
                  </div>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[-1, 1].map(d => (
                      <button key={d} onClick={() => {
                        const n = new Date(anchor); n.setMonth(n.getMonth()+d); setAnchor(n)
                      }} style={{
                        width: 24, height: 24, borderRadius: 6, border: 'none',
                        cursor: 'pointer', background: 'transparent', color: 'var(--ink-3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16, lineHeight: 1 }}>
                          {d === -1 ? 'chevron_left' : 'chevron_right'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <MiniCal anchor={anchor} events={events} TODAY={TODAY} />
              </div>

              {/* Upcoming */}
              <div style={{
                background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.92)', borderRadius: 18,
                padding: '14px 12px',
                boxShadow: '0 3px 14px rgba(58,120,180,0.08)',
              }}>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)',
                  textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 10 }}>
                  Upcoming
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {upcoming.map(ev => (
                    <div key={ev.id} style={{
                      padding: '8px 10px', borderRadius: 10,
                      background: ev.dim,
                      borderLeft: `3px solid ${ev.color}`,
                      cursor: 'pointer', transition: 'all 0.12s',
                    }}
                      onClick={() => openEventDetails(ev)}
                    >
                      <div style={{ fontFamily: 'var(--f-display)', fontSize: 11,
                        fontWeight: 700, color: 'var(--ink-0)',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        marginBottom: 2 }}>
                        {ev.title}
                      </div>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-3)' }}>
                        {fmt(ev.start)}{ev.location ? ` · ${ev.location}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Capture bar */}
              <div style={{
                position: 'fixed', bottom: 20,
                left: '50%', transform: 'translateX(-50%)',
                zIndex: 200, width: 540, maxWidth: 'calc(100vw - 280px)',
              }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'rgba(255,255,255,0.94)', backdropFilter: 'blur(24px)',
              border: '1px solid rgba(255,255,255,0.98)',
              borderRadius: 30, padding: '10px 10px 10px 20px',
              boxShadow: '0 10px 40px rgba(58,120,180,0.14)',
            }}>
              <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 18, color: 'var(--ink-4)' }}>
                add_circle
              </span>
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { setNewTitle(input); setShowAdd(true); setInput('') } }}
                placeholder="Add event... (e.g. 'Standup tomorrow 9am')"
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  fontFamily: 'var(--f-body)', fontSize: 13, color: 'var(--ink-0)' }}
              />
              <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                {['mic', 'schedule'].map(ic => (
                  <div key={ic} style={{
                    width: 30, height: 30, borderRadius: 8,
                    background: 'rgba(255,255,255,0.8)',
                    border: '1px solid rgba(255,255,255,0.9)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'var(--ink-3)',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16, lineHeight: 1 }}>{ic}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => { if (input) { setNewTitle(input); setShowAdd(true); setInput('') } }}
                style={{
                  width: 36, height: 36, borderRadius: 999, flexShrink: 0,
                  background: input ? 'linear-gradient(135deg,#7AD660,#5DBE42)' : 'rgba(176,208,232,0.3)',
                  border: 'none', cursor: input ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: input ? '0 4px 14px rgba(93,190,66,0.3)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 18,
                  color: input ? 'white' : 'var(--ink-4)', lineHeight: 1 }}>arrow_upward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* ── RICH ADD EVENT OVERLAY ────────── */}
      <AnimatePresence>
        {selectedEvent && eventDraft && (
          <div
            onClick={() => { setSelectedEvent(null); setEventDraft(null) }}
            style={{
              position:'fixed', inset:0, zIndex:1100,
              background:'rgba(26,58,82,0.35)', backdropFilter:'blur(10px)',
              display:'flex', alignItems:'center', justifyContent:'center', padding:'20px'
            }}
          >
            <motion.div
              initial={{ scale:0.97, opacity:0 }}
              animate={{ scale:1, opacity:1 }}
              exit={{ scale:0.97, opacity:0 }}
              onClick={e => e.stopPropagation()}
              style={{
                width:'90%', maxWidth:720, maxHeight:'85vh', overflowY:'auto',
                background:'rgba(255,255,255,0.98)', borderRadius:24,
                padding:'26px 28px', boxShadow:'0 24px 80px rgba(58,120,180,0.22)',
                border:'1px solid rgba(255,255,255,0.9)',
                display:'flex', flexDirection:'column', gap:16
              }}
            >
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <h3 style={{ margin:0, fontFamily:'var(--f-display)', fontSize:22, fontWeight:800, color:'var(--ink-0)' }}>Event Details</h3>
                <button onClick={() => { setSelectedEvent(null); setEventDraft(null) }} style={{ border:'none', background:'none', cursor:'pointer' }}>
                  <span style={{ fontFamily:'Material Symbols Rounded', fontSize:22, color:'var(--ink-3)' }}>close</span>
                </button>
              </div>

              <input
                value={eventDraft.title || ''}
                onChange={(e) => setEventDraft(prev => ({ ...prev, title: e.target.value }))}
                style={{ width:'100%', padding:14, borderRadius:12, border:'1px solid rgba(91,189,224,0.2)', fontSize:15 }}
              />
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <input type="date" value={eventDraft.date || ''} onChange={(e) => setEventDraft(prev => ({ ...prev, date: e.target.value }))} style={{ padding:12, borderRadius:12, border:'1px solid rgba(91,189,224,0.2)' }} />
                <input value={eventDraft.location || ''} onChange={(e) => setEventDraft(prev => ({ ...prev, location: e.target.value }))} placeholder="Location" style={{ padding:12, borderRadius:12, border:'1px solid rgba(91,189,224,0.2)' }} />
              </div>
              <textarea
                rows={3}
                value={eventDraft.description || ''}
                onChange={(e) => setEventDraft(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Description"
                style={{ width:'100%', padding:14, borderRadius:12, border:'1px solid rgba(91,189,224,0.2)', resize:'vertical' }}
              />
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:12, color:'var(--ink-3)' }}>
                <span>{fmt(Number(eventDraft.start ?? selectedEvent.start))} - {fmt(Number(eventDraft.end ?? selectedEvent.end))}</span>
                <span>{eventDraft.event_type || selectedEvent.event_type || 'other'}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  onClick={updateEvent}
                  style={{
                    width:'100%', padding:14, borderRadius:14,
                    border:'none', cursor:'pointer',
                    background:'linear-gradient(135deg,#7AD660,#5DBE42)', color:'white',
                    fontWeight:800, fontSize:14
                  }}
                >
                  Update Event
                </button>
                <button
                  onClick={deleteEvent}
                  style={{
                    width:'100%', padding:14, borderRadius:14,
                    border:'1px solid rgba(232,64,64,0.4)', cursor:'pointer',
                    background:'rgba(232,64,64,0.1)', color:'#E84040',
                    fontWeight:800, fontSize:14
                  }}
                >
                  Delete Event
                </button>
              </div>
            </motion.div>
          </div>
        )}
        {showAdd && (
          <div 
            onClick={() => { setShowAdd(false); resetForm() }}
            style={{
              position:'fixed', inset:0, zIndex:1000, 
              background:'rgba(26,58,82,0.3)', backdropFilter:'blur(10px)',
              display:'flex', alignItems:'center', justifyContent:'center', padding:'20px'
            }}
          >
            <motion.div 
              initial={{ scale:0.95, opacity:0 }}
              animate={{ scale:1, opacity:1 }}
              exit={{ scale:0.95, opacity:0 }}
              onClick={e => e.stopPropagation()}
              style={{
                width:'90%', maxWidth:900, maxHeight:'90vh', overflowY:'auto',
                background:'rgba(255,255,255,0.98)', borderRadius:32,
                padding:'40px 44px', boxShadow:'0 24px 80px rgba(58,120,180,0.22)',
                border:'1px solid rgba(255,255,255,0.9)',
                display:'flex', flexDirection:'column', gap:28,
              }}
            >
              {/* Header */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                  <div style={{ width:52, height:52, borderRadius:16, background:`${evColor}18`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <span style={{ fontFamily:'Material Symbols Rounded', fontSize:26, color:evColor }}>event_note</span>
                  </div>
                  <div>
                    <h2 style={{ fontFamily:'var(--f-display)', fontSize:26, fontWeight:850, color:'var(--ink-0)', letterSpacing:'-0.5px', margin:0 }}>Schedule Event</h2>
                    <p style={{ fontFamily:'var(--f-body)', fontSize:13, color:'var(--ink-2)', margin:0 }}>Create a detailed event with all the context you need.</p>
                  </div>
                </div>
                <button onClick={() => { setShowAdd(false); resetForm() }} style={{ border:'none', background:'none', cursor:'pointer' }}>
                  <span style={{ fontFamily:'Material Symbols Rounded', fontSize:24, color:'var(--ink-3)' }}>close</span>
                </button>
              </div>

              {/* Event Type Selector */}
              <div>
                <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)', marginBottom:10, display:'block' }}>Event Type</label>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {[
                    { key:'meeting', icon:'videocam', label:'Meeting', color:'#3A9FD4' },
                    { key:'study', icon:'menu_book', label:'Study', color:'#9B6FD4' },
                    { key:'deadline', icon:'flag', label:'Deadline', color:'#E84040' },
                    { key:'workout', icon:'fitness_center', label:'Workout', color:'#5DBE42' },
                    { key:'personal', icon:'person', label:'Personal', color:'#F07830' },
                    { key:'other', icon:'event', label:'Other', color:'#FFC800' },
                  ].map(t => (
                    <button key={t.key} onClick={() => { setEvType(t.key); setEvColor(t.color) }} style={{
                      display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:14,
                      border: evType === t.key ? `2px solid ${t.color}` : '2px solid rgba(176,208,232,0.2)',
                      background: evType === t.key ? `${t.color}12` : 'white',
                      cursor:'pointer', transition:'all 0.15s',
                    }}>
                      <span style={{ fontFamily:'Material Symbols Rounded', fontSize:18, color: t.color }}>{t.icon}</span>
                      <span style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight: evType === t.key ? 700 : 500, color: evType === t.key ? t.color : 'var(--ink-1)' }}>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Core Fields */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Title</label>
                  <input 
                    autoFocus
                    value={newTitle} onChange={e => setNewTitle(e.target.value)}
                    placeholder={evType === 'meeting' ? 'Team standup' : evType === 'study' ? 'Revise Chapter 4' : 'Event name'}
                    style={{
                      width:'100%', padding:16, borderRadius:14, background:'white',
                      border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)',
                      fontSize:16, fontWeight:650, outline:'none', color:'var(--ink-0)',
                    }}
                  />
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Date</label>
                  <input 
                    type="date"
                    value={selDay} onChange={e => setSelDay(e.target.value)}
                    style={{
                      width:'100%', padding:16, borderRadius:14, background:'white',
                      border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)',
                      fontSize:16, fontWeight:650, outline:'none', color:'var(--ink-0)',
                    }}
                  />
                </div>
              </div>

              {/* Time */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Start Time</label>
                  <input type="time" value={evStart} onChange={e => setEvStart(e.target.value)}
                    style={{ width:'100%', padding:16, borderRadius:14, background:'white', border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)', fontSize:16, fontWeight:650, outline:'none', color:'var(--ink-0)' }}
                  />
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>End Time</label>
                  <input type="time" value={evEnd} onChange={e => setEvEnd(e.target.value)}
                    style={{ width:'100%', padding:16, borderRadius:14, background:'white', border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)', fontSize:16, fontWeight:650, outline:'none', color:'var(--ink-0)' }}
                  />
                </div>
              </div>

              {/* Type-specific fields */}
              {evType === 'meeting' && (
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Meeting Link (Zoom / Google Meet)</label>
                  <input value={evLink} onChange={e => setEvLink(e.target.value)} placeholder="https://zoom.us/j/..."
                    style={{ width:'100%', padding:16, borderRadius:14, background:'white', border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)', fontSize:14, outline:'none', color:'var(--ink-0)' }}
                  />
                </div>
              )}
              {evType === 'study' && (
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Subject / Course</label>
                  <input value={evSubject} onChange={e => setEvSubject(e.target.value)} placeholder="e.g. Machine Learning, Data Structures"
                    style={{ width:'100%', padding:16, borderRadius:14, background:'white', border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)', fontSize:14, outline:'none', color:'var(--ink-0)' }}
                  />
                </div>
              )}
              {(evType === 'personal' || evType === 'workout') && (
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Location</label>
                  <input value={evLocation} onChange={e => setEvLocation(e.target.value)} placeholder="e.g. Gym, Coffee Shop, Home"
                    style={{ width:'100%', padding:16, borderRadius:14, background:'white', border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)', fontSize:14, outline:'none', color:'var(--ink-0)' }}
                  />
                </div>
              )}

              {/* Description */}
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Notes / Description</label>
                <textarea value={evDesc} onChange={e => setEvDesc(e.target.value)} placeholder="Add any additional details..."
                  rows={3}
                  style={{ width:'100%', padding:16, borderRadius:14, background:'white', border:'2px solid rgba(91,189,224,0.1)', fontFamily:'var(--f-body)', fontSize:14, outline:'none', color:'var(--ink-0)', resize:'vertical' }}
                />
              </div>

              {/* Color */}
              <div>
                <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)', marginBottom:8, display:'block' }}>Color</label>
                <div style={{ display:'flex', gap:8 }}>
                  {['#3A9FD4','#5DBE42','#9B6FD4','#F07830','#E84040','#FFC800'].map(c => (
                    <button key={c} onClick={() => setEvColor(c)} style={{
                      width:32, height:32, borderRadius:10, border: evColor === c ? '3px solid var(--ink-0)' : '2px solid transparent',
                      background:c, cursor:'pointer', transition:'all 0.12s',
                      boxShadow: evColor === c ? `0 2px 10px ${c}50` : 'none',
                    }}/>
                  ))}
                </div>
              </div>

              {/* Actions */}
              {saveError && (
                <div style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'rgba(232,64,64,0.1)',
                  border: '1px solid rgba(232,64,64,0.25)',
                  color: '#b91c1c',
                  fontSize: 13,
                  fontWeight: 500
                }}>
                  {saveError}
                </div>
              )}
              <div style={{ display:'flex', gap:14 }}>
                <button 
                  onClick={saveEvent}
                  style={{
                    flex:1, padding:18, borderRadius:18,
                    background:`linear-gradient(135deg, ${evColor}cc, ${evColor})`,
                    border:'none', color:'white', fontFamily:'var(--f-body)',
                    fontSize:16, fontWeight:800, cursor:'pointer',
                    boxShadow:`0 8px 24px ${evColor}35`,
                  }}>Save to Schedule</button>
                <button 
                  onClick={() => { setShowAdd(false); resetForm() }}
                  style={{
                    padding:'0 28px', borderRadius:18,
                    background:'white', border:`2px solid ${evColor}`,
                    color:evColor, fontFamily:'var(--f-body)',
                    fontSize:14, fontWeight:700, cursor:'pointer',
                  }}>Discard</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
