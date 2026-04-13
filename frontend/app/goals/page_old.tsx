'use client'
import { useState } from 'react'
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
  isPR?: boolean   // completed faster than expected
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
  streakBroken?: boolean               // for graceful failure
  milestones: Milestone[]
  resources: Resource[]
  journey: JourneyEntry[]
  linkedHabits: string[]; linkedTasks: string[]
  visionImages: string[]               // placeholder urls or labels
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
const GOALS: Goal[] = [
  {
    id: 1, emoji: '💻', color: '#3A9FD4',
    title: 'Land ML/AI Internship',
    why: 'Real-world experience before final year — the difference between a resume and a story.',
    domain: 'Career', startDate: '2026-01-01', deadline: '2026-06-30',
    streak: 14, bestStreak: 21, streakBroken: false,
    tags: ['career', 'ml', 'portfolio'],
    milestones: [
      { id:1, label:'NyayaSetu complete',     status:'done',   date:'Feb 12', note:'Citation graph + NER pipeline shipped', isPR:true },
      { id:2, label:'DermLens complete',      status:'done',   date:'Mar 01', note:'Grad-CAM explainability added' },
      { id:3, label:'Portfolio site live',    status:'active' },
      { id:4, label:'Applications sent (5+)', status:'todo' },
      { id:5, label:'First interview',        status:'todo' },
    ],
    resources: [
      { id:1, name:'NyayaSetu README.md', type:'doc',  addedAt:'Mar 1',  preview:'Indian legal document intelligence — DistilBERT NER + FAISS RAG' },
      { id:2, name:'Resume v4.pdf',       type:'doc',  addedAt:'Mar 10', preview:'Updated with DermLens and NyayaSetu projects' },
      { id:3, name:'Target companies',    type:'note', addedAt:'Mar 15', preview:'Sarvam AI, Lexi, Krutrim, Dhruva — prioritised by team fit' },
      { id:4, name:'HuggingFace Profile', type:'link', addedAt:'Feb 20', url:'https://huggingface.co' },
    ],
    journey: [
      { date:'Jan 15', pct:10, note:'Started NyayaSetu' },
      { date:'Feb 01', pct:22, note:'NER training done' },
      { date:'Feb 12', pct:40, note:'NyayaSetu shipped 🎉' },
      { date:'Mar 01', pct:64, note:'DermLens shipped 🎉' },
      { date:'Mar 25', pct:64, note:'Portfolio in progress' },
    ],
    linkedHabits: ['Daily coding practice', 'LeetCode 30 min'],
    linkedTasks: ['Push NyayaSetu pipeline', 'Update portfolio README', 'Draft cover letter template', 'Apply to Sarvam AI'],
    visionImages: ['Working at a fast-moving AI startup', 'First salary credited', 'GitHub profile all green', 'Team standup with real engineers'],
    monthlyNarrative: 'March was a breakout month. You shipped DermLens — your second complete ML project — and your GitHub profile now tells a real story. The portfolio is the only remaining unlock before applications. At your current pace, you\'ll have 3 applications sent before April ends. The internship is no longer hypothetical.',
    celebrate: false,
  },
  {
    id: 2, emoji: '🚀', color: '#9B6FD4',
    title: 'Ship Studious v1',
    why: 'Launch a product before graduation — proof that I can build, not just learn.',
    domain: 'Project', startDate: '2026-02-01', deadline: '2026-08-15',
    streak: 9, bestStreak: 9, streakBroken: false,
    tags: ['product', 'fullstack', 'launch'],
    milestones: [
      { id:1, label:'Design system locked',  status:'done', date:'Mar 10', note:'Sunny Day theme finalised', isPR:true },
      { id:2, label:'All 10 pages built',    status:'done', date:'Mar 25', note:'Frontend complete' },
      { id:3, label:'Backend + DB live',     status:'active' },
      { id:4, label:'Beta users (10)',       status:'todo' },
      { id:5, label:'v1 public launch',      status:'todo' },
    ],
    resources: [
      { id:1, name:'Master Blueprint',      type:'doc',  addedAt:'Feb 5',  preview:'Full architecture — FastAPI + Supabase + Next.js + Groq' },
      { id:2, name:'Supabase schema draft', type:'doc',  addedAt:'Mar 20', preview:'tasks, goals, habits, diary, finance tables' },
      { id:3, name:'Component library',     type:'link', addedAt:'Mar 1' },
    ],
    journey: [
      { date:'Feb 01', pct:0,  note:'Kicked off' },
      { date:'Feb 15', pct:15, note:'Dashboard + Tasks' },
      { date:'Mar 01', pct:35, note:'5 pages done' },
      { date:'Mar 15', pct:55, note:'8 pages done' },
      { date:'Mar 25', pct:70, note:'All pages done' },
    ],
    linkedHabits: ['Ship something daily'],
    linkedTasks: ['Design Supabase schema', 'Build FastAPI endpoints', 'Wire up tasks API', 'Deploy to Vercel'],
    visionImages: ['First real user signing up', 'Product Hunt launch day', 'Portfolio screenshot with live URL', 'App Store listing'],
    monthlyNarrative: 'Studious went from concept to 10 complete pages in March. The frontend is done — all 10 pages, consistent design, working navigation. Next milestone is the backend. Once tasks and goals are wired to real data, the app becomes usable by someone other than you. That\'s the moment everything changes.',
    celebrate: true,
  },
  {
    id: 3, emoji: '📚', color: '#5DBE42',
    title: 'Read 24 Books This Year',
    why: 'Stay curious outside tech — every book a different lens on the world.',
    domain: 'Learning', startDate: '2026-01-01', deadline: '2026-12-31',
    streak: 0, bestStreak: 14, streakBroken: true,
    tags: ['reading', 'personal'],
    milestones: [
      { id:1, label:'6 books',  status:'done',   date:'Mar 1', note:'Atomic Habits, Deep Work, SICP, The Goal, Sapiens, Shoe Dog' },
      { id:2, label:'12 books', status:'active' },
      { id:3, label:'18 books', status:'todo' },
      { id:4, label:'24 books', status:'todo' },
    ],
    resources: [
      { id:1, name:'Reading list 2026',  type:'note', addedAt:'Jan 1',  preview:'All 24 books — fiction + non-fiction, one per domain' },
      { id:2, name:'Book notes (Notion)', type:'link', addedAt:'Feb 1' },
    ],
    journey: [
      { date:'Jan 15', pct:8,  note:'2 books' },
      { date:'Feb 01', pct:17, note:'4 books' },
      { date:'Mar 01', pct:25, note:'6 books' },
      { date:'Mar 25', pct:25, note:'Streak broken — Studious sprint took over' },
    ],
    linkedHabits: ['30 min reading before bed'],
    linkedTasks: ['Pick next 3 books', 'Schedule reading time in calendar'],
    visionImages: ['Shelf of 24 read books', '24 check marks in January 2027', 'Notes from every book in one place'],
    monthlyNarrative: 'March stalled at 6 books. The Studious build took over your evenings — which is fine, that was the right call. Your 14-day reading streak is still your best ever. The goal is intact: 2 books a month gets you to 24. April is a reset, not a failure.',
    celebrate: false,
  },
]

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
  { emoji:'💼', name:'Land a Job / Internship', color:'#3A9FD4', milestones:['Build portfolio','Apply to 10+','Get interview','Offer received'] },
  { emoji:'🏋️', name:'Fitness Goal',            color:'#5DBE42', milestones:['Baseline check','Week 4','Week 8','Goal hit'] },
  { emoji:'💻', name:'Launch a Project',         color:'#9B6FD4', milestones:['Scope locked','MVP built','Beta users','Public launch'] },
  { emoji:'📖', name:'Learn a Skill',            color:'#F07830', milestones:['Start course','First project','Portfolio piece','Job-ready'] },
  { emoji:'💰', name:'Financial Goal',           color:'#FFC800', milestones:['Budget set','25% saved','50% saved','Goal reached'] },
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
// PULSE BLOCK — always visible above tabs
// Adapts tone: celebration / coaching / graceful failure
// ─────────────────────────────────────────────────────────
function PulseBlock({ goal, pct, status }: { goal:Goal; pct:number; status:string }) {
  const vel = velocity(goal.journey)

  // Graceful failure state
  if (goal.streakBroken) {
    return (
      <div style={{
        background:'rgba(255,200,0,0.08)', border:'1px solid rgba(255,200,0,0.25)',
        borderRadius:16, padding:'14px 16px', marginBottom:14,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
          <div style={{ fontSize:18 }}>🌱</div>
          <div style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight:700, color:'var(--ink-0)' }}>
            Streak paused — that's fine
          </div>
        </div>
        <div style={{ fontFamily:'var(--f-body)', fontSize:12, color:'var(--ink-2)', lineHeight:1.6, marginBottom:10 }}>
          Your best was <strong style={{color:'var(--sun-warm)'}}>{goal.bestStreak} days</strong>. 
          The goal itself is still alive — you're at {pct}%, 
          which is exactly where you need to be. Last time you rebuilt with a single small action.
        </div>
        <button style={{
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

  // Celebration state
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
          All 10 pages shipped. That's a real product now. The backend is next — 
          and at your current velocity, you're tracking ahead of schedule.
        </div>
      </div>
    )
  }

  // Standard coaching state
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
          <div style={{ fontFamily:'var(--f-mono)', fontSize:11, fontWeight:800, color:'#F07830' }}>
            {goal.streak}
          </div>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)', textTransform:'uppercase' }}>
            day streak
          </div>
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
// GOAL DETAIL PANEL
// ─────────────────────────────────────────────────────────
function GoalDetail({ goal, onClose }: { goal:Goal; onClose:()=>void }) {
  const [tab, setTab]       = useState<Tab>('overview')
  const [milView, setMilView] = useState<MilView>('list')
  const [ms, setMs]         = useState(goal.milestones)
  const [note, setNote]     = useState('')

  const pct    = calcPct(ms)
  const exp    = expectedPct(goal.startDate, goal.deadline)
  const status = calcStatus(pct, goal.startDate, goal.deadline)
  const vel    = velocity(goal.journey)
  const days   = daysLeft(goal.deadline)
  const sc     = status==='ahead' ? '#5DBE42' : status==='on-track' ? '#3A9FD4' : '#E84040'

  const toggleM = (id:number) =>
    setMs(prev => prev.map(m =>
      m.id===id ? { ...m,
        status: m.status==='done' ? 'todo' : m.status==='todo' ? 'active' : 'done',
      } : m
    ))

  const TABS: {key:Tab; icon:string; label:string}[] = [
    { key:'overview',   icon:'dashboard',     label:'Overview' },
    { key:'milestones', icon:'check_circle',  label:'Milestones' },
    { key:'resources',  icon:'folder_open',   label:'Resources' },
    { key:'vision',     icon:'auto_awesome',  label:'Vision' },
  ]

  return (
    <div style={{
      position:'fixed', top:0, right:0, bottom:0, width:440, zIndex:300,
      background:'rgba(255,255,255,0.96)', backdropFilter:'blur(28px)',
      borderLeft:'1px solid rgba(91,189,224,0.18)',
      boxShadow:'-12px 0 60px rgba(58,120,180,0.13)',
      display:'flex', flexDirection:'column',
    }}>

      {/* ── Header ─────────────────────────────── */}
      <div style={{ padding:'20px 22px 0', flexShrink:0 }}>

        {/* Title row */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ fontSize:26 }}>{goal.emoji}</div>
            <div>
              <div style={{ fontFamily:'var(--f-display)', fontSize:17, fontWeight:800,
                color:'var(--ink-0)', letterSpacing:'-0.2px', lineHeight:1.25 }}>{goal.title}</div>
              <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:3 }}>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:8,
                  color:DOMAIN_COLOR[goal.domain], textTransform:'uppercase',
                  letterSpacing:'1px', background:`${DOMAIN_COLOR[goal.domain]}15`,
                  padding:'1px 7px', borderRadius:4 }}>{goal.domain}</div>
                {goal.tags?.map(t => (
                  <div key={t} style={{ fontFamily:'var(--f-mono)', fontSize:8,
                    color:'var(--ink-4)', padding:'1px 7px',
                    background:'rgba(176,208,232,0.15)', borderRadius:4 }}>#{t}</div>
                ))}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{
            width:30, height:30, borderRadius:8, border:'none',
            background:'rgba(176,208,232,0.15)', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center', color:'var(--ink-3)',
          }}>
            <span style={{fontFamily:'Material Symbols Rounded',fontSize:18}}>close</span>
          </button>
        </div>

        {/* Why */}
        <div style={{ background:`${goal.color}0d`, border:`1px solid ${goal.color}22`,
          borderRadius:12, padding:'10px 14px', marginBottom:12 }}>
          <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:goal.color,
            textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:3, fontWeight:700 }}>
            Why this matters
          </div>
          <div style={{ fontFamily:'var(--f-body)', fontStyle:'italic', fontSize:12,
            color:'var(--ink-1)', lineHeight:1.6 }}>"{goal.why}"</div>
        </div>

        {/* Stats row */}
        <div style={{ display:'flex', gap:7, marginBottom:10 }}>
          {[
            { label:'Progress',  val:`${pct}%`,                  color:goal.color },
            { label:'Expected',  val:`${exp}%`,                  color:'var(--ink-3)' },
            { label:'Days left', val:days>0?`${days}d`:'Due',    color:days<14?'#E84040':'var(--ink-2)' },
            { label:'Velocity',  val:vel!==null?`+${vel}%`:'—',  color:vel&&vel>0?'#5DBE42':'var(--ink-3)' },
          ].map(s => (
            <div key={s.label} style={{ flex:1, background:'rgba(255,255,255,0.7)',
              border:'1px solid rgba(91,189,224,0.15)', borderRadius:12, padding:'8px 0', textAlign:'center' }}>
              <div style={{ fontFamily:'var(--f-display)', fontSize:15,
                fontWeight:800, color:s.color, lineHeight:1 }}>{s.val}</div>
              <div style={{ fontFamily:'var(--f-mono)', fontSize:7.5, color:'var(--ink-4)',
                textTransform:'uppercase', letterSpacing:'1px', marginTop:3 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Progress bar with expected marker */}
        <div style={{ height:6, borderRadius:3, background:'rgba(176,208,232,0.2)',
          overflow:'visible', marginBottom:5, position:'relative' }}>
          <div style={{ height:'100%', width:`${pct}%`, borderRadius:3,
            background:`linear-gradient(90deg,${goal.color}aa,${goal.color})`,
            transition:'width 0.8s ease', position:'absolute', top:0, left:0 }}/>
          {/* Expected marker */}
          <div style={{ position:'absolute', top:'-3px', left:`${exp}%`,
            transform:'translateX(-50%)', width:2, height:12,
            background:'rgba(58,120,180,0.3)', borderRadius:1 }}/>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between',
          fontFamily:'var(--f-mono)', fontSize:7.5, color:'var(--ink-4)', marginBottom:12 }}>
          <span>Expected: {exp}%</span>
          <span style={{ color:sc, fontWeight:700 }}>
            {status==='ahead'?'↑ Ahead':status==='on-track'?'→ On track':'↓ Behind'}
          </span>
        </div>

        {/* Journey arc */}
        <div style={{ background:'rgba(255,255,255,0.7)', border:'1px solid rgba(91,189,224,0.1)',
          borderRadius:12, padding:'10px 14px', marginBottom:12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:7 }}>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)',
              textTransform:'uppercase', letterSpacing:'1.5px' }}>Journey Arc</div>
            <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:goal.color, fontWeight:600 }}>
              {goal.journey.length} checkpoints
            </div>
          </div>
          <Sparkline journey={goal.journey} color={goal.color} width={370} height={44}/>
          <div style={{ display:'flex', justifyContent:'space-between',
            fontFamily:'var(--f-mono)', fontSize:7.5, color:'var(--ink-4)', marginTop:5 }}>
            <span>{goal.journey[0]?.date} · {goal.journey[0]?.pct}%</span>
            <span>{goal.journey[goal.journey.length-1]?.date} · {goal.journey[goal.journey.length-1]?.pct}%</span>
          </div>
        </div>

        {/* ── PULSE BLOCK ── */}
        <PulseBlock goal={goal} pct={pct} status={status}/>

        {/* Tab bar */}
        <div style={{ display:'flex', borderBottom:'1px solid rgba(91,189,224,0.12)', marginBottom:0 }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:4,
              padding:'8px 0', border:'none', background:'transparent', cursor:'pointer',
              fontFamily:'var(--f-mono)', fontSize:8, letterSpacing:'0.3px', textTransform:'uppercase',
              color: tab===t.key ? goal.color : 'var(--ink-4)',
              borderBottom: tab===t.key ? `2px solid ${goal.color}` : '2px solid transparent',
              fontWeight: tab===t.key ? 700 : 400,
              transition:'all 0.14s ease', marginBottom:'-1px',
            }}>
              <span style={{fontFamily:'Material Symbols Rounded',fontSize:11,lineHeight:1}}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Tab content ─────────────────────────── */}
      <div style={{ flex:1, overflowY:'auto', padding:'16px 22px 32px' }}>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div>
            {/* Monthly narrative */}
            <div style={{ background:'rgba(255,255,255,0.6)', border:'1px solid rgba(91,189,224,0.12)',
              borderRadius:14, padding:'14px 16px', marginBottom:16 }}>
              <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)',
                textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8,
                display:'flex', alignItems:'center', gap:5 }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:11,color:goal.color}}>calendar_month</span>
                March — Monthly Story
              </div>
              <div style={{ fontFamily:'var(--f-body)', fontSize:12, color:'var(--ink-1)',
                lineHeight:1.75, fontStyle:'italic' }}>
                "{goal.monthlyNarrative}"
              </div>
            </div>

            {/* Linked habits */}
            {goal.linkedHabits.length > 0 && (
              <div style={{ marginBottom:14 }}>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)',
                  textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8 }}>
                  Habits feeding this goal ({goal.linkedHabits.length})
                </div>
                {goal.linkedHabits.map(h => (
                  <div key={h} style={{ padding:'10px 12px', borderRadius:11, marginBottom:6, cursor:'pointer',
                    background:'rgba(93,190,66,0.08)', border:'1px solid rgba(93,190,66,0.2)',
                    display:'flex', alignItems:'center', gap:9 }}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:15,color:'#5DBE42'}}>repeat</span>
                    <span style={{fontFamily:'var(--f-body)',fontSize:12,fontWeight:600,color:'var(--ink-0)'}}>{h}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Linked tasks */}
            {goal.linkedTasks.length > 0 && (
              <div>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)',
                  textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:8 }}>
                  Tasks tied to this goal ({goal.linkedTasks.length})
                </div>
                {goal.linkedTasks.slice(0,4).map(t => (
                  <div key={t} style={{ padding:'10px 12px', borderRadius:11, marginBottom:6, cursor:'pointer',
                    background:'rgba(58,159,212,0.07)', border:'1px solid rgba(58,159,212,0.18)',
                    display:'flex', alignItems:'center', gap:9 }}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:15,color:'#3A9FD4'}}>check_circle</span>
                    <span style={{fontFamily:'var(--f-body)',fontSize:12,fontWeight:600,color:'var(--ink-0)'}}>{t}</span>
                  </div>
                ))}
                {goal.linkedTasks.length > 4 && (
                  <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:'var(--ink-4)',textAlign:'center',paddingTop:4}}>
                    +{goal.linkedTasks.length-4} more tasks
                  </div>
                )}
                <button style={{
                  width:'100%', marginTop:10, padding:'9px', borderRadius:11,
                  border:'1.5px dashed rgba(91,189,224,0.25)', background:'transparent',
                  cursor:'pointer', fontFamily:'var(--f-body)', fontSize:12, fontWeight:600,
                  color:'var(--ink-4)', display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                  transition:'all 0.14s ease',
                }}>
                  <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>add_link</span>
                  Link a task or habit
                </button>
              </div>
            )}
          </div>
        )}

        {/* MILESTONES */}
        {tab === 'milestones' && (
          <div>
            {/* List / Kanban toggle */}
            <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
              <div style={{ display:'flex', gap:2, padding:2, borderRadius:999,
                background:'rgba(255,255,255,0.7)', border:'1px solid rgba(91,189,224,0.18)' }}>
                {(['list','kanban'] as MilView[]).map(v => (
                  <button key={v} onClick={() => setMilView(v)} style={{
                    padding:'4px 12px', borderRadius:999, border:'none', cursor:'pointer',
                    fontFamily:'var(--f-mono)', fontSize:8, textTransform:'uppercase', letterSpacing:'0.5px',
                    background: milView===v ? goal.color : 'transparent',
                    color: milView===v ? 'white' : 'var(--ink-4)',
                    fontWeight: milView===v ? 700 : 400,
                    transition:'all 0.14s ease',
                  }}>
                    <span style={{fontFamily:'Material Symbols Rounded',fontSize:11,marginRight:4}}>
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
                        {/* Status circle */}
                        <div onClick={() => toggleM(m.id)} style={{
                          width:20, height:20, borderRadius:isDone?'50%':isActive?10:6,
                          flexShrink:0, marginTop:2, cursor:'pointer',
                          border:`2px solid ${isDone?goal.color:isActive?'#FFC800':'rgba(176,208,232,0.5)'}`,
                          background: isDone?goal.color:isActive?'rgba(255,200,0,0.15)':'transparent',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          transition:'all 0.2s ease',
                          boxShadow: isDone?`0 0 8px ${goal.color}40`:isActive?'0 0 6px rgba(255,200,0,0.3)':'none',
                        }}>
                          {isDone && <span style={{fontFamily:'Material Symbols Rounded',
                            fontSize:12,color:'white',lineHeight:1,fontVariationSettings:"'FILL' 1"}}>check</span>}
                          {isActive && <div style={{width:6,height:6,borderRadius:'50%',background:'#FFC800'}}/>}
                        </div>
                        <div style={{flex:1}}>
                          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                            <div style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight:600,
                              color: isDone?'var(--ink-3)':'var(--ink-0)',
                              textDecoration: isDone?'line-through':'none' }}>{m.label}</div>
                            {m.isPR && isDone && (
                              <div style={{
                                fontFamily:'var(--f-mono)', fontSize:8, color:'#FFC800',
                                background:'rgba(255,200,0,0.15)', padding:'2px 7px', borderRadius:999,
                                border:'1px solid rgba(255,200,0,0.3)', fontWeight:700,
                              }}>🏆 PR</div>
                            )}
                            {isActive && (
                              <div style={{
                                fontFamily:'var(--f-mono)', fontSize:8, color:'#FFC800',
                                background:'rgba(255,200,0,0.12)', padding:'2px 7px', borderRadius:999,
                                border:'1px solid rgba(255,200,0,0.3)', fontWeight:700,
                              }}>Active</div>
                            )}
                          </div>
                          {isDone && m.date && (
                            <div style={{fontFamily:'var(--f-mono)',fontSize:9,
                              color:goal.color,marginTop:3,fontWeight:600}}>
                              ✓ {m.date}{m.note ? ` — ${m.note}` : ''}
                            </div>
                          )}
                        </div>
                        <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:'var(--ink-4)',
                          flexShrink:0,marginTop:3}}>{i+1}/{ms.length}</div>
                      </div>
                    )
                  })}
                </div>
                <button style={{
                  width:'100%', padding:'9px', borderRadius:11,
                  border:'1.5px dashed rgba(91,189,224,0.25)', background:'transparent',
                  cursor:'pointer', fontFamily:'var(--f-body)', fontSize:12, fontWeight:600,
                  color:'var(--ink-4)', display:'flex', alignItems:'center', justifyContent:'center', gap:5,
                }}>
                  <span style={{fontFamily:'Material Symbols Rounded',fontSize:14}}>add</span>
                  Add milestone
                </button>
              </div>
            ) : (
              /* KANBAN VIEW */
              <div style={{ display:'flex', gap:8 }}>
                {KANBAN_COLS.map(col => {
                  const colMs = ms.filter(m => m.status === col)
                  return (
                    <div key={col} style={{ flex:1, display:'flex', flexDirection:'column', gap:7 }}>
                      {/* Column header */}
                      <div style={{ padding:'7px 10px', borderRadius:10,
                        background:KANBAN_COLOR[col], border:`1px solid ${KANBAN_BORDER[col]}`,
                        fontFamily:'var(--f-mono)', fontSize:8, fontWeight:700,
                        color:'var(--ink-1)', textTransform:'uppercase', letterSpacing:'1px',
                        display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        {KANBAN_LABEL[col]}
                        <span style={{ background:'rgba(255,255,255,0.6)', padding:'1px 7px',
                          borderRadius:999, fontSize:8 }}>{colMs.length}</span>
                      </div>
                      {/* Cards */}
                      {colMs.map(m => (
                        <div key={m.id} onClick={() => toggleM(m.id)} style={{
                          padding:'10px 11px', borderRadius:10, cursor:'pointer',
                          background:'rgba(255,255,255,0.78)',
                          border:`1px solid ${col==='done'?`${goal.color}30`:col==='active'?'rgba(255,200,0,0.25)':'rgba(176,208,232,0.25)'}`,
                          boxShadow:'0 2px 8px rgba(58,120,180,0.07)',
                          transition:'all 0.14s ease',
                        }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
                        >
                          <div style={{ fontFamily:'var(--f-body)', fontSize:11, fontWeight:600,
                            color:col==='done'?'var(--ink-3)':'var(--ink-0)',
                            textDecoration:col==='done'?'line-through':'none',
                            marginBottom: m.isPR && col==='done' ? 5 : 0 }}>
                            {m.label}
                          </div>
                          {m.isPR && col==='done' && (
                            <div style={{ fontFamily:'var(--f-mono)', fontSize:7.5, color:'#FFC800',
                              fontWeight:700 }}>🏆 Personal Record</div>
                          )}
                          {m.date && col==='done' && (
                            <div style={{ fontFamily:'var(--f-mono)', fontSize:8,
                              color:goal.color, marginTop:3 }}>✓ {m.date}</div>
                          )}
                        </div>
                      ))}
                      {colMs.length === 0 && (
                        <div style={{ padding:'14px 10px', borderRadius:10, textAlign:'center',
                          border:'1.5px dashed rgba(91,189,224,0.15)',
                          fontFamily:'var(--f-mono)', fontSize:8, color:'var(--ink-4)' }}>
                          Empty
                        </div>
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
            {/* Notes area */}
            <textarea value={note} onChange={e => setNote(e.target.value)}
              placeholder="Add a note — progress update, blocker, insight, link..."
              style={{
                width:'100%', minHeight:90, background:'rgba(255,255,255,0.7)',
                border:'1px solid rgba(91,189,224,0.2)', borderRadius:12, padding:'12px 14px',
                fontFamily:'var(--f-body)', fontStyle:'italic', fontSize:12,
                color:'var(--ink-0)', lineHeight:1.7, resize:'none', outline:'none', marginBottom:10,
              }}/>
            <div style={{ display:'flex', gap:7, marginBottom:18 }}>
              {[
                {icon:'upload',         label:'File',  color:'#3A9FD4'},
                {icon:'link',           label:'Link',  color:'#9B6FD4'},
                {icon:'sticky_note_2',  label:'Note',  color:'#FFC800'},
              ].map(b => (
                <button key={b.label} style={{
                  flex:1, padding:'9px 0', borderRadius:10,
                  border:`1px solid ${b.color}28`, background:`${b.color}0a`, cursor:'pointer',
                  fontFamily:'var(--f-mono)', fontSize:9, color:b.color, fontWeight:700,
                  textTransform:'uppercase', letterSpacing:'0.5px',
                  display:'flex', flexDirection:'column', alignItems:'center', gap:4, transition:'all 0.14s',
                }}>
                  <span style={{fontFamily:'Material Symbols Rounded',fontSize:17,lineHeight:1}}>{b.icon}</span>
                  {b.label}
                </button>
              ))}
            </div>

            {/* Existing resources */}
            <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:'var(--ink-4)',
              textTransform:'uppercase',letterSpacing:'1.5px',marginBottom:9}}>
              Attached ({goal.resources.length})
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:7}}>
              {goal.resources.map(r => (
                <div key={r.id} style={{
                  padding:'11px 13px', borderRadius:12, cursor:'pointer',
                  background:'rgba(255,255,255,0.7)',
                  border:`1px solid ${RES_COLOR[r.type]}22`,
                  borderLeft:`3px solid ${RES_COLOR[r.type]}`,
                  display:'flex', alignItems:'flex-start', gap:9, transition:'all 0.12s',
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.95)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.7)'}
                >
                  <span style={{fontFamily:'Material Symbols Rounded',fontSize:17,
                    color:RES_COLOR[r.type],lineHeight:1,flexShrink:0,marginTop:1}}>
                    {RES_ICON[r.type]}
                  </span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontFamily:'var(--f-body)',fontSize:12,fontWeight:700,
                      color:'var(--ink-0)',marginBottom:2,
                      overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.name}</div>
                    {r.preview && (
                      <div style={{fontFamily:'var(--f-body)',fontSize:10,color:'var(--ink-3)',lineHeight:1.4}}>
                        {r.preview}
                      </div>
                    )}
                    <div style={{fontFamily:'var(--f-mono)',fontSize:7.5,color:'var(--ink-4)',marginTop:3}}>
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
            <div style={{fontFamily:'var(--f-body)',fontStyle:'italic',fontSize:12,
              color:'var(--ink-3)',lineHeight:1.7,marginBottom:18}}>
              What does success look like? What does it feel like? 
              Add images, mood references, or write your vision here.
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
              {goal.visionImages.map((img,i) => (
                <div key={i} style={{
                  aspectRatio:'4/3', borderRadius:14, cursor:'pointer',
                  background:`${goal.color}${['12','10','0e','0c'][i%4]}`,
                  border:`1px solid ${goal.color}20`,
                  display:'flex', flexDirection:'column',
                  alignItems:'center', justifyContent:'center',
                  padding:12, textAlign:'center',
                  transition:'all 0.15s ease',
                }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'scale(1)'}
                >
                  <div style={{fontFamily:'Material Symbols Rounded',fontSize:28,
                    color:goal.color,marginBottom:8,fontVariationSettings:"'FILL' 1",lineHeight:1}}>
                    {['star','emoji_events','rocket_launch','celebration'][i%4]}
                  </div>
                  <div style={{fontFamily:'var(--f-body)',fontStyle:'italic',fontSize:11,
                    color:'var(--ink-1)',lineHeight:1.5}}>{img}</div>
                </div>
              ))}
              <div style={{
                aspectRatio:'4/3', borderRadius:14, cursor:'pointer',
                border:'1.5px dashed rgba(91,189,224,0.25)',
                display:'flex', flexDirection:'column',
                alignItems:'center', justifyContent:'center', gap:6,
                transition:'all 0.14s ease',
              }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = `${goal.color}50`
                  ;(e.currentTarget as HTMLElement).style.background = `${goal.color}06`
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(91,189,224,0.25)'
                  ;(e.currentTarget as HTMLElement).style.background = 'transparent'
                }}
              >
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:24,color:'var(--ink-4)'}}>add_photo_alternate</span>
                <div style={{fontFamily:'var(--f-mono)',fontSize:8,color:'var(--ink-4)',
                  textTransform:'uppercase',letterSpacing:'0.5px'}}>Add vision</div>
              </div>
            </div>
            {/* Vision statement text */}
            <textarea placeholder="Write your success vision in your own words..."
              style={{
                width:'100%', minHeight:80, background:'rgba(255,255,255,0.6)',
                border:'1px solid rgba(91,189,224,0.15)', borderRadius:12, padding:'12px 14px',
                fontFamily:'var(--f-body)', fontStyle:'italic', fontSize:12,
                color:'var(--ink-0)', lineHeight:1.7, resize:'none', outline:'none',
              }}/>
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────
// GOAL CARD
// ─────────────────────────────────────────────────────────
function GoalCard({ goal, onSelect }: { goal:Goal; onSelect:()=>void }) {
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

      {/* Top */}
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
          {/* Streak pill */}
          <div style={{display:'flex',alignItems:'center',gap:4,justifyContent:'flex-end',marginTop:4}}>
            <div style={{fontSize:11}}>{goal.streakBroken ? '💔' : '🔥'}</div>
            <div style={{fontFamily:'var(--f-mono)',fontSize:9,
              color: goal.streakBroken ? '#FFC800' : '#F07830', fontWeight:700}}>
              {goal.streakBroken ? `${goal.bestStreak}d best` : `${goal.streak}d streak`}
            </div>
          </div>
        </div>
      </div>

      {/* Sparkline + status */}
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

      {/* Bar */}
      <div style={{height:6,borderRadius:3,background:'rgba(176,208,232,0.2)',overflow:'hidden',marginBottom:12}}>
        <div style={{height:'100%',borderRadius:3,width:`${pct}%`,
          background:`linear-gradient(90deg,${goal.color}aa,${goal.color})`,transition:'width 1s ease'}}/>
      </div>

      {/* Milestone strip — with PR highlights */}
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

      {/* Footer */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <div style={{fontFamily:'var(--f-mono)',fontSize:9,color:'var(--ink-4)'}}>
          {goal.milestones.filter(m=>m.status==='done').length}/{goal.milestones.length} milestones
          {goal.resources.length>0 && ` · ${goal.resources.length} files`}
        </div>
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
              {/* streak indicator */}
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
function TemplatesModal({ onClose }: { onClose:()=>void }) {
  return (
    <div style={{position:'fixed',inset:0,zIndex:400,background:'rgba(26,58,82,0.22)',
      backdropFilter:'blur(6px)',display:'flex',alignItems:'center',justifyContent:'center'}}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background:'rgba(255,255,255,0.97)',backdropFilter:'blur(24px)',
        borderRadius:24,padding:'28px 28px 24px',width:500,
        maxWidth:'calc(100vw - 40px)',
        boxShadow:'0 24px 80px rgba(58,120,180,0.18)',
      }}>
        <div style={{fontFamily:'var(--f-display)',fontSize:20,fontWeight:800,
          color:'var(--ink-0)',marginBottom:4}}>Goal templates</div>
        <div style={{fontFamily:'var(--f-mono)',fontSize:10,color:'var(--ink-4)',marginBottom:20}}>
          Start with structure — edit everything after
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:9,marginBottom:20}}>
          {TEMPLATES.map(t => (
            <div key={t.name} onClick={onClose} style={{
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
// PAGE
// ─────────────────────────────────────────────────────────
export default function GoalsPage() {
  const { isCollapsed } = useSidebar()
  const [view, setView]           = useState<View>('grid')
  const [selected, setSelected]   = useState<Goal | null>(null)
  const [showTemplates, setShowTemplates] = useState(false)
  const [filter, setFilter]       = useState<Domain | 'All'>('All')
  const [categoryFilter, setCategoryFilter] = useState<Domain | 'All'>('All')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'completed' | 'abandoned'>('all')
  const [progressSort, setProgressSort] = useState<'progress' | 'deadline' | 'recent'>('progress')
  const [showKeyResults, setShowKeyResults] = useState(true)

  const domains: (Domain|'All')[] = ['All','Career','Health','Finance','Learning','Personal','Project']
  const filtered = filter==='All' ? GOALS : GOALS.filter(g => g.domain===filter)

  const totalPct        = Math.round(GOALS.reduce((s,g) => s+calcPct(g.milestones),0) / GOALS.length)
  const goalsOnTrack    = GOALS.filter(g => calcStatus(calcPct(g.milestones),g.startDate,g.deadline)!=='at-risk').length
  const totalMilestones = GOALS.reduce((s,g) => s+g.milestones.filter(m=>m.status==='done').length, 0)
  const totalFiles      = GOALS.reduce((s,g) => s+g.resources.length, 0)

  return (
    <>
      <style>{`
        @keyframes shimmer { 0%,100%{opacity:0.4} 50%{opacity:1} }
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
                <span>{goalsOnTrack}/{GOALS.length} on track · {totalMilestones} milestones done</span>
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
              <button onClick={() => setShowTemplates(true)} style={{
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
                {label:'On track',    val:`${goalsOnTrack}/${GOALS.length}`, icon:'check_circle', color:'#3A9FD4'},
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
                  padding:'6px 14px',borderRadius:999,border:'none',cursor:'pointer',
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

            {/* ECOSYSTEM FILTERS */}
            <div style={{ padding: '16px 0px', marginBottom: '20px', display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Status filter dropdown */}
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} style={{
                padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(200,200,200,0.4)',
                fontFamily: 'var(--f-body)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.6)',
                color: 'var(--ink-1)', cursor: 'pointer', transition: 'all 0.14s ease',
              }}>
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="abandoned">Abandoned</option>
              </select>

              {/* Progress sort dropdown */}
              <select value={progressSort} onChange={(e) => setProgressSort(e.target.value as any)} style={{
                padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(200,200,200,0.4)',
                fontFamily: 'var(--f-body)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.6)',
                color: 'var(--ink-1)', cursor: 'pointer', transition: 'all 0.14s ease',
              }}>
                <option value="progress">Sort by Progress</option>
                <option value="deadline">Sort by Deadline</option>
                <option value="recent">Sort by Recent</option>
              </select>

              {/* Key Results toggle */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={showKeyResults}
                  onChange={(e) => setShowKeyResults(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                <span style={{ fontFamily: 'var(--f-body)', fontSize: '12px', color: 'var(--ink-1)' }}>
                  Show Key Results
                </span>
              </label>
            </div>

            {view==='grid' ? (
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
                {filtered.map(g => (
                  <GoalCard key={g.id} goal={g} onSelect={() => setSelected(g)}/>
                ))}
              </div>
            ) : (
              <TimelineView goals={filtered} onSelect={setSelected}/>
            )}
          </div>
        </div>
      </div>

      {selected && <GoalDetail goal={selected} onClose={() => setSelected(null)}/>}
      {showTemplates && <TemplatesModal onClose={() => setShowTemplates(false)}/>}
    </>
  )
}