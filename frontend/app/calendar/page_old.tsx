'use client'
import { useState, useRef, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'

// ─────────────────────────────────────────────
// CONSTANTS & TYPES
// ─────────────────────────────────────────────
type View = 'day' | 'week' | 'month' | 'year'

const HOUR_PX   = 60   // px per hour
const START_HR  = 6    // 6 AM
const END_HR    = 24   // midnight
const HOURS     = Array.from({ length: END_HR - START_HR }, (_, i) => i + START_HR)
const TODAY     = '2026-03-25'
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS    = ['January','February','March','April','May','June',
  'July','August','September','October','November','December']
const MONTHS_S  = ['Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec']

interface Ev {
  id: number; title: string; date: string
  start: number; end: number   // minutes from midnight
  color: string; dim: string; icon: string
  location?: string
}

const EVENTS: Ev[] = [
  { id:1,  title:'Deep Work — Studious',  date:'2026-03-23', start:9*60,     end:11*60,
    color:'#3A9FD4', dim:'rgba(58,159,212,0.13)',  icon:'psychology' },
  { id:2,  title:'NyayaSetu Code Review', date:'2026-03-23', start:14*60,    end:15*60,
    color:'#9B6FD4', dim:'rgba(155,111,212,0.13)', icon:'code' },
  { id:3,  title:'Team Standup',          date:'2026-03-24', start:9*60,     end:9*60+30,
    color:'#3A9FD4', dim:'rgba(58,159,212,0.13)',  icon:'groups' },
  { id:4,  title:'ML Project Review',     date:'2026-03-24', start:11*60+30, end:12*60+30,
    color:'#3A9FD4', dim:'rgba(58,159,212,0.13)',  icon:'smart_toy', location:'Zoom' },
  { id:5,  title:'Lunch with Mentor',     date:'2026-03-25', start:13*60,    end:14*60,
    color:'#F07830', dim:'rgba(240,120,48,0.13)',   icon:'restaurant' },
  { id:6,  title:'Gym',                   date:'2026-03-25', start:18*60,    end:19*60,
    color:'#5DBE42', dim:'rgba(93,190,66,0.13)',   icon:'fitness_center' },
  { id:7,  title:'Q3 Report Deadline',    date:'2026-03-26', start:16*60,    end:17*60,
    color:'#FFC800', dim:'rgba(255,200,0,0.13)',   icon:'warning' },
  { id:8,  title:'Read 30 min',           date:'2026-03-26', start:21*60,    end:21*60+30,
    color:'#5DBE42', dim:'rgba(93,190,66,0.13)',   icon:'menu_book' },
  { id:9,  title:'UX Presentation',       date:'2026-03-27', start:14*60,    end:15*60,
    color:'#9B6FD4', dim:'rgba(155,111,212,0.13)', icon:'slideshow' },
  { id:10, title:'Morning Run',           date:'2026-03-27', start:6*60+30,  end:7*60+15,
    color:'#5DBE42', dim:'rgba(93,190,66,0.13)',   icon:'directions_run' },
]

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
function Chip({ ev }: { ev: Ev }) {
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
function DayCol({ date, isToday, showNow }: {
  date: Date; isToday: boolean; showNow: boolean
}) {
  const dateStr   = ds(date)
  const evs       = EVENTS.filter(e => e.date === dateStr)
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
      {evs.map(ev => <Chip key={ev.id} ev={ev} />)}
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
function TimeGrid({ dates }: { dates: Date[] }) {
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
          const evs     = EVENTS.filter(e => e.date === ds(d))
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
          height: totalH, position: 'relative',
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
function MonthView({ anchor }: { anchor: Date }) {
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
            const evs = EVENTS.filter(e => e.date === dStr)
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
                  }}>{ev.title}</div>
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
function YearView({ anchor }: { anchor: Date }) {
  const y = anchor.getFullYear()
  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }} className="thin-scroll">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        {Array.from({ length: 12 }, (_, mi) => {
          const dm = daysInMonth(y, mi)
          const fd = (new Date(y, mi, 1).getDay() + 6) % 7
          const cells: (number|null)[] = [...Array(fd).fill(null), ...Array.from({length:dm},(_,i)=>i+1)]
          while (cells.length % 7) cells.push(null)
          const monthEvs = EVENTS.filter(e => e.date.startsWith(`${y}-${String(mi+1).padStart(2,'0')}`))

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
                  const hasEv = EVENTS.some(e => e.date === dStr)
                  const evColor = EVENTS.find(e => e.date === dStr)?.color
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
function MiniCal({ anchor }: { anchor: Date }) {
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
          const evs = EVENTS.filter(e => e.date === dStr)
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
  const { isCollapsed } = useSidebar()
  const [view,   setView]   = useState<View>('week')
  const [anchor, setAnchor] = useState(new Date(TODAY))
  const [input,  setInput]  = useState('')
  const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'meeting' | 'deadline' | 'focus' | 'personal'>('all')
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'free' | 'busy' | 'tentative'>('all')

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

  const upcoming = EVENTS
    .filter(e => e.date >= TODAY)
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
        <div className={`main${isCollapsed ? ' collapsed' : ''}`} style={{ overflow: 'hidden' }}>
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
                        width: 32, height: 32, borderRadius: 9,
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
                    padding: '4px 13px', borderRadius: 999, cursor: 'pointer',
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
                  <button style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
                    color: 'white', border: 'none', borderRadius: 999,
                    padding: '7px 18px', fontFamily: 'var(--f-body)',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 3px 12px rgba(93,190,66,0.3)',
                    transition: 'all 0.14s ease',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 15, lineHeight: 1 }}>add</span>
                    New Event
                  </button>
                </div>
              </div>

              {/* ECOSYSTEM FILTERS */}
              <div style={{ padding: '12px 20px', borderBottom: '1px solid rgba(91,189,224,0.12)', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', background: 'rgba(255,255,255,0.3)' }}>
                {/* Event type dropdown */}
                <select value={eventTypeFilter} onChange={(e) => setEventTypeFilter(e.target.value as any)} style={{
                  padding: '5px 10px', borderRadius: '14px', border: '1px solid rgba(200,200,200,0.4)',
                  fontFamily: 'var(--f-body)', fontSize: '11px', backgroundColor: 'rgba(255,255,255,0.6)',
                  color: 'var(--ink-1)', cursor: 'pointer', transition: 'all 0.14s ease',
                }}>
                  <option value="all">All Events</option>
                  <option value="meeting">Meeting</option>
                  <option value="deadline">Deadline</option>
                  <option value="focus">Focus</option>
                  <option value="personal">Personal</option>
                </select>

                {/* Availability dropdown */}
                <select value={availabilityFilter} onChange={(e) => setAvailabilityFilter(e.target.value as any)} style={{
                  padding: '5px 10px', borderRadius: '14px', border: '1px solid rgba(200,200,200,0.4)',
                  fontFamily: 'var(--f-body)', fontSize: '11px', backgroundColor: 'rgba(255,255,255,0.6)',
                  color: 'var(--ink-1)', cursor: 'pointer', transition: 'all 0.14s ease',
                }}>
                  <option value="all">All Availability</option>
                  <option value="free">Free</option>
                  <option value="busy">Busy</option>
                  <option value="tentative">Tentative</option>
                </select>
              </div>

              {/* View content */}
              {view === 'day'   && <TimeGrid dates={[anchor]} />}
              {view === 'week'  && <TimeGrid dates={weekDates} />}
              {view === 'month' && <MonthView anchor={anchor} />}
              {view === 'year'  && <YearView anchor={anchor} />}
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
                <MiniCal anchor={anchor} />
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
                    }}>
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

              {/* AI free slots */}
              <div style={{
                background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.92)', borderRadius: 18,
                padding: '14px 12px',
                boxShadow: '0 3px 14px rgba(58,120,180,0.08)',
              }}>
                <div style={{
                  fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)',
                  textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 10,
                  display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 11, color: 'var(--purple)' }}>
                    auto_awesome
                  </span>
                  Free Slots
                </div>
                {['2h · Tomorrow 2–4 PM', '90 min · Thu 12–1:30 PM', '1h · Fri 5–6 PM'].map((s, i) => (
                  <div key={i} style={{
                    padding: '6px 10px', borderRadius: 999, marginBottom: 6, cursor: 'pointer',
                    background: 'rgba(155,111,212,0.08)',
                    border: '1px solid rgba(155,111,212,0.2)',
                    fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--purple)',
                    display: 'flex', alignItems: 'center', gap: 6,
                    transition: 'all 0.12s',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 11, lineHeight: 1 }}>schedule</span>
                    {s}
                  </div>
                ))}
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
                placeholder="Add event... (e.g. 'Standup tomorrow 9am')"
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  fontFamily: 'var(--f-body)', fontSize: 13, color: 'var(--ink-0)', height: '32px' }}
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
              <button style={{
                width: 36, height: 36, borderRadius: 999, flexShrink: 0,
                background: input ? 'linear-gradient(135deg,#7AD660,#5DBE42)' : 'rgba(176,208,232,0.3)',
                border: 'none', cursor: input ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: input ? '0 4px 14px rgba(93,190,66,0.3)' : 'none',
                transition: 'all 0.15s ease',
              }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 18,
                  color: input ? 'white' : 'var(--ink-4)', lineHeight: 1 }}>arrow_upward</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}