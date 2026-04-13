'use client'

import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'
import HabitCard from '@/components/Cards/HabitCard'
import HabitForm from '@/components/Forms/HabitForm'
import { Modal, ToastProvider } from '@/components/UI/Toast'
import { getHabits, updateHabit, deleteHabit, getHabitLogs } from '@/lib/api-forms'
import { Habit, HabitLog } from '@/lib/validation'
import { showToast } from '@/lib/hooks'
import { motion, AnimatePresence } from 'framer-motion'

// ─────────────────────────────────────────────────────────
// HABIT DETAIL OVERLAY
// ─────────────────────────────────────────────────────────
function HabitDetail({ 
  habit, 
  onClose, 
  onUpdate, 
  onDelete 
}: { 
  habit: Habit & { id: string }; 
  onClose: () => void;
  onUpdate: (habit: Habit & { id: string }) => void;
  onDelete: (id: string) => void;
}) {
  const [logs, setLogs] = useState<HabitLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const data = await getHabitLogs(habit.id, 90) // Get last 90 days for heatmap
        setLogs(data || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadLogs()
  }, [habit.id])

  const habitColor = habit.color || '#3A9FD4'

  return (
    <div
      onClick={onClose}
      style={{
        position:'fixed', inset:0, zIndex:300,
        background:'rgba(26,58,82,0.3)',
        backdropFilter:'blur(10px)',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding: '24px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width:'100%', maxWidth:900,
          maxHeight:'85vh',
          background:'rgba(255,255,255,0.98)',
          borderRadius:32,
          border:'1px solid rgba(255,255,255,0.95)',
          boxShadow:'0 24px 80px rgba(58,120,180,0.22)',
          display:'flex', flexDirection:'column',
          overflow:'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding:'24px 32px', borderBottom:'1px solid rgba(0,0,0,0.05)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', gap:16, alignItems:'center' }}>
            <div style={{ width:48, height:48, borderRadius:16, background:`${habitColor}15`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }}>
              {habit.emoji}
            </div>
            <div>
              <h2 style={{ fontFamily:'var(--f-display)', fontSize:24, fontWeight:800, margin:0, color:'var(--ink-0)' }}>{habit.name}</h2>
              <div style={{ fontFamily:'var(--f-mono)', fontSize:10, fontWeight:700, color:habitColor, textTransform:'uppercase', letterSpacing:1 }}>{habit.frequency} • {habit.target} {habit.unit}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width:36, height:36, borderRadius:12, border:'none', background:'rgba(0,0,0,0.05)', cursor:'pointer', color:'var(--ink-3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <span style={{ fontFamily:'Material Symbols Rounded' }}>close</span>
          </button>
        </div>

        {/* Content */}
        <div style={{ flex:1, overflowY:'auto', padding:'32px' }}>
          {/* Stats Row */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:32 }}>
            {[
              { label:'Current Streak', value:`${habit.streak || 0}d`, sub:'Keep it up!', icon:'🔥', color:'#F07830' },
              { label:'Best Streak', value:`${habit.best_streak || 0}d`, sub:'All time record', icon:'🏆', color:'#FFC800' },
              { label:'Completion', value:`${Math.round(((habit.current || 0)/(habit.target || 1))*100)}%`, sub:'Today\'s progress', icon:'📈', color:'#5DBE42' },
              { label:'Frequency', value:habit.frequency, sub:'Pulse rate', icon:'🔄', color:'#3A9FD4' },
            ].map((s, i) => (
              <div key={i} style={{ background:'rgba(0,0,0,0.03)', padding:20, borderRadius:20 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                  <span style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)', textTransform:'uppercase' }}>{s.label}</span>
                  <span>{s.icon}</span>
                </div>
                <div style={{ fontFamily:'var(--f-display)', fontSize:22, fontWeight:800, color:s.color }}>{s.value}</div>
                <div style={{ fontSize:10, color:'var(--ink-4)', marginTop:4 }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Activity Heatmap */}
          <div style={{ marginBottom:32 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:16 }}>
              <h3 style={{ fontFamily:'var(--f-display)', fontSize:18, fontWeight:700, margin:0 }}>Activity Heatmap</h3>
              <span style={{ fontFamily:'var(--f-mono)', fontSize:10, color:'var(--ink-4)' }}>Last 90 days</span>
            </div>
            
            <div style={{ 
              display:'grid', 
              gridTemplateColumns:'repeat(13, 1fr)', 
              gridTemplateRows:'repeat(7, 1fr)', 
              gap:4, 
              background:'rgba(0,0,0,0.02)', 
              padding:12, 
              borderRadius:16, 
              height:140 
            }}>
              {Array.from({ length: 91 }).map((_, i) => {
                const date = new Date()
                date.setDate(date.getDate() - (90 - i))
                const dStr = date.toISOString().split('T')[0]
                const log = logs.find(l => l.log_date === dStr)
                const isDone = log?.completed
                return (
                  <div 
                    key={i} 
                    title={dStr}
                    style={{ 
                      borderRadius:3, 
                      background: isDone ? habitColor : 'rgba(0,0,0,0.05)',
                      opacity: isDone ? 0.3 + (Math.random()*0.7) : 1, // Visual variety
                      transition:'all 0.2s'
                    }}
                  />
                )
              })}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display:'flex', gap:12 }}>
            <button 
              onClick={() => onDelete(habit.id)}
              style={{ padding:'12px 24px', borderRadius:14, border:'1px solid rgba(232,64,64,0.2)', background:'rgba(232,64,64,0.05)', color:'#E84040', fontFamily:'var(--f-body)', fontSize:14, fontWeight:700, cursor:'pointer' }}>
              Delete Habit
            </button>
            <button 
              onClick={() => {
                setEditingHabit(habit)
                setShowForm(true)
                setSelectedHabit(null)
              }}
              style={{ flex:1, padding:'12px 24px', borderRadius:14, border:'none', background:'var(--ink-0)', color:'white', fontFamily:'var(--f-body)', fontSize:14, fontWeight:700, cursor:'pointer' }}>
              Edit Habit Details
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HabitsPage() {
  const { isCollapsed } = useSidebar()
  const [habits, setHabits] = useState<(Habit & { id: string })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [showForm, setShowForm] = useState(false)
  const [editingHabit, setEditingHabit] = useState<(Habit & { id: string }) | null>(null)
  const [selectedHabit, setSelectedHabit] = useState<(Habit & { id: string }) | null>(null)

  const loadHabits = async () => {
    try {
      setLoading(true)
      const data = await getHabits()
      setHabits(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load habits')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHabits()
  }, [])

  const doneCount = habits.filter(h =>
    Boolean((h as any).completed_today) || (h.current! >= (h.target || 1))
  ).length
  const totalCount = habits.length
  const remaining = totalCount - doneCount
  const overallStreak = habits.length > 0 ? Math.max(0, ...habits.map(h => h.streak || 0)) : 0

  const handleUpdate = (updated: Habit & { id: string }) => {
    setHabits(prev => prev.map(h => h.id === updated.id ? updated : h))
    if (selectedHabit?.id === updated.id) setSelectedHabit(updated)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this habit?')) return
    try {
      await deleteHabit(id)
      setHabits(prev => prev.filter(h => h.id !== id))
      setSelectedHabit(null)
      showToast({ type: 'success', message: '✓ Habit deleted' })
    } catch (err) {
      showToast({ type: 'error', message: 'Delete failed' })
    }
  }

  // Summary ring
  const sumR = 28
  const sumC = 2 * Math.PI * sumR
  const sumOff = sumC * (1 - (totalCount > 0 ? doneCount / totalCount : 0))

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
              <div className="tb-eye">
                <div className="live-dot"></div>
                <span>{doneCount} of {totalCount} done today</span>
              </div>
              <div className="tb-greeting">Habits</div>
            </div>
            <div className="tb-right">
              <button onClick={() => {
                setEditingHabit(null)
                setShowForm(true)
              }} style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
                color: 'white', border: 'none', borderRadius: '999px',
                padding: '8px 18px', fontFamily: 'var(--f-body)',
                fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(93,190,66,0.3)',
              }}>
                <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '16px' }}>add</span>
                New Habit
              </button>
            </div>
          </header>

          <div className="content" style={{ paddingTop: '20px', paddingBottom: '80px' }}>
            {/* SUMMARY BAR */}
            <div style={{
              background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.9)', borderRadius: '22px',
              padding: '18px 28px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '28px', flexWrap: 'wrap',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ position: 'relative', width: '60px', height: '60px', flexShrink: 0 }}>
                  <svg width="60" height="60" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="30" cy="30" r={sumR} fill="none" stroke="rgba(176,208,232,0.25)" strokeWidth="6"/>
                    <circle cx="30" cy="30" r={sumR} fill="none" stroke="#5DBE42" strokeWidth="6" strokeLinecap="round" strokeDasharray={sumC} strokeDashoffset={sumOff} style={{ transition: 'stroke-dashoffset 0.6s ease' }}/>
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ fontFamily: 'var(--f-display)', fontSize: '13px', fontWeight: 800, color: 'var(--ink-0)' }}>
                      {doneCount}/{totalCount}
                    </span>
                  </div>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '3px' }}>Today</div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: '18px', fontWeight: 800, color: 'var(--ink-0)' }}>
                    {totalCount > 0 ? Math.round(doneCount / totalCount * 100) : 0}% done
                  </div>
                </div>
              </div>
              <div style={{ width: '1px', height: '40px', background: 'rgba(0,0,0,0.05)', flexShrink: 0 }}/>
              <div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: '9px', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '3px' }}>Current Streak</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '20px' }}>🔥</span>
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: '22px', fontWeight: 800, color: 'var(--ink-0)' }}>
                    {overallStreak} days
                  </span>
                </div>
              </div>
            </div>

            {/* ERROR STATE */}
            {error && (
              <div style={{ textAlign: 'center', padding: '40px', background: '#FDE8E8', borderRadius: '22px', border: '1px solid #E84040' }}>
                <div style={{ fontSize: '24px', marginBottom: '10px' }}>⚠️</div>
                <div style={{ color: '#E84040', fontWeight: 700 }}>{error}</div>
                <button onClick={loadHabits} style={{ marginTop: '16px', padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#E84040', color: 'white', cursor: 'pointer' }}>Retry</button>
              </div>
            )}

            {/* HABITS GRID */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: view === 'grid' ? 'repeat(auto-fill,minmax(280px,1fr))' : '1fr',
              gap: '20px',
            }}>
              {!loading && habits.map(h => (
                <HabitCard 
                  key={h.id} 
                  habit={h} 
                  onUpdate={handleUpdate}
                  onClick={setSelectedHabit}
                />
              ))}

              {!loading && habits.length === 0 && !error && (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', opacity: 0.6 }}>
                  <div style={{ fontSize: '40px', marginBottom: '16px' }}>🌱</div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: '20px', fontWeight: 700 }}>No habits yet</div>
                  <div style={{ fontFamily: 'var(--f-body)', fontSize: '14px' }}>Click "New Habit" to start your journey.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedHabit && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, zIndex: 1000 }}>
            <HabitDetail 
              habit={selectedHabit} 
              onClose={() => setSelectedHabit(null)}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {showForm && (
        <Modal open={showForm} onOpenChange={setShowForm} title={editingHabit ? 'Edit Habit' : 'New Habit'}>
          <HabitForm 
            defaultValues={editingHabit || undefined}
            onSuccess={() => {
              loadHabits()
              setShowForm(false)
            }}
            onClose={() => setShowForm(false)}
          />
        </Modal>
      )}

      <ToastProvider />
    </>
  )
}
