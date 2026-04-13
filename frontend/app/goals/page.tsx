'use client'
import { useState, useEffect, useCallback } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'

// ─────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────
type Domain   = 'Career' | 'Health' | 'Finance' | 'Learning' | 'Personal' | 'Project'
type View     = 'grid' | 'timeline'
type Tab      = 'overview' | 'milestones' | 'resources' | 'vision'
type MilView  = 'list' | 'kanban'

interface Milestone {
  id: number; label: string
  status: 'todo' | 'active' | 'done'
  date?: string; note?: string
  isPR?: boolean
}

interface Resource {
  id: number; name: string
  type: 'doc' | 'link' | 'note' | 'image'
  preview?: string; addedAt: string; url?: string
}

interface JourneyEntry { date: string; pct: number; note: string }

interface Goal {
  id: number; emoji: string; color: string
  title: string; why: string; domain: Domain
  startDate: string; deadline: string
  streak: number; bestStreak: number
  streakBroken?: boolean
  milestones: Milestone[]
  resources: Resource[]
  journey: JourneyEntry[]
  linkedHabits: string[]; linkedTasks: string[]
  visionImages: string[]
  celebrate?: boolean
  monthlyNarrative: string
  tags?: string[]
}

// ─────────────────────────────────────────────────────────
// PURE CALCULATIONS
// ─────────────────────────────────────────────────────────
function calcPct(ms: Milestone[]) {
  if (!ms.length) return 0
  return Math.round(ms.filter(m => m.status === 'done').length / ms.length * 100)
}
function daysLeft(deadline: string) {
  return Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000)
}
function velocity(journey: JourneyEntry[]) {
  if (journey.length < 2) return null
  return journey[journey.length-1].pct - journey[journey.length-2].pct
}
function expectedPct(startDate: string, deadline: string) {
  const total   = new Date(deadline).getTime() - new Date(startDate).getTime()
  const elapsed = Date.now() - new Date(startDate).getTime()
  return Math.min(100, Math.max(0, Math.round(elapsed / total * 100)))
}
function calcStatus(pct: number, startDate: string, deadline: string) {
  const exp = expectedPct(startDate, deadline)
  return pct >= exp + 5 ? 'ahead' : pct >= exp - 15 ? 'on-track' : 'at-risk'
}

// ─────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────
// Goals will be loaded from backend at /api/goals
const INITIAL_GOALS: Goal[] = []

// ─────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────
const DOMAIN_COLOR: Record<Domain, string> = {
  Career:'#3A9FD4', Health:'#5DBE42', Finance:'#FFC800',
  Learning:'#F07830', Personal:'#9B6FD4', Project:'#E84040',
}
const RES_ICON: Record<string,string>  = { doc:'description', link:'link', note:'sticky_note_2', image:'image' }
const RES_COLOR: Record<string,string> = { doc:'#3A9FD4', link:'#9B6FD4', note:'#FFC800', image:'#5DBE42' }
const KANBAN_COLS = ['todo','active','done'] as const
const KANBAN_LABEL: Record<string,string> = { todo:'To do', active:'In progress', done:'Done' }
const KANBAN_COLOR: Record<string,string> = { todo:'rgba(176,208,232,0.3)', active:'rgba(255,200,0,0.15)', done:'rgba(93,190,66,0.15)' }
const KANBAN_BORDER: Record<string,string> = { todo:'rgba(176,208,232,0.4)', active:'rgba(255,200,0,0.4)', done:'rgba(93,190,66,0.4)' }

const TEMPLATES = [
  { emoji:'💼', name:'Land a Job / Internship', color:'#3A9FD4', domain:'Career' as Domain, milestones:['Build portfolio','Apply to 10+','Get interview','Offer received'] },
  { emoji:'🏋️', name:'Fitness Goal',            color:'#5DBE42', domain:'Health' as Domain, milestones:['Baseline check','Week 4','Week 8','Goal hit'] },
  { emoji:'💻', name:'Launch a Project',         color:'#9B6FD4', domain:'Project' as Domain, milestones:['Scope locked','MVP built','Beta users','Public launch'] },
  { emoji:'📖', name:'Learn a Skill',            color:'#F07830', domain:'Learning' as Domain, milestones:['Start course','First project','Portfolio piece','Job-ready'] },
  { emoji:'💰', name:'Financial Goal',           color:'#FFC800', domain:'Finance' as Domain, milestones:['Budget set','25% saved','50% saved','Goal reached'] },
]

// ─────────────────────────────────────────────────────────
// SPARKLINE
// ─────────────────────────────────────────────────────────
function Sparkline({ journey, color, width=120, height=36 }: {
  journey:JourneyEntry[]; color:string; width?:number; height?:number
}) {
  if (journey.length < 2) return null
  const pts = journey.map((j,i) => ({
    x: (i/(journey.length-1)) * width,
    y: height - (j.pct/100) * height,
  }))
  const d    = pts.map((p,i) => `${i===0?'M':'L'} ${p.x} ${p.y}`).join(' ')
  const fill = `${d} L ${pts[pts.length-1].x} ${height} L 0 ${height} Z`
  const gid  = `g${color.replace('#','')}`
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{overflow:'visible'}}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#${gid})`}/>
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      {pts.map((p,i) => (
        <circle key={i} cx={p.x} cy={p.y}
          r={i===pts.length-1 ? 3.5 : 2}
          fill={i===pts.length-1 ? color : 'white'}
          stroke={color} strokeWidth={i===pts.length-1 ? 0 : 1.5}/>
      ))}
    </svg>
  )
}

// ─────────────────────────────────────────────────────────
// PULSE BLOCK
// ─────────────────────────────────────────────────────────
function PulseBlock({ goal, pct, status, onRestartStreak }: { goal:Goal; pct:number; status:string; onRestartStreak:()=>void }) {
  const vel = velocity(goal.journey)

  if (goal.streakBroken) {
    return (
      <div style={{
        background:'rgba(255,200,0,0.08)', border:'1px solid rgba(255,200,0,0.25)',
        borderRadius:16, padding:'14px 16px', marginBottom:14,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
          <div style={{ fontSize:18 }}>🌱</div>
          <div style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight:700, color:'var(--ink-0)' }}>
            Streak paused — that&apos;s fine
          </div>
        </div>
        <div style={{ fontFamily:'var(--f-body)', fontSize:12, color:'var(--ink-2)', lineHeight:1.6, marginBottom:10 }}>
          Your best was <strong style={{color:'var(--sun-warm)'}}>{goal.bestStreak} days</strong>.
          The goal itself is still alive — you&apos;re at {pct}%,
          which is exactly where you need to be.
        </div>
        <button onClick={onRestartStreak} style={{
          display:'flex', alignItems:'center', gap:6, padding:'7px 16px', borderRadius:999,
          border:'none', background:'linear-gradient(135deg,#FFD740,#FFC800)',
          color:'#5A3A00', fontFamily:'var(--f-body)', fontSize:12, fontWeight:700, cursor:'pointer',
          boxShadow:'0 3px 10px rgba(255,200,0,0.3)',
        }}>
          <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>restart_alt</span>
          Restart streak today
        </button>
      </div>
    )
  }

  if (goal.celebrate) {
    return (
      <div style={{
        background:`${goal.color}0d`, border:`1px solid ${goal.color}25`,
        borderRadius:16, padding:'14px 16px', marginBottom:14,
        position:'relative', overflow:'hidden',
      }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:2,
          background:`linear-gradient(90deg,transparent,${goal.color},transparent)`,
          animation:'shimmer 2s infinite' }}/>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
          <div style={{ fontSize:18 }}>🎉</div>
          <div style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight:700, color:'var(--ink-0)' }}>
            Milestone hit
          </div>
          <div style={{
            marginLeft:'auto', fontFamily:'var(--f-mono)', fontSize:9, color:goal.color,
            background:`${goal.color}15`, padding:'3px 9px', borderRadius:999,
            border:`1px solid ${goal.color}30`, fontWeight:700,
          }}>🔥 {goal.streak} day streak</div>
        </div>
        <div style={{ fontFamily:'var(--f-body)', fontSize:12, color:'var(--ink-2)', lineHeight:1.6 }}>
          All 10 pages shipped. That&apos;s a real product now. The backend is next —
          and at your current velocity, you&apos;re tracking ahead of schedule.
        </div>
      </div>
    )
  }

  const behindVelocity = status === 'at-risk'
  return (
    <div style={{
      background: behindVelocity ? 'rgba(232,64,64,0.06)' : 'rgba(58,159,212,0.07)',
      border: behindVelocity ? '1px solid rgba(232,64,64,0.18)' : '1px solid rgba(58,159,212,0.18)',
      borderRadius:16, padding:'14px 16px', marginBottom:14,
    }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontFamily:'Material Symbols Rounded', fontSize:18,
            color: behindVelocity ? '#E84040' : '#3A9FD4', fontVariationSettings:"'FILL' 1" }}>
            {behindVelocity ? 'warning' : 'auto_awesome'}
          </span>
          <div style={{ fontFamily:'var(--f-body)', fontSize:12, fontWeight:700, color:'var(--ink-0)' }}>
            {behindVelocity ? 'Velocity dipped — small reset needed' : 'On track — keep this up'}
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:5 }}>
          <div style={{ fontSize:14 }}>🔥</div>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:11, fontWeight:800, color:'#F07830' }}>{goal.streak}</div>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)', textTransform:'uppercase' }}>day streak</div>
        </div>
      </div>
      <div style={{ fontFamily:'var(--f-body)', fontSize:12, color:'var(--ink-2)', lineHeight:1.6, marginBottom:10 }}>
        {behindVelocity
          ? `You're ${expectedPct(goal.startDate, goal.deadline) - pct}% behind expected pace. A focused 25-min session on the active milestone closes the gap.`
          : `Portfolio milestone is active. ${vel !== null && vel > 0 ? `You gained +${vel}% last checkpoint.` : ''} One session today keeps the streak and the velocity.`
        }
      </div>
      <button style={{
        display:'flex', alignItems:'center', gap:6, padding:'7px 16px', borderRadius:999,
        border:'none',
        background: behindVelocity
          ? 'linear-gradient(135deg,#F07830cc,#F07830)'
          : `linear-gradient(135deg,${goal.color}cc,${goal.color})`,
        color:'white', fontFamily:'var(--f-body)', fontSize:12, fontWeight:700, cursor:'pointer',
        boxShadow:`0 3px 10px ${goal.color}40`,
      }}>
        <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>timer</span>
        Start 25-min focus session
      </button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// GOAL DETAIL — FULL SCREEN OVERLAY CARD
// ─────────────────────────────────────────────────────────
function GoalDetail({ goal: initialGoal, onClose, onUpdate, onDelete }: {
  goal: Goal; onClose: () => void; onUpdate: (goal: Goal) => void; onDelete: (id: number) => void
}) {
  const [tab, setTab]         = useState<Tab>('overview')
  const [milView, setMilView] = useState<MilView>('list')
  const [goal, setGoal]       = useState(initialGoal)
  const [ms, setMs]           = useState(initialGoal.milestones)
  const [note, setNote]       = useState('')

  const pct    = calcPct(ms)
  const exp    = expectedPct(goal.startDate, goal.deadline)
  const status = calcStatus(pct, goal.startDate, goal.deadline)
  const vel    = velocity(goal.journey)
  const days   = daysLeft(goal.deadline)
  const sc     = status==='ahead' ? '#5DBE42' : status==='on-track' ? '#3A9FD4' : '#E84040'

  const toggleM = (id: number) => {
    const newMs = ms.map(m =>
      m.id===id ? { ...m,
        status: (m.status==='done' ? 'todo' : m.status==='todo' ? 'active' : 'done') as Milestone['status'],
      } : m
    )
    setMs(newMs)
    const updated = { ...goal, milestones: newMs }
    setGoal(updated)
    onUpdate(updated)
  }

  const handleRestartStreak = () => {
    const updated = { ...goal, streakBroken: false, streak: 1 }
    setGoal(updated)
    onUpdate(updated)
  }

  const addMilestone = () => {
    const label = prompt('Milestone name:')
    if (!label?.trim()) return
    const newMilestone: Milestone = { id: Date.now(), label, status: 'todo' }
    const newMs = [...ms, newMilestone]
    setMs(newMs)
    const updated = { ...goal, milestones: newMs }
    setGoal(updated)
    onUpdate(updated)
  }

  const addResource = (type: 'doc' | 'link' | 'note') => {
    if (type === 'doc') {
      const input = document.createElement('input')
      input.type = 'file'
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (!file) return
        const newRes: Resource = { id: Date.now(), name: file.name, type: 'doc', addedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), preview: `${(file.size / 1024).toFixed(1)} KB` }
        const updated = { ...goal, resources: [...goal.resources, newRes] }
        setGoal(updated)
        onUpdate(updated)
      }
      input.click()
      return
    }
    const name = prompt(`${type === 'link' ? 'Link' : 'Note'} name:`)
    if (!name?.trim()) return
    const preview = type === 'link' ? prompt('URL:') || '' : prompt('Description (optional):') || ''
    const newRes: Resource = { id: Date.now(), name, type, addedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), preview }
    const updated = { ...goal, resources: [...goal.resources, newRes] }
    setGoal(updated)
    onUpdate(updated)
  }

  const addVisionImage = () => {
    const label = prompt('Enter a word outlining your vision:')
    if (!label?.trim()) return
    const updated = { ...goal, visionImages: [...goal.visionImages, label] }
    setGoal(updated)
    onUpdate(updated)
  }

  const saveNote = () => {
    if (!note.trim()) return
    const newRes: Resource = { id: Date.now(), name: `Note — ${new Date().toLocaleDateString()}`, type: 'note', addedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), preview: note.slice(0, 100) }
    const updated = { ...goal, resources: [...goal.resources, newRes] }
    setGoal(updated)
    onUpdate(updated)
    setNote('')
  }

  const TABS: {key:Tab; icon:string; label:string}[] = [
    { key:'overview',   icon:'dashboard',     label:'Overview' },
    { key:'milestones', icon:'check_circle',  label:'Milestones' },
    { key:'resources',  icon:'folder_open',   label:'Resources' },
    { key:'vision',     icon:'auto_awesome',  label:'Vision' },
  ]

  return (
    <div
      onClick={onClose}
      style={{
        position:'fixed', inset:0, zIndex:300,
        background:'rgba(26,58,82,0.35)',
        backdropFilter:'blur(8px)',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding: '24px',
        animation: 'fadeIn 0.25s ease',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width:'100%', maxWidth:1100,
          height:'88vh', maxHeight:'88vh',
          background:'rgba(255,255,255,0.97)',
          backdropFilter:'blur(28px)',
          borderRadius:28,
          border:'1px solid rgba(255,255,255,0.95)',
          boxShadow:'0 24px 80px rgba(58,120,180,0.22), 0 0 0 1px rgba(91,189,224,0.12)',
          display:'flex', flexDirection:'column',
          overflow:'hidden',
        }}
      >

        {/* ── Header ─────────────────────────────── */}
        <div style={{ padding:'24px 32px 0', flexShrink:0 }}>

          {/* Title row */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ fontSize:32 }}>{goal.emoji}</div>
              <div>
                <div style={{ fontFamily:'var(--f-display)', fontSize:22, fontWeight:800,
                  color:'var(--ink-0)', letterSpacing:'-0.3px', lineHeight:1.25 }}>{goal.title}</div>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:4 }}>
                  <div style={{ fontFamily:'var(--f-mono)', fontSize:9,
                    color:DOMAIN_COLOR[goal.domain], textTransform:'uppercase',
                    letterSpacing:'1px', background:`${DOMAIN_COLOR[goal.domain]}15`,
                    padding:'2px 9px', borderRadius:6 }}>{goal.domain}</div>
                  {goal.tags?.map(t => (
                    <div key={t} style={{ fontFamily:'var(--f-mono)', fontSize:9,
                      color:'var(--ink-4)', padding:'2px 9px',
                      background:'rgba(176,208,232,0.15)', borderRadius:6 }}>#{t}</div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => onDelete(goal.id)}
                style={{
                  width:36, height:36, borderRadius:10, border:'1px solid rgba(232,64,64,0.25)',
                  background:'rgba(232,64,64,0.08)', cursor:'pointer',
                  display:'flex', alignItems:'center', justifyContent:'center', color:'#E84040',
                  transition:'all 0.15s',
                }}
              >
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:18}}>delete</span>
              </button>
              <button onClick={onClose} style={{
                width:36, height:36, borderRadius:10, border:'none',
                background:'rgba(176,208,232,0.15)', cursor:'pointer',
                display:'flex', alignItems:'center', justifyContent:'center', color:'var(--ink-3)',
                transition:'all 0.15s',
              }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(232,64,64,0.12)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(176,208,232,0.15)'}
              >
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:20}}>close</span>
              </button>
            </div>
          </div>

          {/* Why */}
          <div style={{ background:`${goal.color}0d`, border:`1px solid ${goal.color}22`,
            borderRadius:14, padding:'12px 16px', marginBottom:14 }}>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:goal.color,
              textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:4, fontWeight:700 }}>
              Why this matters
            </div>
            <div style={{ fontFamily:'var(--f-body)', fontStyle:'italic', fontSize:13,
              color:'var(--ink-1)', lineHeight:1.6 }}>&quot;{goal.why}&quot;</div>
          </div>

          {/* Stats row */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:14 }}>
            {[
              { label:'Progress',  val:`${pct}%`,                  color:goal.color },
              { label:'Expected',  val:`${exp}%`,                  color:'var(--ink-3)' },
              { label:'Days left', val:days>0?`${days}d`:'Due',    color:days<14?'#E84040':'var(--ink-2)' },
              { label:'Velocity',  val:vel!==null?`+${vel}%`:'—',  color:vel&&vel>0?'#5DBE42':'var(--ink-3)' },
            ].map(s => (
              <div key={s.label} style={{ background:'rgba(255,255,255,0.7)',
                border:'1px solid rgba(91,189,224,0.15)', borderRadius:14, padding:'10px 0', textAlign:'center' }}>
                <div style={{ fontFamily:'var(--f-display)', fontSize:18,
                  fontWeight:800, color:s.color, lineHeight:1 }}>{s.val}</div>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)',
                  textTransform:'uppercase', letterSpacing:'1px', marginTop:4 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Progress bar with expected marker */}
          <div style={{ height:7, borderRadius:4, background:'rgba(176,208,232,0.2)',
            overflow:'visible', marginBottom:6, position:'relative' }}>
            <div style={{ height:'100%', width:`${pct}%`, borderRadius:4,
              background:`linear-gradient(90deg,${goal.color}aa,${goal.color})`,
              transition:'width 0.8s ease', position:'absolute', top:0, left:0 }}/>
            <div style={{ position:'absolute', top:'-4px', left:`${exp}%`,
              transform:'translateX(-50%)', width:2, height:15,
              background:'rgba(58,120,180,0.3)', borderRadius:1 }}/>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between',
            fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)', marginBottom:14 }}>
            <span>Expected: {exp}%</span>
            <span style={{ color:sc, fontWeight:700 }}>
              {status==='ahead'?'↑ Ahead':status==='on-track'?'→ On track':'↓ Behind'}
            </span>
          </div>

          {/* Tab bar */}
          <div style={{ display:'flex', borderBottom:'1px solid rgba(91,189,224,0.12)', marginBottom:0 }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                padding:'10px 0', border:'none', background:'transparent', cursor:'pointer',
                fontFamily:'var(--f-mono)', fontSize:9, letterSpacing:'0.3px', textTransform:'uppercase',
                color: tab===t.key ? goal.color : 'var(--ink-4)',
                borderBottom: tab===t.key ? `2px solid ${goal.color}` : '2px solid transparent',
                fontWeight: tab===t.key ? 700 : 400,
                transition:'all 0.14s ease', marginBottom:'-1px',
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:13,lineHeight:1}}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Tab content ─────────────────────────── */}
        <div className="gscroll" style={{ flex:1, overflowY:'auto', padding:'20px 32px 32px' }}>

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
              {/* Left col */}
              <div>
                {/* Journey arc */}
                <div style={{ background:'rgba(255,255,255,0.7)', border:'1px solid rgba(91,189,224,0.1)',
                  borderRadius:14, padding:'14px 18px', marginBottom:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)',
                      textTransform:'uppercase', letterSpacing:'1.5px' }}>Journey Arc</div>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:goal.color, fontWeight:600 }}>
                      {goal.journey.length} checkpoints
                    </div>
                  </div>
                  <Sparkline journey={goal.journey} color={goal.color} width={440} height={50}/>
                  <div style={{ display:'flex', justifyContent:'space-between',
                    fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)', marginTop:6 }}>
                    <span>{goal.journey[0]?.date} · {goal.journey[0]?.pct}%</span>
                    <span>{goal.journey[goal.journey.length-1]?.date} · {goal.journey[goal.journey.length-1]?.pct}%</span>
                  </div>
                </div>

                {/* Pulse Block */}
                <PulseBlock goal={goal} pct={pct} status={status} onRestartStreak={handleRestartStreak}/>

                {/* Monthly narrative */}
                <div style={{ background:'rgba(255,255,255,0.6)', border:'1px solid rgba(91,189,224,0.12)',
                  borderRadius:14, padding:'16px 18px' }}>
                  <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)',
                    textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8,
                    display:'flex', alignItems:'center', gap:5 }}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:12,color:goal.color}}>calendar_month</span>
                    Monthly Story
                  </div>
                  <div style={{ fontFamily:'var(--f-body)', fontSize:13, color:'var(--ink-1)',
                    lineHeight:1.75, fontStyle:'italic' }}>
                    &quot;{goal.monthlyNarrative}&quot;
                  </div>
                </div>
              </div>

              {/* Right col */}
              <div>
                {/* Linked habits */}
                {goal.linkedHabits.length > 0 && (
                  <div style={{ marginBottom:16 }}>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)',
                      textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8 }}>
                      Habits feeding this goal ({goal.linkedHabits.length})
                    </div>
                    {goal.linkedHabits.map(h => (
                      <div key={h} style={{ padding:'10px 12px', borderRadius:11, marginBottom:6, cursor:'pointer',
                        background:'rgba(93,190,66,0.08)', border:'1px solid rgba(93,190,66,0.2)',
                        display:'flex', alignItems:'center', gap:9, transition:'all 0.14s' }}>
                        <span style={{fontFamily:'Material Symbols Rounded',fontSize:15,color:'#5DBE42'}}>repeat</span>
                        <span style={{fontFamily:'var(--f-body)',fontSize:12,fontWeight:600,color:'var(--ink-0)'}}>{h}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Linked tasks */}
                {goal.linkedTasks.length > 0 && (
                  <div>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)',
                      textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8 }}>
                      Tasks tied to this goal ({goal.linkedTasks.length})
                    </div>
                    {goal.linkedTasks.map(t => (
                      <div key={t} style={{ padding:'10px 12px', borderRadius:11, marginBottom:6, cursor:'pointer',
                        background:'rgba(58,159,212,0.07)', border:'1px solid rgba(58,159,212,0.18)',
                        display:'flex', alignItems:'center', gap:9, transition:'all 0.14s' }}>
                        <span style={{fontFamily:'Material Symbols Rounded',fontSize:15,color:'#3A9FD4'}}>check_circle</span>
                        <span style={{fontFamily:'var(--f-body)',fontSize:12,fontWeight:600,color:'var(--ink-0)'}}>{t}</span>
                      </div>
                    ))}
                    <button style={{
                      width:'100%', marginTop:10, padding:'9px', borderRadius:11,
                      border:'1.5px dashed rgba(91,189,224,0.25)', background:'transparent',
                      cursor:'pointer', fontFamily:'var(--f-body)', fontSize:12, fontWeight:600,
                      color:'var(--ink-4)', display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                    }}>
                      <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>add_link</span>
                      Link a task or habit
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MILESTONES */}
          {tab === 'milestones' && (
            <div>
              <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
                <div style={{ display:'flex', gap:2, padding:2, borderRadius:999,
                  background:'rgba(255,255,255,0.7)', border:'1px solid rgba(91,189,224,0.18)' }}>
                  {(['list','kanban'] as MilView[]).map(v => (
                    <button key={v} onClick={() => setMilView(v)} style={{
                      padding:'5px 14px', borderRadius:999, border:'none', cursor:'pointer',
                      fontFamily:'var(--f-mono)', fontSize:9, textTransform:'uppercase', letterSpacing:'0.5px',
                      background: milView===v ? goal.color : 'transparent',
                      color: milView===v ? 'white' : 'var(--ink-4)',
                      fontWeight: milView===v ? 700 : 400,
                      transition:'all 0.14s ease',
                    }}>
                      <span style={{fontFamily:'Material Symbols Rounded',fontSize:12,marginRight:4}}>
                        {v==='list' ? 'format_list_bulleted' : 'view_kanban'}
                      </span>
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {milView === 'list' ? (
                <div>
                  <div style={{display:'flex',flexDirection:'column',gap:9,marginBottom:14}}>
                    {ms.map((m,i) => {
                      const isDone = m.status === 'done'
                      const isActive = m.status === 'active'
                      return (
                        <div key={m.id} style={{ display:'flex', alignItems:'flex-start', gap:11 }}>
                          <div onClick={() => toggleM(m.id)} style={{
                            width:22, height:22, borderRadius:isDone?'50%':isActive?10:6,
                            flexShrink:0, marginTop:2, cursor:'pointer',
                            border:`2px solid ${isDone?goal.color:isActive?'#FFC800':'rgba(176,208,232,0.5)'}`,
                            background: isDone?goal.color:isActive?'rgba(255,200,0,0.15)':'transparent',
                            display:'flex', alignItems:'center', justifyContent:'center',
                            transition:'all 0.2s ease',
                            boxShadow: isDone?`0 0 8px ${goal.color}40`:isActive?'0 0 6px rgba(255,200,0,0.3)':'none',
                          }}>
                            {isDone && <span style={{fontFamily:'Material Symbols Rounded',
                              fontSize:13,color:'white',lineHeight:1,fontVariationSettings:"'FILL' 1"}}>check</span>}
                            {isActive && <div style={{width:6,height:6,borderRadius:'50%',background:'#FFC800'}}/>}
                          </div>
                          <div style={{flex:1}}>
                            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                              <div style={{ fontFamily:'var(--f-body)', fontSize:14, fontWeight:600,
                                color: isDone?'var(--ink-3)':'var(--ink-0)',
                                textDecoration: isDone?'line-through':'none' }}>{m.label}</div>
                              {m.isPR && isDone && (
                                <div style={{
                                  fontFamily:'var(--f-mono)', fontSize:9, color:'#FFC800',
                                  background:'rgba(255,200,0,0.15)', padding:'2px 8px', borderRadius:999,
                                  border:'1px solid rgba(255,200,0,0.3)', fontWeight:700,
                                }}>🏆 PR</div>
                              )}
                              {isActive && (
                                <div style={{
                                  fontFamily:'var(--f-mono)', fontSize:9, color:'#FFC800',
                                  background:'rgba(255,200,0,0.12)', padding:'2px 8px', borderRadius:999,
                                  border:'1px solid rgba(255,200,0,0.3)', fontWeight:700,
                                }}>Active</div>
                              )}
                            </div>
                            {isDone && m.date && (
                              <div style={{fontFamily:'var(--f-mono)',fontSize:10,
                                color:goal.color,marginTop:3,fontWeight:600}}>
                                ✓ {m.date}{m.note ? ` — ${m.note}` : ''}
                              </div>
                            )}
                          </div>
                          <div style={{fontFamily:'var(--f-mono)',fontSize:10,color:'var(--ink-4)',
                            flexShrink:0,marginTop:3}}>{i+1}/{ms.length}</div>
                        </div>
                      )
                    })}
                  </div>
                  <button onClick={addMilestone} style={{
                    width:'100%', padding:'10px', borderRadius:11,
                    border:'1.5px dashed rgba(91,189,224,0.25)', background:'transparent',
                    cursor:'pointer', fontFamily:'var(--f-body)', fontSize:13, fontWeight:600,
                    color:'var(--ink-4)', display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                  }}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>add</span>
                    Add milestone
                  </button>
                </div>
              ) : (
                /* KANBAN VIEW */
                <div style={{ display:'flex', gap:10 }}>
                  {KANBAN_COLS.map(col => {
                    const colMs = ms.filter(m => m.status === col)
                    return (
                      <div key={col} style={{ flex:1, display:'flex', flexDirection:'column', gap:7 }}>
                        <div style={{ padding:'8px 12px', borderRadius:10,
                          background:KANBAN_COLOR[col], border:`1px solid ${KANBAN_BORDER[col]}`,
                          fontFamily:'var(--f-mono)', fontSize:9, fontWeight:700,
                          color:'var(--ink-1)', textTransform:'uppercase', letterSpacing:'1px',
                          display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          {KANBAN_LABEL[col]}
                          <span style={{ background:'rgba(255,255,255,0.6)', padding:'1px 7px',
                            borderRadius:999, fontSize:9 }}>{colMs.length}</span>
                        </div>
                        {colMs.map(m => (
                          <div key={m.id} onClick={() => toggleM(m.id)} style={{
                            padding:'12px 14px', borderRadius:12, cursor:'pointer',
                            background:'rgba(255,255,255,0.78)',
                            border:`1px solid ${col==='done'?`${goal.color}30`:col==='active'?'rgba(255,200,0,0.25)':'rgba(176,208,232,0.25)'}`,
                            boxShadow:'0 2px 8px rgba(58,120,180,0.07)',
                            transition:'all 0.14s ease',
                          }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
                          >
                            <div style={{ fontFamily:'var(--f-body)', fontSize:12, fontWeight:600,
                              color:col==='done'?'var(--ink-3)':'var(--ink-0)',
                              textDecoration:col==='done'?'line-through':'none',
                              marginBottom: m.isPR && col==='done' ? 5 : 0 }}>
                              {m.label}
                            </div>
                            {m.isPR && col==='done' && (
                              <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'#FFC800', fontWeight:700 }}>🏆 Personal Record</div>
                            )}
                            {m.date && col==='done' && (
                              <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:goal.color, marginTop:3 }}>✓ {m.date}</div>
                            )}
                          </div>
                        ))}
                        {colMs.length === 0 && (
                          <div style={{ padding:'14px 10px', borderRadius:10, textAlign:'center',
                            border:'1.5px dashed rgba(91,189,224,0.15)',
                            fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)' }}>Empty</div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* RESOURCES */}
          {tab === 'resources' && (
            <div>
              <textarea value={note} onChange={e => setNote(e.target.value)}
                placeholder="Add a note — progress update, blocker, insight, link..."
                style={{
                  width:'100%', minHeight:100, background:'rgba(255,255,255,0.7)',
                  border:'1px solid rgba(91,189,224,0.2)', borderRadius:14, padding:'14px 16px',
                  fontFamily:'var(--f-body)', fontStyle:'italic', fontSize:13,
                  color:'var(--ink-0)', lineHeight:1.7, resize:'none', outline:'none', marginBottom:10,
                  boxSizing:'border-box',
                }}/>
              {note.trim() && (
                <button onClick={saveNote} style={{
                  marginBottom:14, padding:'8px 16px', borderRadius:999,
                  background:'linear-gradient(135deg,#5BBDE0,#3A9FD4)',
                  color:'white', border:'none', cursor:'pointer',
                  fontFamily:'var(--f-body)', fontSize:12, fontWeight:700,
                }}>Save note</button>
              )}

              <div style={{ display:'flex', gap:10, marginBottom:20 }}>
                {[
                  {icon:'upload', label:'File', color:'#3A9FD4', type:'doc' as const},
                  {icon:'link', label:'Link', color:'#9B6FD4', type:'link' as const},
                  {icon:'sticky_note_2', label:'Note', color:'#FFC800', type:'note' as const},
                ].map(b => (
                  <button key={b.label} onClick={() => addResource(b.type)} style={{
                    flex:1, padding:'12px 0', borderRadius:12,
                    border:`1px solid ${b.color}28`, background:`${b.color}0a`, cursor:'pointer',
                    fontFamily:'var(--f-mono)', fontSize:10, color:b.color, fontWeight:700,
                    textTransform:'uppercase', letterSpacing:'0.5px',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:5, transition:'all 0.14s',
                  }}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:20,lineHeight:1}}>{b.icon}</span>
                    {b.label}
                  </button>
                ))}
              </div>

              <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:'var(--ink-4)',
                textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:10}}>
                Attached ({goal.resources.length})
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:8}}>
                {goal.resources.map(r => (
                  <div key={r.id} style={{
                    padding:'12px 14px', borderRadius:14, cursor:'pointer',
                    background:'rgba(255,255,255,0.7)',
                    border:`1px solid ${RES_COLOR[r.type]}22`,
                    borderLeft:`4px solid ${RES_COLOR[r.type]}`,
                    display:'flex', alignItems:'flex-start', gap:10, transition:'all 0.12s',
                  }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.95)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.7)'}
                  >
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:18,
                      color:RES_COLOR[r.type],lineHeight:1,flexShrink:0,marginTop:1}}>
                      {RES_ICON[r.type]}
                    </span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontFamily:'var(--f-body)',fontSize:13,fontWeight:700,
                        color:'var(--ink-0)',marginBottom:2,
                        overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.name}</div>
                      {r.preview && (
                        <div style={{fontFamily:'var(--f-body)',fontSize:11,color:'var(--ink-3)',lineHeight:1.4}}>
                          {r.preview}
                        </div>
                      )}
                      <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:'var(--ink-4)',marginTop:3}}>
                        Added {r.addedAt}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VISION */}
          {tab === 'vision' && (
            <div>
              <div style={{fontFamily:'var(--f-body)',fontStyle:'italic',fontSize:13,
                color:'var(--ink-3)',lineHeight:1.7,marginBottom:18}}>
                What does success look like? What does it feel like?
                Add images, mood references, or write your vision here.
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:12,marginBottom:16}}>
                {goal.visionImages.map((img,i) => (
                  <div key={i} style={{
                    aspectRatio:'4/3', borderRadius:16, cursor:'pointer',
                    background:`${goal.color}${['12','10','0e','0c'][i%4]}`,
                    border:`1px solid ${goal.color}20`,
                    display:'flex', flexDirection:'column',
                    alignItems:'center', justifyContent:'center',
                    padding:14, textAlign:'center',
                    transition:'all 0.15s ease',
                  }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}
                  >
                    <div style={{fontFamily:'Material Symbols Rounded',fontSize:32,
                      color:goal.color,marginBottom:8,fontVariationSettings:"'FILL' 1",lineHeight:1}}>
                      {['star','emoji_events','rocket_launch','celebration'][i%4]}
                    </div>
                    <div style={{fontFamily:'var(--f-body)',fontStyle:'italic',fontSize:12,
                      color:'var(--ink-1)',lineHeight:1.5}}>{img}</div>
                  </div>
                ))}
                <div onClick={addVisionImage} style={{
                  aspectRatio:'4/3', borderRadius:16, cursor:'pointer',
                  border:'1.5px dashed rgba(91,189,224,0.25)',
                  display:'flex', flexDirection:'column',
                  alignItems:'center', justifyContent:'center', gap:6,
                  transition:'all 0.14s ease',
                }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = `${goal.color}50`;
                    (e.currentTarget as HTMLElement).style.background = `${goal.color}06`
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = 'rgba(91,189,224,0.25)';
                    (e.currentTarget as HTMLElement).style.background = 'transparent'
                  }}
                >
                  <span style={{fontFamily:'Material Symbols Rounded',fontSize:28,color:'var(--ink-4)'}}>add_photo_alternate</span>
                  <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:'var(--ink-4)',
                    textTransform:'uppercase',letterSpacing:'0.5px'}}>Add vision</div>
                </div>
              </div>
              <textarea placeholder="Write your success vision in your own words..."
                style={{
                  width:'100%', minHeight:100, background:'rgba(255,255,255,0.6)',
                  border:'1px solid rgba(91,189,224,0.15)', borderRadius:14, padding:'14px 16px',
                  fontFamily:'var(--f-body)', fontStyle:'italic', fontSize:13,
                  color:'var(--ink-0)', lineHeight:1.7, resize:'none', outline:'none',
                  boxSizing:'border-box',
                }}/>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// GOAL CARD
// ─────────────────────────────────────────────────────────
function GoalCard({ goal, onSelect, onDelete }: { goal:Goal; onSelect:()=>void; onDelete: (id: number) => void }) {
  const pct    = calcPct(goal.milestones)
  const status = calcStatus(pct, goal.startDate, goal.deadline)
  const vel    = velocity(goal.journey)
  const days   = daysLeft(goal.deadline)
  const sc     = status==='ahead'?'#5DBE42':status==='on-track'?'#3A9FD4':'#E84040'

  return (
    <div onClick={onSelect} style={{
      background:'rgba(255,255,255,0.78)', backdropFilter:'blur(20px)',
      border:'1px solid rgba(255,255,255,0.92)', borderRadius:22,
      padding:'20px 22px', cursor:'pointer',
      boxShadow:'0 3px 16px rgba(58,120,180,0.09)',
      transition:'all 0.18s cubic-bezier(0.34,1.56,0.64,1)',
      position:'relative', overflow:'hidden',
    }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(-3px)'
        el.style.boxShadow = '0 10px 32px rgba(58,120,180,0.14)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.transform = 'translateY(0)'
        el.style.boxShadow = '0 3px 16px rgba(58,120,180,0.09)'
      }}
    >
      {goal.celebrate && (
        <div style={{position:'absolute',top:0,left:0,right:0,height:3,
          background:`linear-gradient(90deg,transparent,${goal.color},transparent)`,
          animation:'shimmer 2s infinite'}}/>
      )}
      {goal.streakBroken && (
        <div style={{position:'absolute',top:0,left:0,right:0,height:3,
          background:'linear-gradient(90deg,transparent,#FFC800,transparent)',opacity:0.6}}/>
      )}

      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{fontSize:24}}>{goal.emoji}</div>
          <div>
            <div style={{fontFamily:'var(--f-display)',fontSize:15,fontWeight:800,
              color:'var(--ink-0)',letterSpacing:'-0.2px',lineHeight:1.3}}>{goal.title}</div>
            <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:DOMAIN_COLOR[goal.domain],
              textTransform:'uppercase',letterSpacing:'1px',marginTop:3,
              background:`${DOMAIN_COLOR[goal.domain]}15`,display:'inline-block',
              padding:'1px 7px',borderRadius:4}}>{goal.domain}</div>
          </div>
        </div>
        <div style={{textAlign:'right'}}>
          <div style={{fontFamily:'var(--f-display)',fontSize:28,fontWeight:800,
            color:goal.color,letterSpacing:'-1px',lineHeight:1}}>{pct}%</div>
          <div style={{display:'flex',alignItems:'center',gap:4,justifyContent:'flex-end',marginTop:4}}>
            <div style={{fontSize:11}}>{goal.streakBroken ? '💔' : '🔥'}</div>
            <div style={{fontFamily:'var(--f-mono)',fontSize:9,
              color: goal.streakBroken ? '#FFC800' : '#F07830', fontWeight:700}}>
              {goal.streakBroken ? `${goal.bestStreak}d best` : `${goal.streak}d streak`}
            </div>
          </div>
        </div>
      </div>

      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',marginBottom:12}}>
        <Sparkline journey={goal.journey} color={goal.color}/>
        <div style={{textAlign:'right'}}>
          <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:sc,fontWeight:700}}>
            {status==='ahead'?'↑ Ahead':status==='on-track'?'→ On track':'↓ At risk'}
          </div>
          <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:'var(--ink-4)',marginTop:2}}>
            {days>0?`${days}d left`:'Due'}{vel!==null?` · +${vel}%`:''}
          </div>
        </div>
      </div>

      <div style={{height:6,borderRadius:3,background:'rgba(176,208,232,0.2)',overflow:'hidden',marginBottom:12}}>
        <div style={{height:'100%',borderRadius:3,width:`${pct}%`,
          background:`linear-gradient(90deg,${goal.color}aa,${goal.color})`,transition:'width 1s ease'}}/>
      </div>

      <div style={{display:'flex',gap:5,marginBottom:12}}>
        {goal.milestones.map(m => (
          <div key={m.id} style={{
            flex:1, height:5, borderRadius:3,
            background: m.status==='done'?goal.color:m.status==='active'?'rgba(255,200,0,0.5)':'rgba(176,208,232,0.2)',
            transition:'background 0.3s ease',
            boxShadow: m.isPR && m.status==='done' ? `0 0 6px ${goal.color}60` : 'none',
          }}/>
        ))}
      </div>

      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:'var(--ink-4)'}}>
          {goal.milestones.filter(m=>m.status==='done').length}/{goal.milestones.length} milestones
          {goal.resources.length>0 && ` · ${goal.resources.length} files`}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(goal.id)
          }}
          style={{
            border: '1px solid rgba(232,64,64,0.25)',
            background: 'rgba(232,64,64,0.08)',
            color: '#E84040',
            borderRadius: 999,
            padding: '3px 8px',
            cursor: 'pointer',
            fontFamily: 'var(--f-mono)',
            fontSize: 8,
            textTransform: 'uppercase'
          }}
        >
          Delete
        </button>
        {goal.celebrate && (
          <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:goal.color,
            background:`${goal.color}15`,padding:'3px 8px',borderRadius:999,
            border:`1px solid ${goal.color}30`,fontWeight:700}}>🎉 Milestone hit</div>
        )}
        {goal.streakBroken && (
          <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:'#FFC800',
            background:'rgba(255,200,0,0.1)',padding:'3px 8px',borderRadius:999,
            border:'1px solid rgba(255,200,0,0.25)',fontWeight:700}}>🌱 Rebuild streak</div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// TIMELINE VIEW
// ─────────────────────────────────────────────────────────
function TimelineView({ goals, onSelect }: { goals:Goal[]; onSelect:(g:Goal)=>void }) {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:32,paddingBottom:80}}>
      {goals.map(g => {
        const pct    = calcPct(g.milestones)
        const status = calcStatus(pct, g.startDate, g.deadline)
        const vel    = velocity(g.journey)
        const days   = daysLeft(g.deadline)
        const sc     = status==='ahead'?'#5DBE42':status==='on-track'?'#3A9FD4':'#E84040'

        return (
          <div key={g.id} style={{display:'flex',gap:0}}>
            <div style={{width:200,flexShrink:0,paddingRight:24,paddingTop:4,textAlign:'right'}}>
              <div style={{fontSize:20,marginBottom:3}}>{g.emoji}</div>
              <div style={{fontFamily:'var(--f-display)',fontSize:13,fontWeight:700,
                color:'var(--ink-0)',marginBottom:4,lineHeight:1.3}}>{g.title}</div>
              <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:'var(--ink-4)',
                textTransform:'uppercase',letterSpacing:'1px',marginBottom:8}}>{g.domain}</div>
              <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:g.streakBroken?'#FFC800':'#F07830',
                fontWeight:700,marginBottom:6}}>
                {g.streakBroken ? `💔 ${g.bestStreak}d best` : `🔥 ${g.streak}d streak`}
              </div>
              <div style={{display:'inline-flex',alignItems:'center',gap:4,
                background:`${sc}15`,border:`1px solid ${sc}30`,
                borderRadius:999,padding:'3px 9px',
                fontFamily:'var(--f-mono)',fontSize:8,color:sc,fontWeight:700}}>
                <div style={{width:5,height:5,borderRadius:'50%',background:sc}}/>
                {status==='ahead'?'Ahead':status==='on-track'?'On track':'At risk'}
              </div>
            </div>

            <div style={{width:2,background:'rgba(91,189,224,0.15)',borderRadius:2,
              flexShrink:0,position:'relative',marginTop:8}}>
              <div style={{position:'absolute',top:0,left:0,width:'100%',
                height:`${pct}%`,background:g.color,borderRadius:2,opacity:0.7}}/>
            </div>

            <div style={{flex:1,paddingLeft:24}}>
              <div onClick={() => onSelect(g)} style={{
                background:'rgba(255,255,255,0.78)',backdropFilter:'blur(20px)',
                border:'1px solid rgba(255,255,255,0.92)',borderRadius:18,
                padding:'16px 20px',marginBottom:16,cursor:'pointer',
                boxShadow:'0 3px 14px rgba(58,120,180,0.09)',
                transition:'all 0.15s ease',
              }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.transform='translateX(4px)'
                  el.style.boxShadow='0 6px 22px rgba(58,120,180,0.14)'
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.transform='translateX(0)'
                  el.style.boxShadow='0 3px 14px rgba(58,120,180,0.09)'
                }}
              >
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div style={{display:'flex',alignItems:'center',gap:12}}>
                    <div style={{fontFamily:'var(--f-display)',fontSize:24,
                      fontWeight:800,color:g.color,letterSpacing:'-0.5px'}}>{pct}%</div>
                    <Sparkline journey={g.journey} color={g.color}/>
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontFamily:'var(--f-mono)',fontSize:10,color:'var(--ink-3)',marginBottom:2}}>
                      {days>0?`${days} days left`:'Overdue'}
                    </div>
                    {vel!==null && (
                      <div style={{fontFamily:'var(--f-mono)',fontSize:9,
                        color:vel>0?'#5DBE42':'var(--ink-4)',fontWeight:600}}>
                        {vel>0?`↑ +${vel}%`:`→ ${vel}%`} velocity
                      </div>
                    )}
                  </div>
                </div>
                <div style={{height:5,borderRadius:3,background:'rgba(176,208,232,0.2)',
                  overflow:'hidden',marginTop:10}}>
                  <div style={{height:'100%',borderRadius:3,width:`${pct}%`,
                    background:`linear-gradient(90deg,${g.color}aa,${g.color})`}}/>
                </div>
              </div>

              <div style={{display:'flex',flexDirection:'column',gap:0}}>
                {g.milestones.map((m,mi) => {
                  const isDone = m.status==='done'
                  const isActive = m.status==='active'
                  return (
                    <div key={m.id} style={{display:'flex',alignItems:'flex-start',gap:14}}>
                      <div style={{width:24,flexShrink:0,display:'flex',flexDirection:'column',alignItems:'center'}}>
                        <div style={{
                          width:14,height:14,borderRadius:'50%',
                          border:`2px solid ${isDone?g.color:isActive?'#FFC800':'rgba(176,208,232,0.4)'}`,
                          background:isDone?g.color:isActive?'rgba(255,200,0,0.2)':'rgba(255,255,255,0.8)',
                          display:'flex',alignItems:'center',justifyContent:'center',
                          boxShadow:isDone?`0 0 8px ${g.color}50`:isActive?'0 0 6px rgba(255,200,0,0.3)':'none',
                          position:'relative',zIndex:2,flexShrink:0,
                        }}>
                          {isDone && <span style={{fontFamily:'Material Symbols Rounded',
                            fontSize:8,color:'white',lineHeight:1,fontVariationSettings:"'FILL' 1"}}>check</span>}
                          {isActive && <div style={{width:5,height:5,borderRadius:'50%',background:'#FFC800'}}/>}
                        </div>
                        {mi<g.milestones.length-1 && (
                          <div style={{width:1,flex:1,minHeight:28,
                            background:isDone?`${g.color}40`:isActive?'rgba(255,200,0,0.2)':'rgba(176,208,232,0.15)'}}/>
                        )}
                      </div>
                      <div style={{paddingTop:0,marginBottom:mi<g.milestones.length-1?24:0}}>
                        <div style={{display:'flex',alignItems:'center',gap:6}}>
                          <div style={{fontFamily:'var(--f-body)',fontSize:12,
                            fontWeight:isDone?600:isActive?700:500,
                            color:isDone?'var(--ink-3)':isActive?'var(--ink-0)':'var(--ink-3)'}}>{m.label}</div>
                          {m.isPR && isDone && (
                            <span style={{fontFamily:'var(--f-mono)',fontSize:8,color:'#FFC800',fontWeight:700}}>🏆 PR</span>
                          )}
                        </div>
                        {isDone && m.date && (
                          <div style={{fontFamily:'var(--f-mono)',fontSize:9,
                            color:g.color,marginTop:2,fontWeight:600}}>
                            ✓ {m.date}{m.note?` · ${m.note}`:''}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// TEMPLATES MODAL
// ─────────────────────────────────────────────────────────
function TemplatesModal({ onClose, onSelectTemplate }: {
  onClose:()=>void; onSelectTemplate:(t: typeof TEMPLATES[0])=>void
}) {
  return (
    <div style={{position:'fixed',inset:0,zIndex:400,background:'rgba(26,58,82,0.22)',
      backdropFilter:'blur(6px)',display:'flex',alignItems:'center',justifyContent:'center'}}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background:'rgba(255,255,255,0.97)',backdropFilter:'blur(24px)',
        borderRadius:24,padding:'28px 28px 24px',width:520,
        maxWidth:'calc(100vw - 40px)',
        boxShadow:'0 24px 80px rgba(58,120,180,0.18)',
        animation:'fadeIn 0.2s ease',
      }}>
        <div style={{fontFamily:'var(--f-display)',fontSize:20,fontWeight:800,
          color:'var(--ink-0)',marginBottom:4}}>Goal templates</div>
        <div style={{fontFamily:'var(--f-mono)',fontSize:10,color:'var(--ink-4)',marginBottom:20}}>
          Start with structure — edit everything after
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:9,marginBottom:20}}>
          {TEMPLATES.map(t => (
            <div key={t.name} onClick={() => onSelectTemplate(t)} style={{
              padding:'13px 18px',borderRadius:16,cursor:'pointer',
              background:'rgba(255,255,255,0.7)',
              border:`1px solid ${t.color}18`,borderLeft:`4px solid ${t.color}`,
              display:'flex',alignItems:'center',gap:14,
              transition:'all 0.14s ease',
            }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.95)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.7)'}
            >
              <div style={{fontSize:22}}>{t.emoji}</div>
              <div style={{flex:1}}>
                <div style={{fontFamily:'var(--f-body)',fontSize:13,fontWeight:700,
                  color:'var(--ink-0)',marginBottom:5}}>{t.name}</div>
                <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
                  {t.milestones.map(m => (
                    <span key={m} style={{fontFamily:'var(--f-mono)',fontSize:8,color:t.color,
                      background:`${t.color}10`,padding:'2px 7px',borderRadius:4,
                      border:`1px solid ${t.color}22`}}>{m}</span>
                  ))}
                </div>
              </div>
              <span style={{fontFamily:'Material Symbols Rounded',fontSize:18,color:'var(--ink-4)'}}>
                chevron_right
              </span>
            </div>
          ))}
        </div>
        <button onClick={onClose} style={{
          width:'100%',padding:'10px',borderRadius:12,border:'none',
          background:'rgba(176,208,232,0.12)',cursor:'pointer',
          fontFamily:'var(--f-body)',fontSize:12,fontWeight:600,color:'var(--ink-3)',
        }}>Start from scratch instead</button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// CREATE GOAL MODAL
// ─────────────────────────────────────────────────────────
function CreateGoalModal({ onClose, onCreated, prefill }: {
  onClose: () => void
  onCreated: (g: Goal) => void
  prefill?: { title: string; emoji: string; color: string; domain: Domain; milestones: string[] }
}) {
  const [title, setTitle] = useState(prefill?.title || '')
  const [why, setWhy] = useState('')
  const [domain, setDomain] = useState<Domain>(prefill?.domain || 'Personal')
  const [deadline, setDeadline] = useState('')
  const [milestoneLabels, setMilestoneLabels] = useState<string[]>(prefill?.milestones || [''])
  const [saving, setSaving] = useState(false)

  const addMs = () => setMilestoneLabels([...milestoneLabels, ''])
  const removeMs = (i: number) => setMilestoneLabels(milestoneLabels.filter((_,idx) => idx !== i))
  const updateMs = (i: number, v: string) => {
    const updated = [...milestoneLabels]; updated[i] = v; setMilestoneLabels(updated)
  }

  const handleCreate = async () => {
    if (!title.trim()) return
    setSaving(true)
    try {
      // POST to backend
      const res = await fetch('http://localhost:8000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title, description: why, category: domain.toLowerCase(),
          target_date: deadline || undefined, status: 'active', progress_percent: 0,
        }),
      })
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(`Server error (${res.status}): ${errorData.detail || 'Unknown error'}`)
      }
      
      const backendGoal = await res.json()

      // Create local rich goal object
      const newGoal: Goal = {
        id: backendGoal.id || Date.now(),
        emoji: prefill?.emoji || '🎯',
        color: prefill?.color || DOMAIN_COLOR[domain],
        title, why, domain,
        startDate: new Date().toISOString().split('T')[0],
        deadline: deadline || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
        streak: 0, bestStreak: 0, streakBroken: false,
        tags: [],
        milestones: milestoneLabels.filter(l => l.trim()).map((l, i) => ({
          id: i + 1, label: l, status: i === 0 ? 'active' as const : 'todo' as const,
        })),
        resources: [],
        journey: [{ date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), pct: 0, note: 'Started' }],
        linkedHabits: [],
        linkedTasks: [],
        visionImages: [],
        monthlyNarrative: 'Just started — the journey begins now.',
        celebrate: false,
      }
      onCreated(newGoal)
      onClose()
    } catch (error) {
      console.error('Goal creation error:', error)
      alert(`Failed to save goal: ${error instanceof Error ? error.message : 'Unknown error'}\n\nMake sure backend is running at http://localhost:8000`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div onClick={onClose} style={{
      position:'fixed', inset:0, zIndex:400, background:'rgba(26,58,82,0.3)',
      backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center',
      padding:24, animation:'fadeIn 0.2s ease',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:'rgba(255,255,255,0.97)', backdropFilter:'blur(24px)',
        borderRadius:24, padding:'28px', width:560, maxWidth:'100%',
        maxHeight:'85vh', overflowY:'auto',
        boxShadow:'0 24px 80px rgba(58,120,180,0.22)',
      }}>
        <div style={{fontFamily:'var(--f-display)',fontSize:22,fontWeight:800,
          color:'var(--ink-0)',marginBottom:4}}>
          {prefill?.emoji || '🎯'} {prefill ? 'Create from template' : 'New Goal'}
        </div>
        <div style={{fontFamily:'var(--f-mono)',fontSize:10,color:'var(--ink-4)',marginBottom:20}}>
          Define what you want to achieve and break it into milestones
        </div>

        {/* Title */}
        <div style={{marginBottom:14}}>
          <label style={{display:'block',fontFamily:'var(--f-mono)',fontSize:10,fontWeight:600,
            color:'var(--ink-2)',marginBottom:5,textTransform:'uppercase',letterSpacing:'1px'}}>Goal Title *</label>
          <input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="e.g., Land an ML internship by June"
            style={{width:'100%',padding:'11px 14px',border:'1px solid rgba(176,208,232,0.3)',
              borderRadius:10,fontFamily:'var(--f-body)',fontSize:14,color:'var(--ink-0)',
              background:'rgba(255,255,255,0.7)',boxSizing:'border-box',outline:'none'}}/>
        </div>

        {/* Why */}
        <div style={{marginBottom:14}}>
          <label style={{display:'block',fontFamily:'var(--f-mono)',fontSize:10,fontWeight:600,
            color:'var(--ink-2)',marginBottom:5,textTransform:'uppercase',letterSpacing:'1px'}}>Why this matters</label>
          <textarea value={why} onChange={e => setWhy(e.target.value)}
            placeholder="What will achieving this mean for you?"
            style={{width:'100%',padding:'11px 14px',border:'1px solid rgba(176,208,232,0.3)',
              borderRadius:10,fontFamily:'var(--f-body)',fontSize:14,color:'var(--ink-0)',
              background:'rgba(255,255,255,0.7)',minHeight:70,resize:'none',boxSizing:'border-box',outline:'none'}}/>
        </div>

        {/* Domain + Deadline */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>
          <div>
            <label style={{display:'block',fontFamily:'var(--f-mono)',fontSize:10,fontWeight:600,
              color:'var(--ink-2)',marginBottom:5,textTransform:'uppercase'}}>Domain</label>
            <select value={domain} onChange={e => setDomain(e.target.value as Domain)}
              style={{width:'100%',padding:'10px 12px',border:'1px solid rgba(176,208,232,0.3)',
                borderRadius:10,fontFamily:'var(--f-body)',fontSize:14,color:'var(--ink-0)',
                background:'rgba(255,255,255,0.7)',boxSizing:'border-box'}}>
              {Object.keys(DOMAIN_COLOR).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label style={{display:'block',fontFamily:'var(--f-mono)',fontSize:10,fontWeight:600,
              color:'var(--ink-2)',marginBottom:5,textTransform:'uppercase'}}>Deadline</label>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
              style={{width:'100%',padding:'10px 12px',border:'1px solid rgba(176,208,232,0.3)',
                borderRadius:10,fontFamily:'var(--f-body)',fontSize:14,color:'var(--ink-0)',
                background:'rgba(255,255,255,0.7)',boxSizing:'border-box'}}/>
          </div>
        </div>

        {/* Milestones */}
        <div style={{marginBottom:20,paddingTop:12,borderTop:'1px solid rgba(176,208,232,0.15)'}}>
          <label style={{display:'block',fontFamily:'var(--f-mono)',fontSize:10,fontWeight:600,
            color:'var(--ink-2)',marginBottom:8,textTransform:'uppercase',letterSpacing:'1px'}}>
            Milestones ({milestoneLabels.filter(l => l.trim()).length})
          </label>
          {milestoneLabels.map((ml, i) => (
            <div key={i} style={{display:'flex',gap:8,marginBottom:6}}>
              <div style={{width:22,height:22,borderRadius:6,border:'2px solid rgba(176,208,232,0.4)',
                display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:6,
                fontFamily:'var(--f-mono)',fontSize:9,color:'var(--ink-4)'}}>{i+1}</div>
              <input value={ml} onChange={e => updateMs(i, e.target.value)}
                placeholder={`Milestone ${i+1}`}
                style={{flex:1,padding:'8px 12px',border:'1px solid rgba(176,208,232,0.25)',
                  borderRadius:8,fontFamily:'var(--f-body)',fontSize:13,
                  background:'rgba(255,255,255,0.6)',boxSizing:'border-box',outline:'none'}}/>
              {milestoneLabels.length > 1 && (
                <button onClick={() => removeMs(i)} style={{
                  width:28,height:28,borderRadius:6,border:'none',marginTop:4,
                  background:'rgba(232,64,64,0.08)',color:'#E84040',cursor:'pointer',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  fontFamily:'Material Symbols Rounded',fontSize:14,
                }}>close</button>
              )}
            </div>
          ))}
          <button onClick={addMs} style={{
            width:'100%',padding:'8px',borderRadius:8,marginTop:4,
            border:'1.5px dashed rgba(91,189,224,0.25)',background:'transparent',
            cursor:'pointer',fontFamily:'var(--f-body)',fontSize:12,fontWeight:600,
            color:'var(--ink-4)',display:'flex',alignItems:'center',justifyContent:'center',gap:4,
          }}>
            <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>add</span>
            Add milestone
          </button>
        </div>

        {/* Buttons */}
        <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
          <button onClick={onClose} style={{
            padding:'10px 20px',border:'1px solid rgba(176,208,232,0.3)',
            background:'transparent',borderRadius:10,fontFamily:'var(--f-body)',
            fontSize:13,fontWeight:600,color:'var(--ink-2)',cursor:'pointer',
          }}>Cancel</button>
          <button onClick={handleCreate} disabled={!title.trim() || saving} style={{
            padding:'10px 24px',border:'none',borderRadius:10,
            background: title.trim() && !saving ? 'linear-gradient(135deg,#7AD660,#5DBE42)' : 'rgba(176,208,232,0.2)',
            color:'white',fontFamily:'var(--f-body)',fontSize:13,fontWeight:700,
            cursor: title.trim() && !saving ? 'pointer' : 'not-allowed',
            boxShadow: title.trim() && !saving ? '0 4px 14px rgba(93,190,66,0.3)' : 'none',
          }}>{saving ? 'Creating...' : 'Create Goal'}</button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────────────────
export default function GoalsPage() {
  const { isCollapsed } = useSidebar()
  const [goals, setGoals]              = useState<Goal[]>(INITIAL_GOALS)
  const [view, setView]                = useState<View>('grid')
  const [selected, setSelected]        = useState<Goal | null>(null)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showCreate, setShowCreate]    = useState(false)
  const [createPrefill, setCreatePrefill] = useState<{ title:string; emoji:string; color:string; domain:Domain; milestones:string[] } | undefined>()
  const [filter, setFilter]            = useState<Domain | 'All'>('All')

  // Fetch goals from backend on mount
  useEffect(() => {
    fetch('http://localhost:8000/api/goals')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const loaded: Goal[] = data.map((g: any) => ({
            id: g.id,
            emoji: g.emoji || '🎯',
            color: DOMAIN_COLOR[(g.category?.charAt(0).toUpperCase() + g.category?.slice(1)) as Domain] || '#3A9FD4',
            title: g.title,
            why: g.description || '',
            domain: (g.category?.charAt(0).toUpperCase() + g.category?.slice(1)) as Domain || 'Personal',
            startDate: g.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
            deadline: g.target_date || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
            streak: g.streak || 0,
            bestStreak: g.best_streak || 0,
            streakBroken: false,
            milestones: g.milestones || [],
            resources: g.resources || [],
            journey: g.journey || [{ date: 'Start', pct: 0, note: 'Started' }],
            linkedHabits: g.linked_habits || [],
            linkedTasks: g.linked_tasks || [],
            visionImages: g.vision_images || [],
            monthlyNarrative: g.narrative || '',
            tags: g.tags || [],
          }))
          setGoals(loaded)
        }
      })
      .catch(() => { /* keep local data */ })
  }, [])

  const handleUpdateGoal = useCallback((updated: Goal) => {
    setGoals(prev => prev.map(g => g.id === updated.id ? updated : g))
    setSelected(prev => prev?.id === updated.id ? updated : prev)
    // Persist to backend
    const pct = calcPct(updated.milestones)
    fetch(`http://localhost:8000/api/goals/${updated.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        progress_percent: pct,
        milestones: updated.milestones,
        resources: updated.resources,
        streak: updated.streak,
        best_streak: updated.bestStreak,
        journey: updated.journey,
        tags: updated.tags,
        vision_images: updated.visionImages,
        narrative: updated.monthlyNarrative,
      }),
    }).catch(e => console.error('Failed to save goal:', e))
  }, [])

  const handleCreated = useCallback((newGoal: Goal) => {
    setGoals(prev => [...prev, newGoal])
  }, [])

  const handleDeleteGoal = useCallback(async (goalId: number) => {
    if (!confirm('Delete this goal?')) return
    try {
      const res = await fetch(`http://localhost:8000/api/goals/${goalId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setGoals(prev => prev.filter(g => g.id !== goalId))
      setSelected(prev => (prev?.id === goalId ? null : prev))
    } catch (e) {
      console.error('Failed to delete goal', e)
      alert('Failed to delete goal')
    }
  }, [])

  const handleTemplateSelect = useCallback((t: typeof TEMPLATES[0]) => {
    setShowTemplates(false)
    setCreatePrefill({
      title: t.name,
      emoji: t.emoji,
      color: t.color,
      domain: t.domain,
      milestones: t.milestones,
    })
    setShowCreate(true)
  }, [])

  const handleNewBlank = useCallback(() => {
    setCreatePrefill(undefined)
    setShowCreate(true)
  }, [])

  const domains: (Domain|'All')[] = ['All','Career','Health','Finance','Learning','Personal','Project']
  const filtered = filter==='All' ? goals : goals.filter(g => g.domain===filter)

  const totalPct        = goals.length ? Math.round(goals.reduce((s,g) => s+calcPct(g.milestones),0) / goals.length) : 0
  const goalsOnTrack    = goals.filter(g => calcStatus(calcPct(g.milestones),g.startDate,g.deadline)!=='at-risk').length
  const totalMilestones = goals.reduce((s,g) => s+g.milestones.filter(m=>m.status==='done').length, 0)
  const totalFiles      = goals.reduce((s,g) => s+g.resources.length, 0)

  return (
    <>
      <style>{`
        @keyframes shimmer { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes fadeIn { from{opacity:0;transform:scale(0.97)} to{opacity:1;transform:scale(1)} }
        .gscroll::-webkit-scrollbar { width:4px }
        .gscroll::-webkit-scrollbar-thumb { background:rgba(91,189,224,0.22); border-radius:2px }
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
        <div className={`main${isCollapsed ? ' collapsed' : ''}`}>
          <header className="topbar">
            <div>
              <div className="tb-eye">
                <div className="live-dot"/>
                <span>{goalsOnTrack}/{goals.length} on track · {totalMilestones} milestones done</span>
              </div>
              <div className="tb-greeting">Goals</div>
            </div>
            <div className="tb-right">
              <div style={{display:'flex',gap:3,padding:3,borderRadius:999,
                background:'rgba(255,255,255,0.75)',backdropFilter:'blur(12px)',
                border:'1px solid rgba(255,255,255,0.95)',
                boxShadow:'0 2px 8px rgba(58,120,180,0.08)'}}>
                {(['grid','timeline'] as View[]).map(v => (
                  <button key={v} onClick={() => setView(v)} style={{
                    padding:'6px 16px',borderRadius:999,border:'none',cursor:'pointer',
                    fontFamily:'var(--f-mono)',fontSize:9,letterSpacing:'0.5px',textTransform:'uppercase',
                    background:view===v?'linear-gradient(135deg,#7AD660,#5DBE42)':'transparent',
                    color:view===v?'white':'var(--ink-3)',fontWeight:view===v?700:400,
                    transition:'all 0.14s ease',
                    boxShadow:view===v?'0 2px 8px rgba(93,190,66,0.3)':'none',
                  }}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:12,marginRight:4}}>
                      {v==='grid'?'grid_view':'timeline'}
                    </span>{v}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowTemplates(true)} style={{
                display:'flex',alignItems:'center',gap:6,
                background:'rgba(255,255,255,0.75)',backdropFilter:'blur(12px)',
                border:'1px solid rgba(91,189,224,0.2)',borderRadius:999,
                padding:'7px 16px',fontFamily:'var(--f-mono)',fontSize:9,
                color:'var(--ink-2)',cursor:'pointer',letterSpacing:'0.5px',
                textTransform:'uppercase',fontWeight:600,
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>auto_awesome</span>
                Templates
              </button>
              <button onClick={handleNewBlank} style={{
                display:'flex',alignItems:'center',gap:6,
                background:'linear-gradient(135deg,#7AD660,#5DBE42)',
                color:'white',border:'none',borderRadius:999,
                padding:'8px 18px',fontFamily:'var(--f-body)',
                fontSize:13,fontWeight:700,cursor:'pointer',
                boxShadow:'0 4px 14px rgba(93,190,66,0.3)',
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:16}}>add</span>
                New Goal
              </button>
            </div>
          </header>

          <div className="content gscroll" style={{paddingTop:16,paddingBottom:80}}>

            {/* Summary cards */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:20}}>
              {[
                {label:'Overall',     val:`${totalPct}%`,           icon:'trending_up',   color:'#5DBE42'},
                {label:'On track',    val:`${goalsOnTrack}/${goals.length}`, icon:'check_circle', color:'#3A9FD4'},
                {label:'Milestones',  val:String(totalMilestones),  icon:'flag',          color:'#9B6FD4'},
                {label:'Files',       val:String(totalFiles),       icon:'attach_file',   color:'#FFC800'},
              ].map(s => (
                <div key={s.label} style={{
                  background:'rgba(255,255,255,0.78)',backdropFilter:'blur(20px)',
                  border:'1px solid rgba(255,255,255,0.92)',borderRadius:18,
                  padding:'14px 16px',display:'flex',alignItems:'center',gap:12,
                  boxShadow:'0 3px 12px rgba(58,120,180,0.07)',
                }}>
                  <div style={{width:36,height:36,borderRadius:12,background:`${s.color}15`,
                    display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:20,
                      color:s.color,lineHeight:1,fontVariationSettings:"'FILL' 1"}}>{s.icon}</span>
                  </div>
                  <div>
                    <div style={{fontFamily:'var(--f-display)',fontSize:20,fontWeight:800,
                      color:'var(--ink-0)',letterSpacing:'-0.3px',lineHeight:1}}>{s.val}</div>
                    <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:'var(--ink-4)',
                      textTransform:'uppercase',letterSpacing:'1px',marginTop:3}}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Domain filters */}
            <div style={{display:'flex',gap:6,marginBottom:20,flexWrap:'wrap'}}>
              {domains.map(d => (
                <button key={d} onClick={() => setFilter(d)} style={{
                  padding:'6px 14px',borderRadius:999,cursor:'pointer',
                  fontFamily:'var(--f-mono)',fontSize:9,letterSpacing:'0.5px',
                  textTransform:'uppercase',fontWeight:600,
                  background:filter===d
                    ?(d==='All'?'linear-gradient(135deg,#7AD660,#5DBE42)':`linear-gradient(135deg,${DOMAIN_COLOR[d as Domain]}bb,${DOMAIN_COLOR[d as Domain]})`)
                    :'rgba(255,255,255,0.7)',
                  color:filter===d?'white':'var(--ink-3)',
                  backdropFilter:'blur(12px)',
                  border:filter===d?'none':'1px solid rgba(91,189,224,0.18)',
                  boxShadow:filter===d?'0 2px 8px rgba(58,120,180,0.15)':'none',
                  transition:'all 0.14s ease',
                }}>{d}</button>
              ))}
            </div>

            {view==='grid' ? (
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
                {filtered.map(g => (
                  <GoalCard key={g.id} goal={g} onSelect={() => setSelected(g)} onDelete={handleDeleteGoal}/>
                ))}
              </div>
            ) : (
              <TimelineView goals={filtered} onSelect={setSelected}/>
            )}
          </div>
        </div>
      </div>

      {selected && <GoalDetail goal={selected} onClose={() => setSelected(null)} onUpdate={handleUpdateGoal} onDelete={handleDeleteGoal}/>}
      {showTemplates && <TemplatesModal onClose={() => setShowTemplates(false)} onSelectTemplate={handleTemplateSelect}/>}
      {showCreate && <CreateGoalModal onClose={() => setShowCreate(false)} onCreated={handleCreated} prefill={createPrefill}/>}
    </>
  )
}
