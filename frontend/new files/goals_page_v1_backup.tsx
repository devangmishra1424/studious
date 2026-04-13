'use client'
import { useState } from 'react'
import Sidebar from '@/components/Sidebar'

// ─────────────────────────────────────────────
// TYPES
// Everything here maps 1-to-1 with the DB schema
// ─────────────────────────────────────────────
type Milestone = {
  id: number
  label: string
  done: boolean
}

type Goal = {
  id: number
  emoji: string
  iconBg: string
  title: string
  why: string          // stored in goals.why_statement
  domain: string       // goals.domain enum
  deadline: string     // goals.target_date
  // pct is DERIVED: milestones_done / milestones_total * 100
  // status is DERIVED: pct vs expected_pct_by_now based on deadline
  milestones: Milestone[]
  // These come from JOIN counts in the API response:
  linkedHabits: number   // COUNT from habits WHERE goal_id
  linkedTasks: number    // COUNT from tasks WHERE goal_id
  // Celebration flag: backend sets this when pct crosses 50%
  celebrate?: boolean
  completedDate?: string
}

// ─────────────────────────────────────────────
// DERIVED CALCULATIONS (will live in API layer)
// ─────────────────────────────────────────────
function calcPct(milestones: Milestone[]) {
  if (milestones.length === 0) return 0
  return Math.round(milestones.filter(m => m.done).length / milestones.length * 100)
}

function calcStatus(pct: number, deadline: string): 'on-track' | 'at-risk' | 'no-deadline' {
  if (!deadline) return 'no-deadline'
  const now       = new Date()
  const end       = new Date(deadline + ' 2024')   // mock year
  const start     = new Date('Jan 1 2024')         // mock start
  const total     = end.getTime() - start.getTime()
  const elapsed   = now.getTime() - start.getTime()
  const expectedPct = Math.min(100, Math.round(elapsed / total * 100))
  // if actual pct is within 15 points of expected → on-track
  return pct >= expectedPct - 15 ? 'on-track' : 'at-risk'
}

// ─────────────────────────────────────────────
// MOCK DATA — only what the real DB would return
// No velocity, no gimmick stats
// ─────────────────────────────────────────────
const GOALS: Goal[] = [
  {
    id: 1, emoji: '💻', iconBg: 'rgba(58,159,212,0.12)',
    title: 'Land ML/AI Internship',
    why: 'So I can get real-world experience before final year',
    domain: 'Career', deadline: 'Jun 30',
    milestones: [
      { id: 1, label: 'NyayaSetu',  done: true  },
      { id: 2, label: 'DermLens',   done: true  },
      { id: 3, label: 'Portfolio',  done: false },
      { id: 4, label: 'Apply',      done: false },
    ],
    linkedHabits: 2, linkedTasks: 5,
  },
  {
    id: 2, emoji: '🚀', iconBg: 'rgba(155,111,212,0.12)',
    title: 'Ship Studious v1',
    why: 'So I can launch a product before graduation',
    domain: 'Project', deadline: 'Aug 15',
    milestones: [
      { id: 1, label: 'Design',     done: true  },
      { id: 2, label: 'Frontend',   done: true  },
      { id: 3, label: 'Backend',    done: false },
      { id: 4, label: 'Launch',     done: false },
    ],
    linkedHabits: 1, linkedTasks: 8,
    celebrate: true,
  },
  {
    id: 3, emoji: '📚', iconBg: 'rgba(93,190,66,0.12)',
    title: 'Read 24 Books This Year',
    why: 'So I stay curious and keep growing outside tech',
    domain: 'Personal', deadline: 'Dec 31',
    milestones: [
      { id: 1, label: '6 books',    done: true  },
      { id: 2, label: '12 books',   done: false },
      { id: 3, label: '18 books',   done: false },
      { id: 4, label: '24 books',   done: false },
    ],
    linkedHabits: 1, linkedTasks: 0,
  },
  {
    id: 4, emoji: '💰', iconBg: 'rgba(255,200,0,0.12)',
    title: 'Save ₹50k Emergency Fund',
    why: 'So I have financial security before job hunting',
    domain: 'Finance', deadline: 'Sep 30',
    milestones: [
      { id: 1, label: '₹12.5k',    done: true  },
      { id: 2, label: '₹25k',      done: true  },
      { id: 3, label: '₹37.5k',    done: true  },
      { id: 4, label: '₹50k',      done: false },
    ],
    linkedHabits: 0, linkedTasks: 2,
  },
  // Completed
  {
    id: 5, emoji: '🎓', iconBg: 'rgba(93,190,66,0.1)',
    title: 'Complete UX/UI Design Course',
    why: '', domain: 'Learning', deadline: '',
    milestones: [
      { id: 1, label: 'Done', done: true }
    ],
    linkedHabits: 0, linkedTasks: 0,
    completedDate: 'Mar 2024',
  },
  {
    id: 6, emoji: '🏃', iconBg: 'rgba(240,120,48,0.1)',
    title: 'Run 5km Without Stopping',
    why: '', domain: 'Health', deadline: '',
    milestones: [
      { id: 1, label: 'Done', done: true }
    ],
    linkedHabits: 0, linkedTasks: 0,
    completedDate: 'Jan 2024',
  },
]

const FILTERS = ['All', 'Career', 'Health', 'Personal', 'Finance', 'Project', 'Learning']

// ─────────────────────────────────────────────
// RING COMPONENT — visually balanced
// ─────────────────────────────────────────────
const R    = 54
const CIRC = 2 * Math.PI * R

function Ring({ pct, color, celebrate }: { pct: number; color: string; celebrate?: boolean }) {
  const offset = CIRC * (1 - pct / 100)
  return (
    <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
      <svg width="120" height="120" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
        {/* Track */}
        <circle cx="60" cy="60" r={R}
          fill="none" stroke="rgba(176,208,232,0.25)" strokeWidth="10"/>
        {/* Progress */}
        <circle cx="60" cy="60" r={R}
          fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.9s cubic-bezier(0.34,1.56,0.64,1)',
            filter: celebrate ? `drop-shadow(0 0 8px ${color})` : `drop-shadow(0 0 3px ${color}80)`,
          }}
        />
      </svg>
      {/* Centre text */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: '1px',
      }}>
        <span style={{
          fontFamily: "'Bricolage Grotesque',sans-serif",
          fontSize: '26px', fontWeight: 800, lineHeight: 1,
          color: celebrate ? 'var(--sun-warm)' : 'var(--ink-0)',
          letterSpacing: '-1px',
        }}>
          {pct}%
        </span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// GOAL CARD
// ─────────────────────────────────────────────
function GoalCard({ goal }: { goal: Goal }) {
  const pct    = calcPct(goal.milestones)
  const status = goal.completedDate ? 'completed' : calcStatus(pct, goal.deadline)

  const ringColor = goal.celebrate
    ? '#FFC800'
    : status === 'at-risk'  ? '#F07830'
    : status === 'on-track' ? '#5DBE42'
    : '#3A9FD4'

  const statusMeta = {
    'on-track':   { label: 'On Track',   bg: 'rgba(93,190,66,0.12)',  color: '#3E8B28', border: 'rgba(93,190,66,0.28)'  },
    'at-risk':    { label: 'At Risk',    bg: 'rgba(240,120,48,0.12)', color: '#C05010', border: 'rgba(240,120,48,0.28)' },
    'no-deadline':{ label: 'Open',       bg: 'rgba(58,159,212,0.1)',  color: '#2A7AAA', border: 'rgba(58,159,212,0.25)' },
    'completed':  { label: 'Complete',   bg: 'rgba(93,190,66,0.12)',  color: '#3E8B28', border: 'rgba(93,190,66,0.28)'  },
  }
  const sm = statusMeta[status]

  const barColor = goal.celebrate
    ? 'linear-gradient(90deg,#FFD740,#FFC800)'
    : status === 'at-risk'
    ? 'linear-gradient(90deg,#FF9040,#F07830)'
    : 'linear-gradient(90deg,#7AD660,#5DBE42)'

  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(20px)',
      border: goal.celebrate
        ? '1.5px solid rgba(255,200,0,0.45)'
        : '1px solid rgba(255,255,255,0.9)',
      borderRadius: '22px',
      boxShadow: goal.celebrate
        ? '0 0 32px rgba(255,200,0,0.16), 0 6px 24px rgba(58,120,180,0.1)'
        : '0 4px 20px rgba(58,120,180,0.1)',
      padding: '24px',
      display: 'flex', flexDirection: 'column', gap: '18px',
      position: 'relative', overflow: 'hidden',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      cursor: 'pointer',
    }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'
        ;(e.currentTarget as HTMLElement).style.boxShadow = goal.celebrate
          ? '0 0 36px rgba(255,200,0,0.2), 0 12px 40px rgba(58,120,180,0.14)'
          : '0 10px 40px rgba(58,120,180,0.16)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
        ;(e.currentTarget as HTMLElement).style.boxShadow = goal.celebrate
          ? '0 0 32px rgba(255,200,0,0.16), 0 6px 24px rgba(58,120,180,0.1)'
          : '0 4px 20px rgba(58,120,180,0.1)'
      }}
    >
      {/* Celebration ribbon */}
      {goal.celebrate && (
        <div style={{
          position: 'absolute', top: 0, right: 0,
          background: 'linear-gradient(135deg,#FFD740,#FFC800)',
          padding: '5px 16px', borderRadius: '0 22px 0 16px',
          fontFamily: "'Bricolage Grotesque',sans-serif",
          fontSize: '11px', fontWeight: 800, color: '#3A2000',
        }}>
          🎉 Halfway there!
        </div>
      )}

      {/* TOP: icon + info + ring */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        {/* Icon + text */}
        <div style={{ display: 'flex', gap: '14px', flex: 1, minWidth: 0 }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '14px',
            background: goal.iconBg, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px',
          }}>{goal.emoji}</div>

          <div style={{ flex: 1, minWidth: 0, paddingTop: '2px' }}>
            <div style={{
              fontFamily: "'Bricolage Grotesque',sans-serif",
              fontSize: '17px', fontWeight: 800, color: 'var(--ink-0)',
              marginBottom: '4px', lineHeight: 1.2,
            }}>{goal.title}</div>

            {goal.why && (
              <div style={{
                fontFamily: "'Plus Jakarta Sans',sans-serif",
                fontStyle: 'italic', fontSize: '12px',
                color: 'var(--ink-2)', marginBottom: '6px', lineHeight: 1.45,
              }}>{goal.why}</div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: '9px', color: 'var(--ink-3)',
                textTransform: 'uppercase', letterSpacing: '1px',
              }}>
                {goal.domain}{goal.deadline ? ` · Due ${goal.deadline}` : ''}
              </span>
              {/* Status pill */}
              <span style={{
                background: sm.bg, color: sm.color,
                border: `1px solid ${sm.border}`,
                borderRadius: '999px', padding: '2px 9px',
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: '8px', fontWeight: 800,
                textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>{sm.label}</span>
            </div>
          </div>
        </div>

        {/* Ring */}
        <Ring pct={pct} color={ringColor} celebrate={goal.celebrate}/>
      </div>

      {/* PROGRESS BAR */}
      <div>
        <div style={{
          height: '6px', borderRadius: '3px',
          background: 'rgba(176,208,232,0.2)', overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', borderRadius: '3px',
            width: `${pct}%`, background: barColor,
            transition: 'width 0.9s cubic-bezier(0.34,1.56,0.64,1)',
          }}/>
        </div>
        {/* milestone labels below bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
          {goal.milestones.map(m => (
            <span key={m.id} style={{
              fontFamily: "'JetBrains Mono',monospace", fontSize: '8px',
              color: m.done ? 'var(--grass-dark)' : 'var(--ink-4)',
              fontWeight: m.done ? 700 : 400,
              display: 'flex', alignItems: 'center', gap: '2px',
            }}>
              {m.done && (
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '9px', lineHeight: 1 }}>check</span>
              )}
              {m.label}
            </span>
          ))}
        </div>
      </div>

      {/* BOTTOM: linked counts + open button */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        paddingTop: '12px', borderTop: '1px solid rgba(91,189,224,0.1)',
      }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {goal.linkedHabits > 0 && (
            <span style={{
              background: 'rgba(58,159,212,0.1)',
              border: '1px solid rgba(58,159,212,0.2)',
              borderRadius: '999px', padding: '3px 10px',
              fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
              color: 'var(--blue)', display: 'flex', alignItems: 'center', gap: '4px',
            }}>
              <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '11px', lineHeight: 1 }}>repeat</span>
              {goal.linkedHabits} habit{goal.linkedHabits !== 1 ? 's' : ''}
            </span>
          )}
          {goal.linkedTasks > 0 && (
            <span style={{
              background: 'rgba(155,111,212,0.1)',
              border: '1px solid rgba(155,111,212,0.2)',
              borderRadius: '999px', padding: '3px 10px',
              fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
              color: 'var(--purple)', display: 'flex', alignItems: 'center', gap: '4px',
            }}>
              <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '11px', lineHeight: 1 }}>check_circle</span>
              {goal.linkedTasks} tasks
            </span>
          )}
          {goal.linkedHabits === 0 && goal.linkedTasks === 0 && (
            <span style={{
              fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
              color: 'var(--ink-4)', fontStyle: 'italic',
            }}>
              No linked habits or tasks yet
            </span>
          )}
        </div>

        {/* Open detail */}
        <button style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          padding: '6px 14px', borderRadius: '999px',
          background: 'rgba(255,255,255,0.7)',
          border: '1px solid rgba(255,255,255,0.9)',
          fontFamily: "'JetBrains Mono',monospace",
          fontSize: '9px', color: 'var(--ink-2)',
          letterSpacing: '0.5px', cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(58,120,180,0.07)',
          transition: 'all 0.14s ease',
        }}>
          Open
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '14px', lineHeight: 1 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
export default function GoalsPage() {
  const [filter,       setFilter]    = useState('All')
  const [showDone,     setShowDone]  = useState(false)
  const [newGoal,      setNewGoal]   = useState('')

  const active    = GOALS.filter(g => !g.completedDate)
  const completed = GOALS.filter(g =>  g.completedDate)
  const filtered  = filter === 'All'
    ? active
    : active.filter(g => g.domain === filter)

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
          <header className="topbar">
            <div>
              <div className="tb-eye">
                <div className="live-dot"></div>
                <span>{active.length} active · {completed.length} completed</span>
              </div>
              <div className="tb-greeting">Goals</div>
            </div>
            <div className="tb-right">
              {/* Filter */}
              <div style={{
                display: 'flex', gap: '3px',
                background: 'rgba(255,255,255,0.72)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255,255,255,0.9)',
                borderRadius: '999px', padding: '3px',
              }}>
                {FILTERS.map(f => (
                  <button key={f} onClick={() => setFilter(f)} style={{
                    padding: '5px 12px', borderRadius: '999px', border: 'none',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: '9px', letterSpacing: '0.5px',
                    textTransform: 'uppercase' as const, cursor: 'pointer',
                    background: filter === f ? 'linear-gradient(135deg,#7AD660,#5DBE42)' : 'transparent',
                    color:      filter === f ? 'white' : 'var(--ink-2)',
                    fontWeight: filter === f ? 700 : 500,
                    transition: 'all 0.14s ease',
                  }}>{f}</button>
                ))}
              </div>
              <button style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
                color: 'white', border: 'none', borderRadius: '999px',
                padding: '8px 18px', fontFamily: "'Plus Jakarta Sans',sans-serif",
                fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(93,190,66,0.3)',
              }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>add</span>
                New Goal
              </button>
            </div>
          </header>

          <div className="content" style={{ paddingTop: '20px', paddingBottom: '100px' }}>

            {/* Cards grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill,minmax(460px,1fr))',
              gap: '16px', marginBottom: '32px',
            }}>
              {filtered.map(g => <GoalCard key={g.id} goal={g}/>)}
            </div>

            {filtered.length === 0 && (
              <div style={{
                textAlign: 'center', padding: '60px',
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.9)',
                borderRadius: '22px',
              }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎯</div>
                <div style={{
                  fontFamily: "'Bricolage Grotesque',sans-serif",
                  fontSize: '20px', fontWeight: 700, color: 'var(--ink-0)', marginBottom: '6px',
                }}>No {filter} goals yet</div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '11px', color: 'var(--ink-3)' }}>
                  Add one to start your journey.
                </div>
              </div>
            )}

            {/* Completed section */}
            <div style={{ borderTop: '1px solid rgba(91,189,224,0.15)', paddingTop: '20px' }}>
              <button
                onClick={() => setShowDone(s => !s)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: "'Bricolage Grotesque',sans-serif",
                  fontSize: '18px', fontWeight: 700, color: 'var(--ink-2)',
                  marginBottom: showDone ? '16px' : '0',
                }}
              >
                <span style={{
                  fontFamily: 'Material Symbols Rounded', fontSize: '20px', lineHeight: 1,
                  transform: showDone ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 0.2s ease',
                }}>expand_more</span>
                Completed Goals ({completed.length})
              </button>

              {showDone && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))',
                  gap: '10px',
                }}>
                  {completed.map(g => (
                    <div key={g.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      background: 'rgba(255,255,255,0.5)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255,255,255,0.8)',
                      borderRadius: '16px', padding: '14px 18px', opacity: 0.7,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ fontSize: '20px', filter: 'grayscale(0.4)' }}>{g.emoji}</div>
                        <div>
                          <div style={{
                            fontFamily: "'Bricolage Grotesque',sans-serif",
                            fontSize: '13px', fontWeight: 700,
                            color: 'var(--ink-1)', textDecoration: 'line-through',
                          }}>{g.title}</div>
                          <div style={{
                            fontFamily: "'JetBrains Mono',monospace",
                            fontSize: '9px', color: 'var(--ink-4)',
                            textTransform: 'uppercase', letterSpacing: '1px', marginTop: '2px',
                          }}>Completed {g.completedDate}</div>
                        </div>
                      </div>
                      <span style={{
                        fontFamily: 'Material Symbols Rounded', fontSize: '22px',
                        color: 'var(--grass)',
                        fontVariationSettings: "'FILL' 1",
                      }}>verified</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* CAPTURE BAR */}
      <div style={{
        position: 'fixed', bottom: '24px',
        left: '50%', transform: 'translateX(-50%)',
        zIndex: 200, width: '540px',
        maxWidth: 'calc(100vw - 280px)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.95)',
          borderRadius: '30px', padding: '10px 10px 10px 20px',
          boxShadow: '0 10px 40px rgba(58,120,180,0.16)',
        }}>
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px', color: 'var(--ink-4)' }}>
            emoji_events
          </span>
          <input
            value={newGoal}
            onChange={e => setNewGoal(e.target.value)}
            placeholder="New goal... what do you want to achieve?"
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              fontFamily: "'Plus Jakarta Sans',sans-serif",
              fontSize: '13px', color: 'var(--ink-0)',
            }}
          />
          <button style={{
            width: '36px', height: '36px', borderRadius: '999px',
            background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(93,190,66,0.3)',
          }}>
            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px', color: 'white' }}>
              arrow_upward
            </span>
          </button>
        </div>
      </div>
    </>
  )
}
