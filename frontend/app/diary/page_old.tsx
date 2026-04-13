'use client'
import { useState, useEffect, useRef } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'

const ENTRIES = [
  {
    id: 1, date: 'Oct 24, 2024', dayLabel: 'Wednesday · Oct 24',
    preview: 'Today felt like a shift. Started the morning with a deep dive into the GitHub repo...',
    words: 1240, mood: '🔥',
    content: `Today felt like a shift. I started the morning with a deep dive into the GitHub repository for NyayaSetu. The code was coming together elegantly, which mirrored the crisp morning air outside my window. I'm feeling focused and driven by the progress we've made this week.

There's something about the way the light hits the screen during these early sessions — it feels intimate, almost like the machine is listening to my thoughts before I even type them. We discussed the integration of the NER pipeline later in the day, and it's starting to feel like more than just a project. It's becoming a mirror of what I want to build.

The internship deadline is in 82 days. That number used to feel abstract. Today it felt real — and somehow motivating rather than scary.`,
    tags: ['github', 'focus', 'nlp'],
    aiMemories: ['mentioned NyayaSetu', 'feeling focused', 'internship deadline'],
    aiTasks: ['Review NER pipeline output', 'Push latest changes to GitHub'],
  },
  {
    id: 2, date: 'Oct 23, 2024', dayLabel: 'Tuesday · Oct 23',
    preview: 'Reflecting on the meeting results. The feedback was tough but fair...',
    words: 842, mood: '😐',
    content: `Reflecting on the meeting results. The feedback was tough but fair. Need to rethink the architecture of the summarization module.`,
    tags: ['meeting', 'feedback'],
    aiMemories: ['architecture discussion', 'received feedback'],
    aiTasks: ['Rethink summarization module'],
  },
  {
    id: 3, date: 'Oct 22, 2024', dayLabel: 'Monday · Oct 22',
    preview: 'Quiet morning with coffee and planning. Set three intentions for the week...',
    words: 510, mood: '😊',
    content: `Quiet morning with coffee and planning. Set three intentions for the week and felt genuinely calm about them.`,
    tags: ['planning', 'intentions'],
    aiMemories: ['weekly planning', 'calm mood'],
    aiTasks: ['Review weekly intentions Friday'],
  },
]

const ON_THIS_DAY = {
  yearsAgo: 2,
  preview: 'First marathon training session — ran 3km and felt unstoppable...',
}

const PROMPTS = [
  "What's the one thing that shifted today?",
  "What drained you? What energised you?",
  "What are you grateful for right now?",
  "What's one thing you'd do differently?",
  "What did you learn today?",
]

const MOODS = ['😊', '😐', '😔', '⚡', '🔥']
const MOOD_LABELS = ['Good', 'Neutral', 'Low', 'Energised', 'On fire']

const MOOD_DATA = [60, 45, 70, 40, 85, 55, 80] // M T W T F S S
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export default function DiaryPage() {
  const { isCollapsed } = useSidebar()
  const [activeId, setActiveId]     = useState(1)
  const [content, setContent]       = useState(ENTRIES[0].content)
  const [mood, setMood]             = useState('🔥')
  const [tags, setTags]             = useState('github, focus, nlp')
  const [saved, setSaved]           = useState(true)
  const [saveLabel, setSaveLabel]   = useState('Saved')
  const [recording, setRecording]   = useState(false)
  const [promptIdx, setPromptIdx]   = useState(0)
  const [showPrompt, setShowPrompt] = useState(false)
  const [moodFilter, setMoodFilter]         = useState<'all' | 'very_low' | 'low' | 'neutral' | 'good' | 'very_good'>('all')
  const [entryTypeFilter, setEntryTypeFilter] = useState<'all' | 'text' | 'voice' | 'photo' | 'mood'>('all')
  const [energyRange, setEnergyRange]       = useState([1, 10])
  const [newEntryType, setNewEntryType]     = useState<'text' | 'voice' | 'photo'>('text')
  const [showAIExtraction, setShowAIExtraction] = useState(true)
  const saveTimer                   = useRef<ReturnType<typeof setTimeout> | null>(null)

  const entry   = ENTRIES.find(e => e.id === activeId) || ENTRIES[0]
  const wc      = wordCount(content)
  const today   = new Date().toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' })

  // autosave simulation
  const handleChange = (val: string) => {
    setContent(val)
    setSaved(false)
    setSaveLabel('Saving...')
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      setSaved(true)
      setSaveLabel('Saved')
    }, 1200)
  }

  const switchEntry = (id: number) => {
    setActiveId(id)
    const e = ENTRIES.find(x => x.id === id)
    if (e) { setContent(e.content); setMood(e.mood); setTags(e.tags.join(', ')) }
  }

  const nextPrompt = () => setPromptIdx(i => (i + 1) % PROMPTS.length)

  // mood chart max
  const maxMood = Math.max(...MOOD_DATA)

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
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 2px 8px' }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '22px', color: 'var(--blue)' }}>auto_stories</span>
                <span style={{ fontFamily: 'var(--f-display)', fontSize: '22px', fontWeight: 800, color: 'var(--ink-0)' }}>My Diary</span>
              </div>

              {/* On This Day */}
              <div style={{
                background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.9)',
                borderLeft: '4px solid var(--sun)',
                borderRadius: '16px', padding: '12px 14px',
                boxShadow: '0 4px 16px rgba(58,120,180,0.1)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '14px', color: 'var(--sun-warm)' }}>history</span>
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--sun-warm)', textTransform: 'uppercase', letterSpacing: '1.5px' }}>On This Day</span>
                </div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-3)', marginBottom: '4px' }}>{ON_THIS_DAY.yearsAgo} years ago</div>
                <div style={{ fontFamily: 'var(--f-body)', fontSize: '11px', fontStyle: 'italic', color: 'var(--ink-1)', lineHeight: 1.5 }}>
                  {ON_THIS_DAY.preview}
                </div>
              </div>

              {/* ECOSYSTEM FILTERS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px 0' }}>
                {/* Mood emojis */}
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '2px', padding: '2px 2px', marginBottom: '4px' }}>
                  Mood
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {(['all', 'very_low', 'low', 'neutral', 'good', 'very_good'] as const).map(m => (
                    <button key={m} onClick={() => setMoodFilter(m)} style={{
                      padding: '6px 10px', borderRadius: '12px', border: 'none', fontFamily: 'var(--f-body)',
                      fontSize: '12px', cursor: 'pointer',
                      background: moodFilter === m ? 'rgba(91,189,224,0.3)' : 'transparent',
                      color: 'var(--ink-1)', transition: 'all 0.14s ease',
                    }}>
                      {{ all: '📊', very_low: '😢', low: '😞', neutral: '😐', good: '🙂', very_good: '😊' }[m]}
                    </button>
                  ))}
                </div>

                {/* Entry type filter */}
                <select value={entryTypeFilter} onChange={(e) => setEntryTypeFilter(e.target.value as any)} style={{
                  padding: '6px 8px', borderRadius: '12px', border: '1px solid rgba(200,200,200,0.3)',
                  fontFamily: 'var(--f-body)', fontSize: '11px', backgroundColor: 'rgba(255,255,255,0.5)',
                  color: 'var(--ink-1)', cursor: 'pointer', marginTop: '4px',
                }}>
                  <option value="all">All Type</option>
                  <option value="text">Text</option>
                  <option value="voice">Voice</option>
                  <option value="photo">Photo</option>
                  <option value="mood">Mood</option>
                </select>

                {/* AI Extraction toggle */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', marginTop: '8px', fontSize: '11px' }}>
                  <input type="checkbox" checked={showAIExtraction} onChange={(e) => setShowAIExtraction(e.target.checked)} style={{ cursor: 'pointer', transform: 'scale(0.8)' }} />
                  <span style={{ color: 'var(--ink-2)' }}>Show AI insights</span>
                </label>
              </div>

              {/* Entry history */}
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '2px', padding: '4px 2px' }}>
                History
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {ENTRIES.map(e => (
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
                      <span style={{ fontFamily: 'var(--f-display)', fontSize: '12px', fontWeight: 700, color: 'var(--ink-0)' }}>{e.date}</span>
                      <span style={{ fontSize: '13px' }}>{e.mood}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--f-body)', fontSize: '11px', fontStyle: 'italic', color: 'var(--ink-2)', lineHeight: 1.4,
                      overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>
                      {e.preview}
                    </div>
                    <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', marginTop: '6px', textTransform: 'uppercase' }}>
                      {e.words.toLocaleString()} words
                    </div>
                  </div>
                ))}

                {/* New Entry button */}
                <button style={{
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
                    {entry.dayLabel}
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
                        color: 'var(--ink-1)', width: '120px', height: '28px'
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
                    {entry.aiMemories.map(m => (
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
                    {entry.aiTasks.map(t => (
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
    </>
  )
}