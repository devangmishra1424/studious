'use client'
import { useState } from 'react'
import Sidebar from '@/components/Sidebar'

// ─────────────────────────────────────────────
// TYPES — maps to habits + habit_logs DB tables
// ─────────────────────────────────────────────
type HabitLog = {
  date: string   // YYYY-MM-DD, from habit_logs.logged_at
  done: boolean  // habit_logs.completed
}

type Habit = {
  id: number
  emoji: string
  name: string
  color: string        // for ring stroke
  colorBg: string      // for icon background
  colorText: string    // for frequency pill text
  frequency: string    // habits.frequency
  current: number      // today's value from habit_logs
  target: number       // habits.target_value
  unit: string         // habits.unit
  streak: number       // calculated: consecutive done days
  bestStreak: number   // habits.best_streak (stored in DB)
  last7: HabitLog[]    // last 7 habit_logs rows
  doneToday: boolean   // habit_logs entry exists for today
}

// ─────────────────────────────────────────────
// MOCK DATA — only what DB would return
// streak/bestStreak come from habits table
// last7 comes from JOIN with habit_logs
// doneToday = habit_logs WHERE date = today
// ─────────────────────────────────────────────
const TODAY = new Date().toISOString().split('T')[0]
const d = (n: number) => {
  const x = new Date(); x.setDate(x.getDate() - n)
  return x.toISOString().split('T')[0]
}

const HABITS: Habit[] = [
  {
    id: 1, emoji: '💧', name: 'Water Intake',
    color: '#3A9FD4', colorBg: 'rgba(58,159,212,0.12)', colorText: '#2A7AAA',
    frequency: 'Daily', current: 6, target: 8, unit: 'glasses',
    streak: 14, bestStreak: 21,
    last7: [
      { date: d(6), done: true }, { date: d(5), done: true },
      { date: d(4), done: true }, { date: d(3), done: true },
      { date: d(2), done: true }, { date: d(1), done: true },
      { date: TODAY, done: true },
    ],
    doneToday: true,
  },
  {
    id: 2, emoji: '🏃', name: 'Morning Run',
    color: '#5DBE42', colorBg: 'rgba(93,190,66,0.12)', colorText: '#3E8B28',
    frequency: 'Daily', current: 5, target: 5, unit: 'km',
    streak: 5, bestStreak: 12,
    last7: [
      { date: d(6), done: true }, { date: d(5), done: false },
      { date: d(4), done: true }, { date: d(3), done: true },
      { date: d(2), done: true }, { date: d(1), done: true },
      { date: TODAY, done: true },
    ],
    doneToday: true,
  },
  {
    id: 3, emoji: '📖', name: 'Reading',
    color: '#9B6FD4', colorBg: 'rgba(155,111,212,0.12)', colorText: '#7040B0',
    frequency: 'Daily', current: 5, target: 40, unit: 'mins',
    streak: 42, bestStreak: 42,
    last7: [
      { date: d(6), done: true }, { date: d(5), done: true },
      { date: d(4), done: true }, { date: d(3), done: true },
      { date: d(2), done: true }, { date: d(1), done: true },
      { date: TODAY, done: false },
    ],
    doneToday: false,
  },
  {
    id: 4, emoji: '🧘', name: 'Meditation',
    color: '#5BBDE0', colorBg: 'rgba(91,189,224,0.12)', colorText: '#2A7AAA',
    frequency: 'Daily', current: 0, target: 15, unit: 'mins',
    streak: 8, bestStreak: 15,
    last7: [
      { date: d(6), done: false }, { date: d(5), done: true },
      { date: d(4), done: true  }, { date: d(3), done: true },
      { date: d(2), done: true  }, { date: d(1), done: true },
      { date: TODAY, done: false },
    ],
    doneToday: false,
  },
  {
    id: 5, emoji: '💻', name: 'Coding',
    color: '#FFC800', colorBg: 'rgba(255,200,0,0.12)', colorText: '#A07800',
    frequency: 'Daily', current: 0, target: 1, unit: 'hr',
    streak: 28, bestStreak: 30,
    last7: [
      { date: d(6), done: true }, { date: d(5), done: true },
      { date: d(4), done: true }, { date: d(3), done: true },
      { date: d(2), done: true }, { date: d(1), done: true },
      { date: TODAY, done: false },
    ],
    doneToday: false,
  },
  {
    id: 6, emoji: '😴', name: 'Sleep',
    color: '#6366F1', colorBg: 'rgba(99,102,241,0.12)', colorText: '#4040C0',
    frequency: 'Daily', current: 0, target: 8, unit: 'hrs',
    streak: 2, bestStreak: 14,
    last7: [
      { date: d(6), done: true  }, { date: d(5), done: false },
      { date: d(4), done: true  }, { date: d(3), done: false },
      { date: d(2), done: true  }, { date: d(1), done: true  },
      { date: TODAY, done: false },
    ],
    doneToday: false,
  },
]

const RING_R = 34
const RING_C = 2 * Math.PI * RING_R

function pct(current: number, target: number) {
  return Math.min(100, Math.round(current / target * 100))
}

// ─────────────────────────────────────────────
// HABIT CARD
// ─────────────────────────────────────────────
function HabitCard({ habit, onToggle }: {
  habit: Habit
  onToggle: (id: number) => void
}) {
  const p      = pct(habit.current, habit.target)
  const offset = RING_C * (1 - p / 100)

  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      border: habit.doneToday
        ? '1px solid rgba(93,190,66,0.3)'
        : '1px solid rgba(255,255,255,0.9)',
      borderRadius: '22px',
      boxShadow: habit.doneToday
        ? '0 4px 20px rgba(93,190,66,0.12)'
        : '0 4px 20px rgba(58,120,180,0.08)',
      padding: '20px',
      display: 'flex', flexDirection: 'column', gap: '14px',
      opacity: habit.doneToday ? 1 : 0.92,
      transition: 'all 0.2s ease',
    }}>

      {/* TOP — icon, name, toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px',
            background: habit.colorBg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px', flexShrink: 0,
          }}>{habit.emoji}</div>
          <div>
            <div style={{
              fontFamily: 'var(--f-display)', fontSize: '15px', fontWeight: 700,
              color: 'var(--ink-0)', lineHeight: 1.2, marginBottom: '5px',
            }}>{habit.name}</div>
            <span style={{
              fontFamily: 'var(--f-mono)', fontSize: '9px',
              color: habit.colorText,
              background: habit.colorBg,
              padding: '2px 8px', borderRadius: '999px',
              letterSpacing: '0.5px', textTransform: 'uppercase',
            }}>{habit.frequency}</span>
          </div>
        </div>

        {/* Done toggle */}
        <button
          onClick={() => onToggle(habit.id)}
          style={{
            width: '40px', height: '40px', borderRadius: '50%', border: 'none',
            background: habit.doneToday
              ? `linear-gradient(135deg,${habit.color},${habit.color}cc)`
              : 'transparent',
            border: habit.doneToday
              ? 'none'
              : '2px solid rgba(176,208,232,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0,
            boxShadow: habit.doneToday ? `0 4px 12px ${habit.color}40` : 'none',
            transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)',
            transform: 'scale(1)',
          } as React.CSSProperties}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.1)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
        >
          {habit.doneToday
            ? <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '20px', color: 'white', fontVariationSettings: "'FILL' 1", lineHeight: 1 }}>check_circle</span>
            : <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '20px', color: 'var(--ink-4)', lineHeight: 1 }}>radio_button_unchecked</span>
          }
        </button>
      </div>

      {/* MIDDLE — ring + value */}
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '6px', padding: '4px 0',
      }}>
        <div style={{ position: 'relative', width: '80px', height: '80px' }}>
          <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="40" cy="40" r={RING_R}
              fill="none" stroke={`${habit.color}22`} strokeWidth="6"/>
            <circle cx="40" cy="40" r={RING_R}
              fill="none" stroke={habit.color} strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34,1.56,0.64,1)' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{
              fontFamily: 'var(--f-display)', fontSize: '16px',
              fontWeight: 800, color: 'var(--ink-0)',
            }}>{p}%</span>
          </div>
        </div>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: '11px', color: 'var(--ink-2)',
          fontWeight: 500,
        }}>
          {habit.current} / {habit.target} {habit.unit}
        </span>
      </div>

      {/* BOTTOM — 7-day dots + streak */}
      <div style={{
        paddingTop: '12px',
        borderTop: '1px solid rgba(91,189,224,0.1)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        {/* Week dots */}
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
          {habit.last7.map((log, i) => {
            const isToday = log.date === TODAY
            return (
              <div key={i} style={{
                width: '10px', height: '10px', borderRadius: '50%',
                background: isToday
                  ? 'var(--sun)'
                  : log.done
                  ? habit.color
                  : 'rgba(176,208,232,0.3)',
                border: isToday ? '2px solid rgba(255,200,0,0.5)' : 'none',
                boxShadow: isToday ? '0 0 6px rgba(255,200,0,0.4)' : 'none',
                transition: 'all 0.2s ease',
              }}/>
            )
          })}
        </div>

        {/* Streak */}
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontFamily: 'var(--f-display)', fontSize: '14px',
            fontWeight: 800, color: 'var(--ink-0)', lineHeight: 1,
          }}>
            {habit.streak}d
          </div>
          <div style={{
            fontFamily: 'var(--f-mono)', fontSize: '8px',
            color: 'var(--ink-4)', marginTop: '2px',
          }}>
            Best {habit.bestStreak}d
          </div>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>(HABITS)
  const [view, setView]     = useState<'grid' | 'list'>('grid')

  const doneCount  = habits.filter(h => h.doneToday).length
  const totalCount = habits.length
  const remaining  = totalCount - doneCount
  const overallStreak = Math.min(...habits.map(h => h.streak))

  const toggleDone = (id: number) => {
    setHabits(prev => prev.map(h =>
      h.id === id ? { ...h, doneToday: !h.doneToday } : h
    ))
  }

  // Summary ring
  const sumR    = 28
  const sumC    = 2 * Math.PI * sumR
  const sumOff  = sumC * (1 - doneCount / totalCount)

  return (
    <>
      {/* HILLS */}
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

        <div className="main">
          {/* TOP BAR */}
          <header className="topbar">
            <div>
              <div className="tb-eye">
                <div className="live-dot"></div>
                <span>{doneCount} of {totalCount} done today</span>
              </div>
              <div className="tb-greeting">Habits</div>
            </div>
            <div className="tb-right">
              {/* View toggle */}
              <div style={{
                display: 'flex', gap: '3px',
                background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255,255,255,0.9)',
                borderRadius: '999px', padding: '3px',
              }}>
                {(['grid', 'list'] as const).map(v => (
                  <button key={v} onClick={() => setView(v)} style={{
                    padding: '5px 14px', borderRadius: '999px', border: 'none',
                    fontFamily: 'var(--f-mono)', fontSize: '9px',
                    letterSpacing: '0.5px', textTransform: 'uppercase',
                    cursor: 'pointer',
                    background: view === v ? 'linear-gradient(135deg,#7AD660,#5DBE42)' : 'transparent',
                    color: view === v ? 'white' : 'var(--ink-2)',
                    fontWeight: view === v ? 700 : 500,
                    transition: 'all 0.14s ease',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '13px', lineHeight: 1, marginRight: '4px', verticalAlign: 'middle' }}>
                      {v === 'grid' ? 'grid_view' : 'view_list'}
                    </span>
                    {v}
                  </button>
                ))}
              </div>

              <button style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
                color: 'white', border: 'none', borderRadius: '999px',
                padding: '8px 18px', fontFamily: 'var(--f-body)',
                fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(93,190,66,0.3)',
              }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>add</span>
                New Habit
              </button>
            </div>
          </header>

          <div className="content" style={{ paddingTop: '20px', paddingBottom: '80px' }}>

            {/* TODAY SUMMARY BAR */}
            <div style={{
              background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.9)', borderRadius: '22px',
              boxShadow: '0 4px 20px rgba(58,120,180,0.1)',
              padding: '18px 28px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '28px', flexWrap: 'wrap',
            }}>
              {/* Completion ring */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ position: 'relative', width: '60px', height: '60px', flexShrink: 0 }}>
                  <svg width="60" height="60" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="30" cy="30" r={sumR}
                      fill="none" stroke="rgba(176,208,232,0.25)" strokeWidth="6"/>
                    <circle cx="30" cy="30" r={sumR}
                      fill="none" stroke="#5DBE42" strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={sumC}
                      strokeDashoffset={sumOff}
                      style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                    />
                  </svg>
                  <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ fontFamily: 'var(--f-display)', fontSize: '13px', fontWeight: 800, color: 'var(--ink-0)' }}>
                      {doneCount}/{totalCount}
                    </span>
                  </div>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '3px' }}>Today</div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: '18px', fontWeight: 800, color: 'var(--ink-0)' }}>
                    {Math.round(doneCount / totalCount * 100)}% done
                  </div>
                </div>
              </div>

              <div style={{ width: '1px', height: '40px', background: 'rgba(91,189,224,0.2)', flexShrink: 0 }}/>

              {/* Streak */}
              <div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '3px' }}>Streak</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '20px' }}>🔥</span>
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: '22px', fontWeight: 800, color: 'var(--ink-0)' }}>
                    {overallStreak} days
                  </span>
                </div>
              </div>

              <div style={{ width: '1px', height: '40px', background: 'rgba(91,189,224,0.2)', flexShrink: 0 }}/>

              {/* Best streak */}
              <div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '3px' }}>Best Ever</div>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: '20px', fontWeight: 700, color: 'var(--ink-1)' }}>
                  {Math.max(...habits.map(h => h.bestStreak))} days
                </div>
              </div>

              {/* Remaining */}
              {remaining > 0 && (
                <>
                  <div style={{ width: '1px', height: '40px', background: 'rgba(91,189,224,0.2)', flexShrink: 0 }}/>
                  <div style={{
                    background: 'rgba(240,120,48,0.1)',
                    border: '1px solid rgba(240,120,48,0.25)',
                    borderRadius: '14px', padding: '8px 16px',
                  }}>
                    <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: '#C05010', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '3px' }}>Remaining</div>
                    <div style={{ fontFamily: 'var(--f-display)', fontSize: '18px', fontWeight: 800, color: '#F07830' }}>
                      {remaining} habit{remaining !== 1 ? 's' : ''}
                    </div>
                  </div>
                </>
              )}

              {remaining === 0 && (
                <div style={{
                  marginLeft: 'auto',
                  background: 'rgba(93,190,66,0.1)',
                  border: '1px solid rgba(93,190,66,0.3)',
                  borderRadius: '14px', padding: '8px 16px',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  <span style={{ fontSize: '20px' }}>🎉</span>
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: '15px', fontWeight: 700, color: 'var(--grass-dark)' }}>
                    All habits done!
                  </span>
                </div>
              )}
            </div>

            {/* HABITS GRID */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: view === 'grid'
                ? 'repeat(auto-fill,minmax(260px,1fr))'
                : '1fr',
              gap: '14px',
            }}>
              {habits.map(h => (
                <HabitCard key={h.id} habit={h} onToggle={toggleDone}/>
              ))}

              {/* Add habit card */}
              <button style={{
                borderRadius: '22px',
                border: '2px dashed rgba(91,189,224,0.3)',
                background: 'rgba(255,255,255,0.35)',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                gap: '10px', padding: '40px 20px',
                cursor: 'pointer', transition: 'all 0.15s ease',
                minHeight: '200px',
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.6)'
                  e.currentTarget.style.borderColor = 'rgba(93,190,66,0.4)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.35)'
                  e.currentTarget.style.borderColor = 'rgba(91,189,224,0.3)'
                }}
              >
                <div style={{
                  width: '48px', height: '48px', borderRadius: '50%',
                  background: 'rgba(255,255,255,0.7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(58,120,180,0.1)',
                }}>
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '24px', color: 'var(--ink-3)' }}>add</span>
                </div>
                <span style={{
                  fontFamily: 'var(--f-display)', fontSize: '16px',
                  fontWeight: 700, color: 'var(--ink-3)',
                }}>Add Habit</span>
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}
