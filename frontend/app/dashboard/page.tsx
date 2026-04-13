'use client'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type TaskItem = { id: string; title: string; sub: string; priority: string; color: string; done: boolean }

export default function DashboardPage() {
  const { isCollapsed } = useSidebar()
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [habits, setHabits] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [goals, setGoals] = useState<any[]>([])
  const [aiMessage, setAiMessage] = useState('Analyzing your day...')
  const [aiFade, setAiFade] = useState(true)
  const [liveDate, setLiveDate] = useState('')
  const [greeting, setGreeting] = useState('')
  const [calDay, setCalDay] = useState({ mon: '', num: 0, dayname: '' })
  const [todayDayIdx, setTodayDayIdx] = useState(3)
  const [readiness, setReadiness] = useState({ score: 0, label: 'Loading...', sleep: '—', mood: 0, habits_done: 0, habits_total: 5 })
  const [streak, setStreak] = useState({ current: 0, week_done: 0, week_total: 7 })
  const [captureText, setCaptureText] = useState('')
  const [captureType, setCaptureType] = useState<'task' | 'event' | 'note'>('task')

  // Clock tick
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setLiveDate(`${DAYS[now.getDay()]} · ${MONTHS[now.getMonth()]} ${now.getDate()}`)
      const h = now.getHours()
      setGreeting(`${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, Devang 👋`)
      setCalDay({ mon: MONTHS[now.getMonth()], num: now.getDate(), dayname: DAYS[now.getDay()] })
      const jsDay = now.getDay()
      setTodayDayIdx(jsDay === 0 ? 6 : jsDay - 1)
    }
    tick()
    const id = setInterval(tick, 60000)
    return () => clearInterval(id)
  }, [])

  // AI suggestion
  useEffect(() => {
    const fetchAI = () => {
      fetch(`${API_BASE}/api/ai/suggestion`)
        .then(r => r.json())
        .then(data => {
          if (data.suggestion) {
            setAiFade(false)
            setTimeout(() => { setAiMessage(data.suggestion); setAiFade(true) }, 400)
          }
        })
        .catch(() => {
          setAiMessage('Start your day by checking your top priority task.')
        })
    }
    fetchAI()
    const id = setInterval(fetchAI, 20000)
    return () => clearInterval(id)
  }, [])

  const refreshDashboard = () => {
    fetch(`${API_BASE}/api/dashboard`)
      .then(r => r.json())
      .then(data => {
        if (data.tasks) {
          const sorted = [...data.tasks]
            .filter((t: any) => !t.deleted_at)
            .sort((a: any, b: any) => {
              const pri: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 }
              return (pri[a.priority] ?? 2) - (pri[b.priority] ?? 2)
            })
          setTasks(sorted.map((t: any) => ({
            id: t.id,
            title: t.title,
            sub: `${t.domain || 'General'} · ${t.due_date ? `Due ${t.due_date}` : 'Anytime'}`,
            priority: t.priority === 'urgent' ? 'Urgent' : t.priority === 'high' ? 'High' : t.priority === 'low' ? 'Low' : 'Med',
            color: t.priority === 'urgent' ? 'red' : t.priority === 'high' ? 'orange' : t.priority === 'low' ? 'green' : 'blue',
            done: t.completed,
          })))
        }
        if (data.habits) {
          setHabits(data.habits.map((h: any) => ({
            id: h.id,
            emoji: h.emoji || '✨',
            name: h.name,
            current: h.current || 0,
            target: h.target || 1,
            done: Boolean(h.completed_today) || (h.current || 0) >= (h.target || 1),
            color: h.color || 'var(--blue)',
          })))
        }
        if (data.events) {
          setEvents(data.events.map((e: any) => ({
            id: e.id,
            time: e.start_time || e.start_minutes ? `${Math.floor((e.start_minutes || 0) / 60)}:${String((e.start_minutes || 0) % 60).padStart(2, '0')}` : '',
            title: e.title,
            sub: e.description || e.event_type || '',
            color: e.color || 'var(--blue)',
            link: e.link,
            event_type: e.event_type,
          })))
        }
        if (data.goals) {
          setGoals(data.goals.map((g: any) => ({
            id: g.id,
            emoji: '🎯',
            name: g.title,
            domain: g.category || 'General',
            pct: g.progress_percent || 0,
            target_date: g.target_date,
          })))
        }
        if (data.readiness) setReadiness(data.readiness)
        if (data.streak) setStreak(data.streak)
      })
      .catch(() => { })
  }

  // Fetch all dashboard data and keep in sync
  useEffect(() => {
    refreshDashboard()
    const onFocus = () => refreshDashboard()
    window.addEventListener('focus', onFocus)
    const id = setInterval(refreshDashboard, 15000)
    return () => {
      window.removeEventListener('focus', onFocus)
      clearInterval(id)
    }
  }, [])

  const toggleTask = (id: string) => {
    const task = tasks.find(t => t.id === id)
    if (!task) return
    const newDone = !task.done
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: newDone } : t))
    fetch(`${API_BASE}/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: newDone }),
    }).catch(() => { })
  }

  const toggleHabit = (id: string) => {
    const habit = habits.find(h => h.id === id)
    if (!habit) return
    const newCurrent = habit.done ? 0 : habit.target
    const newDone = !habit.done
    setHabits(prev => prev.map(h => h.id === id ? { ...h, current: newCurrent, done: newDone } : h))
    fetch(`${API_BASE}/api/habits/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current: newCurrent }),
    }).catch(() => { })
  }

  const handleCapture = async () => {
    if (!captureText.trim()) return
    try {
      if (captureType === 'task') {
        const res = await fetch(`${API_BASE}/api/tasks`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: captureText, priority: 'medium' }),
        })
        const task = await res.json()
        setTasks(prev => [...prev, { id: task.id, title: task.title, sub: 'General · Anytime', priority: 'Med', color: 'blue', done: false }])
      } else if (captureType === 'event') {
        const res = await fetch(`${API_BASE}/api/calendar`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: captureText, date: new Date().toISOString().split('T')[0] }),
        })
        const ev = await res.json()
        setEvents(prev => [...prev, { id: ev.id, time: '', title: ev.title, sub: '', color: 'var(--blue)' }])
      } else {
        await fetch(`${API_BASE}/api/diary`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: captureText }),
        })
      }
      setCaptureText('')
    } catch (e) { console.error('Capture failed:', e) }
  }

  const pillStyle = (color: string) => {
    const map: Record<string, { bg: string; fg: string; border: string }> = {
      red: { bg: 'var(--red-dim)', fg: 'var(--red)', border: '1px solid rgba(232,64,64,0.2)' },
      orange: { bg: 'var(--orange-dim)', fg: 'var(--orange)', border: '1px solid rgba(240,120,48,0.2)' },
      green: { bg: 'var(--grass-dim)', fg: 'var(--grass-dark)', border: '1px solid var(--grass-glow)' },
      blue: { bg: 'var(--blue-dim)', fg: 'var(--blue)', border: '1px solid var(--blue-glow)' },
    }
    return map[color] || map.blue
  }

  const habitsDone = habits.filter(h => h.done).length
  const habitsTotal = habits.length || 1
  const habitPct = Math.round(habitsDone / habitsTotal * 100)
  const progRing = (pct: number, size: number, w: number, color: string) => {
    const r = (size - w) / 2, c = 2 * Math.PI * r
    return (
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(176,208,232,0.2)" strokeWidth={w} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={w}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
    )
  }

  return (
    <>
      {/* ROLLING HILLS */}
      <div className="scene-hills">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0,120 Q120,40 280,70 Q440,95 560,30 Q680,-10 820,45 Q940,80 1100,20 Q1260,-20 1440,50 L1440,120 Z" fill="rgba(62,139,40,0.35)" />
          <path d="M0,120 Q160,55 340,80 Q520,100 660,45 Q780,10 920,60 Q1060,95 1200,40 Q1330,0 1440,55 L1440,120 Z" fill="rgba(77,172,50,0.5)" />
          <path d="M0,120 Q200,70 400,90 Q560,105 700,65 Q840,30 980,75 Q1120,105 1280,60 Q1380,30 1440,70 L1440,120 Z" fill="rgba(93,190,66,0.75)" />
          <rect x="0" y="105" width="1440" height="15" fill="rgba(62,139,40,0.6)" />
        </svg>
      </div>

      <div className="layout">
        <Sidebar />
        <div className={`main${isCollapsed ? ' collapsed' : ''}`}>
          {/* TOP BAR */}
          <header className="topbar">
            <div>
              <div className="tb-eye"><div className="live-dot"></div><span>{liveDate}</span></div>
              <div className="tb-greeting">{greeting}</div>
            </div>
            <div className="tb-right">
              <div className="search-pill">
                <span className="sp-icon">search</span>
                <input type="text" placeholder="Search anything..." />
                <span className="sp-kbd">⌘K</span>
              </div>
              <div className="tb-btn">notifications<div className="notif-pip"></div></div>
              <div className="tb-btn">settings</div>
            </div>
          </header>

          <div className="content">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 80 }}>
              <div className="card" style={{ marginBottom: 0, minHeight: 128, padding: '12px 16px', background: 'linear-gradient(135deg, rgba(58,159,212,0.08), rgba(93,190,66,0.05))' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 9, background: 'linear-gradient(135deg,#3A9FD4,#5BBDE0)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16, color: 'white' }}>auto_awesome</span>
                      </div>
                      <div style={{ fontFamily: 'var(--f-display)', fontSize: 14, fontWeight: 800, color: 'var(--ink-0)' }}>Today Briefing</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#2A7AAA', background: 'rgba(58,159,212,0.12)', padding: '3px 8px', borderRadius: 999 }}>energy {readiness.score}</span>
                      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#2A7AAA', background: 'rgba(58,159,212,0.12)', padding: '3px 8px', borderRadius: 999 }}>{tasks.filter(t => !t.done).length} tasks</span>
                      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#7A4CB4', background: 'rgba(155,111,212,0.12)', padding: '3px 8px', borderRadius: 999 }}>{events.length} events</span>
                      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#3E8B28', background: 'rgba(93,190,66,0.12)', padding: '3px 8px', borderRadius: 999 }}>{habitPct}% habits</span>
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--f-body)', fontSize: 12, color: 'var(--ink-1)', lineHeight: 1.45, fontStyle: 'italic', opacity: aiFade ? 1 : 0, transition: 'opacity 0.4s ease' }}>
                    {aiMessage}
                  </div>
                  <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    <div style={{ border: '1px solid rgba(58,159,212,0.15)', background: 'rgba(255,255,255,0.55)', borderRadius: 10, padding: '6px 8px' }}>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)', textTransform: 'uppercase' }}>Next event</div>
                      <div style={{ fontFamily: 'var(--f-display)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{events[0]?.title || 'No event scheduled'}</div>
                    </div>
                    <div style={{ border: '1px solid rgba(93,190,66,0.15)', background: 'rgba(255,255,255,0.55)', borderRadius: 10, padding: '6px 8px' }}>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)', textTransform: 'uppercase' }}>Focus lane</div>
                      <div style={{ fontFamily: 'var(--f-display)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>{tasks.find(t => !t.done)?.priority || 'Clear'}</div>
                    </div>
                    <div style={{ border: '1px solid rgba(255,200,0,0.2)', background: 'rgba(255,255,255,0.55)', borderRadius: 10, padding: '6px 8px' }}>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)', textTransform: 'uppercase' }}>Streak</div>
                      <div style={{ fontFamily: 'var(--f-display)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>{streak.current} days</div>
                    </div>
                  </div>
                </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'start' }}>
                <div className="card" style={{ padding: '16px 18px' }}>
                  <div className="card-label" style={{ marginBottom: 12 }}><div className="lbl-dot"></div>Today Events</div>
                  {events.length === 0 && (
                    <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--ink-4)', fontSize: 12 }}>No events planned today.</div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {events.map((e, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.55)', border: '1px solid rgba(91,189,224,0.08)' }}>
                        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: 'var(--ink-3)', width: 34, flexShrink: 0 }}>{e.time || '--'}</div>
                        <div style={{ width: 3, height: 24, borderRadius: 2, background: e.color, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontFamily: 'var(--f-display)', fontSize: 13, fontWeight: 700, color: 'var(--ink-0)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.title}</div>
                          {e.sub && <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)' }}>{e.sub}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card card-p" style={{ padding: '16px 18px' }}>
                  <div className="card-label" style={{ marginBottom: 12 }}><div className="lbl-dot"></div>Priority Tasks</div>
                  {tasks.length === 0 && (
                    <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--ink-4)', fontSize: 12 }}>No tasks pending.</div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {tasks.map(task => (
                      <div key={task.id} className="task-item" style={{ padding: '10px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.45)', border: '1px solid rgba(0,0,0,0.03)' }}>
                        <div className={`task-check${task.done ? ' done' : ''}`} onClick={() => toggleTask(task.id)}>
                          {task.done && <span className="chk-icon">check</span>}
                        </div>
                        <div className="task-body">
                          <div className={`task-title${task.done ? ' done' : ''}`}>{task.title}</div>
                          <div className="task-sub">{task.sub}</div>
                        </div>
                        <span className="task-pill" style={pillStyle(task.done ? 'green' : task.color)}>
                          {task.done ? 'Done' : task.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* HABITS */}
                  <div className="card card-p" style={{ padding: '18px 18px' }}>
                    <div className="card-label" style={{ marginBottom: 16 }}><div className="lbl-dot"></div>Habits</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                      <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
                        {progRing(habitPct, 48, 4, '#5DBE42')}
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--f-display)', fontSize: 12, fontWeight: 800, color: 'var(--ink-0)' }}>
                          {habitPct}%
                        </div>
                      </div>
                      <div>
                        <div style={{ fontFamily: 'var(--f-display)', fontSize: 15, fontWeight: 800, color: 'var(--ink-0)' }}>{habitsDone} / {habits.length}</div>
                        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)', textTransform: 'uppercase' }}>completed</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {habits.map((h, i) => (
                        <div key={i} onClick={() => toggleHabit(h.id)} className={`habit-item${h.done ? ' done' : ''}`} style={{ padding: '8px 12px', cursor: 'pointer' }}>
                          <div className="h-ring">
                            <svg viewBox="0 0 40 40" width="40" height="40">
                              <circle className="hr-bg" cx="20" cy="20" r="16" fill="none" strokeWidth="3" />
                              <circle className="hr-prog" cx="20" cy="20" r="16" fill="none" strokeWidth="3"
                                stroke={h.color} strokeDasharray="100.5"
                                strokeDashoffset={100.5 * (1 - Math.min(h.current / h.target, 1))} />
                            </svg>
                            <div className="h-emoji" style={{ fontSize: 16 }}>{h.emoji}</div>
                          </div>
                          <div className="h-name">{h.name}</div>
                          <div className="h-val" style={{ color: h.done ? 'var(--grass-dark)' : h.color, fontSize: 12 }}>
                            {h.done ? '✓' : `${h.current}/${h.target}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* STREAK */}
                  <div className="card streak-card">
                    <div className="s-inner">
                      <div className="card-label"><div className="lbl-dot" style={{ background: 'var(--sun)' }}></div>Streak</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <div className="s-sun" style={{ fontSize: 32 }}>☀️</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                          <div className="s-num" style={{ fontSize: 36 }}>{streak.current}</div>
                          <div className="s-label" style={{ fontSize: 12 }}>Days</div>
                        </div>
                      </div>
                      <div className="sun-bar-wrap">
                        <div className="sun-bar-label">
                          <span>This week</span>
                          <span style={{ color: 'var(--sun-warm)' }}>{streak.week_done} / {streak.week_total}</span>
                        </div>
                        <div className="sun-bar"><div className="sun-fill" style={{ width: `${(streak.week_done / streak.week_total * 100)}%` }}></div></div>
                      </div>
                      <div className="week-row" style={{ marginTop: 14 }}>
                        {WEEK.map((d, i) => (
                          <div key={i} className={`week-day${i < todayDayIdx ? ' done' : ''}${i === todayDayIdx ? ' today' : ''}`}>{d}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* GOALS */}
                  {goals.length > 0 && (
                    <div className="card card-p" style={{ padding: '18px 18px' }}>
                      <div className="card-label" style={{ marginBottom: 16 }}><div className="lbl-dot"></div>Goals</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {goals.slice(0, 3).map((g: any) => {
                          const colors = ['#3A9FD4', '#5DBE42', '#9B6FD4', '#F07830', '#FFC800', '#E84040']
                          const ci = (g.name || '').length % colors.length
                          const c = colors[ci]
                          return (
                            <div key={g.id}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontSize: 14 }}>{g.emoji}</span>
                                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 13, fontWeight: 700, color: 'var(--ink-0)' }}>{g.name}</div>
                                </div>
                                <div style={{ fontFamily: 'var(--f-display)', fontSize: 13, fontWeight: 800, color: c }}>{g.pct}%</div>
                              </div>
                              <div style={{ height: 6, borderRadius: 3, background: 'rgba(176,208,232,0.2)', overflow: 'hidden' }}>
                                <div style={{ height: '100%', borderRadius: 3, width: `${g.pct}%`, background: `linear-gradient(90deg, ${c}99, ${c})`, transition: 'width 0.6s ease' }} />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK CAPTURE — functional */}
        <div className="capture-bar">
          <div className="cap-inner">
            <span className="cap-icon">add_circle</span>
            <input
              className="cap-input"
              type="text"
              placeholder={captureType === 'task' ? 'Add a task...' : captureType === 'event' ? 'Add an event...' : 'Write a note...'}
              value={captureText}
              onChange={e => setCaptureText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleCapture() }}
            />
            <div className="cap-chips">
              {(['task', 'event', 'note'] as const).map(t => (
                <div
                  key={t}
                  className="cap-chip"
                  onClick={() => setCaptureType(t)}
                  style={{
                    background: captureType === t ? 'var(--blue)' : undefined,
                    color: captureType === t ? 'white' : undefined,
                    cursor: 'pointer',
                  }}
                >{t.charAt(0).toUpperCase() + t.slice(1)}</div>
              ))}
            </div>
            <button className="cap-go" onClick={handleCapture}>
              <span className="cap-go-icon">arrow_upward</span>
            </button>
          </div>
        </div>
      </div>
      </>
      )
}
