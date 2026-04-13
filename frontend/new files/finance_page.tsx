'use client'
import { useState } from 'react'
import Sidebar from '@/components/Sidebar'

// ─────────────────────────────────────────────
// DATA — maps to transactions + envelopes tables
// ─────────────────────────────────────────────
const ENVELOPES = [
  { emoji:'🍱', name:'Food',          budget:3000, spent:2550, color:'#E84040' },
  { emoji:'🚕', name:'Transport',     budget:1500, spent:800,  color:'#5DBE42' },
  { emoji:'📚', name:'Study',         budget:2000, spent:900,  color:'#FFC800' },
  { emoji:'💊', name:'Health',        budget:1000, spent:150,  color:'#5DBE42' },
  { emoji:'🎬', name:'Entertainment', budget:1500, spent:1300, color:'#F07830' },
  { emoji:'💎', name:'Savings',       budget:5000, spent:3500, color:'#3A9FD4' },
]

const TRANSACTIONS = [
  { id:1, merchant:'Starbucks Coffee', category:'Food',      date:'12 Mar 2026', amount:-450,    icon:'local_cafe',     iconBg:'rgba(232,64,64,0.1)',    iconColor:'#E84040' },
  { id:2, merchant:'Freelance Payment',category:'Income',    date:'11 Mar 2026', amount:4200,    icon:'payments',       iconBg:'rgba(93,190,66,0.1)',    iconColor:'#5DBE42' },
  { id:3, merchant:'Uber Trip',        category:'Transport', date:'10 Mar 2026', amount:-185.5,  icon:'directions_car', iconBg:'rgba(58,159,212,0.1)',   iconColor:'#3A9FD4' },
  { id:4, merchant:'Apollo Pharmacy',  category:'Health',    date:'09 Mar 2026', amount:-820,    icon:'medication',     iconBg:'rgba(255,200,0,0.1)',    iconColor:'#FFC800' },
  { id:5, merchant:'Swiggy',           category:'Food',      date:'08 Mar 2026', amount:-340,    icon:'delivery_dining',iconBg:'rgba(240,120,48,0.1)',   iconColor:'#F07830' },
  { id:6, merchant:'Udemy Course',     category:'Study',     date:'07 Mar 2026', amount:-899,    icon:'school',         iconBg:'rgba(155,111,212,0.1)', iconColor:'#9B6FD4' },
]

// Donut chart data
const DONUT = [
  { label:'Food',          pct:42, color:'#E84040' },
  { label:'Transport',     pct:14, color:'#3A9FD4' },
  { label:'Study',         pct:16, color:'#FFC800' },
  { label:'Health',        pct: 8, color:'#5DBE42' },
  { label:'Entertainment', pct:12, color:'#F07830' },
  { label:'Savings',       pct: 8, color:'#9B6FD4' },
]

// SVG donut — stacked circles with proper offsets
const DONUT_R    = 52
const DONUT_CIRC = 2 * Math.PI * DONUT_R

function DonutChart() {
  let offset = 0
  const segs = DONUT.map(d => {
    const dash = (d.pct / 100) * DONUT_CIRC
    const seg  = { ...d, dash, offset }
    offset += dash
    return seg
  })

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:16 }}>
      <div style={{ position:'relative', width:140, height:140 }}>
        <svg width="140" height="140" style={{ transform:'rotate(-90deg)' }}>
          <circle cx="70" cy="70" r={DONUT_R} fill="none"
            stroke="rgba(176,208,232,0.2)" strokeWidth="14"/>
          {segs.map((s,i) => (
            <circle key={i} cx="70" cy="70" r={DONUT_R} fill="none"
              stroke={s.color} strokeWidth="14"
              strokeDasharray={`${s.dash} ${DONUT_CIRC - s.dash}`}
              strokeDashoffset={-s.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div style={{
          position:'absolute', inset:0,
          display:'flex', flexDirection:'column',
          alignItems:'center', justifyContent:'center',
        }}>
          <span style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)' }}>Total</span>
          <span style={{ fontFamily:'var(--f-display)', fontSize:18, fontWeight:800, color:'var(--ink-0)', lineHeight:1 }}>₹11k</span>
        </div>
      </div>

      {/* Legend */}
      <div style={{ width:'100%', display:'flex', flexDirection:'column', gap:7 }}>
        {DONUT.map(d => (
          <div key={d.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ display:'flex', alignItems:'center', gap:7 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:d.color, flexShrink:0 }}/>
              <span style={{ fontFamily:'var(--f-mono)', fontSize:10, color:'var(--ink-2)' }}>{d.label}</span>
            </div>
            <span style={{ fontFamily:'var(--f-display)', fontSize:12, fontWeight:700, color:'var(--ink-0)' }}>
              {d.pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// ENVELOPE CARD
// ─────────────────────────────────────────────
function EnvelopeCard({ env }: { env: typeof ENVELOPES[0] }) {
  const pct  = Math.round((env.spent / env.budget) * 100)
  const left = env.budget - env.spent
  const over = env.spent > env.budget

  const barColor = pct >= 90 ? '#E84040' : pct >= 70 ? '#F07830' : '#5DBE42'

  return (
    <div style={{
      background:'rgba(255,255,255,0.78)', backdropFilter:'blur(20px)',
      border:'1px solid rgba(255,255,255,0.92)',
      borderRadius:18,
      padding:'16px 18px',
      boxShadow:'0 3px 14px rgba(58,120,180,0.08)',
      display:'flex', flexDirection:'column', gap:12,
      transition:'transform 0.15s ease, box-shadow 0.15s ease',
    }}
      onMouseEnter={e=>{
        (e.currentTarget as HTMLElement).style.transform='translateY(-2px)'
        ;(e.currentTarget as HTMLElement).style.boxShadow='0 8px 24px rgba(58,120,180,0.14)'
      }}
      onMouseLeave={e=>{
        (e.currentTarget as HTMLElement).style.transform='translateY(0)'
        ;(e.currentTarget as HTMLElement).style.boxShadow='0 3px 14px rgba(58,120,180,0.08)'
      }}
    >
      {/* Top */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:22 }}>{env.emoji}</span>
          <span style={{ fontFamily:'var(--f-display)', fontSize:14, fontWeight:700, color:'var(--ink-0)' }}>
            {env.name}
          </span>
        </div>
        <span style={{
          fontFamily:'var(--f-mono)', fontSize:9, fontWeight:600,
          color: over ? '#E84040' : 'var(--ink-3)',
        }}>
          {over ? `Over ₹${Math.abs(left).toLocaleString('en-IN')}` : `Left ₹${left.toLocaleString('en-IN')}`}
        </span>
      </div>

      {/* Progress bar */}
      <div>
        <div style={{ height:6, borderRadius:3, background:'rgba(176,208,232,0.2)', overflow:'hidden', marginBottom:6 }}>
          <div style={{
            height:'100%', borderRadius:3,
            width:`${Math.min(pct, 100)}%`,
            background: barColor,
            transition:'width 0.8s ease',
          }}/>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between' }}>
          <span style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-3)' }}>
            ₹{env.spent.toLocaleString('en-IN')} spent
          </span>
          <span style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)' }}>
            ₹{env.budget.toLocaleString('en-IN')} budget · {pct}%
          </span>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// STAT CARD
// ─────────────────────────────────────────────
function StatCard({ label, value, sub, subColor, icon, iconBg, iconColor, bar }:{
  label:string; value:string; sub?:string; subColor?:string
  icon:string; iconBg:string; iconColor:string
  bar?: number  // 0-100
}) {
  return (
    <div style={{
      background:'rgba(255,255,255,0.78)', backdropFilter:'blur(20px)',
      border:'1px solid rgba(255,255,255,0.92)',
      borderRadius:20, padding:'20px 22px',
      boxShadow:'0 3px 14px rgba(58,120,180,0.08)',
      display:'flex', flexDirection:'column', gap:12,
      transition:'transform 0.15s ease',
    }}
      onMouseEnter={e=>(e.currentTarget as HTMLElement).style.transform='translateY(-2px)'}
      onMouseLeave={e=>(e.currentTarget as HTMLElement).style.transform='translateY(0)'}
    >
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <span style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)',
          textTransform:'uppercase', letterSpacing:'1.5px' }}>{label}</span>
        <div style={{
          width:32, height:32, borderRadius:10,
          background:iconBg, display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <span style={{ fontFamily:'Material Symbols Rounded', fontSize:18,
            color:iconColor, lineHeight:1, fontVariationSettings:"'FILL' 1" }}>{icon}</span>
        </div>
      </div>
      <div>
        <div style={{ fontFamily:'var(--f-display)', fontSize:28, fontWeight:800,
          color:'var(--ink-0)', letterSpacing:'-0.5px', lineHeight:1, marginBottom:4 }}>
          {value}
        </div>
        {sub && (
          <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:subColor||'var(--ink-3)' }}>
            {sub}
          </div>
        )}
        {bar !== undefined && (
          <div style={{ marginTop:8, height:5, borderRadius:3,
            background:'rgba(176,208,232,0.2)', overflow:'hidden' }}>
            <div style={{ height:'100%', borderRadius:3, width:`${bar}%`,
              background:'#FFC800', transition:'width 0.8s ease' }}/>
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
export default function FinancePage() {
  const [month, setMonth] = useState('March 2026')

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
                <span>March 2026 · Budget tracking</span>
              </div>
              <div className="tb-greeting">Finance</div>
            </div>
            <div className="tb-right">
              {/* Month selector */}
              <div style={{
                display:'flex', alignItems:'center', gap:6,
                background:'rgba(255,255,255,0.72)', backdropFilter:'blur(14px)',
                border:'1px solid rgba(255,255,255,0.9)',
                borderRadius:999, padding:'6px 14px',
              }}>
                <span style={{ fontFamily:'Material Symbols Rounded', fontSize:15, color:'var(--ink-3)', lineHeight:1 }}>
                  calendar_month
                </span>
                <span style={{ fontFamily:'var(--f-mono)', fontSize:10, color:'var(--ink-1)',
                  fontWeight:600, letterSpacing:'0.3px' }}>{month}</span>
              </div>
              <button style={{
                display:'flex', alignItems:'center', gap:7,
                background:'linear-gradient(135deg,#7AD660,#5DBE42)',
                color:'white', border:'none', borderRadius:999,
                padding:'8px 18px', fontFamily:'var(--f-body)',
                fontSize:13, fontWeight:700, cursor:'pointer',
                boxShadow:'0 4px 14px rgba(93,190,66,0.3)',
              }}>
                <span style={{ fontFamily:'Material Symbols Rounded', fontSize:16 }}>add</span>
                Add Transaction
              </button>
            </div>
          </header>

          <div className="content" style={{ paddingTop:20, paddingBottom:60 }}>

            {/* STAT CARDS */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
              <StatCard label="Income" value="₹18,000"
                sub="+12% from last month" subColor="#3E8B28"
                icon="trending_up" iconBg="rgba(93,190,66,0.12)" iconColor="#5DBE42"/>
              <StatCard label="Spent" value="₹11,240"
                sub="62% of income" subColor="#E84040"
                icon="trending_down" iconBg="rgba(232,64,64,0.1)" iconColor="#E84040"/>
              <StatCard label="Saved" value="₹6,760"
                sub="On track for goal" subColor="#2A7AAA"
                icon="savings" iconBg="rgba(58,159,212,0.1)" iconColor="#3A9FD4"/>
              <StatCard label="Budget Used" value="62%"
                sub="₹11,240 of ₹18,000" bar={62}
                icon="analytics" iconBg="rgba(255,200,0,0.12)" iconColor="#FFC800"/>
            </div>

            {/* TWO COLUMN LAYOUT */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 260px', gap:16, alignItems:'start' }}>

              {/* LEFT */}
              <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

                {/* Envelopes */}
                <div>
                  <div style={{ display:'flex', justifyContent:'space-between',
                    alignItems:'center', marginBottom:14 }}>
                    <div style={{ fontFamily:'var(--f-display)', fontSize:18, fontWeight:800, color:'var(--ink-0)' }}>
                      Envelopes
                    </div>
                    <button style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--blue)',
                      background:'none', border:'none', cursor:'pointer',
                      textTransform:'uppercase', letterSpacing:'1px', fontWeight:700 }}>
                      Customize
                    </button>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
                    {ENVELOPES.map(env => <EnvelopeCard key={env.name} env={env}/>)}
                  </div>
                </div>

                {/* Transactions */}
                <div>
                  <div style={{ fontFamily:'var(--f-display)', fontSize:18, fontWeight:800,
                    color:'var(--ink-0)', marginBottom:14 }}>
                    Recent Transactions
                  </div>
                  <div style={{
                    background:'rgba(255,255,255,0.78)', backdropFilter:'blur(20px)',
                    border:'1px solid rgba(255,255,255,0.92)', borderRadius:20,
                    overflow:'hidden', boxShadow:'0 3px 14px rgba(58,120,180,0.08)',
                  }}>
                    {TRANSACTIONS.map((tx, i) => (
                      <div key={tx.id} style={{
                        display:'flex', alignItems:'center',
                        justifyContent:'space-between',
                        padding:'14px 20px',
                        borderBottom: i < TRANSACTIONS.length-1 ? '1px solid rgba(91,189,224,0.1)' : 'none',
                        transition:'background 0.12s',
                        cursor:'pointer',
                      }}
                        onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.5)'}
                        onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='transparent'}
                      >
                        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
                          <div style={{
                            width:40, height:40, borderRadius:12,
                            background:tx.iconBg,
                            display:'flex', alignItems:'center', justifyContent:'center',
                            flexShrink:0,
                          }}>
                            <span style={{ fontFamily:'Material Symbols Rounded', fontSize:20,
                              color:tx.iconColor, lineHeight:1 }}>{tx.icon}</span>
                          </div>
                          <div>
                            <div style={{ fontFamily:'var(--f-body)', fontSize:13,
                              fontWeight:700, color:'var(--ink-0)', marginBottom:4 }}>
                              {tx.merchant}
                            </div>
                            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                              <span style={{
                                fontFamily:'var(--f-mono)', fontSize:8,
                                color:'var(--ink-3)', textTransform:'uppercase',
                                letterSpacing:'0.5px',
                                background:'rgba(176,208,232,0.2)',
                                padding:'2px 7px', borderRadius:4,
                              }}>{tx.category}</span>
                              <span style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)' }}>
                                {tx.date}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div style={{
                          fontFamily:'var(--f-display)', fontSize:16, fontWeight:800,
                          color: tx.amount < 0 ? '#E84040' : '#3E8B28',
                          letterSpacing:'-0.3px',
                        }}>
                          {tx.amount < 0 ? '-' : '+'}₹{Math.abs(tx.amount).toLocaleString('en-IN', { minimumFractionDigits:2 })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

                {/* Donut chart */}
                <div style={{
                  background:'rgba(255,255,255,0.78)', backdropFilter:'blur(20px)',
                  border:'1px solid rgba(255,255,255,0.92)', borderRadius:20,
                  padding:'20px', boxShadow:'0 3px 14px rgba(58,120,180,0.08)',
                }}>
                  <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)',
                    textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:16 }}>
                    Spend Mix
                  </div>
                  <DonutChart />
                </div>

                {/* Savings goals */}
                <div style={{
                  background:'rgba(255,255,255,0.78)', backdropFilter:'blur(20px)',
                  border:'1px solid rgba(255,255,255,0.92)', borderRadius:20,
                  padding:'20px', boxShadow:'0 3px 14px rgba(58,120,180,0.08)',
                }}>
                  <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)',
                    textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:16 }}>
                    Savings Goals
                  </div>
                  {[
                    { name:'Emergency Fund', target:'₹50,000', pct:72, color:'#3A9FD4' },
                    { name:'Trip to Goa',    target:'₹15,000', pct:35, color:'#5DBE42' },
                  ].map(g => (
                    <div key={g.name} style={{ marginBottom:16 }}>
                      <div style={{ display:'flex', justifyContent:'space-between',
                        alignItems:'center', marginBottom:6 }}>
                        <div>
                          <div style={{ fontFamily:'var(--f-body)', fontSize:12,
                            fontWeight:700, color:'var(--ink-0)' }}>{g.name}</div>
                          <div style={{ fontFamily:'var(--f-mono)', fontSize:8,
                            color:'var(--ink-4)' }}>{g.target} target</div>
                        </div>
                        <span style={{ fontFamily:'var(--f-display)', fontSize:16,
                          fontWeight:800, color:g.color }}>{g.pct}%</span>
                      </div>
                      <div style={{ height:6, borderRadius:3,
                        background:'rgba(176,208,232,0.2)', overflow:'hidden' }}>
                        <div style={{ height:'100%', borderRadius:3,
                          width:`${g.pct}%`, background:g.color,
                          boxShadow:`0 0 8px ${g.color}50`,
                          transition:'width 0.8s ease' }}/>
                      </div>
                    </div>
                  ))}
                  <button style={{
                    width:'100%', padding:'8px', borderRadius:10,
                    border:'1.5px dashed rgba(91,189,224,0.3)',
                    background:'transparent', cursor:'pointer',
                    fontFamily:'var(--f-mono)', fontSize:9, color:'var(--blue)',
                    fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px',
                    transition:'all 0.14s ease',
                  }}>+ New Goal</button>
                </div>

                {/* AI tip */}
                <div style={{
                  background:'rgba(155,111,212,0.08)',
                  border:'1px solid rgba(155,111,212,0.2)',
                  borderRadius:20, padding:'18px 20px',
                  backdropFilter:'blur(20px)',
                }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:10 }}>
                    <span style={{ fontFamily:'Material Symbols Rounded', fontSize:16,
                      color:'var(--purple)', fontVariationSettings:"'FILL' 1", lineHeight:1 }}>
                      auto_awesome
                    </span>
                    <span style={{ fontFamily:'var(--f-mono)', fontSize:8, color:'var(--purple)',
                      textTransform:'uppercase', letterSpacing:'1.5px', fontWeight:700 }}>
                      AI Insight
                    </span>
                  </div>
                  <p style={{ fontFamily:'var(--f-body)', fontStyle:'italic', fontSize:12,
                    color:'var(--ink-1)', lineHeight:1.65 }}>
                    "Skip 3 Swiggy orders this week = ₹450 closer to your emergency fund. You're 28% away from the milestone."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
