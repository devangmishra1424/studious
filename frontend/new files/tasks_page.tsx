'use client'
import { useState } from 'react'
import Sidebar from '@/components/Sidebar'

type Task = {
  id: number
  title: string
  domain: string
  domainColor: string
  time?: string
  energy: 'high' | 'low' | 'none'
  priority: 'urgent' | 'high' | 'medium' | 'low'
  done: boolean
  area: 'today' | 'upcoming' | 'someday' | 'anytime'
  goal?: string
}

const initialTasks: Task[] = [
  { id: 1,  title: 'Finalize Q3 report for board meeting', domain: 'Finance', domainColor: '#E8F4FD', time: '4:00 PM', energy: 'high', priority: 'urgent', done: false, area: 'today' },
  { id: 2,  title: 'Morning standup with team', domain: 'Work', domainColor: '#E8F4FD', time: '9:00 AM', energy: 'low', priority: 'urgent', done: true,  area: 'today' },
  { id: 3,  title: 'Push NyayaSetu pipeline to GitHub', domain: 'Dev', domainColor: '#EDE8FD', time: '11:30 AM', energy: 'high', priority: 'high', done: false, area: 'today', goal: 'ML Internship' },
  { id: 4,  title: 'UX presentation slide deck draft', domain: 'College', domainColor: '#FFF4E0', time: '2:00 PM', energy: 'high', priority: 'high', done: false, area: 'today', goal: 'Ship Studious v1' },
  { id: 5,  title: 'Review ML internship applications', domain: 'Career', domainColor: '#E8F8ED', time: '', energy: 'low', priority: 'medium', done: false, area: 'today' },
  { id: 6,  title: 'Call mom', domain: 'Personal', domainColor: '#FDE8F0', time: '6:00 PM', energy: 'none', priority: 'medium', done: false, area: 'today' },
  { id: 7,  title: 'Set up Supabase auth for Studious', domain: 'Dev', domainColor: '#EDE8FD', time: '', energy: 'high', priority: 'high', done: false, area: 'upcoming' },
  { id: 8,  title: 'Buy groceries', domain: 'Personal', domainColor: '#FDE8F0', time: '', energy: 'low', priority: 'low', done: false, area: 'upcoming' },
  { id: 9,  title: 'Learn RAG architecture for NyayaSetu', domain: 'Learning', domainColor: '#E8F8ED', time: '', energy: 'high', priority: 'medium', done: false, area: 'someday', goal: 'ML Internship' },
  { id: 10, title: 'Read Atomic Habits chapter 4', domain: 'Personal', domainColor: '#FDE8F0', time: '', energy: 'low', priority: 'low', done: false, area: 'anytime' },
]

const AREAS = [
  { key: 'today',    label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'someday',  label: 'Someday' },
  { key: 'anytime',  label: 'Anytime' },
] as const

const PRIORITY_ORDER = ['urgent', 'high', 'medium', 'low'] as const

const PRIORITY_META = {
  urgent: { label: 'URGENT',   dot: '#E84040', badge: { bg: '#FDE8E8', color: '#E84040', border: 'rgba(232,64,64,0.2)' } },
  high:   { label: 'HIGH',     dot: '#F07830', badge: { bg: '#FEF0E8', color: '#F07830', border: 'rgba(240,120,48,0.2)' } },
  medium: { label: 'MEDIUM',   dot: '#3A9FD4', badge: { bg: '#E8F4FD', color: '#3A9FD4', border: 'rgba(58,159,212,0.2)' } },
  low:    { label: 'LOW',      dot: '#B0D0E8', badge: { bg: '#F4FAFF', color: '#7AAAC8', border: 'rgba(176,208,232,0.3)' } },
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [activeArea, setActiveArea] = useState<'today'|'upcoming'|'someday'|'anytime'>('today')
  const [newTask, setNewTask] = useState('')
  const [newPriority, setNewPriority] = useState<'urgent'|'high'|'medium'|'low'>('medium')
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    urgent: true, high: true, medium: true, low: true
  })

  const areaCount = (area: string) => tasks.filter(t => t.area === area).length
  const filtered = tasks.filter(t => t.area === activeArea)
  const grouped = PRIORITY_ORDER.map(p => ({
    priority: p,
    tasks: filtered.filter(t => t.priority === p)
  })).filter(g => g.tasks.length > 0)

  const toggleDone = (id: number) =>
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))

  const toggleSection = (p: string) =>
    setExpandedSections(prev => ({ ...prev, [p]: !prev[p] }))

  const addTask = () => {
    if (!newTask.trim()) return
    setTasks(prev => [...prev, {
      id: Date.now(), title: newTask.trim(),
      domain: 'General', domainColor: '#E8F4FD',
      energy: 'none', priority: newPriority,
      done: false, area: activeArea
    }])
    setNewTask('')
  }

  const doneCount = filtered.filter(t => t.done).length
  const totalCount = filtered.length

  return (
    <>
      {/* HILLS */}
      <div className="scene-hills">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,120 Q120,40 280,70 Q440,95 560,30 Q680,-10 820,45 Q940,80 1100,20 Q1260,-20 1440,50 L1440,120 Z" fill="rgba(62,139,40,0.35)"/>
          <path d="M0,120 Q160,55 340,80 Q520,100 660,45 Q780,10 920,60 Q1060,95 1200,40 Q1330,0 1440,55 L1440,120 Z" fill="rgba(77,172,50,0.5)"/>
          <path d="M0,120 Q200,70 400,90 Q560,105 700,65 Q840,30 980,75 Q1120,105 1280,60 Q1380,30 1440,70 L1440,120 Z" fill="rgba(93,190,66,0.75)"/>
          <rect x="0" y="105" width="1440" height="15" fill="rgba(62,139,40,0.6)"/>
          <ellipse cx="310" cy="72" rx="14" ry="10" fill="rgba(46,120,28,0.5)"/>
          <ellipse cx="710" cy="55" rx="18" ry="12" fill="rgba(46,120,28,0.5)"/>
          <ellipse cx="1000" cy="65" rx="12" ry="9" fill="rgba(46,120,28,0.5)"/>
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
              <div className="tb-greeting">Tasks</div>
            </div>
            <div className="tb-right">
              {/* Group by */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(12px)',
                border: '1px solid rgba(91,189,224,0.2)', borderRadius: '999px',
                padding: '6px 14px', fontSize: '11px', fontFamily: 'var(--f-mono)',
                color: 'var(--ink-2)', cursor: 'pointer'
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:'15px'}}>tune</span>
                Filter
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(12px)',
                border: '1px solid rgba(91,189,224,0.2)', borderRadius: '999px',
                padding: '6px 14px', fontSize: '11px', fontFamily: 'var(--f-mono)',
                color: 'var(--ink-2)', cursor: 'pointer'
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:'15px'}}>sort</span>
                Sort
              </div>
              {/* New Task */}
              <button style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
                color: 'white', border: 'none', borderRadius: '999px',
                padding: '8px 18px', fontFamily: 'var(--f-body)',
                fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(93,190,66,0.3)',
                transition: 'all 0.15s ease'
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:'16px'}}>add</span>
                New Task
              </button>
            </div>
          </header>

          <div className="content" style={{paddingTop: '20px'}}>

            {/* AREA TABS */}
            <div style={{display:'flex', gap:'8px', marginBottom:'28px', flexWrap:'wrap'}}>
              {AREAS.map(a => (
                <button
                  key={a.key}
                  onClick={() => setActiveArea(a.key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 18px', borderRadius: '999px', border: 'none',
                    cursor: 'pointer', fontFamily: 'var(--f-body)',
                    fontSize: '13px', fontWeight: 600,
                    background: activeArea === a.key
                      ? 'linear-gradient(135deg,#7AD660,#5DBE42)'
                      : 'rgba(255,255,255,0.75)',
                    color: activeArea === a.key ? 'white' : 'var(--ink-2)',
                    boxShadow: activeArea === a.key
                      ? '0 4px 14px rgba(93,190,66,0.28)'
                      : '0 2px 8px rgba(58,120,180,0.1)',
                    backdropFilter: 'blur(12px)',
                    border: activeArea === a.key
                      ? 'none'
                      : '1px solid rgba(91,189,224,0.2)',
                    transition: 'all 0.18s ease'
                  }}
                >
                  {a.label}
                  <span style={{
                    background: activeArea === a.key ? 'rgba(255,255,255,0.25)' : 'rgba(58,120,180,0.1)',
                    color: activeArea === a.key ? 'white' : 'var(--ink-3)',
                    padding: '1px 8px', borderRadius: '999px',
                    fontSize: '10px', fontFamily: 'var(--f-mono)'
                  }}>
                    {areaCount(a.key)}
                  </span>
                </button>
              ))}
            </div>

            {/* PROGRESS BAR */}
            {activeArea === 'today' && (
              <div style={{
                background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.9)', borderRadius: '16px',
                padding: '14px 20px', marginBottom: '20px',
                display: 'flex', alignItems: 'center', gap: '16px'
              }}>
                <div style={{flex:1}}>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontFamily: 'var(--f-mono)', fontSize: '9px',
                    color: 'var(--ink-3)', textTransform: 'uppercase',
                    letterSpacing: '1.5px', marginBottom: '7px'
                  }}>
                    <span>Today&apos;s progress</span>
                    <span style={{color:'var(--grass-dark)',fontWeight:700}}>
                      {doneCount} / {totalCount} tasks
                    </span>
                  </div>
                  <div style={{
                    height: '7px', borderRadius: '4px',
                    background: 'rgba(176,208,232,0.3)', overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%', borderRadius: '4px',
                      width: totalCount ? `${(doneCount/totalCount)*100}%` : '0%',
                      background: 'linear-gradient(90deg,#7AD660,#5DBE42)',
                      boxShadow: '0 0 8px rgba(93,190,66,0.3)',
                      transition: 'width 0.6s cubic-bezier(0.34,1.56,0.64,1)'
                    }}/>
                  </div>
                </div>
                <div style={{
                  fontFamily: 'var(--f-display)', fontSize: '28px',
                  fontWeight: 800, color: 'var(--grass-dark)', lineHeight: 1,
                  flexShrink: 0
                }}>
                  {totalCount ? Math.round((doneCount/totalCount)*100) : 0}%
                </div>
              </div>
            )}

            {/* TASK GROUPS */}
            <div style={{display:'flex', flexDirection:'column', gap:'20px', paddingBottom:'100px'}}>
              {grouped.length === 0 && (
                <div style={{
                  textAlign: 'center', padding: '60px 20px',
                  background: 'rgba(255,255,255,0.6)', borderRadius: '22px',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255,255,255,0.9)'
                }}>
                  <div style={{fontSize:'40px',marginBottom:'12px'}}>🌤️</div>
                  <div style={{fontFamily:'var(--f-display)',fontSize:'20px',fontWeight:700,color:'var(--ink-0)',marginBottom:'6px'}}>
                    All clear here
                  </div>
                  <div style={{fontFamily:'var(--f-mono)',fontSize:'11px',color:'var(--ink-3)'}}>
                    No tasks in {activeArea}. Add one below.
                  </div>
                </div>
              )}

              {grouped.map(({ priority, tasks: ptasks }) => {
                const meta = PRIORITY_META[priority]
                const expanded = expandedSections[priority] !== false
                const donePct = ptasks.length ? Math.round(ptasks.filter(t=>t.done).length/ptasks.length*100) : 0

                return (
                  <div key={priority}>
                    {/* Section header */}
                    <div
                      onClick={() => toggleSection(priority)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '6px 4px', marginBottom: '10px', cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      <div style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: meta.dot, flexShrink: 0,
                        boxShadow: priority === 'urgent' ? `0 0 6px ${meta.dot}` : 'none',
                        animation: priority === 'urgent' ? 'blink 2s infinite' : 'none'
                      }}/>
                      <span style={{
                        fontFamily: 'var(--f-mono)', fontSize: '9px',
                        fontWeight: 700, color: meta.dot,
                        textTransform: 'uppercase', letterSpacing: '2px'
                      }}>
                        {meta.label} · {ptasks.length} task{ptasks.length !== 1 ? 's' : ''}
                      </span>
                      {/* Mini progress */}
                      <div style={{
                        flex: 1, height: '3px', borderRadius: '2px',
                        background: 'rgba(176,208,232,0.25)', overflow: 'hidden'
                      }}>
                        <div style={{
                          height: '100%', borderRadius: '2px',
                          width: `${donePct}%`,
                          background: meta.dot, opacity: 0.6,
                          transition: 'width 0.5s ease'
                        }}/>
                      </div>
                      <span style={{
                        fontFamily: 'var(--f-mono)', fontSize: '9px',
                        color: 'var(--ink-4)', flexShrink: 0
                      }}>{donePct}%</span>
                      <span style={{
                        fontFamily: 'Material Symbols Rounded',
                        fontSize: '16px', color: 'var(--ink-4)',
                        transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                        transition: 'transform 0.2s ease'
                      }}>expand_more</span>
                    </div>

                    {/* Task rows */}
                    {expanded && (
                      <div style={{display:'flex', flexDirection:'column', gap:'8px'}}>
                        {ptasks.map(task => (
                          <div
                            key={task.id}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '14px',
                              padding: '14px 18px',
                              background: task.done
                                ? 'rgba(255,255,255,0.45)'
                                : 'rgba(255,255,255,0.78)',
                              backdropFilter: 'blur(20px)',
                              border: '1px solid rgba(255,255,255,0.9)',
                              borderRadius: '16px',
                              boxShadow: '0 4px 20px rgba(58,120,180,0.08)',
                              opacity: task.done ? 0.6 : 1,
                              cursor: 'pointer',
                              transition: 'all 0.2s cubic-bezier(0.34,1.56,0.64,1)'
                            }}
                            onMouseEnter={e => {
                              if (!task.done) {
                                (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
                                ;(e.currentTarget as HTMLElement).style.boxShadow = '0 8px 28px rgba(58,120,180,0.14)'
                              }
                            }}
                            onMouseLeave={e => {
                              (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                              ;(e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(58,120,180,0.08)'
                            }}
                          >
                            {/* Checkbox */}
                            <div
                              onClick={() => toggleDone(task.id)}
                              style={{
                                width: '22px', height: '22px', borderRadius: '8px', flexShrink: 0,
                                border: task.done
                                  ? 'none'
                                  : '2px solid rgba(91,189,224,0.4)',
                                background: task.done
                                  ? 'linear-gradient(135deg,#7AD660,#5DBE42)'
                                  : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', transition: 'all 0.2s ease',
                                boxShadow: task.done ? '0 0 10px rgba(93,190,66,0.3)' : 'none'
                              }}
                            >
                              {task.done && (
                                <span style={{
                                  fontFamily:'Material Symbols Rounded',
                                  fontSize:'14px', color:'white',
                                  fontVariationSettings:"'FILL' 1"
                                }}>check</span>
                              )}
                            </div>

                            {/* Content */}
                            <div style={{flex:1, minWidth:0}}>
                              <div style={{
                                fontSize: '13px', fontWeight: 600,
                                color: task.done ? 'var(--ink-4)' : 'var(--ink-0)',
                                textDecoration: task.done ? 'line-through' : 'none',
                                marginBottom: '5px',
                                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                              }}>
                                {task.title}
                              </div>
                              <div style={{display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap'}}>
                                {/* Domain */}
                                <span style={{
                                  background: task.domainColor, color: 'var(--ink-1)',
                                  fontFamily: 'var(--f-mono)', fontSize: '9px',
                                  fontWeight: 700, padding: '2px 8px',
                                  borderRadius: '6px', textTransform: 'uppercase',
                                  letterSpacing: '0.5px'
                                }}>
                                  {task.domain}
                                </span>
                                {/* Time */}
                                {task.time && (
                                  <span style={{
                                    fontFamily: 'var(--f-mono)', fontSize: '10px',
                                    color: 'var(--ink-3)',
                                    display: 'flex', alignItems: 'center', gap: '3px'
                                  }}>
                                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:'12px'}}>schedule</span>
                                    {task.time}
                                  </span>
                                )}
                                {/* Energy */}
                                {task.energy === 'high' && (
                                  <span style={{fontSize:'10px',color:'#F07830',fontWeight:700,fontFamily:'var(--f-mono)'}}>
                                    ⚡ High energy
                                  </span>
                                )}
                                {task.energy === 'low' && (
                                  <span style={{fontSize:'10px',color:'#5DBE42',fontWeight:700,fontFamily:'var(--f-mono)'}}>
                                    🍃 Low energy
                                  </span>
                                )}
                                {/* Goal link */}
                                {task.goal && (
                                  <span style={{
                                    fontFamily: 'var(--f-mono)', fontSize: '9px',
                                    color: 'var(--purple)', background: 'var(--purple-dim)',
                                    padding: '2px 8px', borderRadius: '999px',
                                    border: '1px solid var(--purple-glow)',
                                    display: 'flex', alignItems: 'center', gap: '3px'
                                  }}>
                                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:'10px'}}>flag</span>
                                    {task.goal}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Priority badge */}
                            <span style={{
                              background: meta.badge.bg,
                              color: meta.badge.color,
                              border: `1px solid ${meta.badge.border}`,
                              fontFamily: 'var(--f-mono)', fontSize: '9px',
                              fontWeight: 800, padding: '3px 10px',
                              borderRadius: '999px', textTransform: 'uppercase',
                              letterSpacing: '0.5px', flexShrink: 0
                            }}>
                              {meta.label}
                            </span>

                            {/* Drag handle */}
                            <span style={{
                              fontFamily: 'Material Symbols Rounded',
                              fontSize: '18px', color: 'var(--ink-4)',
                              cursor: 'grab', flexShrink: 0
                            }}>
                              drag_indicator
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ADD BAR */}
      <div style={{
        position: 'fixed', bottom: '24px',
        left: '50%', transform: 'translateX(-50%)',
        zIndex: 200, width: '620px',
        maxWidth: 'calc(100vw - 280px)'
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.95)',
          borderRadius: '30px', padding: '10px 10px 10px 20px',
          boxShadow: '0 10px 40px rgba(58,120,180,0.16)'
        }}>
          <span style={{fontFamily:'Material Symbols Rounded',fontSize:'18px',color:'var(--ink-4)',flexShrink:0}}>
            add_task
          </span>
          <input
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTask()}
            placeholder={`Add to ${activeArea}... (press Enter)`}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              fontFamily: 'var(--f-body)', fontSize: '13px', color: 'var(--ink-0)'
            }}
          />
          {/* Priority chips */}
          <div style={{display:'flex', gap:'5px', flexShrink:0}}>
            {(['urgent','high','medium'] as const).map(p => (
              <div
                key={p}
                onClick={() => setNewPriority(p)}
                style={{
                  fontFamily: 'var(--f-mono)', fontSize: '9px', fontWeight: 700,
                  padding: '4px 10px', borderRadius: '999px', cursor: 'pointer',
                  background: newPriority === p
                    ? PRIORITY_META[p].badge.bg
                    : 'rgba(176,208,232,0.2)',
                  color: newPriority === p
                    ? PRIORITY_META[p].badge.color
                    : 'var(--ink-3)',
                  border: newPriority === p
                    ? `1px solid ${PRIORITY_META[p].badge.border}`
                    : '1px solid transparent',
                  transition: 'all 0.12s ease',
                  textTransform: 'uppercase'
                }}
              >
                {p}
              </div>
            ))}
          </div>
          <button
            onClick={addTask}
            style={{
              width: '36px', height: '36px', borderRadius: '999px', flexShrink: 0,
              background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(93,190,66,0.3)',
              transition: 'all 0.15s ease'
            }}
          >
            <span style={{fontFamily:'Material Symbols Rounded',fontSize:'18px',color:'white'}}>
              arrow_upward
            </span>
          </button>
        </div>
      </div>
    </>
  )
}
