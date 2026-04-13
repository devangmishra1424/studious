'use client'
import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const DONUT_R = 52
const DONUT_CIRC = 2 * Math.PI * DONUT_R

function DonutChart({ data, totalExp }: { data: any[], totalExp: number }) {
  let offset = 0
  const segs = data.map(d => {
    const dash = (d.pct / 100) * DONUT_CIRC
    const seg = { ...d, dash, offset }
    offset += dash
    return seg
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ position: 'relative', width: 140, height: 140 }}>
        <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="70" cy="70" r={DONUT_R} fill="none"
            stroke="rgba(176,208,232,0.2)" strokeWidth="14" />
          {segs.map((s: any, i: number) => (
            <circle key={i} cx="70" cy="70" r={DONUT_R} fill="none"
              stroke={s.color} strokeWidth="14"
              strokeDasharray={`${s.dash} ${DONUT_CIRC - s.dash}`}
              strokeDashoffset={-s.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)' }}>Total Exp</span>
          <span style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink-0)', lineHeight: 1 }}>₹{totalExp.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Legend */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 7 }}>
        {data.map((d: any) => (
          <div key={d.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: 'var(--ink-2)' }}>{d.label}</span>
            </div>
            <span style={{ fontFamily: 'var(--f-display)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>
              {d.pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function EnvelopeCard({ env, onEdit, onDelete }: { env: any; onEdit?: (env: any) => void; onDelete?: (id: string) => void }) {
  const pct = Math.round(((env.spent || 0) / (env.budget_amount || env.budget || 1)) * 100)
  const left = (env.budget_amount || env.budget || 0) - (env.spent || 0)
  const over = (env.spent || 0) > (env.budget_amount || env.budget || 0)
  const barColor = pct >= 90 ? '#E84040' : pct >= 70 ? '#F07830' : '#5DBE42'

  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.92)',
      borderRadius: 18,
      padding: '16px 18px',
      boxShadow: '0 3px 14px rgba(58,120,180,0.08)',
      display: 'flex', flexDirection: 'column', gap: 12,
      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
    }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
          ; (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(58,120,180,0.14)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
          ; (e.currentTarget as HTMLElement).style.boxShadow = '0 3px 14px rgba(58,120,180,0.08)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {env.emoji && <span style={{ fontSize: 16 }}>{env.emoji}</span>}
          <span style={{ fontFamily: 'var(--f-body)', fontSize: 13, fontWeight: 700, color: 'var(--ink-0)' }}>{env.name}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: over ? '#E84040' : 'var(--ink-3)', fontWeight: 600 }}>
            {pct}%
          </span>
          <button onClick={() => onEdit?.(env)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#3A9FD4' }} title="Edit envelope">
            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16 }}>edit</span>
          </button>
          <button onClick={() => onDelete?.(env.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#E84040' }} title="Delete envelope">
            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16 }}>delete</span>
          </button>
        </div>
      </div>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
          <span style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 800, color: 'var(--ink-0)', letterSpacing: '-0.5px' }}>
            ₹{(env.spent || 0).toLocaleString('en-IN')}
          </span>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)' }}>
            / ₹{(env.budget_amount || env.budget || 0).toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ height: 5, borderRadius: 3, background: 'rgba(176,208,232,0.2)', overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 3, width: `${Math.min(pct, 100)}%`, background: barColor, transition: 'width 0.8s ease' }} />
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, bar, icon, iconBg, iconColor, subColor }: any) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.92)',
      borderRadius: 20, padding: '20px 22px',
      boxShadow: '0 3px 14px rgba(58,120,180,0.08)',
      display: 'flex', flexDirection: 'column', gap: 12,
      transition: 'transform 0.15s ease',
    }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)',
          textTransform: 'uppercase', letterSpacing: '1.5px'
        }}>{label}</span>
        <div style={{
          width: 32, height: 32, borderRadius: 10,
          background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{
            fontFamily: 'Material Symbols Rounded', fontSize: 18,
            color: iconColor, lineHeight: 1, fontVariationSettings: "'FILL' 1"
          }}>{icon}</span>
        </div>
      </div>
      <div>
        <div style={{
          fontFamily: 'var(--f-display)', fontSize: 28, fontWeight: 800,
          color: 'var(--ink-0)', letterSpacing: '-0.5px', lineHeight: 1, marginBottom: 4
        }}>
          {value}
        </div>
        {sub && (
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: subColor || 'var(--ink-3)' }}>
            {sub}
          </div>
        )}
        {bar !== undefined && (
          <div style={{
            marginTop: 8, height: 5, borderRadius: 3,
            background: 'rgba(176,208,232,0.2)', overflow: 'hidden'
          }}>
            <div style={{
              height: '100%', borderRadius: 3, width: `${bar}%`,
              background: '#FFC800', transition: 'width 0.8s ease'
            }} />
          </div>
        )}
      </div>
    </div>
  )
}

export default function FinancePage() {
  const { isCollapsed } = useSidebar()
  const [month, setMonth] = useState('March 2026')
  const [transactions, setTransactions] = useState<any[]>([])
  const [envelopes, setEnvelopes] = useState<any[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [showEnv, setShowEnv] = useState(false)
  const [editingTx, setEditingTx] = useState<any | null>(null)
  const [editingEnv, setEditingEnv] = useState<any | null>(null)

  const [categoryFilter, setCategoryFilter] = useState<any>('all')
  const [expenseType, setExpenseType] = useState<any>('all')
  const [sortBy, setSortBy] = useState<any>('date')
  const [budgetView, setBudgetView] = useState(false)

  const income = transactions.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0)
  const spent = transactions.filter(t => t.amount < 0).reduce((acc, t) => acc + Math.abs(t.amount), 0)
  const saved = income - spent
  const totalBudget = envelopes.reduce((acc, e) => acc + (e.budget_amount || e.budget || 0), 0) || 1
  const budgetUsedPct = Math.round((spent / totalBudget) * 100)

  const expenseMap = new Map<string, number>()
  transactions.filter(t => t.amount < 0).forEach(t => {
    const cat = t.category || 'other'
    expenseMap.set(cat, (expenseMap.get(cat) || 0) + Math.abs(t.amount))
  })
  const colors = ['#E84040', '#F07830', '#FFC800', '#5DBE42', '#3A9FD4', '#9B6FD4', '#E84080']
  const donutData = Array.from(expenseMap.entries()).map(([label, val], i) => ({
    label,
    pct: spent > 0 ? Math.round((val / spent) * 100) : 0,
    color: colors[i % colors.length]
  }))

  useEffect(() => {
    fetch(`${API_BASE}/api/transactions`)
      .then(r => r.json())
      .then(setTransactions)
      .catch(() => {})
    
    fetch(`${API_BASE}/api/envelopes`)
      .then(r => r.json())
      .then(setEnvelopes)
      .catch(() => {})
  }, [])

  const saveTx = async (title: string, amount: number, category: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchant: title, amount, category, trans_date: new Date().toISOString().split('T')[0] })
      })
      if (res.ok) {
        const updated = await fetch(`${API_BASE}/api/transactions`).then(r => r.json())
        setTransactions(updated)
      }
    } catch (err) {}
    setShowAdd(false)
  }

  const saveEnv = async (name: string, budget: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/envelopes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, budget_amount: budget })
      })
      if (res.ok) {
        const updated = await fetch(`${API_BASE}/api/envelopes`).then(r => r.json())
        setEnvelopes(updated)
      }
    } catch (err) {}
    setShowEnv(false)
  }

  const refreshFinance = async () => {
    const [tx, env] = await Promise.all([
      fetch(`${API_BASE}/api/transactions`).then(r => r.json()),
      fetch(`${API_BASE}/api/envelopes`).then(r => r.json())
    ])
    setTransactions(tx)
    setEnvelopes(env)
  }

  const deleteTx = async (id: string) => {
    if (!confirm('Delete this transaction?')) return
    await fetch(`${API_BASE}/api/transactions/${id}`, { method: 'DELETE' })
    await refreshFinance()
  }

  const deleteEnv = async (id: string) => {
    if (!confirm('Delete this envelope/goal?')) return
    await fetch(`${API_BASE}/api/envelopes/${id}`, { method: 'DELETE' })
    await refreshFinance()
  }

  const updateTx = async () => {
    if (!editingTx) return
    await fetch(`${API_BASE}/api/transactions/${editingTx.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchant: editingTx.merchant,
        amount: Number(editingTx.amount || 0),
        category: editingTx.category
      })
    })
    setEditingTx(null)
    await refreshFinance()
  }

  const updateEnv = async () => {
    if (!editingEnv) return
    await fetch(`${API_BASE}/api/envelopes/${editingEnv.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editingEnv.name,
        budget_amount: Number(editingEnv.budget_amount || editingEnv.budget || 0)
      })
    })
    setEditingEnv(null)
    await refreshFinance()
  }

  return (
    <>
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
          <header className="topbar">
            <div>
              <div className="tb-eye">
                <div className="live-dot"></div>
                <span>March 2026 · Budget tracking</span>
              </div>
              <div className="tb-greeting">Finance</div>
            </div>
            <div className="tb-right">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: 999, padding: '6px 14px' }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 15, color: 'var(--ink-3)', lineHeight: 1 }}>calendar_month</span>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: 'var(--ink-1)', fontWeight: 600, letterSpacing: '0.3px' }}>{month}</span>
              </div>
              <button onClick={() => setShowAdd(true)} style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'linear-gradient(135deg,#7AD660,#5DBE42)', color: 'white', border: 'none', borderRadius: 999, padding: '8px 18px', fontFamily: 'var(--f-body)', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px rgba(93,190,66,0.3)' }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16 }}>add</span> Add Transaction
              </button>
            </div>
          </header>

          <div className="content" style={{ paddingTop: 20, paddingBottom: 60 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
              <StatCard label="Income" value={`₹${income.toLocaleString('en-IN')}`} sub="" subColor="#3E8B28" icon="trending_up" iconBg="rgba(93,190,66,0.12)" iconColor="#5DBE42" />
              <StatCard label="Spent" value={`₹${spent.toLocaleString('en-IN')}`} sub="Total expenses" subColor="#E84040" icon="trending_down" iconBg="rgba(232,64,64,0.1)" iconColor="#E84040" />
              <StatCard label="Saved" value={`₹${saved.toLocaleString('en-IN')}`} sub="" subColor="#2A7AAA" icon="savings" iconBg="rgba(58,159,212,0.1)" iconColor="#3A9FD4" />
              <StatCard label="Budget Used" value={`${budgetUsedPct}%`} sub="Overall budget consumed" bar={Math.min(budgetUsedPct, 100)} icon="analytics" iconBg="rgba(255,200,0,0.12)" iconColor="#FFC800" />
            </div>

            <div style={{ padding: '16px 0', marginBottom: '20px', display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                {(['all', 'food', 'transport', 'education', 'entertainment', 'utilities', 'other'] as const).map(cat => (
                  <button key={cat} onClick={() => setCategoryFilter(cat)} style={{ padding: '6px 14px', borderRadius: '16px', border: 'none', fontFamily: 'var(--f-body)', fontSize: '12px', fontWeight: categoryFilter === cat ? 700 : 500, cursor: 'pointer', background: categoryFilter === cat ? 'linear-gradient(135deg,#5BBDE0,#4A9BC9)' : 'rgba(255,255,255,0.6)', color: categoryFilter === cat ? 'white' : 'var(--ink-2)', transition: 'all 0.14s ease', textTransform: 'capitalize' }}>
                    {cat === 'all' ? 'All' : cat}
                  </button>
                ))}
              </div>
              <select value={expenseType} onChange={(e) => setExpenseType(e.target.value as any)} style={{ padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(200,200,200,0.4)', fontFamily: 'var(--f-body)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.6)', color: 'var(--ink-1)', cursor: 'pointer' }}>
                <option value="all">All Type</option><option value="one-time">One-time</option><option value="recurring">Recurring</option>
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} style={{ padding: '6px 12px', borderRadius: '16px', border: '1px solid rgba(200,200,200,0.4)', fontFamily: 'var(--f-body)', fontSize: '12px', backgroundColor: 'rgba(255,255,255,0.6)', color: 'var(--ink-1)', cursor: 'pointer' }}>
                <option value="date">Sort by Date</option><option value="amount">Sort by Amount</option><option value="category">Sort by Category</option>
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={budgetView} onChange={(e) => setBudgetView(e.target.checked)} style={{ cursor: 'pointer' }} />
                <span style={{ fontFamily: 'var(--f-body)', fontSize: '12px', color: 'var(--ink-1)' }}>Budget View</span>
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 16, alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink-0)' }}>Envelopes</div>
                    <button onClick={() => setShowEnv(true)} style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--blue)', background: 'none', border: 'none', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>+ Add</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                    {envelopes.length > 0 ? envelopes.map(env => <EnvelopeCard key={env.id || env.name} env={env} onEdit={setEditingEnv} onDelete={deleteEnv} />) : <div style={{ fontFamily: 'var(--f-body)', fontSize: 13, color: 'var(--ink-2)', gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>No envelopes yet</div>}
                  </div>
                </div>

                <div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 800, color: 'var(--ink-0)', marginBottom: 14 }}>Recent Transactions</div>
                  <div style={{ background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.92)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 3px 14px rgba(58,120,180,0.08)' }}>
                    {transactions.map((tx, i) => (
                      <div key={tx.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: i < transactions.length - 1 ? '1px solid rgba(91,189,224,0.1)' : 'none', transition: 'background 0.12s', cursor: 'pointer' }} onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.5)'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                          <div style={{ width: 40, height: 40, borderRadius: 12, background: tx.amount < 0 ? 'rgba(232,64,64,0.1)' : 'rgba(93,190,66,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 20, color: tx.amount < 0 ? '#E84040' : '#3E8B28', lineHeight: 1 }}>{tx.amount < 0 ? 'shopping_bag' : 'payments'}</span>
                          </div>
                          <div>
                            <div style={{ fontFamily: 'var(--f-body)', fontSize: 13, fontWeight: 700, color: 'var(--ink-0)', marginBottom: 4 }}>{tx.merchant || tx.description}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-3)', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'rgba(176,208,232,0.2)', padding: '2px 7px', borderRadius: 4 }}>{tx.category || 'Other'}</span>
                              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)' }}>{new Date(tx.trans_date || tx.date || tx.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div style={{ fontFamily: 'var(--f-display)', fontSize: 16, fontWeight: 800, color: tx.amount < 0 ? '#E84040' : '#3E8B28', letterSpacing: '-0.3px' }}>
                          {tx.amount < 0 ? '-' : '+'}₹{Math.abs(tx.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginLeft: 10 }}>
                          <button onClick={(e) => { e.stopPropagation(); setEditingTx(tx) }} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#3A9FD4' }} title="Edit transaction">
                            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16 }}>edit</span>
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); deleteTx(tx.id) }} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#E84040' }} title="Delete transaction">
                            <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 16 }}>delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                    {transactions.length === 0 && (
                      <div style={{ padding: 40, textAlign: 'center', color: 'var(--ink-3)', fontFamily: 'var(--f-body)', fontSize: 14 }}>No transactions recorded yet.</div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.92)', borderRadius: 20, padding: '20px', boxShadow: '0 3px 14px rgba(58,120,180,0.08)' }}>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16 }}>Spend Mix</div>
                  <DonutChart data={donutData} totalExp={spent} />
                </div>

                <div style={{ background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.92)', borderRadius: 20, padding: '20px', boxShadow: '0 3px 14px rgba(58,120,180,0.08)' }}>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16 }}>Savings Goals</div>
                  {envelopes.length > 0 ? envelopes.map(g => {
                    const goalPct = Math.min(Math.round((((g.spent || 0)) / (g.budget_amount || g.budget || 1)) * 100) || 0, 100);
                    return (
                    <div key={g.name} style={{ marginBottom: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div>
                          <div style={{ fontFamily: 'var(--f-body)', fontSize: 12, fontWeight: 700, color: 'var(--ink-0)' }}>{g.name}</div>
                          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: 'var(--ink-4)' }}>₹{(g.budget_amount || g.budget || 0).toLocaleString('en-IN')} target</div>
                        </div>
                        <span style={{ fontFamily: 'var(--f-display)', fontSize: 16, fontWeight: 800, color: '#3A9FD4' }}>{goalPct}%</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 3, background: 'rgba(176,208,232,0.2)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: 3, width: `${goalPct}%`, background: '#3A9FD4', boxShadow: `0 0 8px #3A9FD450`, transition: 'width 0.8s ease' }} />
                      </div>
                    </div>)
                  }) : <div style={{ fontFamily: 'var(--f-body)', fontSize: 13, color: 'var(--ink-2)', textAlign: 'center', padding: '20px' }}>No savings goals yet</div>}
                  <button onClick={() => setShowEnv(true)} style={{ width: '100%', padding: '8px', borderRadius: 10, border: '1.5px dashed rgba(91,189,224,0.3)', background: 'transparent', cursor: 'pointer', fontFamily: 'var(--f-mono)', fontSize: 9, color: 'var(--blue)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', transition: 'all 0.14s ease' }}>+ New Goal</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <EnvelopeOverlay show={showEnv} close={() => setShowEnv(false)} onSave={saveEnv} />
      <TransactionOverlay show={showAdd} close={() => setShowAdd(false)} onSave={(data: any) => saveTx(data.title, data.type === 'expense' ? -data.amount : data.amount, data.category)} />
      {editingTx && (
        <div onClick={() => setEditingTx(null)} style={{ position:'fixed', inset:0, zIndex:1001, background:'rgba(26,58,82,0.3)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div onClick={e => e.stopPropagation()} style={{ width:'90%', maxWidth:480, background:'rgba(255,255,255,0.98)', borderRadius:24, padding:24, display:'flex', flexDirection:'column', gap:10 }}>
            <h3 style={{ margin:0 }}>Update Transaction</h3>
            <input value={editingTx.merchant || ''} onChange={e => setEditingTx((p:any) => ({ ...p, merchant: e.target.value }))} style={{ padding:10, borderRadius:8, border:'1px solid #ddd' }} />
            <input type="number" value={editingTx.amount || 0} onChange={e => setEditingTx((p:any) => ({ ...p, amount: Number(e.target.value) }))} style={{ padding:10, borderRadius:8, border:'1px solid #ddd' }} />
            <input value={editingTx.category || ''} onChange={e => setEditingTx((p:any) => ({ ...p, category: e.target.value }))} style={{ padding:10, borderRadius:8, border:'1px solid #ddd' }} />
            <button onClick={updateTx} style={{ padding:10, borderRadius:10, border:'none', background:'#3A9FD4', color:'white', cursor:'pointer' }}>Update</button>
          </div>
        </div>
      )}
      {editingEnv && (
        <div onClick={() => setEditingEnv(null)} style={{ position:'fixed', inset:0, zIndex:1001, background:'rgba(26,58,82,0.3)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div onClick={e => e.stopPropagation()} style={{ width:'90%', maxWidth:480, background:'rgba(255,255,255,0.98)', borderRadius:24, padding:24, display:'flex', flexDirection:'column', gap:10 }}>
            <h3 style={{ margin:0 }}>Update Envelope</h3>
            <input value={editingEnv.name || ''} onChange={e => setEditingEnv((p:any) => ({ ...p, name: e.target.value }))} style={{ padding:10, borderRadius:8, border:'1px solid #ddd' }} />
            <input type="number" value={editingEnv.budget_amount || editingEnv.budget || 0} onChange={e => setEditingEnv((p:any) => ({ ...p, budget_amount: Number(e.target.value) }))} style={{ padding:10, borderRadius:8, border:'1px solid #ddd' }} />
            <button onClick={updateEnv} style={{ padding:10, borderRadius:10, border:'none', background:'#3A9FD4', color:'white', cursor:'pointer' }}>Update</button>
          </div>
        </div>
      )}
    </>
  )
}

function EnvelopeOverlay({ show, close, onSave }: any) {
  const [name, setName] = useState('')
  const [budget, setBudget] = useState('')
  if (!show) return null
  return (
    <div onClick={close} style={{ position:'fixed', inset:0, zIndex:1000, background:'rgba(26,58,82,0.3)', backdropFilter:'blur(12px)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ width:'90%', maxWidth:500, background:'rgba(255,255,255,0.98)', borderRadius:32, padding:40, boxShadow:'0 24px 80px rgba(58,120,180,0.22)', border:'1px solid rgba(255,255,255,0.9)', display:'flex', flexDirection:'column', gap:24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h2 style={{ fontFamily:'var(--f-display)', fontSize:24, fontWeight:850, color:'var(--ink-0)', margin:0 }}>New Envelope / Goal</h2>
          <button onClick={close} style={{ border:'none', background:'none', cursor:'pointer' }}>
             <span style={{ fontFamily:'Material Symbols Rounded', fontSize:22, color:'var(--ink-3)' }}>close</span>
          </button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Envelope Name</label>
          <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder='e.g. Vacation, Tuition...' style={{ width:'100%', padding:16, borderRadius:16, border:'2px solid rgba(91,189,224,0.1)', outline:'none', fontSize:16, color:'var(--ink-0)', background:'white' }} />
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Budget Target / Amount</label>
          <input type='number' value={budget} onChange={e => setBudget(e.target.value)} placeholder='0.00' style={{ width:'100%', padding:16, borderRadius:16, border:'2px solid rgba(91,189,224,0.1)', outline:'none', fontSize:22, fontWeight:700, color:'var(--ink-0)', background:'white' }} />
        </div>
        <button onClick={() => {
          if (!name || !budget) return;
          onSave(name, parseFloat(budget));
          setName(''); setBudget('');
        }} style={{ padding:18, borderRadius:16, background:'linear-gradient(135deg, var(--blue), #4A9BC9)', color:'white', border:'none', fontFamily:'var(--f-body)', fontSize:16, fontWeight:750, cursor:'pointer', marginTop:10 }}>Create</button>
      </div>
    </div>
  )
}

function TransactionOverlay({ show, close, onSave }: any) {
  const [type, setType] = useState<'expense' | 'income'>('expense')
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('food')

  const CATEGORIES = ['food', 'transport', 'education', 'entertainment', 'utilities', 'other']

  if (!show) return null
  return (
    <div onClick={close} style={{ position:'fixed', inset:0, zIndex:1000, background:'rgba(26,58,82,0.3)', backdropFilter:'blur(12px)', display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div onClick={e => e.stopPropagation()} style={{ width:'90%', maxWidth:500, background:'rgba(255,255,255,0.98)', borderRadius:32, padding:40, boxShadow:'0 24px 80px rgba(58,120,180,0.22)', border:'1px solid rgba(255,255,255,0.9)', display:'flex', flexDirection:'column', gap:24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h2 style={{ fontFamily:'var(--f-display)', fontSize:24, fontWeight:850, color:'var(--ink-0)', margin:0 }}>New Transaction</h2>
          <button onClick={close} style={{ border:'none', background:'none', cursor:'pointer' }}>
             <span style={{ fontFamily:'Material Symbols Rounded', fontSize:22, color:'var(--ink-3)' }}>close</span>
          </button>
        </div>

        {/* Type Toggle */}
        <div style={{ display: 'flex', background: 'rgba(176,208,232,0.2)', borderRadius: 12, padding: 4 }}>
          <button onClick={() => setType('expense')} style={{ flex: 1, padding: '10px 0', border: 'none', background: type === 'expense' ? 'white' : 'transparent', borderRadius: 8, fontFamily: 'var(--f-body)', fontWeight: 700, fontSize: 13, color: type === 'expense' ? '#E84040' : 'var(--ink-2)', boxShadow: type === 'expense' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none', cursor: 'pointer', transition: 'all 0.15s' }}>Expense</button>
          <button onClick={() => setType('income')} style={{ flex: 1, padding: '10px 0', border: 'none', background: type === 'income' ? 'white' : 'transparent', borderRadius: 8, fontFamily: 'var(--f-body)', fontWeight: 700, fontSize: 13, color: type === 'income' ? '#3E8B28' : 'var(--ink-2)', boxShadow: type === 'income' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none', cursor: 'pointer', transition: 'all 0.15s' }}>Income</button>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Merchant / Title</label>
          <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder='e.g. Starbucks, Freelance...' style={{ width:'100%', padding:16, borderRadius:16, border:'2px solid rgba(91,189,224,0.1)', outline:'none', fontSize:16, color:'var(--ink-0)', background:'white' }} />
        </div>

        {/* Category Selector */}
        {type === 'expense' && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Category</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)} style={{ padding: '8px 12px', borderRadius: 12, border: category === c ? '2px solid #5BBDE0' : '1px solid rgba(200,200,200,0.4)', background: category === c ? 'rgba(91,189,224,0.1)' : 'white', fontFamily: 'var(--f-body)', fontSize: 12, fontWeight: 600, color: category === c ? '#2A7AAA' : 'var(--ink-2)', cursor: 'pointer', textTransform: 'capitalize' }}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <label style={{ fontFamily:'var(--f-mono)', fontSize:10, textTransform:'uppercase', letterSpacing:1.5, color:'var(--ink-3)' }}>Amount</label>
          <input type='number' value={amount} onChange={e => setAmount(e.target.value)} placeholder='0.00' style={{ width:'100%', padding:16, borderRadius:16, border:'2px solid rgba(91,189,224,0.1)', outline:'none', fontSize:22, fontWeight:700, color:'var(--ink-0)', background:'white' }} />
        </div>
        <button onClick={() => {
          if (!title || !amount) return;
          onSave({ title, amount: parseFloat(amount), category: type === 'expense' ? category : 'income', type });
          setTitle(''); setAmount('');
        }} style={{ padding:18, borderRadius:16, background:'linear-gradient(135deg, var(--ink-0), #2c3e50)', color:'white', border:'none', fontFamily:'var(--f-body)', fontSize:16, fontWeight:750, cursor:'pointer', marginTop:10, boxShadow:'0 8px 20px rgba(0,0,0,0.15)' }}>Record Transaction</button>
      </div>
    </div>
  )
}
