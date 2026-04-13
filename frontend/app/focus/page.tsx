'use client'
import { useState, useEffect, useRef } from 'react'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const MODES = [
  { key: 'pomodoro', label: 'Pomodoro', mins: 25 },
  { key: 'deep', label: 'Deep Work', mins: 50 },
  { key: 'short', label: 'Short', mins: 5 },
]

const QUOTES = [
  '"Deep work is the ability to master hard things quickly."',
  '"One task. Full attention. Right now."',
  '"Clarity comes from engagement, not thought."',
  '"The ability to focus is a competitive advantage."',
]

const RING_R = 106
const RING_CIRC = 2 * Math.PI * RING_R

function Chip({ text }: { text: string }) {
  return (
    <span style={{
      background: 'rgba(255,255,255,0.72)',
      backdropFilter: 'blur(14px)',
      border: '1px solid rgba(255,255,255,0.88)',
      borderRadius: '12px',
      padding: '6px 14px',
      fontFamily: "'JetBrains Mono',monospace",
      fontSize: '10px',
      color: '#4A7A9B',
      boxShadow: '0 2px 8px rgba(58,120,180,0.07)',
      whiteSpace: 'nowrap' as const,
    }}>
      {text}
    </span>
  )
}

export default function FocusPage() {
  const [modeIdx, setModeIdx] = useState(0)
  const [taskIdx, setTaskIdx] = useState(0)
  const [session, setSession] = useState(1)
  const [secsLeft, setSecsLeft] = useState(MODES[0].mins * 60)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [focSecs, setFocSecs] = useState(80 * 60)
  const [milestone, setMilestone] = useState(false)
  const [quote, setQuote] = useState(QUOTES[0])
  const [tasks, setTasks] = useState<any[]>([])
  const [tasksLoading, setTasksLoading] = useState(true)
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load random quote on mount
  useEffect(() => {
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)])
  }, [])

  // Load active tasks from backend
  useEffect(() => {
    const loadTasks = async () => {
      try {
        setTasksLoading(true)
        const response = await fetch(`${API_BASE}/api/tasks`)
        if (!response.ok) {
          setTasks([])
          return
        }
        const data = await response.json()
        // Filter to incomplete tasks only
        const rows = Array.isArray(data) ? data : []
        const activeTasks = rows.filter((t: any) => !t.completed && !t.deleted_at)
        setTasks(activeTasks)
        // Reset task index if out of bounds
        if (activeTasks.length > 0 && taskIdx >= activeTasks.length) {
          setTaskIdx(0)
        }
      } catch (error) {
        console.error('Failed to load tasks:', error)
        setTasks([])
      } finally {
        setTasksLoading(false)
      }
    }
    loadTasks()
  }, [])

  const totalSecs = MODES[modeIdx].mins * 60
  const ringOffset = RING_CIRC * (secsLeft / totalSecs)
  const mm = String(Math.floor(secsLeft / 60)).padStart(2, '0')
  const ss = String(secsLeft % 60).padStart(2, '0')
  const fh = Math.floor(focSecs / 3600)
  const fm = Math.floor((focSecs % 3600) / 60)

  const getEstFinish = () => {
    const t = new Date()
    t.setSeconds(t.getSeconds() + secsLeft)
    return t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  // Save focus session when timer completes
  const saveFocusSession = async () => {
    const task = tasks[taskIdx]
    if (!task) return

    try {
      await fetch(`${API_BASE}/api/focus/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task_id: task.id,
          planned_duration: MODES[modeIdx].mins,
          mode: MODES[modeIdx].key === 'deep' ? 'deep_work' : MODES[modeIdx].key,
          intention: task.title || 'Focus session',
        })
      })
    } catch (error) {
      console.error('Failed to save focus session:', error)
    }
  }

  useEffect(() => {
    if (running && !done) {
      ticker.current = setInterval(() => {
        setSecsLeft(prev => {
          if (prev <= 1) {
            clearInterval(ticker.current!)
            setRunning(false)
            setDone(true)
            // Save the session when timer reaches zero
            saveFocusSession()
            return 0
          }
          setFocSecs(f => f + 1)
          return prev - 1
        })
      }, 1000)
    } else {
      if (ticker.current) clearInterval(ticker.current)
    }
    return () => { if (ticker.current) clearInterval(ticker.current) }
  }, [running, done])

  const handlePlayPause = () => {
    if (done) {
      // reset for next session
      setDone(false)
      setSecsLeft(totalSecs)
      setSession(s => Math.min(s + 1, 4))
    } else {
      setRunning(r => !r)
    }
  }

  const handleSkip = () => {
    if (session < 4) {
      setSession(s => s + 1)
      setSecsLeft(totalSecs)
      setRunning(false)
      setDone(false)
    }
  }

  const switchMode = (i: number) => {
    setModeIdx(i)
    setSecsLeft(MODES[i].mins * 60)
    setRunning(false)
    setDone(false)
  }

  const task = tasks[taskIdx]

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg,#5BBDE0 0%,#7ECFEE 28%,#B4E4F7 58%,#DCF2FB 80%,#EEF8FF 100%)',
      backgroundAttachment: 'fixed',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: "'Plus Jakarta Sans',sans-serif",
    }}>

      {/* fonts + keyframes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200');
        @keyframes focus-pulse {
          0%   { transform:scale(1);    opacity:0.5; }
          100% { transform:scale(1.22); opacity:0;   }
        }
      `}</style>

      {/* ── CLOUDS ── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        {[
          { top: '8%', left: '6%', w: '220px', h: '88px', op: 0.42 },
          { top: '32%', right: '5%', w: '280px', h: '100px', op: 0.30 },
          { top: '56%', left: '18%', w: '180px', h: '72px', op: 0.46 },
        ].map((c, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: c.top, left: c.left, right: c.right,
            width: c.w, height: c.h,
            background: `rgba(255,255,255,${c.op})`,
            filter: 'blur(44px)', borderRadius: '50%',
          }} />
        ))}
        {/* sun */}
        <div style={{
          position: 'absolute', top: '-80px', right: '-80px',
          width: '360px', height: '360px',
          background: 'radial-gradient(circle,rgba(255,220,80,0.16),transparent 65%)',
          borderRadius: '50%',
        }} />
      </div>

      {/* ── HILLS ── */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: '130px', zIndex: 0, pointerEvents: 'none' }}>
        <svg viewBox="0 0 1440 130" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
          <path d="M0,130 Q120,44 280,72 Q440,98 560,32 Q680,-8 820,48 Q940,84 1100,22 Q1260,-18 1440,52 L1440,130 Z" fill="rgba(62,139,40,0.32)" />
          <path d="M0,130 Q160,58 340,82 Q520,102 660,48 Q780,12 920,62 Q1060,98 1200,42 Q1330,2 1440,58 L1440,130 Z" fill="rgba(77,172,50,0.48)" />
          <path d="M0,130 Q200,74 400,92 Q560,108 700,68 Q840,32 980,78 Q1120,108 1280,62 Q1380,32 1440,72 L1440,130 Z" fill="rgba(93,190,66,0.76)" />
          <rect x="0" y="115" width="1440" height="15" fill="rgba(62,139,40,0.58)" />
          <ellipse cx="310" cy="74" rx="16" ry="11" fill="rgba(46,120,28,0.44)" />
          <ellipse cx="720" cy="58" rx="20" ry="13" fill="rgba(46,120,28,0.44)" />
          <ellipse cx="1050" cy="68" rx="14" ry="10" fill="rgba(46,120,28,0.44)" />
        </svg>
        <div style={{
          position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
          width: '500px', height: '150px',
          background: 'rgba(93,190,66,0.1)', filter: 'blur(72px)', borderRadius: '50%',
        }} />
      </div>

      {/* ══ TOP NAV ══════════════════════════════ */}
      <nav style={{
        width: '100%', maxWidth: '580px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '28px 32px 0',
        position: 'relative', zIndex: 10,
      }}>
        <a href="/" style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.88)', borderRadius: '999px',
          padding: '7px 16px', color: '#2A5272',
          fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: '13px', fontWeight: 600,
          textDecoration: 'none',
          boxShadow: '0 2px 10px rgba(58,120,180,0.1)',
        }}>
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px', lineHeight: 1 }}>arrow_back</span>
          Exit Focus
        </a>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {/* mode switcher */}
          <div style={{
            display: 'flex', gap: '3px',
            background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255,255,255,0.88)', borderRadius: '999px', padding: '3px',
          }}>
            {MODES.map((m, i) => (
              <button key={m.key} onClick={() => switchMode(i)} style={{
                padding: '5px 12px', borderRadius: '999px', border: 'none',
                fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
                letterSpacing: '0.5px', textTransform: 'uppercase' as const,
                cursor: 'pointer',
                background: modeIdx === i ? 'linear-gradient(135deg,#7AD660,#5DBE42)' : 'transparent',
                color: modeIdx === i ? 'white' : '#4A7A9B',
                fontWeight: modeIdx === i ? 700 : 500,
                boxShadow: modeIdx === i ? '0 2px 8px rgba(93,190,66,0.28)' : 'none',
                transition: 'all 0.14s ease',
              }}>{m.label}</button>
            ))}
          </div>

          {/* session label */}
          <div style={{
            background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255,255,255,0.88)', borderRadius: '999px',
            padding: '6px 14px',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
            color: '#4A7A9B', letterSpacing: '1.5px', textTransform: 'uppercase' as const,
          }}>
            {session} / 4
          </div>
        </div>
      </nav>

      {/* ══ CENTRE HUB ══════════════════════════ */}
      <main style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        zIndex: 10, width: '100%', maxWidth: '460px',
        padding: '28px 24px 0', gap: '24px',
      }}>

        {/* ── RING ── */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

          {/* pulse while running */}
          {running && (
            <div style={{
              position: 'absolute', width: '258px', height: '258px', borderRadius: '50%',
              border: '2px solid rgba(93,190,66,0.22)',
              animation: 'focus-pulse 2.2s ease-out infinite',
            }} />
          )}

          <svg width="240" height="240" style={{
            filter: `drop-shadow(0 0 ${done ? '22px' : '10px'} ${done ? 'rgba(93,190,66,0.42)' : 'rgba(91,189,224,0.28)'})`,
            overflow: 'visible',
          }}>
            <defs>
              <linearGradient id="rg2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={done ? '#7AD660' : '#5BBDE0'} />
                <stop offset="100%" stopColor={done ? '#5DBE42' : '#3A9FD4'} />
              </linearGradient>
            </defs>
            {/* track */}
            <circle cx="120" cy="120" r={RING_R}
              fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="8" />
            {/* arc */}
            <circle cx="120" cy="120" r={RING_R}
              fill="none" stroke="url(#rg2)" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={RING_CIRC}
              strokeDashoffset={ringOffset}
              style={{
                transform: 'rotate(-90deg)',
                transformOrigin: '50% 50%',
                transition: 'stroke-dashoffset 0.55s ease',
              }}
            />
            {/* session dots */}
            {[0, 1, 2, 3].map(i => {
              const ang = (i / 4) * 2 * Math.PI - Math.PI / 2
              return (
                <circle key={i}
                  cx={120 + (RING_R + 20) * Math.cos(ang)}
                  cy={120 + (RING_R + 20) * Math.sin(ang)}
                  r="5"
                  fill={i < session ? '#5DBE42' : 'rgba(255,255,255,0.42)'}
                  style={{ transition: 'fill 0.35s ease' }}
                />
              )
            })}
          </svg>

          {/* timer text */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '4px',
          }}>
            {done ? (
              <>
                <span style={{ fontSize: '44px', lineHeight: 1 }}>🎉</span>
                <span style={{
                  fontFamily: "'JetBrains Mono',monospace", fontSize: '10px',
                  color: '#5DBE42', letterSpacing: '2px', textTransform: 'uppercase' as const,
                  marginTop: '4px',
                }}>Complete!</span>
              </>
            ) : (
              <>
                <span style={{
                  fontFamily: "'Bricolage Grotesque',sans-serif",
                  fontSize: '54px', fontWeight: 800, letterSpacing: '-2px', lineHeight: 1,
                  color: '#1A3A52',
                }}>
                  {mm}:{ss}
                </span>
                <span style={{
                  fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
                  color: '#7AAAC8', letterSpacing: '2px', textTransform: 'uppercase' as const,
                }}>
                  {running ? MODES[modeIdx].label : 'Paused'}
                </span>
              </>
            )}
          </div>
        </div>

        {/* ── TASK INFO ── */}
        <div style={{ width: '100%', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>

          {/* task switcher dots */}
          <div style={{ display: 'flex', gap: '6px' }}>
            {tasks.length > 0 ? (
              tasks.map((_, i) => (
                <button key={i} onClick={() => setTaskIdx(i)} style={{
                  width: '7px', height: '7px', borderRadius: '50%', border: 'none',
                  background: taskIdx === i ? '#3A9FD4' : 'rgba(58,159,212,0.26)',
                  cursor: 'pointer',
                  transform: taskIdx === i ? 'scale(1.35)' : 'scale(1)',
                  transition: 'all 0.15s ease',
                }} />
              ))
            ) : (
              <div style={{
                fontSize: '12px',
                color: 'rgba(58,159,212,0.6)',
                fontFamily: "'JetBrains Mono',monospace",
              }}>No active tasks</div>
            )}
          </div>

          {/* title */}
          <div style={{
            fontFamily: "'Bricolage Grotesque',sans-serif",
            fontSize: '20px', fontWeight: 800, color: '#1A3A52',
          }}>
            {task?.title || 'Select a task'}
          </div>

          {/* goal pill */}
          {task?.goal && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            background: 'rgba(155,111,212,0.1)',
            border: '1px solid rgba(155,111,212,0.22)',
            borderRadius: '999px', padding: '4px 12px',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
            color: '#9B6FD4', fontWeight: 700, letterSpacing: '0.5px',
          }}>
            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '11px', lineHeight: 1 }}>flag</span>
            {task.goal}
          </div>
          )}

          {/* goal progress */}
          {task?.goal && (
          <div style={{ width: '100%', padding: '0 16px' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              fontFamily: "'JetBrains Mono',monospace", fontSize: '9px',
              color: '#7AAAC8', textTransform: 'uppercase' as const, letterSpacing: '1px',
              marginBottom: '6px',
            }}>
              <span>Goal Progress</span>
              <span style={{ color: '#9B6FD4', fontWeight: 700 }}>{task.goalPct}%</span>
            </div>
            <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.38)', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: '3px',
                width: `${task.goalPct}%`,
                background: 'linear-gradient(90deg,#C4A4F8,#9B6FD4)',
                transition: 'width 0.8s ease',
              }} />
            </div>
          </div>
          )}
        </div>

        {/* ── CONTROLS ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* skip */}
          <button onClick={handleSkip} style={{
            padding: '9px 22px', borderRadius: '999px',
            background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255,255,255,0.88)',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '10px',
            letterSpacing: '1.5px', textTransform: 'uppercase' as const,
            color: '#4A7A9B', cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(58,120,180,0.08)',
            transition: 'all 0.14s ease',
          }}>
            Skip
          </button>

          {/* main play/pause */}
          <button
            onClick={handlePlayPause}
            style={{
              width: '72px', height: '72px', borderRadius: '50%', border: 'none',
              background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 8px 28px rgba(93,190,66,0.36),inset 0 1px 0 rgba(255,255,255,0.28)',
              transition: 'all 0.18s cubic-bezier(0.34,1.56,0.64,1)',
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <span style={{
              fontFamily: 'Material Symbols Rounded', fontSize: '32px',
              color: 'white', lineHeight: 1,
              fontVariationSettings: "'FILL' 1",
            }}>
              {done ? 'refresh' : running ? 'pause' : 'play_arrow'}
            </span>
          </button>

          {/* end */}
          <a href="/" style={{
            padding: '9px 22px', borderRadius: '999px',
            background: 'rgba(232,64,64,0.08)',
            border: '1px solid rgba(232,64,64,0.18)',
            fontFamily: "'JetBrains Mono',monospace", fontSize: '10px',
            letterSpacing: '1.5px', textTransform: 'uppercase' as const,
            color: '#E84040', cursor: 'pointer', textDecoration: 'none',
            transition: 'all 0.14s ease',
          }}>
            End
          </a>
        </div>

        {/* stats chips */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Chip text={`Session ${session} of 4`} />
          <Chip text={`Finish by ${getEstFinish()}`} />
          <Chip text={`Today ${fh}h ${fm}m`} />
        </div>

        {/* milestone */}
        <button
          onClick={() => setMilestone(m => !m)}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            background: milestone ? 'rgba(93,190,66,0.12)' : 'rgba(255,255,255,0.68)',
            backdropFilter: 'blur(16px)',
            border: milestone
              ? '1px solid rgba(93,190,66,0.3)'
              : '1px solid rgba(255,255,255,0.88)',
            borderRadius: '999px', padding: '8px 20px',
            fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: '12px', fontWeight: 600,
            color: milestone ? '#3E8B28' : '#4A7A9B',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(58,120,180,0.07)',
            transition: 'all 0.18s ease',
          }}
        >
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px', lineHeight: 1 }}>
            {milestone ? 'check_circle' : 'emoji_events'}
          </span>
          {milestone ? 'Milestone logged ✓' : 'Log a milestone'}
        </button>

      </main>

      {/* ── QUOTE ── */}
      <footer style={{
        padding: '24px 24px 140px', textAlign: 'center',
        position: 'relative', zIndex: 10,
      }}>
        <p style={{
          fontFamily: "'Plus Jakarta Sans',sans-serif", fontStyle: 'italic',
          fontSize: '13px', color: 'rgba(42,82,114,0.4)',
          maxWidth: '300px', margin: '0 auto', lineHeight: 1.65,
        }}>
          {quote}
        </p>
      </footer>

    </div>
  )
}
