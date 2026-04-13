'use client'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// State-based data - will be populated by render
let HEAT: number[] = []
let FOCUS_90: number[] = []
let GOAL_LINES: any[] = []
let RADAR: any[] = []
let WEEK_SCORE = 0

function gradeOf(s:number){ 
  if(s>=90) return {g:'S',color:'#FFC800',label:'Exceptional'}
  if(s>=80) return {g:'A',color:'#5DBE42',label:'Strong week'}
  if(s>=70) return {g:'B',color:'#3A9FD4',label:'Solid effort'}
  return         {g:'C',color:'#F07830',label:'Keep pushing'}
}
const GRADE = gradeOf(WEEK_SCORE)

// ─────────────────────────────────────────────
// GITHUB HEATMAP — sky-tinted card
// ─────────────────────────────────────────────
const CELL=11, GAP=3, WEEKS=52

function heatColor(v:number, bg=false):string {
  if(bg) return 'rgba(91,189,224,0.12)' // card background tint
  if(v===0) return 'rgba(91,189,224,0.28)'   // sky-tinted empty
  if(v<=1)  return 'rgba(93,190,66,0.30)'
  if(v<=2)  return 'rgba(93,190,66,0.52)'
  if(v<=4)  return 'rgba(93,190,66,0.75)'
  return '#5DBE42'
}

function buildWeeks():(number|null)[][] {
  if (!HEAT || HEAT.length === 0) return Array.from({length: 52}, () => Array(7).fill(0))
  const weeks: (number|null)[][] = []
  const todayDow = (new Date().getDay() + 6) % 7
  let d = HEAT.length - 1
  let currentWeek = []
  for (let i = 6; i > todayDow; i--) currentWeek.unshift(null)
  while (d >= 0) {
    currentWeek.unshift(HEAT[d])
    d--
    if (currentWeek.length === 7) {
      weeks.unshift(currentWeek)
      currentWeek = []
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.unshift(null)
    weeks.unshift(currentWeek)
  }
  return weeks.slice(-WEEKS)
}

function monthLabels():{label:string;col:number}[] {
  const now=new Date(), start=new Date(now)
  start.setDate(start.getDate()-364)
  const labels:{label:string;col:number}[]=[], months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  let last=-1
  for(let w=0;w<WEEKS;w++){
    const d=new Date(start); d.setDate(d.getDate()+w*7)
    if(d.getMonth()!==last){ labels.push({label:months[d.getMonth()],col:w}); last=d.getMonth() }
  }
  return labels
}

function HeatmapGH() {
  const weeks=buildWeeks(), months=monthLabels()
  const W=WEEKS*(CELL+GAP), H=7*(CELL+GAP)
  const totalW=36+W+50
  const DAY=['','Mon','','Wed','','Fri','']
  return (
    <div style={{display:'flex',justifyContent:'center',overflowX:'auto',paddingBottom:'4px'}}>
      <svg width={totalW} height={20+H+30} style={{display:'block'}}>
        {months.map(m=>(
          <text key={m.col} x={36+m.col*(CELL+GAP)} y={14}
            style={{fontFamily:'JetBrains Mono,monospace',fontSize:'9px',fill:'#4A7A9B',fontWeight:500}}>
            {m.label}
          </text>
        ))}
        {DAY.map((d,i)=>d&&(
          <text key={i} x={0} y={20+i*(CELL+GAP)+CELL*0.75}
            style={{fontFamily:'JetBrains Mono,monospace',fontSize:'8px',fill:'#4A7A9B'}}>
            {d}
          </text>
        ))}
        {weeks.map((week,wi)=>week.map((val,di)=>{
          if(val===null) return null
          return(
            <rect key={`${wi}-${di}`}
              x={36+wi*(CELL+GAP)} y={20+di*(CELL+GAP)}
              width={CELL} height={CELL} rx="2"
              fill={heatColor(val)}>
              <title>{val}/6 habits</title>
            </rect>
          )
        }))}
        {/* Legend */}
        <text x={36+W-8*(CELL+GAP)-20} y={20+H+20}
          style={{fontFamily:'JetBrains Mono,monospace',fontSize:'8px',fill:'#7AAAC8'}}>Less</text>
        {[0,1,2,4,5,6].map((v,i)=>(
          <rect key={v} x={36+W-(6-i)*(CELL+GAP)} y={20+H+12}
            width={CELL} height={CELL} rx="2" fill={heatColor(v)}/>
        ))}
        <text x={36+W+4} y={20+H+20}
          style={{fontFamily:'JetBrains Mono,monospace',fontSize:'8px',fill:'#7AAAC8'}}>More</text>
      </svg>
    </div>
  )
}

// ─────────────────────────────────────────────
// CHARTS
// ─────────────────────────────────────────────
function AreaChart({data,color='#3A9FD4',height=110}:{data:number[];color?:string;height?:number}) {
  const W=500,H=height
  if (!data || data.length === 0) return <div style={{display:'block', height: H+20}} />
  const max=Math.max(...data,0.1)
  const pts=data.map((v,i)=>({x:(i/(data.length-1))*W,y:H-(v/max)*H*0.88}))
  const lp=pts.map((p,i)=>`${i===0?'M':'L'}${p.x},${p.y}`).join(' ')
  const ap=`${lp} L${W},${H} L0,${H} Z`
  return(
    <svg width="100%" height={H+20} viewBox={`0 0 ${W} ${H+20}`} preserveAspectRatio="none" style={{display:'block'}}>
      <defs>
        <linearGradient id={`ag-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.02"/>
        </linearGradient>
      </defs>
      {[0.25,0.5,0.75,1].map(v=>(
        <line key={v} x1={0} y1={H-v*H*0.88} x2={W} y2={H-v*H*0.88}
          stroke="rgba(176,208,232,0.18)" strokeWidth="1" strokeDasharray="4 4"/>
      ))}
      <path d={ap} fill={`url(#ag-${color})`}/>
      <path d={lp} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={pts[pts.length-1].x} cy={pts[pts.length-1].y}
        r="3.5" fill={color} stroke="white" strokeWidth="2"/>
    </svg>
  )
}

function GoalLines() {
  const W=520,H=130
  if (!GOAL_LINES || GOAL_LINES.length === 0) return <div style={{display:'block', height: H+20}} />
  return(
    <svg width="100%" height={H+20} viewBox={`0 0 ${W} ${H+20}`} preserveAspectRatio="none" style={{display:'block'}}>
      <defs>
        {GOAL_LINES.map(g=>(
          <linearGradient key={g.name} id={`gl-${g.color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={g.color} stopOpacity="0.15"/>
            <stop offset="100%" stopColor={g.color} stopOpacity="0"/>
          </linearGradient>
        ))}
      </defs>
      {[0,25,50,75,100].map(v=>(
        <line key={v} x1={0} y1={H-(v/100)*H} x2={W} y2={H-(v/100)*H}
          stroke="rgba(176,208,232,0.18)" strokeWidth="1"/>
      ))}
      {GOAL_LINES.map(g=>{
        const pts=g.data.map((v,i)=>({x:(i/(g.data.length-1))*W,y:H-(v/100)*H}))
        const lp=pts.map((p,i)=>`${i===0?'M':'L'}${p.x},${p.y}`).join(' ')
        const ap=`${lp} L${W},${H} L0,${H} Z`
        const last=pts[pts.length-1]
        return(
          <g key={g.name}>
            <path d={ap} fill={`url(#gl-${g.color.replace('#','')})`}/>
            <path d={lp} fill="none" stroke={g.color} strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx={last.x} cy={last.y} r="4" fill={g.color} stroke="white" strokeWidth="2"/>
            <rect x={last.x-g.name.length*3-4} y={last.y-16} width={g.name.length*6+8} height={14} rx="3" fill={`${g.color}22`}/>
            <text x={last.x} y={last.y-6} textAnchor="middle"
              style={{fontFamily:'JetBrains Mono,monospace',fontSize:'8px',fill:g.color,fontWeight:700}}>
              {g.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function RadarChart({size=200}:{size?:number}) {
  if (!RADAR || RADAR.length === 0) return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}></svg>
  const CX=size/2,CY=size/2,R=size*0.38
  const n=RADAR.length
  function pt(i:number,pct:number){
    const a=(i/n)*2*Math.PI-Math.PI/2
    return [CX+R*(pct/100)*Math.cos(a),CY+R*(pct/100)*Math.sin(a)]
  }
  const dataPts=RADAR.map((d,i)=>pt(i,d.val))
  const r100=RADAR.map((_,i)=>pt(i,100))
  const r66=RADAR.map((_,i)=>pt(i,66))
  const r33=RADAR.map((_,i)=>pt(i,33))
  return(
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <linearGradient id="rf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3A9FD4" stopOpacity="0.3"/>
          <stop offset="100%" stopColor="#5DBE42" stopOpacity="0.12"/>
        </linearGradient>
      </defs>
      {[r33,r66,r100].map((pts,ri)=>(
        <polygon key={ri} points={pts.map(p=>p.join(',')).join(' ')}
          fill="none" stroke="rgba(176,208,232,0.22)" strokeWidth="1"/>
      ))}
      {RADAR.map((_,i)=>{
        const [x,y]=pt(i,100)
        return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="rgba(176,208,232,0.18)" strokeWidth="1"/>
      })}
      <polygon points={dataPts.map(p=>p.join(',')).join(' ')}
        fill="url(#rf)" stroke="#3A9FD4" strokeWidth="2"/>
      {dataPts.map((p,i)=>(
        <circle key={i} cx={p[0]} cy={p[1]} r="3.5"
          fill={RADAR[i].color} stroke="white" strokeWidth="1.5"/>
      ))}
      {RADAR.map((d,i)=>{
        const a=(i/n)*2*Math.PI-Math.PI/2
        const lx=CX+(R+18)*Math.cos(a), ly=CY+(R+18)*Math.sin(a)
        return(
          <g key={i}>
            <text x={lx} y={ly-4} textAnchor="middle"
              style={{fontFamily:'JetBrains Mono,monospace',fontSize:'7px',fill:'#4A7A9B',fontWeight:700}}>
              {d.label.toUpperCase()}
            </text>
            <text x={lx} y={ly+6} textAnchor="middle"
              style={{fontFamily:'Bricolage Grotesque,sans-serif',fontSize:'10px',fill:d.color,fontWeight:800}}>
              {d.val}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ─────────────────────────────────────────────
// WRAPPED SLIDE
// ─────────────────────────────────────────────
function WrappedSlide({
  rank, bg, accent, emoji, headline, subline, stat, statLabel, children
}: {
  rank:number; bg:string; accent:string; emoji:string
  headline:string; subline:string; stat:string; statLabel:string
  children?:React.ReactNode
}) {
  return (
    <div style={{
      background: bg, borderRadius:'24px',
      padding:'32px', position:'relative', overflow:'hidden',
      minHeight:'320px', display:'flex', flexDirection:'column', justifyContent:'space-between',
      boxShadow:`0 12px 40px ${accent}28`,
      border:`1px solid ${accent}30`,
    }}>
      {/* Rank number watermark */}
      <div style={{
        position:'absolute',top:'-10px',right:'16px',
        fontFamily:'var(--f-display)',fontSize:'120px',fontWeight:800,
        color:`${accent}12`,lineHeight:1,pointerEvents:'none',userSelect:'none',
      }}>{rank}</div>

      {/* Top */}
      <div>
        <div style={{fontSize:'36px',marginBottom:'12px'}}>{emoji}</div>
        <div style={{
          fontFamily:'var(--f-display)',fontSize:'26px',fontWeight:800,
          color:'var(--ink-0)',lineHeight:1.1,marginBottom:'6px',letterSpacing:'-0.5px',
        }}>{headline}</div>
        <div style={{
          fontFamily:'var(--f-body)',fontStyle:'italic',fontSize:'13px',
          color:'var(--ink-2)',lineHeight:1.5,
        }}>{subline}</div>
      </div>

      {/* Visual area */}
      {children && (
        <div style={{margin:'16px 0'}}>{children}</div>
      )}

      {/* Big stat */}
      <div style={{
        background:`${accent}14`,
        border:`1px solid ${accent}30`,
        borderRadius:'16px',padding:'14px 18px',
        display:'flex',alignItems:'center',justifyContent:'space-between',
      }}>
        <div style={{fontFamily:'var(--f-display)',fontSize:'40px',fontWeight:800,
          color:accent,lineHeight:1,letterSpacing:'-1px'}}>{stat}</div>
        <div style={{fontFamily:'var(--f-mono)',fontSize:'10px',color:'var(--ink-2)',
          textTransform:'uppercase',letterSpacing:'1.5px',textAlign:'right',maxWidth:'120px',lineHeight:1.4}}>
          {statLabel}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// CUSTOMIZABLE SECTION HEADER
// ─────────────────────────────────────────────
type FocusParams = { range: string; view: string }
type HabitParams = { habit: string; view: string }
type GoalParams  = { goal: string }
type BalanceParams = { compare: boolean }

function SectionControls({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display:'flex',gap:'8px',flexWrap:'wrap',
      marginBottom:'16px',alignItems:'center',
    }}>
      {children}
    </div>
  )
}

function Pill({
  label, options, value, onChange, prefix
}: {
  label:string; options:string[]; value:string; onChange:(v:string)=>void; prefix?:string
}) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:'0',
      background:'rgba(255,255,255,0.72)',backdropFilter:'blur(14px)',
      border:'1px solid rgba(255,255,255,0.9)',borderRadius:'999px',overflow:'hidden',
    }}>
      <span style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-3)',
        padding:'5px 10px',borderRight:'1px solid rgba(91,189,224,0.15)',
        textTransform:'uppercase',letterSpacing:'0.5px',whiteSpace:'nowrap'}}>
        {prefix || label}
      </span>
      {options.map(o=>(
        <button key={o} onClick={()=>onChange(o)} style={{
          padding:'5px 11px',border:'none',cursor:'pointer',
          fontFamily:'var(--f-mono)',fontSize:'9px',letterSpacing:'0.3px',
          background:value===o?'linear-gradient(135deg,#7AD660,#5DBE42)':'transparent',
          color:value===o?'white':'var(--ink-2)',fontWeight:value===o?700:400,
          transition:'all 0.12s ease',
        }}>{o}</button>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────
// CARDS
// ─────────────────────────────────────────────
function Card({title,sub,children,style:{...rest}={}}:{
  title:string;sub?:string;children:React.ReactNode;style?:React.CSSProperties
}) {
  return(
    <div style={{
      background:'rgba(255,255,255,0.78)',backdropFilter:'blur(20px)',
      border:'1px solid rgba(255,255,255,0.9)',borderRadius:'22px',
      padding:'24px 26px',boxShadow:'0 4px 20px rgba(58,120,180,0.1)',
      ...rest,
    }}>
      {(title||sub)&&(
        <div style={{marginBottom:'16px'}}>
          {title&&<div style={{fontFamily:'var(--f-display)',fontSize:'16px',fontWeight:800,color:'var(--ink-0)',letterSpacing:'-0.2px'}}>{title}</div>}
          {sub&&<div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-4)',textTransform:'uppercase',letterSpacing:'1px',marginTop:'3px'}}>{sub}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

function Stat({label,value,delta,up,sub}:{label:string;value:string;delta?:string;up?:boolean;sub?:string}) {
  return(
    <div style={{background:'rgba(255,255,255,0.78)',backdropFilter:'blur(20px)',
      border:'1px solid rgba(255,255,255,0.9)',borderRadius:'18px',
      padding:'16px 18px',boxShadow:'0 4px 20px rgba(58,120,180,0.08)',
      display:'flex',flexDirection:'column',gap:'5px'}}>
      <div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-4)',
        textTransform:'uppercase',letterSpacing:'1.5px'}}>{label}</div>
      <div style={{display:'flex',alignItems:'flex-end',gap:'8px',justifyContent:'space-between'}}>
        <span style={{fontFamily:'var(--f-display)',fontSize:'26px',fontWeight:800,
          color:'var(--ink-0)',lineHeight:1,letterSpacing:'-0.5px'}}>{value}</span>
        {delta&&<span style={{fontFamily:'var(--f-mono)',fontSize:'10px',fontWeight:700,
          padding:'2px 7px',borderRadius:'999px',marginBottom:'2px',
          background:up?'rgba(93,190,66,0.12)':'rgba(232,64,64,0.1)',
          color:up?'#3E8B28':'#E84040',
          border:up?'1px solid rgba(93,190,66,0.25)':'1px solid rgba(232,64,64,0.2)'}}>
          {up?'↑':'↓'} {delta}
        </span>}
      </div>
      {sub&&<div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-4)'}}>{sub}</div>}
    </div>
  )
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
const RANGES = ['7D','30D','90D','Year'] as const
type Range = typeof RANGES[number]
type Section = 'wrapped'|'focus'|'habits'|'goals'|'balance'

export default function AnalyticsPage() {
  const { isCollapsed } = useSidebar()
  const [range,  setRange]  = useState<Range>('30D')
  const [section,setSection]= useState<Section>('wrapped')
  const [chartType, setChartType] = useState<'heatmap' | 'trends' | 'categories' | 'streaks'>('heatmap')
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month')
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'tasks' | 'focus' | 'habits' | 'goals' | 'mood'>('all')

  // per-section params
  const [fp, setFp] = useState<FocusParams>({ range:'30D', view:'area' })
  const [hp, setHp] = useState<HabitParams>({ habit:'All', view:'heatmap' })
  const [gp, setGp] = useState<GoalParams>({ goal:'All' })
  const [bp, setBp] = useState<BalanceParams>({ compare:false })

  // Analytics data from backend
  const [analyticsHeat, setAnalyticsHeat] = useState<number[]>([])
  const [analyticsFocus, setAnalyticsFocus] = useState<number[]>([])
  const [analyticsGoals, setAnalyticsGoals] = useState<any[]>([])
  const [analyticsRadar, setAnalyticsRadar] = useState<any[]>([])
  const [analyticsWeekScore, setAnalyticsWeekScore] = useState(0)

  // Fetch analytics data
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const safeFetchJson = async (path: string) => {
          try {
            const response = await fetch(`${API_BASE}${path}`)
            if (!response.ok) return []
            const data = await response.json()
            return Array.isArray(data) ? data : []
          } catch {
            return []
          }
        }

        const [habits, focusSessions, goals, tasks, entries] = await Promise.all([
          safeFetchJson('/api/habits'),
          safeFetchJson('/api/focus/sessions'),
          safeFetchJson('/api/goals'),
          safeFetchJson('/api/tasks'),
          safeFetchJson('/api/diary')
        ])

        const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : timeRange === 'quarter' ? 90 : 365

        // Filter by category
        const hideHabit = categoryFilter !== 'all' && categoryFilter !== 'habits'
        const hideFocus = categoryFilter !== 'all' && categoryFilter !== 'focus'
        const hideGoal = categoryFilter !== 'all' && categoryFilter !== 'goals'
        const hideTask = categoryFilter !== 'all' && categoryFilter !== 'tasks'
        const hideMood = categoryFilter !== 'all' && categoryFilter !== 'mood'

        const heatmapData = new Array(365).fill(0)
        if (!hideHabit && habits && Array.isArray(habits)) {
          habits.forEach((habit: any) => {
            if (habit.streak) {
              for (let i = 0; i < Math.min(habit.streak, days); i++) {
                heatmapData[365 - i - 1]++
              }
            }
          })
        }
        setAnalyticsHeat(heatmapData)

        const focusData = new Array(days).fill(0)
        if (!hideFocus && focusSessions && Array.isArray(focusSessions)) {
          focusSessions.forEach((session: any) => {
            const daysSince = Math.floor((Date.now() - new Date(session.created_at || new Date()).getTime()) / 86400000)
            if (daysSince < days) {
              focusData[days - daysSince - 1] += Math.floor((session.duration || 0) / 3600)
            }
          })
        }
        setAnalyticsFocus(focusData)

        setAnalyticsGoals(hideGoal ? [] : (goals || []))

        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - 7)
        let weekScore = 0
        let weekMax = 0

        if (!hideTask && tasks && Array.isArray(tasks)) {
          const weekTasks = tasks.filter((t: any) => new Date(t.updated_at) >= weekStart && t.completed)
          weekScore += Math.min(weekTasks.length * 10, 25)
          weekMax += 25
        }
        if (!hideHabit && habits && Array.isArray(habits)) {
          weekScore += Math.min(habits.filter((h: any) => h.streak > 0).length * 10, 25)
          weekMax += 25
        }
        if (!hideFocus && focusSessions && Array.isArray(focusSessions)) {
          weekScore += Math.min(focusSessions.filter((s: any) => new Date(s.created_at) >= weekStart).length * 5, 25)
          weekMax += 25
        }
        if (!hideMood && entries && Array.isArray(entries)) {
          weekScore += Math.min(entries.filter((e: any) => new Date(e.created_at) >= weekStart).length * 10, 25)
          weekMax += 25
        }

        setAnalyticsWeekScore(weekMax > 0 ? Math.round((weekScore / weekMax) * 100) : 0)

        const radarData = [
          { axis: 'Tasks', value: hideTask ? 0 : (tasks?.filter((t: any) => t.completed).length / Math.max(tasks?.length || 1, 1) * 100) },
          { axis: 'Focus', value: hideFocus ? 0 : Math.min(((focusSessions?.length || 0) / 20) * 100, 100) },
          { axis: 'Habits', value: hideHabit ? 0 : (habits?.filter((h: any) => h.streak > 0).length / Math.max(habits?.length || 1, 1) * 100) },
          { axis: 'Goals', value: hideGoal ? 0 : (goals?.filter((g: any) => g.completed).length / Math.max(goals?.length || 1, 1) * 100) },
          { axis: 'Mood', value: hideMood ? 0 : (entries?.filter((e: any) => e.mood?.includes('fire')).length / Math.max(entries?.length || 1, 1) * 100) },
        ].filter(r => !isNaN(r.value))
        setAnalyticsRadar(radarData)

      } catch (error) {
        console.error('Failed to load analytics:', error)
      }
    }
    loadAnalytics()
  }, [timeRange, categoryFilter])

  // Update the module-level variables when state changes
  HEAT = analyticsHeat
  FOCUS_90 = analyticsFocus
  GOAL_LINES = analyticsGoals.map((g: any) => ({
    name: g.title || 'Goal',
    color: g.color || '#3A9FD4',
    data: (g.journey || [{pct:0}]).map((j:any) => j.pct || 0)
  }))
  RADAR = analyticsRadar
  WEEK_SCORE = analyticsWeekScore

  const focusSlice = range==='7D'?FOCUS_90.slice(-7):range==='30D'?FOCUS_90.slice(-30):FOCUS_90
  const totalFocus = focusSlice.reduce((a,b)=>a+b,0)
  const avgFocus   = totalFocus/focusSlice.length
  const bestDay    = Math.max(...focusSlice)

  const heatWeeks  = buildWeeks()
  const totalDone  = HEAT.filter(v=>v>0).length
  const perfectDays= HEAT.filter(v=>v>=6).length

  return (
    <>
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
              <div className="tb-eye"><div className="live-dot"></div><span>Mar 18–24 · Live</span></div>
              <div className="tb-greeting">Analytics</div>
            </div>
            <div className="tb-right">
              <div style={{display:'flex',gap:'3px',background:'rgba(255,255,255,0.72)',
                backdropFilter:'blur(14px)',border:'1px solid rgba(255,255,255,0.9)',
                borderRadius:'999px',padding:'3px'}}>
                {RANGES.map(r=>(
                  <button key={r} onClick={()=>setRange(r)} style={{
                    padding:'5px 14px',borderRadius:'999px',border:'none',
                    fontFamily:'var(--f-mono)',fontSize:'10px',letterSpacing:'1px',cursor:'pointer',
                    fontWeight:range===r?700:500,
                    background:range===r?'linear-gradient(135deg,#7AD660,#5DBE42)':'transparent',
                    color:range===r?'white':'var(--ink-2)',transition:'all 0.14s ease',
                  }}>{r}</button>
                ))}
              </div>
              <button style={{display:'flex',alignItems:'center',gap:'7px',
                background:`linear-gradient(135deg,${GRADE.color}99,${GRADE.color})`,
                color:'white',border:'none',borderRadius:'999px',padding:'8px 18px',
                fontFamily:'var(--f-body)',fontSize:'13px',fontWeight:700,cursor:'pointer',
                boxShadow:`0 4px 14px ${GRADE.color}40`}}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:'16px'}}>ios_share</span>
                Share
              </button>
            </div>
          </header>

          <div className="content" style={{paddingTop:'20px',paddingBottom:'80px'}}>

            {/* TABS */}
            <div style={{display:'flex',gap:'6px',marginBottom:'20px',flexWrap:'wrap'}}>
              {(['wrapped','focus','habits','goals','balance'] as Section[]).map(s=>(
                <button key={s} onClick={()=>setSection(s)} style={{
                  padding:'7px 18px',borderRadius:'999px',cursor:'pointer',
                  fontFamily:'var(--f-body)',fontSize:'12px',fontWeight:section===s?700:500,
                  background:section===s?'rgba(255,255,255,0.88)':'rgba(255,255,255,0.5)',
                  backdropFilter:'blur(12px)',
                  color:section===s?'var(--ink-0)':'var(--ink-2)',
                  border:section===s?'1px solid rgba(255,255,255,0.9)':'1px solid rgba(255,255,255,0.6)',
                  boxShadow:section===s?'0 4px 16px rgba(58,120,180,0.12)':'none',
                  transition:'all 0.15s ease',
                  textTransform:'capitalize' as const,
                }}>
                  {s==='wrapped'?'🎁 Wrapped':s.charAt(0).toUpperCase()+s.slice(1)}
                </button>
              ))}
            </div>

            {/* ECOSYSTEM FILTERS */}
            <div style={{ padding: '16px 0px', marginBottom: '20px', display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Chart type selector */}
              <select value={chartType} onChange={(e) => setChartType(e.target.value as any)} style={{
                padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(200,200,200,0.4)',
                fontFamily: 'var(--f-body)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.6)',
                color: 'var(--ink-1)', cursor: 'pointer', transition: 'all 0.14s ease',
              }}>
                <option value="heatmap">Heatmap</option>
                <option value="trends">Trends</option>
                <option value="categories">Categories</option>
                <option value="streaks">Streaks</option>
              </select>

              {/* Time range dropdown */}
              <select value={timeRange} onChange={(e) => setTimeRange(e.target.value as any)} style={{
                padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(200,200,200,0.4)',
                fontFamily: 'var(--f-body)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.6)',
                color: 'var(--ink-1)', cursor: 'pointer', transition: 'all 0.14s ease',
              }}>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>

              {/* Category filter dropdown */}
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as any)} style={{
                padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(200,200,200,0.4)',
                fontFamily: 'var(--f-body)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.6)',
                color: 'var(--ink-1)', cursor: 'pointer', transition: 'all 0.14s ease',
              }}>
                <option value="all">All Categories</option>
                <option value="tasks">Tasks</option>
                <option value="focus">Focus</option>
                <option value="habits">Habits</option>
                <option value="goals">Goals</option>
                <option value="mood">Mood</option>
              </select>
            </div>

            {/* ════════ WRAPPED ════════ */}
            {section==='wrapped' && (
              <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>

                {/* Headline score */}
                <div style={{
                  background:`linear-gradient(135deg,rgba(255,255,255,0.92),rgba(240,248,255,0.85))`,
                  backdropFilter:'blur(24px)',
                  border:`1.5px solid ${GRADE.color}44`,borderRadius:'24px',
                  padding:'32px 36px',
                  boxShadow:`0 0 32px ${GRADE.color}16,0 8px 32px rgba(58,120,180,0.12)`,
                  position:'relative',overflow:'hidden',
                  display:'flex',alignItems:'center',gap:'40px',flexWrap:'wrap',
                }}>
                  <div style={{position:'absolute',top:'-80px',right:'-80px',width:'280px',height:'280px',
                    borderRadius:'50%',background:`radial-gradient(circle,${GRADE.color}14,transparent 65%)`,pointerEvents:'none'}}/>
                  {/* Grade */}
                  <div style={{textAlign:'center',flexShrink:0}}>
                    <div style={{width:'90px',height:'90px',borderRadius:'22px',
                      background:`${GRADE.color}16`,border:`2px solid ${GRADE.color}40`,
                      display:'flex',alignItems:'center',justifyContent:'center',
                      boxShadow:`0 0 24px ${GRADE.color}24`,marginBottom:'8px'}}>
                      <span style={{fontFamily:'var(--f-display)',fontSize:'50px',
                        fontWeight:800,color:GRADE.color,lineHeight:1}}>{GRADE.g}</span>
                    </div>
                    <div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-3)',
                      textTransform:'uppercase',letterSpacing:'1px'}}>{GRADE.label}</div>
                  </div>
                  {/* Score */}
                  <div style={{flex:1,minWidth:'220px'}}>
                    <div style={{fontFamily:'var(--f-display)',fontSize:'48px',fontWeight:800,
                      color:'var(--ink-0)',letterSpacing:'-2px',lineHeight:1,marginBottom:'4px'}}>
                      {WEEK_SCORE}<span style={{fontSize:'18px',color:'var(--ink-3)',fontWeight:400}}>/100</span>
                    </div>
                    <div style={{fontFamily:'var(--f-body)',fontStyle:'italic',fontSize:'14px',
                      color:'var(--ink-2)',marginBottom:'18px'}}>{GRADE.label} — you showed up this week.</div>
                    <div style={{height:'7px',borderRadius:'4px',background:'rgba(176,208,232,0.22)',overflow:'hidden',marginBottom:'14px'}}>
                      <div style={{height:'100%',borderRadius:'4px',width:`${WEEK_SCORE}%`,
                        background:`linear-gradient(90deg,${GRADE.color}80,${GRADE.color})`,transition:'width 1.2s ease'}}/>
                    </div>
                    <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px'}}>
                      {[{l:'Focus',v:'—',c:'#3A9FD4'},{l:'Habits',v:'—',c:'#5DBE42'},
                        {l:'Goals',v:'—',c:'#9B6FD4'},{l:'Health',v:'—',c:'#F07830'}].map(s=>(
                        <div key={s.l} style={{textAlign:'center'}}>
                          <div style={{fontFamily:'var(--f-display)',fontSize:'20px',fontWeight:800,color:s.c,lineHeight:1}}>{s.v}</div>
                          <div style={{fontFamily:'var(--f-mono)',fontSize:'8px',color:'var(--ink-4)',
                            textTransform:'uppercase',letterSpacing:'1px',marginTop:'3px'}}>{s.l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* WRAPPED SLIDES GRID */}
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:'14px'}}>

                  <WrappedSlide rank={1}
                    bg="linear-gradient(145deg,rgba(58,159,212,0.1),rgba(255,255,255,0.85))"
                    accent="#3A9FD4" emoji="⚡"
                    headline={`${totalFocus.toFixed(0)} hours of deep work`}
                    subline="You put in the hours. That's more than 87% of users this month."
                    stat={`${totalFocus.toFixed(0)}h`} statLabel="Total focus this month">
                    <AreaChart data={focusSlice} color="#3A9FD4" height={80}/>
                  </WrappedSlide>

                  <WrappedSlide rank={2}
                    bg="linear-gradient(145deg,rgba(93,190,66,0.1),rgba(255,255,255,0.85))"
                    accent="#5DBE42" emoji="🔥"
                    headline="14-day habit streak"
                    subline="Your longest run this year. The chain is alive — don't break it."
                    stat="14d" statLabel="Current streak · best 42d">
                    <div style={{display:'flex',gap:'4px',marginTop:'4px'}}>
                      {Array.from({length:14},(_,i)=>(
                        <div key={i} style={{flex:1,height:'20px',borderRadius:'3px',
                          background:`rgba(93,190,66,${0.3+i*0.05})`,maxWidth:'20px'}}/>
                      ))}
                    </div>
                  </WrappedSlide>

                  <WrappedSlide rank={3}
                    bg="linear-gradient(145deg,rgba(155,111,212,0.1),rgba(255,255,255,0.85))"
                    accent="#9B6FD4" emoji="🚀"
                    headline="3 goals on track"
                    subline="ML Internship is 12 days ahead of schedule. Ship it early."
                    stat="64%" statLabel="ML Internship progress">
                    <div style={{display:'flex',gap:'6px',alignItems:'flex-end',height:'50px',padding:'0 4px'}}>
                      {[40,50,56,58,60,62,64].map((v,i)=>(
                        <div key={i} style={{flex:1,background:`rgba(155,111,212,${0.3+i*0.1})`,
                          height:`${(v/70)*100}%`,borderRadius:'3px 3px 0 0'}}/>
                      ))}
                    </div>
                  </WrappedSlide>

                  <WrappedSlide rank={4}
                    bg="linear-gradient(145deg,rgba(255,200,0,0.1),rgba(255,255,255,0.85))"
                    accent="#FFC800" emoji="📖"
                    headline="42-day reading streak"
                    subline="Your personal best. You haven't broken this one — yet. 3 days missed this week."
                    stat="42d" statLabel="Best habit streak ever"/>

                  <WrappedSlide rank={5}
                    bg="linear-gradient(145deg,rgba(240,120,48,0.1),rgba(255,255,255,0.85))"
                    accent="#F07830" emoji="🧠"
                    headline={`${avgFocus.toFixed(1)}h average daily focus`}
                    subline={`Best day was ${bestDay.toFixed(1)}h. Tuesday is your strongest focus day historically.`}
                    stat={`${avgFocus.toFixed(1)}h`} statLabel="Daily avg · best day 4.5h">
                    <div style={{display:'flex',gap:'3px',alignItems:'flex-end',height:'40px'}}>
                      {['M','T','W','T','F','S','S'].map((d,i)=>{
                        const base=i===1?3.6:i===2?3.4:i>=5?1.2:2.6
                        return(
                          <div key={`${d}-${i}`} style={{flex:1,display:'flex',flexDirection:'column',gap:'3px',
                            alignItems:'center',height:'100%',justifyContent:'flex-end'}}>
                            <div style={{width:'100%',borderRadius:'3px',height:`${(base/4.5)*36}px`,
                              background:i===1?'#F07830':'rgba(240,120,48,0.35)'}}/>
                          </div>
                        )
                      })}
                    </div>
                  </WrappedSlide>

                  <WrappedSlide rank={6}
                    bg="linear-gradient(145deg,rgba(91,189,224,0.1),rgba(255,255,255,0.85))"
                    accent="#5BBDE0" emoji="📅"
                    headline={`${totalDone} active days`}
                    subline={`${perfectDays} perfect days — all 6 habits done. You showed up on ${Math.round(totalDone/365*100)}% of the year.`}
                    stat={`${Math.round(totalDone/365*100)}%`} statLabel="Days with at least 1 habit"/>
                </div>

                {/* AI insights */}
                <Card title="AI Reading Your Data" sub="Personalised to your patterns">
                  <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
                    {[
                      {c:'#5DBE42',i:'trending_up',   t:'Focus time peaks Tuesday 9–11am. Next Tuesday is clear — protect it now.'},
                      {c:'#F07830',i:'warning',        t:'Reading missed 3 days. Your 42-day streak breaks in 4 days without action.'},
                      {c:'#3A9FD4',i:'rocket_launch',  t:'ML Internship is 12 days ahead of pace. You\'ll finish Jun 18, not Jun 30.'},
                      {c:'#9B6FD4',i:'groups',         t:'Social score at 40 — lowest axis. Last time this low you logged feeling isolated.'},
                    ].map((ins,i)=>(
                      <div key={i} style={{padding:'11px 14px',borderRadius:'12px',
                        background:`${ins.c}08`,border:`1px solid ${ins.c}28`,
                        borderLeft:`3px solid ${ins.c}`,
                        display:'flex',alignItems:'flex-start',gap:'10px'}}>
                        <span style={{fontFamily:'Material Symbols Rounded',fontSize:'16px',
                          color:ins.c,lineHeight:1,flexShrink:0,marginTop:'1px'}}>{ins.i}</span>
                        <span style={{fontFamily:'var(--f-body)',fontSize:'12px',
                          color:'var(--ink-1)',lineHeight:1.55}}>{ins.t}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* ════════ FOCUS ════════ */}
            {section==='focus' && (
              <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                <SectionControls>
                  <Pill label="Range" options={['7D','30D','90D']} value={fp.range} onChange={v=>setFp({...fp,range:v})} prefix="Range"/>
                  <Pill label="View"  options={['area','bars','dots']} value={fp.view} onChange={v=>setFp({...fp,view:v})} prefix="View"/>
                </SectionControls>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:'10px'}}>
                  <Stat label="Total"     value={`${totalFocus.toFixed(0)}h`} delta="12%" up/>
                  <Stat label="Daily Avg" value={`${avgFocus.toFixed(1)}h`}   delta="0.4h" up/>
                  <Stat label="Best Day"  value={`${bestDay.toFixed(1)}h`}/>
                  <Stat label="Sessions"  value="34" delta="6" up/>
                  <Stat label="Peak Day"  value="Tue" sub="Historically strongest"/>
                </div>
                <Card title="Focus Over Time" sub={`${fp.range} · ${fp.view} view`}>
                  <AreaChart data={fp.range==='7D'?FOCUS_90.slice(-7):fp.range==='30D'?FOCUS_90.slice(-30):FOCUS_90} color="#3A9FD4"/>
                </Card>
                <Card title="Focus by Day of Week" sub="Average hours per weekday">
                  <div style={{display:'flex',gap:'8px',alignItems:'flex-end',height:'100px',padding:'0 4px'}}>
                    {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=>{
                      const base=i===1?3.6:i===2?3.4:i===3?3.0:i===0?2.8:i===4?2.5:i===5?1.4:1.0
                      return(
                        <div key={d} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:'6px',height:'100%',justifyContent:'flex-end'}}>
                          <div style={{fontFamily:'var(--f-display)',fontSize:'12px',fontWeight:700,color:i===1?'var(--grass-dark)':'var(--ink-2)'}}>{base}h</div>
                          <div style={{width:'100%',borderRadius:'6px 6px 0 0',height:`${(base/4)*90}px`,
                            background:i===1?'linear-gradient(180deg,#7AD660,#5DBE42)':'rgba(58,159,212,0.3)',
                            transition:'height 0.8s ease'}}/>
                          <div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:i===1?'var(--grass-dark)':'var(--ink-4)',fontWeight:i===1?700:400}}>{d}</div>
                        </div>
                      )
                    })}
                  </div>
                </Card>
              </div>
            )}

            {/* ════════ HABITS ════════ */}
            {section==='habits' && (
              <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                <SectionControls>
                  <Pill label="Habit" options={['All','💧 Water','🏃 Run','📖 Read','🧘 Meditate','💻 Code','😴 Sleep']}
                    value={hp.habit} onChange={v=>setHp({...hp,habit:v})} prefix="Habit"/>
                  <Pill label="View" options={['heatmap','bars','trend']}
                    value={hp.view} onChange={v=>setHp({...hp,view:v})} prefix="View"/>
                </SectionControls>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:'10px'}}>
                  <Stat label="Consistency" value="78%" delta="4%" up/>
                  <Stat label="Best Streak"  value="42d"/>
                  <Stat label="Total Logs"   value="142" delta="18" up/>
                  <Stat label="Perfect Days" value={`${perfectDays}`} sub="All 6 habits done"/>
                  <Stat label="Active Days"  value={`${totalDone}`} sub="At least 1 habit"/>
                </div>

                {/* Heatmap — sky-tinted card */}
                <div style={{
                  background:'rgba(91,189,224,0.1)',   // sky tint — matches background
                  backdropFilter:'blur(16px)',
                  border:'1px solid rgba(91,189,224,0.25)',
                  borderRadius:'22px',padding:'24px 26px',
                  boxShadow:'0 4px 20px rgba(58,120,180,0.08)',
                }}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'14px'}}>
                    <div>
                      <div style={{fontFamily:'var(--f-display)',fontSize:'16px',fontWeight:800,color:'var(--ink-0)'}}>
                        {hp.habit==='All'?'All Habits':'Habit'} — 52 Weeks
                      </div>
                      <div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-3)',
                        textTransform:'uppercase',letterSpacing:'1px',marginTop:'3px'}}>
                        Daily completions · hover for detail
                      </div>
                    </div>
                  </div>
                  <HeatmapGH />
                </div>

                {/* Per-habit rates */}
                <Card title="Per-Habit Rate" sub="30-day completion %">
                  {[
                    {name:'💧 Water',     pct:88,color:'#3A9FD4',streak:14},
                    {name:'🏃 Running',   pct:72,color:'#5DBE42',streak:5},
                    {name:'📖 Reading',   pct:94,color:'#9B6FD4',streak:42},
                    {name:'🧘 Meditation',pct:58,color:'#5BBDE0',streak:8},
                    {name:'💻 Coding',    pct:82,color:'#FFC800',streak:28},
                    {name:'😴 Sleep',     pct:46,color:'#6366F1',streak:2},
                  ].filter(h=>hp.habit==='All'||h.name.includes(hp.habit.split(' ')[1]||'XXX')).map(h=>(
                    <div key={h.name} style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'12px'}}>
                      <div style={{fontFamily:'var(--f-body)',fontSize:'12px',fontWeight:600,
                        color:'var(--ink-1)',width:'130px',flexShrink:0}}>{h.name}</div>
                      <div style={{flex:1,height:'7px',borderRadius:'4px',
                        background:'rgba(176,208,232,0.2)',overflow:'hidden'}}>
                        <div style={{height:'100%',borderRadius:'4px',width:`${h.pct}%`,background:h.color}}/>
                      </div>
                      <div style={{fontFamily:'var(--f-mono)',fontSize:'10px',fontWeight:700,
                        color:'var(--ink-1)',width:'32px',textAlign:'right'}}>{h.pct}%</div>
                      <div style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-4)',width:'40px'}}>
                        🔥{h.streak}d
                      </div>
                    </div>
                  ))}
                </Card>
              </div>
            )}

            {/* ════════ GOALS ════════ */}
            {section==='goals' && (
              <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                <SectionControls>
                  <Pill label="Goal"
                    options={['All','ML Internship','Studious v1','Read 24 Books','Save ₹50k']}
                    value={gp.goal} onChange={v=>setGp({goal:v})} prefix="Goal"/>
                </SectionControls>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:'10px'}}>
                  <Stat label="Active"       value="4"/>
                  <Stat label="Completed"    value="2" delta="1" up/>
                  <Stat label="Avg Progress" value="52%" delta="8%" up/>
                  <Stat label="On Track"     value="3" sub="1 at risk"/>
                  <Stat label="Ahead of Pace" value="ML Goal" sub="12 days early"/>
                </div>
                <Card title="Goal Velocity" sub="Progress % over 30 days">
                  <GoalLines/>
                </Card>
                {/* Per-goal progress */}
                <Card title="Progress Breakdown" sub="Milestones completed">
                  {[
                    {name:'💻 ML Internship',pct:64,color:'#3A9FD4',miles:'2/4',velocity:'+8%'},
                    {name:'🚀 Studious v1',  pct:50,color:'#9B6FD4',miles:'2/4',velocity:'+12%'},
                    {name:'📚 Read 24 Books',pct:25,color:'#5DBE42',miles:'1/4',velocity:'-3%'},
                    {name:'💰 Save ₹50k',    pct:75,color:'#FFC800',miles:'3/4',velocity:'+5%'},
                  ].filter(g=>gp.goal==='All'||g.name.includes(gp.goal.split(' ')[0])||g.name.includes(gp.goal.split(' ')[1]||'')).map(g=>(
                    <div key={g.name} style={{marginBottom:'14px'}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'6px'}}>
                        <span style={{fontFamily:'var(--f-body)',fontSize:'13px',fontWeight:600,color:'var(--ink-0)'}}>{g.name}</span>
                        <div style={{display:'flex',gap:'8px',alignItems:'center'}}>
                          <span style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-3)'}}>{g.miles} milestones</span>
                          <span style={{fontFamily:'var(--f-mono)',fontSize:'9px',fontWeight:700,
                            color:g.velocity.startsWith('+')?(g.velocity==='-3%'?'#E84040':'#3E8B28'):'#E84040'}}>{g.velocity}</span>
                          <span style={{fontFamily:'var(--f-display)',fontSize:'18px',fontWeight:800,color:g.color,lineHeight:1}}>{g.pct}%</span>
                        </div>
                      </div>
                      <div style={{height:'6px',borderRadius:'3px',background:'rgba(176,208,232,0.2)',overflow:'hidden'}}>
                        <div style={{height:'100%',borderRadius:'3px',width:`${g.pct}%`,background:g.color}}/>
                      </div>
                    </div>
                  ))}
                </Card>
              </div>
            )}

            {/* ════════ BALANCE ════════ */}
            {section==='balance' && (
              <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                <SectionControls>
                  <Pill label="Compare" options={['Off','vs Last Month']} value={bp.compare?'vs Last Month':'Off'}
                    onChange={v=>setBp({compare:v==='vs Last Month'})} prefix="Compare"/>
                </SectionControls>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
                  <Card title="Life Balance Radar" sub="6 domains · this month">
                    <div style={{display:'flex',justifyContent:'center'}}>
                      <RadarChart size={240}/>
                    </div>
                  </Card>
                  <Card title="Domain Breakdown" sub={bp.compare?'vs last month':'This month'}>
                    {RADAR.map(a=>(
                      <div key={a.label} style={{marginBottom:'14px'}}>
                        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'5px'}}>
                          <span style={{fontFamily:'var(--f-body)',fontSize:'13px',fontWeight:600,color:'var(--ink-0)'}}>{a.label}</span>
                          <div style={{display:'flex',gap:'8px',alignItems:'center'}}>
                            {bp.compare&&<span style={{fontFamily:'var(--f-mono)',fontSize:'9px',color:'var(--ink-4)'}}>
                              {Math.round(a.val*0.9)} last
                            </span>}
                            <span style={{fontFamily:'var(--f-display)',fontSize:'16px',fontWeight:800,color:a.color,lineHeight:1}}>{a.val}</span>
                          </div>
                        </div>
                        <div style={{position:'relative',height:'7px',borderRadius:'4px',background:'rgba(176,208,232,0.2)',overflow:'hidden'}}>
                          {bp.compare&&<div style={{position:'absolute',top:0,left:0,height:'100%',borderRadius:'4px',
                            width:`${Math.round(a.val*0.9)}%`,background:'rgba(176,208,232,0.35)'}}/>}
                          <div style={{position:'absolute',top:0,left:0,height:'100%',borderRadius:'4px',
                            width:`${a.val}%`,background:a.color}}/>
                        </div>
                      </div>
                    ))}
                  </Card>
                </div>
                {/* Lowest axis callout */}
                <div style={{
                  background:'rgba(240,120,48,0.08)',border:'1px solid rgba(240,120,48,0.25)',
                  borderLeft:'4px solid #F07830',borderRadius:'16px',padding:'16px 20px',
                  display:'flex',alignItems:'center',gap:'12px',
                }}>
                  <span style={{fontFamily:'Material Symbols Rounded',fontSize:'22px',color:'#F07830',lineHeight:1}}>warning</span>
                  <div>
                    <div style={{fontFamily:'var(--f-display)',fontSize:'15px',fontWeight:700,color:'var(--ink-0)',marginBottom:'3px'}}>
                      Social at 40 — your lowest axis
                    </div>
                    <div style={{fontFamily:'var(--f-body)',fontSize:'12px',color:'var(--ink-2)',lineHeight:1.5}}>
                      Last time Social dropped below 45, you reported feeling isolated in your diary 3 days later. Consider reaching out to someone this week.
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  )
}