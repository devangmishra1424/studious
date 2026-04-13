'use client'
import { useState, useRef, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
type Mode = 'manager' | 'companion'
type MsgType = 'text' | 'action' | 'thinking'

interface ActionData {
  icon: string
  color: string
  label: string
}

interface Msg {
  id: number
  role: 'ai' | 'user'
  type: MsgType
  text: string
  action?: ActionData
  ts: string
}

interface Chat {
  id: number
  title: string
  ts: string
  active: boolean
}

// ─────────────────────────────────────────────
// PERSONALITY RESPONSES
// ─────────────────────────────────────────────
type ResponseSet = Record<string, Msg[]>

function makeMsg(text: string, action?: ActionData): Msg {
  return { id: 0, role: 'ai', type: action ? 'action' : 'text', text, action, ts: '' }
}

const MANAGER: ResponseSet = {
  'plan my day': [
    makeMsg("Readiness 72 — workable. You've got 4 tasks due, a 2pm meeting and no prep for it. I'm fixing the obvious problems first."),
    makeMsg('Blocked 9–11am for deep work', { icon: 'calendar_today', color: '#3A9FD4', label: 'Deep work blocked · 9–11am' }),
    makeMsg('Moved PR review to Friday', { icon: 'swap_horiz', color: '#5DBE42', label: 'PR review → Friday' }),
    makeMsg("Two hours protected before anything touches you. Don't open Slack until 11."),
  ],
  "what's urgent?": [
    makeMsg("Three things actually matter today. Q3 report — hard deadline 4pm, no movement. NyayaSetu push before the internship window closes. And your reading streak breaks tonight if you don't open a book. Everything else is noise you can handle tomorrow."),
  ],
  'focus now': [
    makeMsg("Good. Your last three sessions averaged 2.1h. You can beat that. Clearing notifications now."),
    makeMsg('Notifications silenced · 90 min', { icon: 'notifications_off', color: '#9B6FD4', label: 'Notifications silenced · 90 min' }),
    makeMsg("Close the tabs you know you shouldn't have open. I'll handle anything urgent that comes in."),
  ],
  'how am i doing?': [
    makeMsg("Solid week, not your best. Focus is up 12% — good. Habits at 78%, reading is the weak link, missed 3 days. ML goal is 12 days ahead of pace which is the real win. One flag though: social score at 40 and dropping. Last time it looked like this you had a rough stretch after. Worth noticing."),
  ],
}

const COMPANION: ResponseSet = {
  'plan my day': [
    makeMsg("Before we plan — how are you actually feeling? Your readiness is 72 which is fine, but you logged 'low energy' in your diary yesterday. We can keep today lighter if you need it."),
  ],
  "what's urgent?": [
    makeMsg("Q3 report at 4pm is the only real deadline. Everything else can slide. More importantly — you've been running hard for 8 days straight. Maybe today doesn't need to be a sprint."),
  ],
  'focus now': [
    makeMsg("Before you dive in — 60 seconds. What's the one thing that actually matters in this session? Name it, then start. I'll handle the noise."),
  ],
  'how am i doing?': [
    makeMsg("More than you're giving yourself credit for. 14-day streak, a goal ahead of schedule, two projects shipped this month. The reading dip is small. Social score at 40 is the thing I'd actually sit with — not as a failure, just a signal. When did you last call someone just to talk?"),
  ],
}

const FALLBACKS = [
  "On it.",
  "Done. Anything else while I'm here?",
  "Good question — pulling from your data.",
  "I can do that. Want me to check for conflicts first?",
  "Noted. You'll thank me later.",
  "Sure. Though we should probably look at the bigger picture here too.",
  "Already ahead of you.",
  "Third time this week you've asked about this. Let's make it a rule, not a question.",
]

function getResponse(text: string, mode: Mode): Msg[] {
  const key = text.toLowerCase().trim()
  const bank = mode === 'manager' ? MANAGER : COMPANION
  if (bank[key]) return bank[key]
  return [makeMsg(FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)])]
}

function ts() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

// ─────────────────────────────────────────────
// STATIC DATA
// ─────────────────────────────────────────────
const INIT_CHATS: Chat[] = [
  { id: 1, title: 'Q3 report deep work block',   ts: '10:45 AM',  active: true  },
  { id: 2, title: 'Weekly sprint review',         ts: 'Yesterday', active: false },
  { id: 3, title: 'NyayaSetu pipeline review',    ts: 'Oct 24',    active: false },
  { id: 4, title: 'Morning plan Monday',          ts: 'Oct 23',    active: false },
]

const INIT_MSGS: Msg[] = [
  { id: 1, role: 'ai', type: 'text', ts: '10:42 AM',
    text: "Morning. Readiness 72, four tasks due today, Wednesday is stacked. Want me to clear the decks now or wait until you've had coffee?" },
]

const TOOLS = [
  { name: 'Calendar', on: true  },
  { name: 'Tasks',    on: true  },
  { name: 'Habits',   on: true  },
  { name: 'Goals',    on: true  },
  { name: 'Diary',    on: false },
  { name: 'Finance',  on: false },
]

const ACTIONS = [
  { label: 'Blocked 10am–12pm deep work', ts: '10:15 AM', color: '#3A9FD4' },
  { label: 'PR review moved to Friday',   ts: '09:42 AM', color: '#5DBE42' },
  { label: 'Notifications off · 90 min',  ts: '08:30 AM', color: '#9B6FD4' },
]

const QUICK = ["Plan my day", "What's urgent?", "Focus now", "How am I doing?"]

// ─────────────────────────────────────────────
// SMALL COMPONENTS
// ─────────────────────────────────────────────
function AiDot() {
  return (
    <div style={{
      width: 28, height: 28, borderRadius: 9, flexShrink: 0,
      background: 'linear-gradient(135deg,#B07AE8,#5BBDE0)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 2px 10px rgba(155,111,212,0.3)', marginTop: 2,
    }}>
      <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 15,
        color: 'white', fontVariationSettings: "'FILL' 1", lineHeight: 1 }}>
        auto_awesome
      </span>
    </div>
  )
}

function Bubble({ msg, onUndo }: { msg: Msg; onUndo?: () => void }) {
  // Typing indicator
  if (msg.type === 'thinking') return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <AiDot />
      <div style={{
        background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(20px)',
        border: '1px solid rgba(155,111,212,0.15)',
        borderRadius: '4px 16px 16px 16px',
        padding: '12px 16px', display: 'flex', gap: 5, alignItems: 'center',
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'rgba(155,111,212,0.45)',
            animation: `dot-bounce 1.2s ease-in-out ${i * 0.18}s infinite`,
          }} />
        ))}
      </div>
    </div>
  )

  // User message
  if (msg.role === 'user') return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
      <div style={{
        maxWidth: '68%',
        background: 'linear-gradient(135deg,#5BBDE0,#3A9FD4)',
        borderRadius: '16px 4px 16px 16px',
        padding: '11px 16px',
        boxShadow: '0 4px 16px rgba(58,159,212,0.22)',
      }}>
        <span style={{ fontFamily: 'var(--f-body)', fontSize: 13, color: 'white', lineHeight: 1.65 }}>
          {msg.text}
        </span>
      </div>
      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)' }}>{msg.ts}</span>
    </div>
  )

  // Action card
  if (msg.type === 'action' && msg.action) {
    const a = msg.action
    return (
      <div style={{ paddingLeft: 38 }}>
        <div style={{
          background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(20px)',
          border: `1px solid ${a.color}20`,
          borderLeft: `3px solid ${a.color}`,
          borderRadius: 12, padding: '11px 14px',
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', gap: 12,
          boxShadow: `0 3px 12px ${a.color}14`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 17,
              color: a.color, lineHeight: 1 }}>{a.icon}</span>
            <span style={{ fontFamily: 'var(--f-body)', fontSize: 12,
              fontWeight: 600, color: 'var(--ink-0)' }}>{a.label}</span>
            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 14,
              color: '#5DBE42', lineHeight: 1 }}>check_circle</span>
          </div>
          {onUndo && (
            <button onClick={onUndo} style={{
              fontFamily: 'var(--f-mono)', fontSize: 9, color: a.color,
              background: 'none', border: `1px solid ${a.color}30`,
              borderRadius: 6, padding: '2px 8px', cursor: 'pointer',
              fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px',
              transition: 'all 0.12s',
            }}>Undo</button>
          )}
        </div>
      </div>
    )
  }

  // AI text
  return (
    <div style={{ display: 'flex', gap: 10, maxWidth: '76%' }}>
      <AiDot />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{
          background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(155,111,212,0.12)',
          borderRadius: '4px 16px 16px 16px',
          padding: '12px 16px',
          boxShadow: '0 3px 14px rgba(58,120,180,0.07)',
        }}>
          <span style={{ fontFamily: 'var(--f-body)', fontStyle: 'italic',
            fontSize: 13, color: 'var(--ink-0)', lineHeight: 1.72 }}>
            "{msg.text}"
          </span>
        </div>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8,
          color: 'var(--ink-4)', paddingLeft: 2 }}>{msg.ts}</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
export default function AIPage() {
  const [mode,     setMode]    = useState<Mode>('manager')
  const [msgs,     setMsgs]    = useState<Msg[]>(INIT_MSGS)
  const [input,    setInput]   = useState('')
  const [thinking, setThink]   = useState(false)
  const [chats,    setChats]   = useState(INIT_CHATS)
  const [tools,    setTools]   = useState(TOOLS)
  const [actions,  setActions] = useState(ACTIONS)
  const bottomRef = useRef<HTMLDivElement>(null)
  const idRef     = useRef(200)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, thinking])

  function send(text: string) {
    if (!text.trim() || thinking) return
    const userMsg: Msg = {
      id: ++idRef.current, role: 'user', type: 'text', text, ts: ts(),
    }
    setMsgs(p => [...p, userMsg])
    setInput('')
    setThink(true)

    setTimeout(() => {
      setThink(false)
      const responses = getResponse(text, mode)
      let off = 0
      responses.forEach(r => {
        setTimeout(() => {
          setMsgs(p => [...p, { ...r, id: ++idRef.current, ts: ts() }])
        }, off)
        off += r.type === 'action' ? 280 : 420
      })
    }, 700 + Math.random() * 500)
  }

  function switchMode(m: Mode) {
    setMode(m)
    const g = m === 'manager'
      ? "Manager mode. No fluff — what do you need?"
      : "Companion mode. Less boss energy. What's on your mind?"
    setMsgs(p => [...p, { id: ++idRef.current, role: 'ai', type: 'text', text: g, ts: ts() }])
  }

  function newChat() {
    const id = Date.now()
    setChats(p => [
      { id, title: 'New conversation', ts: 'Just now', active: true },
      ...p.map(c => ({ ...c, active: false })),
    ])
    setMsgs([{
      id: ++idRef.current, role: 'ai', type: 'text', ts: ts(),
      text: mode === 'manager' ? "New chat. What are we solving?" : "Hey. What's going on?",
    }])
  }

  // Snapshot ring
  const RR = 22, RC = 2 * Math.PI * RR, readiness = 72

  return (
    <>
      <style>{`
        @keyframes dot-bounce {
          0%,60%,100% { transform:translateY(0) }
          30%          { transform:translateY(-5px) }
        }
        @keyframes msg-in {
          from { opacity:0; transform:translateY(6px) }
          to   { opacity:1; transform:translateY(0) }
        }
        .msg-in { animation: msg-in 0.22s ease-out; }
        .no-scroll::-webkit-scrollbar { display:none }
        .no-scroll { -ms-overflow-style:none; scrollbar-width:none }
        .thin-scroll::-webkit-scrollbar { width:3px }
        .thin-scroll::-webkit-scrollbar-thumb { background:rgba(91,189,224,0.25); border-radius:2px }
      `}</style>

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

        <div className="main" style={{ overflow: 'hidden' }}>

          {/* Full-height three-column layout */}
          <div style={{
            display: 'flex', gap: 10,
            height: 'calc(100vh - 0px)',
            padding: '14px 14px 14px 14px',
            boxSizing: 'border-box',
          }}>

            {/* ── LEFT: History + Mode ─────────────── */}
            <div style={{
              width: 200, flexShrink: 0,
              background: 'rgba(255,255,255,0.75)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.92)',
              borderRadius: 20,
              display: 'flex', flexDirection: 'column',
              overflow: 'hidden',
            }}>
              {/* Top */}
              <div style={{ padding: '18px 14px 12px' }}>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 15,
                  fontWeight: 800, color: 'var(--ink-0)', marginBottom: 14 }}>
                  AI Manager
                </div>

                {/* Mode pills */}
                <div style={{
                  background: 'rgba(255,255,255,0.5)',
                  border: '1px solid rgba(255,255,255,0.8)',
                  borderRadius: 12, padding: 3,
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}>
                  {(['manager', 'companion'] as Mode[]).map(m => (
                    <button key={m} onClick={() => switchMode(m)} style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 10px', borderRadius: 9, border: 'none', cursor: 'pointer',
                      background: mode === m
                        ? m === 'manager'
                          ? 'linear-gradient(135deg,#5BBDE0,#3A9FD4)'
                          : 'linear-gradient(135deg,#C07AE8,#9B6FD4)'
                        : 'transparent',
                      color: mode === m ? 'white' : 'var(--ink-2)',
                      fontFamily: 'var(--f-body)', fontSize: 12, fontWeight: 600,
                      transition: 'all 0.15s ease',
                      boxShadow: mode === m ? '0 3px 10px rgba(58,120,180,0.18)' : 'none',
                    }}>
                      <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 15, lineHeight: 1 }}>
                        {m === 'manager' ? 'psychology' : 'sentiment_satisfied'}
                      </span>
                      {m === 'manager' ? 'Manager' : 'Companion'}
                    </button>
                  ))}
                </div>
              </div>

              {/* History */}
              <div style={{ padding: '0 14px 8px' }}>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)',
                  textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 8 }}>
                  History
                </div>
              </div>

              <div className="thin-scroll" style={{ flex: 1, overflowY: 'auto', padding: '0 10px' }}>
                {chats.map(c => (
                  <div key={c.id}
                    onClick={() => setChats(p => p.map(x => ({ ...x, active: x.id === c.id })))}
                    style={{
                      padding: '9px 10px', borderRadius: 10, cursor: 'pointer',
                      borderLeft: `3px solid ${c.active ? 'var(--grass)' : 'transparent'}`,
                      background: c.active ? 'rgba(255,255,255,0.85)' : 'transparent',
                      marginBottom: 2, transition: 'all 0.14s ease',
                    }}>
                    <div style={{ fontFamily: 'var(--f-body)', fontSize: 11,
                      fontWeight: c.active ? 700 : 500,
                      color: c.active ? 'var(--ink-0)' : 'var(--ink-2)',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      marginBottom: 2 }}>
                      {c.title}
                    </div>
                    <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)' }}>
                      {c.ts}
                    </div>
                  </div>
                ))}
              </div>

              {/* New chat */}
              <div style={{ padding: '10px 10px 14px' }}>
                <button onClick={newChat} style={{
                  width: '100%', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: 6, padding: '9px',
                  borderRadius: 12, border: '1.5px dashed rgba(91,189,224,0.3)',
                  background: 'transparent', cursor: 'pointer',
                  fontFamily: 'var(--f-body)', fontSize: 12, fontWeight: 600,
                  color: 'var(--blue)', transition: 'all 0.14s ease',
                }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement
                    el.style.background = 'rgba(58,159,212,0.08)'
                    el.style.borderColor = 'var(--blue)'
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement
                    el.style.background = 'transparent'
                    el.style.borderColor = 'rgba(91,189,224,0.3)'
                  }}
                >
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 15 }}>add</span>
                  New Chat
                </button>
              </div>
            </div>

            {/* ── CENTER: Chat ─────────────────────── */}
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              background: 'rgba(255,255,255,0.65)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.92)',
              borderRadius: 20, overflow: 'hidden',
            }}>

              {/* Header */}
              <div style={{
                padding: '14px 20px',
                background: 'rgba(255,255,255,0.55)',
                borderBottom: '1px solid rgba(91,189,224,0.1)',
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {/* Avatar */}
                  <div style={{ position: 'relative', width: 40, height: 40, flexShrink: 0 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 13,
                      background: 'linear-gradient(135deg,#C07AE8,#5BBDE0)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 4px 14px rgba(155,111,212,0.28)',
                    }}>
                      <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 22,
                        color: 'white', fontVariationSettings: "'FILL' 1", lineHeight: 1 }}>
                        auto_awesome
                      </span>
                    </div>
                    <div style={{
                      position: 'absolute', bottom: -1, right: -1,
                      width: 11, height: 11, borderRadius: '50%',
                      background: '#5DBE42', border: '2px solid white',
                      boxShadow: '0 0 6px rgba(93,190,66,0.5)',
                    }} />
                  </div>

                  <div>
                    <div style={{ fontFamily: 'var(--f-display)', fontSize: 15,
                      fontWeight: 800, color: 'var(--ink-0)', marginBottom: 2 }}>
                      Studious AI
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: mode === 'manager' ? 'var(--blue)' : 'var(--purple)',
                      }} />
                      <span style={{
                        fontFamily: 'var(--f-mono)', fontSize: 9,
                        color: mode === 'manager' ? 'var(--blue)' : 'var(--purple)',
                        textTransform: 'uppercase', letterSpacing: '0.5px',
                      }}>
                        {mode === 'manager' ? 'Manager Mode' : 'Companion Mode'}
                      </span>
                      {thinking && (
                        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9,
                          color: 'var(--ink-3)' }}>· thinking</span>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  {['search', 'more_vert'].map(ic => (
                    <div key={ic} style={{
                      width: 32, height: 32, borderRadius: 9,
                      background: 'rgba(255,255,255,0.7)',
                      border: '1px solid rgba(255,255,255,0.9)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', color: 'var(--ink-3)',
                    }}>
                      <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 17 }}>{ic}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Messages */}
              <div className="thin-scroll" style={{
                flex: 1, overflowY: 'auto',
                padding: '20px 22px',
                display: 'flex', flexDirection: 'column', gap: 14,
              }}>
                {msgs.map(msg => (
                  <div key={msg.id} className="msg-in">
                    <Bubble
                      msg={msg}
                      onUndo={msg.type === 'action' ? () =>
                        setMsgs(p => p.filter(m => m.id !== msg.id)) : undefined}
                    />
                  </div>
                ))}
                {thinking && (
                  <div className="msg-in">
                    <Bubble msg={{ id: -1, role: 'ai', type: 'thinking', text: '', ts: '' }} />
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Bottom: quick chips + input */}
              <div style={{
                padding: '10px 16px 14px',
                borderTop: '1px solid rgba(91,189,224,0.08)',
                background: 'rgba(255,255,255,0.4)',
              }}>
                {/* Quick chips */}
                <div className="no-scroll" style={{
                  display: 'flex', gap: 6, marginBottom: 10, overflowX: 'auto',
                }}>
                  {QUICK.map(q => (
                    <button key={q} onClick={() => send(q)} style={{
                      padding: '5px 13px', borderRadius: 999, border: 'none', cursor: 'pointer',
                      background: 'rgba(255,255,255,0.8)',
                      border: '1px solid rgba(255,255,255,0.95)',
                      fontFamily: 'var(--f-body)', fontSize: 11, fontWeight: 600,
                      color: 'var(--ink-1)', whiteSpace: 'nowrap',
                      boxShadow: '0 2px 8px rgba(58,120,180,0.07)',
                      transition: 'all 0.13s ease',
                    }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLElement).style.background = 'white'
                        ;(e.currentTarget as HTMLElement).style.boxShadow = '0 3px 12px rgba(58,120,180,0.12)'
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.8)'
                        ;(e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(58,120,180,0.07)'
                      }}
                    >{q}</button>
                  ))}
                </div>

                {/* Input bar */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.98)',
                  borderRadius: 14, padding: '8px 8px 8px 14px',
                  boxShadow: '0 4px 18px rgba(58,120,180,0.1)',
                }}>
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 18,
                    color: 'var(--ink-4)', lineHeight: 1, flexShrink: 0, cursor: 'pointer' }}>
                    mic
                  </span>
                  <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && send(input)}
                    placeholder={mode === 'manager' ? 'Give me an order...' : "What's on your mind..."}
                    style={{
                      flex: 1, background: 'transparent', border: 'none', outline: 'none',
                      fontFamily: 'var(--f-body)', fontSize: 13, color: 'var(--ink-0)',
                    }}
                  />
                  <button onClick={() => send(input)} disabled={thinking || !input.trim()} style={{
                    width: 34, height: 34, borderRadius: 10, border: 'none', flexShrink: 0,
                    background: input.trim()
                      ? 'linear-gradient(135deg,#7AD660,#5DBE42)'
                      : 'rgba(176,208,232,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: input.trim() ? 'pointer' : 'default',
                    boxShadow: input.trim() ? '0 3px 10px rgba(93,190,66,0.28)' : 'none',
                    transition: 'all 0.14s ease',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 17,
                      color: input.trim() ? 'white' : 'var(--ink-4)', lineHeight: 1 }}>
                      arrow_upward
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* ── RIGHT: Context ───────────────────── */}
            <div style={{
              width: 208, flexShrink: 0,
              background: 'rgba(255,255,255,0.75)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.92)',
              borderRadius: 20,
              display: 'flex', flexDirection: 'column',
              padding: '18px 14px', gap: 18, overflowY: 'auto',
            }}>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 15,
                fontWeight: 800, color: 'var(--ink-0)' }}>Context</div>

              {/* Snapshot */}
              <div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)',
                  textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 10 }}>
                  Today
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
                    <svg width="48" height="48" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx="24" cy="24" r={RR} fill="none"
                        stroke="rgba(176,208,232,0.25)" strokeWidth="5" />
                      <circle cx="24" cy="24" r={RR} fill="none"
                        stroke="#5DBE42" strokeWidth="5" strokeLinecap="round"
                        strokeDasharray={RC} strokeDashoffset={RC * (1 - readiness / 100)} />
                    </svg>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex',
                      alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontFamily: 'var(--f-display)', fontSize: 13,
                        fontWeight: 800, color: 'var(--ink-0)' }}>{readiness}</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--f-body)', fontSize: 12,
                      fontWeight: 700, color: 'var(--ink-0)' }}>Readiness</div>
                    <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9,
                      color: '#3E8B28', marginTop: 1 }}>Good to go</div>
                  </div>
                </div>

                {[
                  { k: 'Tasks due',   v: '4',      c: 'var(--ink-0)' },
                  { k: 'Habits',      v: '2 / 6',  c: 'var(--sun-warm)' },
                  { k: 'Focus today', v: '1h 20m', c: 'var(--blue)' },
                ].map(s => (
                  <div key={s.k} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '5px 0', borderBottom: '1px solid rgba(91,189,224,0.08)',
                  }}>
                    <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-3)' }}>
                      {s.k}
                    </span>
                    <span style={{ fontFamily: 'var(--f-display)', fontSize: 13,
                      fontWeight: 700, color: s.c }}>{s.v}</span>
                  </div>
                ))}
              </div>

              {/* Tools */}
              <div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)',
                  textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 10 }}>
                  Tools
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {tools.map(t => (
                    <button key={t.name}
                      onClick={() => setTools(p => p.map(x => x.name === t.name ? { ...x, on: !x.on } : x))}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 4,
                        padding: '3px 9px', borderRadius: 999, border: 'none', cursor: 'pointer',
                        background: t.on ? 'rgba(93,190,66,0.1)' : 'rgba(176,208,232,0.12)',
                        border: t.on ? '1px solid rgba(93,190,66,0.28)' : '1px solid rgba(176,208,232,0.25)',
                        fontFamily: 'var(--f-mono)', fontSize: 9,
                        color: t.on ? '#3E8B28' : 'var(--ink-3)',
                        fontWeight: t.on ? 700 : 400,
                        transition: 'all 0.14s ease',
                      }}>
                      <div style={{
                        width: 5, height: 5, borderRadius: '50%',
                        background: t.on ? 'var(--grass)' : 'rgba(176,208,232,0.5)',
                        boxShadow: t.on ? '0 0 4px var(--grass-glow)' : 'none',
                      }} />
                      {t.name}
                    </button>
                  ))}
                </div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)', marginTop: 5 }}>
                  Tap to toggle
                </div>
              </div>

              {/* Recent actions */}
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)',
                  textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 10 }}>
                  Recent
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {actions.map((a, i) => (
                    <div key={i} style={{
                      padding: '9px 10px', borderRadius: 10,
                      background: 'rgba(255,255,255,0.6)',
                      border: `1px solid rgba(255,255,255,0.85)`,
                      borderLeft: `3px solid ${a.color}`,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between',
                        alignItems: 'flex-start', gap: 4 }}>
                        <span style={{ fontFamily: 'var(--f-body)', fontSize: 10,
                          fontWeight: 600, color: 'var(--ink-0)', lineHeight: 1.4, flex: 1 }}>
                          {a.label}
                        </span>
                        <button
                          onClick={() => setActions(p => p.filter((_, j) => j !== i))}
                          style={{ fontFamily: 'Material Symbols Rounded', fontSize: 13,
                            color: a.color, background: 'none', border: 'none',
                            cursor: 'pointer', lineHeight: 1, flexShrink: 0 }}>
                          undo
                        </button>
                      </div>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8,
                        color: 'var(--ink-4)', marginTop: 3 }}>{a.ts}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}
