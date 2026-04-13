'use client'
import { useState, useEffect, useRef } from 'react'
import Sidebar from '@/components/Sidebar'
import { motion, AnimatePresence } from 'framer-motion'
import { useSidebar } from '@/lib/sidebar-context'
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// All entries are loaded from backend

// Functional UI helpers - writing prompts for inspiration
const PROMPTS = [
  "What's the one thing that shifted today?",
  "What drained you? What energised you?",
  "What are you grateful for right now?",
  "What's one thing you'd do differently?",
  "What did you learn today?",
]

const MOODS = ['😊', '😐', '😔', '⚡', '🔥']
const MOOD_LABELS = ['Good', 'Neutral', 'Low', 'Energised', 'On fire']

// Empty mood data - will load from backend
const MOOD_DATA: number[] = []
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export default function DiaryPage() {
  const { isCollapsed } = useSidebar()
  const [entries, setEntries] = useState<any[]>([])
  const [activeId, setActiveId] = useState<string | number>('new')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState('🔥')
  const [tags, setTags] = useState('')
  const [saved, setSaved] = useState(true)
  const [saveLabel, setSaveLabel] = useState('Saved')
  const [recording, setRecording] = useState(false)
  const [promptIdx, setPromptIdx] = useState(0)
  const [showPrompt, setShowPrompt] = useState(false)
  const [showDateTravel, setShowDateTravel] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const saveTimer = useRef<any>(null)

  const nextPrompt = () => setPromptIdx(i => (i + 1) % PROMPTS.length)

  // Load entries on mount
  useEffect(() => {
    fetch(`${API_BASE}/api/diary`)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(data => {
        if (data && data.length > 0) {
          setEntries(data)
          setActiveId(data[0].id)
          setContent(data[0].content)
          setMood(data[0].mood || '🔥')
          setTags((data[0].tags || []).join(', '))
        }
      })
      .catch(err => {
        console.warn('[Diary] Failed to fetch entries:', err)
        // Page continues with empty entries
      })
  }, [])

  const activeEntry = entries.find(e => e.id === activeId) || { aiMemories: [], aiTasks: [] }
  const wc = wordCount(content)

  const handleChange = (val: string) => {
    setContent(val)
    setSaved(false)
    setSaveLabel('Saving...')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      fetch(`${API_BASE}/api/diary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          content: val, 
          mood: mood,
          tags: tags.split(',').map(t => t.trim()).filter(Boolean)
        })
      })
      .then(r => r.json())
      .then(res => {
        setSaved(true)
        setSaveLabel('Saved')
        if (res.id) {
           setEntries(prev => {
             const exists = prev.find(e => e.id === res.id);
             if (exists) return prev.map(e => e.id === res.id ? res : e);
             return [res, ...prev];
           })
        }
      })
      .catch(() => setSaveLabel('Error saving'))
    }, 1500)
  }

  const deleteEntry = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/diary/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setEntries(prev => prev.filter(e => e.id !== id))
      if (activeId === id) {
        const remaining = entries.filter(e => e.id !== id)
        if (remaining.length > 0) {
          switchEntry(remaining[0].id)
        } else {
          setActiveId('new')
          setContent('')
          setMood('🔥')
          setTags('')
        }
      }
    } catch (err) {
      console.error('Failed to delete diary entry:', err)
    }
  }

  const switchEntry = (id: string | number) => {
    setActiveId(id)
    const e = entries.find(x => x.id === id)
    if (e) {
      setContent(e.content)
      setMood(e.mood || '🔥')
      setTags((e.tags || []).join(', '))
    }
  }

  const travelToDate = (dateStr: string) => {
    setSelectedDate(dateStr)
    const entryOnDate = entries.find(e => e.created_at?.split('T')[0] === dateStr)
    if (entryOnDate) {
      switchEntry(entryOnDate.id)
    } else {
      setActiveId('new')
      setContent('')
      setMood('🔥')
      setTags('')
    }
    setShowDateTravel(false)
  }

  const maxMood = MOOD_DATA.length > 0 ? Math.max(...MOOD_DATA) : 100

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

        <div className={`main${isCollapsed ? ' collapsed' : ''}`} style={{ overflow: 'hidden' }}>
          <div style={{
            display: 'flex', gap: '14px',
            height: '100vh', padding: '24px 24px 80px 24px',
            boxSizing: 'border-box',
          }}>

            {/* ══ LEFT PANEL ══════════════════════════ */}
            <aside style={{
              width: '220px', flexShrink: 0,
              display: 'flex', flexDirection: 'column', gap: '10px',
              overflow: 'hidden',
            }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '4px 2px 8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '22px', color: 'var(--blue)' }}>auto_stories</span>
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: '22px', fontWeight: 800, color: 'var(--ink-0)' }}>My Diary</span>
                </div>
                {/* Date Travel Button */}
                <button 
                  onClick={() => setShowDateTravel(true)}
                  style={{
                    width: '32px', height: '32px', borderRadius: '10px',
                    background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.95)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'all 0.15s',
                    boxShadow: '0 2px 8px rgba(58,120,180,0.06)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'white'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.7)'}
                >
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px', color: 'var(--ink-2)' }}>calendar_month</span>
                </button>
              </div>

              {/* Entry history */}
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '2px', padding: '4px 2px' }}>
                History
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }} className="thin-scroll">
                {entries.map(e => (
                  <div
                    key={e.id}
                    onClick={() => switchEntry(e.id)}
                    style={{
                      padding: '12px 14px',
                      background: activeId === e.id ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.55)',
                      backdropFilter: 'blur(16px)',
                      border: '1px solid rgba(255,255,255,0.9)',
                      borderLeft: activeId === e.id ? '4px solid var(--grass)' : '4px solid transparent',
                      borderRadius: '14px',
                      cursor: 'pointer',
                      boxShadow: activeId === e.id ? '0 4px 16px rgba(58,120,180,0.12)' : 'none',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontFamily: 'var(--f-display)', fontSize: '12px', fontWeight: 700, color: 'var(--ink-0)' }}>
                        {new Date(e.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '13px' }}>{e.mood}</span>
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation()
                            deleteEntry(e.id)
                          }}
                          title="Delete entry"
                          style={{
                            width: '20px', height: '20px', borderRadius: '6px',
                            border: 'none', cursor: 'pointer',
                            background: 'rgba(232,64,64,0.12)', color: '#E84040',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}
                        >
                          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '14px' }}>delete</span>
                        </button>
                      </div>
                    </div>
                    <div style={{ fontFamily: 'var(--f-body)', fontSize: '11px', fontStyle: 'italic', color: 'var(--ink-2)', lineHeight: 1.4,
                      overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>
                      {e.content}
                    </div>
                  </div>
                ))}

                {/* New Entry button */}
                <button 
                  onClick={() => {
                    setActiveId('new')
                    setContent('')
                    setMood('—')
                    setTags('')
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                    padding: '10px', borderRadius: '14px',
                    background: 'transparent',
                    border: '1.5px dashed rgba(91,189,224,0.3)',
                    fontFamily: 'var(--f-body)', fontSize: '12px', fontWeight: 600,
                    color: 'var(--ink-3)', cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--grass-glow)'; e.currentTarget.style.color = 'var(--grass-dark)'; e.currentTarget.style.background = 'var(--grass-dim)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(91,189,224,0.3)'; e.currentTarget.style.color = 'var(--ink-3)'; e.currentTarget.style.background = 'transparent' }}
                >
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>add</span>
                  New Entry
                </button>
              </div>
            </aside>

            {/* ══ CENTER — EDITOR ══════════════════════ */}
            <main style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.9)',
              borderRadius: '22px',
              boxShadow: '0 8px 32px rgba(58,120,180,0.12)',
              overflow: 'hidden',
            }}>

              {/* Editor top bar */}
              <div style={{
                padding: '24px 32px 16px',
                borderBottom: '1px solid rgba(91,189,224,0.1)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
              }}>
                <div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: '26px', fontWeight: 800, color: 'var(--ink-0)', marginBottom: '4px' }}>
                    {activeId === 'new' ? 'New Journal Entry' : entries.find(e => e.id === activeId)?.date_label || 'Today'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: saved ? 'var(--grass)' : 'var(--sun)', boxShadow: saved ? '0 0 6px var(--grass-glow)' : '0 0 6px var(--sun-glow)' }}/>
                    <span style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      {saveLabel} · {wc} words
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {/* Prompt button */}
                  <button
                    onClick={() => setShowPrompt(s => !s)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '5px',
                      padding: '6px 14px', borderRadius: '999px',
                      background: showPrompt ? 'var(--blue-dim)' : 'rgba(255,255,255,0.7)',
                      border: '1px solid rgba(255,255,255,0.9)',
                      fontFamily: 'var(--f-mono)', fontSize: '9px',
                      color: showPrompt ? 'var(--blue)' : 'var(--ink-2)',
                      cursor: 'pointer', letterSpacing: '0.5px',
                    }}
                  >
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '14px' }}>lightbulb</span>
                    Prompt
                  </button>
                  <button style={{
                    width: '34px', height: '34px', borderRadius: '999px',
                    background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.9)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'var(--ink-2)',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px' }}>ios_share</span>
                  </button>
                  <button style={{
                    width: '34px', height: '34px', borderRadius: '999px',
                    background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.9)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'var(--ink-2)',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '18px' }}>more_vert</span>
                  </button>
                </div>
              </div>

              {/* Prompt banner */}
              {showPrompt && (
                <div style={{
                  margin: '0 32px',
                  marginTop: '12px',
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg,rgba(155,111,212,0.1),rgba(58,159,212,0.08))',
                  border: '1px solid rgba(155,111,212,0.2)',
                  borderRadius: '14px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span style={{ fontFamily: 'var(--f-body)', fontStyle: 'italic', fontSize: '13px', color: 'var(--ink-1)' }}>
                    {PROMPTS[promptIdx]}
                  </span>
                  <button onClick={nextPrompt} style={{
                    fontFamily: 'Material Symbols Rounded', fontSize: '18px',
                    color: 'var(--purple)', background: 'none', border: 'none', cursor: 'pointer',
                  }}>refresh</button>
                </div>
              )}

              {/* Text area */}
              <div style={{ flex: 1, padding: '16px 32px', overflow: 'hidden' }}>
                <textarea
                  value={content}
                  onChange={e => handleChange(e.target.value)}
                  placeholder="Start writing... or tap Prompt for inspiration."
                  style={{
                    width: '100%', height: '100%',
                    background: 'transparent', border: 'none', outline: 'none', resize: 'none',
                    fontFamily: 'var(--f-body)', fontStyle: 'italic',
                    fontSize: '16px', lineHeight: '1.9',
                    color: 'var(--ink-0)',
                  }}
                />
              </div>

              {/* Editor footer */}
              <div style={{
                padding: '14px 32px',
                borderTop: '1px solid rgba(91,189,224,0.1)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {/* Mood selector */}
                  <div style={{
                    display: 'flex', gap: '3px',
                    background: 'rgba(255,255,255,0.6)',
                    border: '1px solid rgba(255,255,255,0.9)',
                    borderRadius: '999px', padding: '3px',
                  }}>
                    {MOODS.map((m, i) => (
                      <button
                        key={m}
                        onClick={() => setMood(m)}
                        title={MOOD_LABELS[i]}
                        style={{
                          width: '30px', height: '30px', borderRadius: '50%',
                          border: 'none', cursor: 'pointer', fontSize: '15px',
                          background: mood === m ? 'white' : 'transparent',
                          boxShadow: mood === m ? '0 2px 8px rgba(58,120,180,0.15)' : 'none',
                          transition: 'all 0.15s ease',
                          transform: mood === m ? 'scale(1.15)' : 'scale(1)',
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  {/* Voice record */}
                  <button
                    onClick={() => setRecording(r => !r)}
                    style={{
                      width: '36px', height: '36px', borderRadius: '50%',
                      border: 'none', cursor: 'pointer',
                      background: recording ? '#E84040' : 'rgba(232,64,64,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: recording ? '0 0 12px rgba(232,64,64,0.4)' : 'none',
                      transition: 'all 0.2s ease',
                      animation: recording ? 'blink 1s infinite' : 'none',
                    }}
                  >
                    <span style={{
                      fontFamily: 'Material Symbols Rounded', fontSize: '18px',
                      color: recording ? 'white' : '#E84040',
                    }}>mic</span>
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {/* Tags */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    background: 'rgba(255,255,255,0.6)',
                    border: '1px solid rgba(91,189,224,0.2)',
                    borderRadius: '10px', padding: '5px 12px',
                  }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '14px', color: 'var(--ink-3)' }}>tag</span>
                    <input
                      value={tags}
                      onChange={e => setTags(e.target.value)}
                      placeholder="Add tags..."
                      style={{
                        background: 'transparent', border: 'none', outline: 'none',
                        fontFamily: 'var(--f-mono)', fontSize: '10px',
                        color: 'var(--ink-1)', width: '120px',
                      }}
                    />
                  </div>
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {saveLabel}
                  </span>
                </div>
              </div>
            </main>

            {/* ══ RIGHT PANEL ══════════════════════════ */}
            <aside style={{
              width: '232px', flexShrink: 0,
              display: 'flex', flexDirection: 'column', gap: '12px',
              overflowY: 'auto',
            }}>

              {/* AI Reading This */}
              <div style={{
                background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(155,111,212,0.2)',
                borderRadius: '20px', padding: '18px',
                boxShadow: '0 4px 20px rgba(58,120,180,0.1)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: '14px', fontWeight: 700, color: 'var(--ink-0)' }}>AI Reading This</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--purple)', boxShadow: '0 0 6px var(--purple-glow)', animation: 'blink 2s infinite' }}/>
                    <span style={{ fontFamily: 'var(--f-mono)', fontSize: '8px', color: 'var(--purple)', letterSpacing: '0.5px' }}>LIVE</span>
                  </div>
                </div>

                {/* Memories */}
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px' }}>
                    Extracted Memories
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {(activeEntry.aiMemories || []).map((m: any) => (
                      <span key={m} style={{
                        background: 'rgba(155,111,212,0.08)',
                        border: '1px solid rgba(155,111,212,0.18)',
                        borderRadius: '8px', padding: '3px 9px',
                        fontFamily: 'var(--f-mono)', fontSize: '9px',
                        color: 'var(--purple)', fontWeight: 600,
                      }}>{m}</span>
                    ))}
                  </div>
                </div>

                {/* Suggested tasks */}
                <div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px' }}>
                    Suggested Tasks
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {(activeEntry.aiTasks || []).map((t: any) => (
                      <button key={t} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '8px 10px', borderRadius: '10px',
                        background: 'rgba(58,159,212,0.08)',
                        border: '1px solid rgba(58,159,212,0.18)',
                        fontFamily: 'var(--f-body)', fontSize: '11px',
                        color: 'var(--ink-1)', cursor: 'pointer', textAlign: 'left',
                        transition: 'all 0.14s ease',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--blue)'; e.currentTarget.style.color = 'white' }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(58,159,212,0.08)'; e.currentTarget.style.color = 'var(--ink-1)' }}
                      >
                        <span style={{ flex: 1, lineHeight: 1.4 }}>{t}</span>
                        <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '14px', flexShrink: 0, marginLeft: '6px' }}>add</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mood Trend */}
              <div style={{
                background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.9)',
                borderRadius: '20px', padding: '18px',
                boxShadow: '0 4px 20px rgba(58,120,180,0.1)',
              }}>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: '14px', fontWeight: 700, color: 'var(--ink-0)', marginBottom: '14px' }}>
                  7-Day Mood
                </div>

                {/* Bar chart */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '60px', marginBottom: '8px' }}>
                  {MOOD_DATA.map((val, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}>
                      <div style={{
                        width: '100%',
                        height: `${(val / maxMood) * 52}px`,
                        borderRadius: '4px 4px 0 0',
                        background: i === 2
                          ? 'linear-gradient(180deg,var(--blue),rgba(58,159,212,0.6))'
                          : 'rgba(58,159,212,0.2)',
                        transition: 'height 0.6s ease',
                      }}/>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {DAYS.map((d, i) => (
                    <div key={i} style={{ flex: 1, textAlign: 'center', fontFamily: 'var(--f-mono)', fontSize: '8px', color: i === 2 ? 'var(--blue)' : 'var(--ink-4)', fontWeight: i === 2 ? 700 : 400 }}>
                      {d}
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(91,189,224,0.12)' }}>
                  <p style={{ fontFamily: 'var(--f-body)', fontStyle: 'italic', fontSize: '11px', color: 'var(--ink-2)', lineHeight: 1.55 }}>
                    "Your focus days correlate strongly with morning journal entries."
                  </p>
                </div>
              </div>

              {/* Writing streak */}
              <div style={{
                background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,200,0,0.2)',
                borderRadius: '20px', padding: '16px 18px',
                display: 'flex', alignItems: 'center', gap: '12px',
              }}>
                <div style={{ fontSize: '28px', lineHeight: 1 }}>✍️</div>
                <div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: '22px', fontWeight: 800, color: 'var(--sun-warm)', lineHeight: 1 }}>
                    7
                  </div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '2px' }}>
                    Day streak
                  </div>
                </div>
                <div style={{ marginLeft: 'auto', fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textAlign: 'right' }}>
                  Best: 14 days
                </div>
              </div>

            </aside>

          </div>
        </div>
      </div>
      <AnimatePresence>
        {showDateTravel && (
          <div
            onClick={() => setShowDateTravel(false)}
            style={{
              position:'fixed', inset:0, zIndex:1000,
              background:'rgba(26,58,82,0.35)',
              backdropFilter:'blur(12px)',
              display:'flex', alignItems:'center', justifyContent:'center',
              padding:'20px',
            }}
          >
            <motion.div
              initial={{ scale:0.95, opacity:0 }}
              animate={{ scale:1, opacity:1 }}
              exit={{ scale:0.95, opacity:0 }}
              onClick={e => e.stopPropagation()}
              style={{
                width:'90%', maxWidth:'800px',
                background:'rgba(255,255,255,0.98)',
                borderRadius:'32px',
                padding:'40px',
                boxShadow:'0 24px 80px rgba(58,120,180,0.2)',
                border:'1px solid rgba(255,255,255,0.9)',
                display:'flex', flexDirection:'column', gap:'30px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'var(--blue-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '24px', color: 'var(--blue)' }}>calendar_month</span>
                  </div>
                  <div>
                    <h2 style={{ fontFamily: 'var(--f-display)', fontSize: '28px', fontWeight: 850, color: 'var(--ink-0)', letterSpacing: '-0.8px', margin: 0 }}>Select Date</h2>
                    <p style={{ fontFamily: 'var(--f-body)', fontSize: '14px', color: 'var(--ink-2)', margin: 0 }}>Jump to any past entry or start a new one for a future day.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowDateTravel(false)}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', border: 'none', background: 'var(--ink-4)1a', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '20px', color: 'var(--ink-2)' }}>close</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontFamily: 'var(--f-mono)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--ink-4)' }}>Pick a Date</label>
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    style={{
                      width:'100%', padding: '16px 20px', 
                      borderRadius: '16px', background: 'white',
                      border: '1.5px solid rgba(91,189,224,0.15)',
                      fontFamily: 'var(--f-body)', fontSize: '18px', fontWeight: 600,
                      outline: 'none', color: 'var(--ink-0)',
                    }}
                  />
                </div>
                <div style={{ background: 'var(--blue-dim)33', borderRadius: '20px', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '28px', color: 'var(--blue)' }}>auto_awesome</span>
                      <div style={{ fontFamily: 'var(--f-body)', fontSize: '14px', color: 'var(--ink-1)', lineHeight: 1.5 }}>
                        <b>AI Suggestion:</b> You were feeling very productive on Oct 24th last year. Want to revisit that session?
                      </div>
                    </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button 
                  onClick={() => travelToDate(selectedDate)}
                  style={{
                    flex: 1, padding: '18px', borderRadius: '18px',
                    background: 'linear-gradient(135deg, var(--blue), #4A90E2)',
                    color: 'white', border: 'none',
                    fontFamily: 'var(--f-body)', fontSize: '16px', fontWeight: 750,
                    cursor: 'pointer', boxShadow: '0 8px 20px rgba(74,144,226,0.3)',
                  }}
                >
                  Travel to Entry
                </button>
                <button 
                  onClick={() => travelToDate(new Date().toISOString().split('T')[0])}
                  style={{
                    padding: '18px 30px', borderRadius: '18px',
                    background: 'white', border: '1.5px solid var(--blue)',
                    color: 'var(--blue)',
                    fontFamily: 'var(--f-body)', fontSize: '15px', fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Return to Today
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
