'use client'

import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import { useSidebar } from '@/lib/sidebar-context'
import TaskForm from '@/components/Forms/TaskForm'
import TaskCard from '@/components/Cards/TaskCard'
import { ToastProvider, Modal } from '@/components/UI/Toast'
import { getTasks, updateTask, deleteTask as deleteTaskAPI, createTask } from '@/lib/api-forms'
import { showToast } from '@/lib/hooks'
import { Task, parseQuickTask, validateForm, taskSchema } from '@/lib/validation'
import { motion, AnimatePresence } from 'framer-motion'

const BUCKETS = ['today', 'upcoming', 'anytime', 'someday'] as const
const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 }

// ─────────────────────────────────────────────────────────
// TASK DETAIL OVERLAY
// ─────────────────────────────────────────────────────────
function TaskDetail({ 
  task, 
  onClose, 
  onUpdate, 
  onDelete 
}: { 
  task: Task & { id: string }; 
  onClose: () => void;
  onUpdate: (task: Task & { id: string }) => void;
  onDelete: (id: string) => void;
}) {
  const [loading, setLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const handleToggle = async () => {
    setLoading(true)
    try {
      const updated = await updateTask(task.id, { completed: !task.completed })
      onUpdate(updated)
    } catch (err) {
      showToast({ type: 'error', message: 'Update failed' })
    } finally {
      setLoading(false)
    }
  }

  if (isEditing) {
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
        <div onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:560 }}>
          <TaskForm 
            initialData={task}
            onSuccess={(updated) => {
              onUpdate(updated)
              setIsEditing(false)
            }}
            onCancel={() => setIsEditing(false)}
          />
        </div>
      </div>
    )
  }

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
          width:'100%', maxWidth:900,
          maxHeight:'85vh',
          background:'rgba(255,255,255,0.98)',
          borderRadius:28,
          border:'1px solid rgba(255,255,255,0.95)',
          boxShadow:'0 24px 80px rgba(58,120,180,0.22)',
          display:'flex', flexDirection:'column',
          overflow:'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding:'24px 32px', borderBottom:'1px solid rgba(91,189,224,0.1)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div style={{ display:'flex', gap:14, flex:1 }}>
              <div 
                onClick={handleToggle}
                style={{
                  width:28, height:28, borderRadius:8, marginTop:4, cursor:'pointer',
                  border:`2px solid ${task.completed ? '#5DBE42' : PRIORITY_META[task.priority || 'medium'].dot}`,
                  background: task.completed ? '#5DBE42' : 'transparent',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  transition:'all 0.2s',
                  flexShrink:0
                }}
              >
                {task.completed && <span style={{ fontFamily:'Material Symbols Rounded', fontSize:18, color:'white' }}>check</span>}
              </div>
              <div>
                <h2 style={{ 
                  fontFamily:'var(--f-display)', fontSize:24, fontWeight:800, margin:0,
                  color:'var(--ink-0)', textDecoration: task.completed ? 'line-through' : 'none',
                  opacity: task.completed ? 0.6 : 1
                }}>
                  {task.title}
                </h2>
                <div style={{ display:'flex', gap:8, marginTop:8, alignItems:'center' }}>
                  <div style={{ 
                    fontFamily:'var(--f-mono)', fontSize:10, fontWeight:700,
                    color:PRIORITY_META[task.priority || 'medium'].dot,
                    background:PRIORITY_META[task.priority || 'medium'].badge.bg,
                    padding:'2px 10px', borderRadius:6, textTransform:'uppercase'
                  }}>
                    {task.priority}
                  </div>
                  {task.domain && (
                    <div style={{ 
                      fontFamily:'var(--f-mono)', fontSize:10, fontWeight:700,
                      color:DOMAIN_COLORS[task.domain] || DOMAIN_COLORS.Default,
                      background:'rgba(0,0,0,0.05)',
                      padding:'2px 10px', borderRadius:6
                    }}>
                      {task.domain}
                    </div>
                  )}
                  {task.energy && (
                    <div style={{ fontSize:14 }}>
                      {task.energy === 'high' ? '⚡' : task.energy === 'medium' ? '→' : '😴'}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <button onClick={onClose} style={{
              width:36, height:36, borderRadius:12, border:'none',
              background:'rgba(0,0,0,0.05)', cursor:'pointer', color:'var(--ink-3)',
              display:'flex', alignItems:'center', justifyContent:'center'
            }}>
              <span style={{ fontFamily:'Material Symbols Rounded' }}>close</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex:1, overflowY:'auto', padding:'32px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:40 }}>
            {/* Left Col: Description & Subtasks */}
            <div>
              <div style={{ marginBottom:32 }}>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:11, color:'var(--ink-4)', textTransform:'uppercase', letterSpacing:1.5, marginBottom:12 }}>
                  Description
                </div>
                <div style={{ 
                  fontFamily:'var(--f-body)', fontSize:15, color:'var(--ink-1)', 
                  lineHeight:1.8, whiteSpace:'pre-wrap' 
                }}>
                  {task.description || (
                    <span style={{ fontStyle:'italic', color:'var(--ink-4)' }}>No description provided. Click edit to add details.</span>
                  )}
                </div>
              </div>

              {/* Linked Goals (Mock for now since we don't have task.goal_ids yet or linked UI) */}
              <div style={{ marginBottom:32 }}>
                <div style={{ fontFamily:'var(--f-mono)', fontSize:11, color:'var(--ink-4)', textTransform:'uppercase', letterSpacing:1.5, marginBottom:12 }}>
                  Linked Goals
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
                  {task.goal_ids && task.goal_ids.length > 0 ? (
                    task.goal_ids.map(gid => (
                      <div key={gid} style={{ 
                        padding:'8px 14px', borderRadius:12, background:'rgba(58,159,212,0.1)',
                        border:'1px solid rgba(58,159,212,0.2)', color:'#3A9FD4',
                        fontFamily:'var(--f-body)', fontSize:13, fontWeight:600
                      }}>
                        Linked Goal #{gid.slice(0,4)}
                      </div>
                    ))
                  ) : (
                    <button style={{ 
                      padding:'8px 14px', borderRadius:12, border:'1.5px dashed rgba(91,189,224,0.3)',
                      background:'transparent', color:'var(--ink-4)', fontFamily:'var(--f-body)',
                      fontSize:13, fontWeight:600, cursor:'pointer'
                    }}>
                      + Link to a goal
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Col: Details & Actions */}
            <div>
              <div style={{ background:'rgba(0,0,0,0.03)', borderRadius:20, padding:20, marginBottom:20 }}>
                <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                  <div>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)', textTransform:'uppercase', marginBottom:4 }}>Created</div>
                    <div style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight:600 }}>
                      {task.created_at ? new Date(task.created_at).toLocaleDateString() : '—'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)', textTransform:'uppercase', marginBottom:4 }}>Due Date</div>
                    <div style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight:600, color:task.due_date ? '#5DBE42' : 'var(--ink-2)' }}>
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No deadline'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontFamily:'var(--f-mono)', fontSize:9, color:'var(--ink-4)', textTransform:'uppercase', marginBottom:4 }}>Energy Level</div>
                    <div style={{ fontFamily:'var(--f-body)', fontSize:13, fontWeight:600, textTransform:'capitalize' }}>
                      {task.energy || 'Not set'}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                <button 
                  onClick={() => setIsEditing(true)}
                  style={{
                    width:'100%', padding:'12px', borderRadius:12, border:'none',
                    background:'var(--ink-0)', color:'white', fontFamily:'var(--f-body)',
                    fontSize:14, fontWeight:700, cursor:'pointer'
                  }}
                >
                  Edit Task
                </button>
                <button 
                  onClick={() => onDelete(task.id)}
                  style={{
                    width:'100%', padding:'12px', borderRadius:12, border:'1px solid rgba(232,64,64,0.2)',
                    background:'rgba(232,64,64,0.05)', color:'#E84040', fontFamily:'var(--f-body)',
                    fontSize:14, fontWeight:700, cursor:'pointer'
                  }}
                >
                  Delete Task
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const PRIORITY_META = {
  urgent: { label: 'Urgent', dot: '#E84040', badge: { bg: 'rgba(232,64,64,0.1)', color: '#E84040', border: 'rgba(232,64,64,0.3)' } },
  high: { label: 'High', dot: '#F07830', badge: { bg: 'rgba(240,120,48,0.1)', color: '#F07830', border: 'rgba(240,120,48,0.3)' } },
  medium: { label: 'Medium', dot: '#3A9FD4', badge: { bg: 'rgba(58,159,212,0.1)', color: '#3A9FD4', border: 'rgba(58,159,212,0.3)' } },
  low: { label: 'Low', dot: '#B0D0E8', badge: { bg: 'rgba(176,208,232,0.1)', color: '#B0D0E8', border: 'rgba(176,208,232,0.3)' } },
}

const DOMAIN_COLORS: Record<string, string> = {
  'Default': '#5BBDE0',
  'Dev': '#9B7FBE',
  'Finance': '#F07830',
  'Work': '#3A9FD4',
  'Health': '#5DBE42',
  'Learning': '#FFC800',
  'Personal': '#FFB6C1',
  'Admin': '#A0A0A0',
}

export default function TasksPage() {
  const { isCollapsed } = useSidebar()
  const [tasks, setTasks] = useState<(Task & { id: string })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task & { id: string } | null>(null)
  
  // Filter state
  const [taskBucket, setTaskBucket] = useState<'all' | 'today' | 'upcoming' | 'anytime' | 'someday'>('all')
  const [energyFilter, setEnergyFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    urgent: true, high: true, medium: true, low: true
  })
  const [selectedTask, setSelectedTask] = useState<(Task & { id: string }) | null>(null)
  const [quickInput, setQuickInput] = useState('')
  
  // Quick add form
  const [newTask, setNewTask] = useState('')
  const [nlpEnergy, setNlpEnergy] = useState<'high' | 'medium' | 'low'>('medium')

  // Load tasks
  useEffect(() => {
    const loadTasks = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getTasks()
        setTasks(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load tasks')
        setTasks([])
      } finally {
        setLoading(false)
      }
    }

    loadTasks()
  }, [])

  // Computed values
  const activeTasks = tasks.filter((t) => !t.completed && !t.deleted_at)
  const completedTasks = tasks.filter((t) => t.completed && !t.deleted_at)
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0

  // Filter tasks by bucket + energy
  const filteredTasks = tasks.filter((t) => {
    if (t.deleted_at) return false
    const bucket = t.bucket || 'anytime'
    if (taskBucket !== 'all' && bucket !== taskBucket) return false
    if (energyFilter !== 'all' && t.energy !== energyFilter) return false
    return true
  })

  // Group by priority
  const grouped = (Object.keys(PRIORITY_ORDER) as Array<keyof typeof PRIORITY_ORDER>)
    .map((priority) => ({
      priority: priority as 'urgent' | 'high' | 'medium' | 'low',
      tasks: filteredTasks.filter((t) => t.priority === priority),
    }))
    .filter((g) => g.tasks.length > 0)

  // Delete task
  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Delete this task?')) return
    try {
      await deleteTaskAPI(taskId)
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
      showToast({ type: 'success', message: '✓ Task deleted' })
    } catch (error) {
      showToast({ type: 'error', message: error instanceof Error ? error.message : 'Failed to delete task' })
    }
  }

  const toggleSection = (p: string) =>
    setExpandedSections((prev) => ({ ...prev, [p]: !prev[p] }))

  return (
    <>
      {/* HILLS */}
      <div className="scene-hills">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,120 Q120,40 280,70 Q440,95 560,30 Q680,-10 820,45 Q940,80 1100,20 Q1260,-20 1440,50 L1440,120 Z" fill="rgba(62,139,40,0.35)"/>
          <path d="M0,120 Q160,55 340,80 Q520,100 660,45 Q780,10 920,60 Q1060,95 1200,40 Q1330,0 1440,55 L1440,120 Z" fill="rgba(77,172,50,0.5)"/>
          <path d="M0,120 Q200,70 400,90 Q560,105 700,65 Q840,30 980,75 Q1120,105 1280,60 Q1380,30 1440,70 L1440,120 Z" fill="rgba(93,190,66,0.75)"/>
          <rect x="0" y="105" width="1440" height="15" fill="rgba(62,139,40,0.6)"/>
          <ellipse cx="310" cy="72" rx="14" ry="10" fill="rgba(46,120,28,0.5)"/>
          <ellipse cx="710" cy="55" rx="18" ry="12" fill="rgba(46,120,28,0.5)"/>
          <ellipse cx="1000" cy="65" rx="12" ry="9" fill="rgba(46,120,28,0.5)"/>
        </svg>
      </div>

      <div className="layout">
        <Sidebar />

        <div className={`main${isCollapsed ? ' collapsed' : ''}`}>

          {/* TOP BAR */}
          <header className="topbar">
            <div>
              <div className="tb-eye">
                <div className="live-dot"></div>
                <span>{completedTasks.length} of {tasks.length} done</span>
              </div>
              <div className="tb-greeting">Tasks</div>
            </div>
            <div className="tb-right">
              {/* Filter button */}
              <button style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(12px)',
                border: '1px solid rgba(91,189,224,0.2)', borderRadius: '999px',
                padding: '6px 14px', fontSize: '11px', fontFamily: 'var(--f-mono)',
                color: 'var(--ink-2)', cursor: 'pointer'
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:'15px'}}>tune</span>
                Filter
              </button>
              {/* New Task */}
              <button onClick={() => {
                setEditingTask(null)
                setShowForm(true)
              }} style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                background: 'linear-gradient(135deg,#7AD660,#5DBE42)',
                color: 'white', border: 'none', borderRadius: '999px',
                padding: '8px 18px', fontFamily: 'var(--f-body)',
                fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(93,190,66,0.3)',
                transition: 'all 0.15s ease'
              }}>
                <span style={{fontFamily:'Material Symbols Rounded',fontSize:'16px'}}>add</span>
                New Task
              </button>
            </div>
          </header>

          {/* ECOSYSTEM FILTERS */}
          <div style={{padding:'16px 44px',borderBottom:'1px solid rgba(91,189,224,0.1)',background:'rgba(255,255,255,0.03)',display:'flex',gap:'12px',alignItems:'center',flexWrap:'wrap'}}>
            {/* Bucket tabs */}
            <div style={{display:'flex',gap:'6px'}}>
              {(['all','today','upcoming','anytime','someday'] as const).map((bucket) => (
                <button key={bucket} onClick={() => setTaskBucket(bucket)} style={{
                  padding:'6px 12px',fontSize:'11px',fontWeight:600,fontFamily:'var(--f-mono)',
                  borderRadius:'6px',border:'1px solid'+(taskBucket === bucket ? 'rgba(93,190,66,0.4)' : 'rgba(91,189,224,0.15)'),
                  background:taskBucket === bucket ? 'rgba(93,190,66,0.1)' : 'transparent',
                  color:taskBucket === bucket ? '#3E8B28' : 'var(--ink-3)',
                  cursor:'pointer',transition:'all 0.15s'
                }}>
                  {bucket === 'all' ? '🧾 All' : bucket === 'today' ? '📅 Today' : bucket === 'upcoming' ? '📆 Upcoming' : bucket === 'anytime' ? '🔄 Anytime' : '⭐ Someday'}
                </button>
              ))}
            </div>

            {/* Energy Filter */}
            <select value={energyFilter} onChange={(e) => setEnergyFilter(e.target.value as any)} style={{
              padding:'6px 10px',fontSize:'11px',fontWeight:600,fontFamily:'var(--f-body)',
              borderRadius:'6px',border:'1px solid rgba(91,189,224,0.15)',
              background:'rgba(255,255,255,0.6)',color:'var(--ink-2)',cursor:'pointer'
            }}>
              <option value="all">All Energy</option>
              <option value="high">⚡ High</option>
              <option value="medium">→ Medium</option>
              <option value="low">😴 Low</option>
            </select>

            {/* Quick Add Toggle */}
            <button onClick={() => setShowQuickAdd(!showQuickAdd)} style={{
              marginLeft:'auto',padding:'6px 12px',fontSize:'11px',fontWeight:600,
              background:'rgba(155,111,212,0.12)',border:'1px solid rgba(155,111,212,0.2)',
              borderRadius:'6px',color:'var(--purple)',cursor:'pointer'
            }}>
              + NLP Quick Add
            </button>
          </div>

          {/* QUICK ADD INPUT */}
          {showQuickAdd && (
            <div style={{padding:'14px 44px',background:'rgba(155,111,212,0.05)',borderBottom:'1px solid rgba(155,111,212,0.1)',display:'flex',gap:'10px'}}>
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="E.g., 'Submit report Friday 5pm urgent #project'"
                style={{flex:1,padding:'8px 12px',borderRadius:'8px',border:'1px solid rgba(155,111,212,0.2)',
                  fontFamily:'var(--f-body)',fontSize:'12px',background:'rgba(255,255,255,0.8)'}}
              />
              <select value={nlpEnergy} onChange={(e) => setNlpEnergy(e.target.value as any)} style={{
                padding:'8px 10px',borderRadius:'8px',border:'1px solid rgba(240,120,48,0.2)',
                fontFamily:'var(--f-body)',fontSize:'11px',background:'rgba(255,255,255,0.8)',cursor:'pointer'
              }}>
                <option value="high">⚡ High Energy</option>
                <option value="medium">→ Medium Energy</option>
                <option value="low">😴 Low Energy</option>
              </select>
              <button style={{padding:'8px 14px',borderRadius:'8px',background:'#9B7FBE',color:'white',
                border:'none',cursor:'pointer',fontWeight:600,fontSize:'12px',whiteSpace:'nowrap'}} onClick={async () => {
                  if (!newTask.trim()) {
                    showToast({ type: 'error', message: 'Task title required' })
                    return
                  }
                  try {
                    // Parse the task text for dates, times, priority, domain
                    const parsed = parseQuickTask(newTask)
                    // Use energy from select
                    parsed.energy = nlpEnergy
                    
                    // Create task via API client
                    await createTask({ ...parsed, bucket: 'today' })
                    
                    // Refresh task list
                    const data = await getTasks()
                    setTasks(data)
                    setNewTask('')
                    setShowQuickAdd(false)
                    showToast({ type: 'success', message: '✓ Task created: "' + (parsed.title || newTask) + '"' })
                  } catch (err) {
                    showToast({ type: 'error', message: err instanceof Error ? err.message : 'Failed to add task' })
                  }
                }}>
                Parse & Add
              </button>
            </div>
          )}

          <div className="content" style={{paddingTop: '20px'}}>

            {/* PROGRESS BAR */}
            <div style={{
              background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.9)', borderRadius: '16px',
              padding: '14px 20px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '16px'
            }}>
              <div style={{flex:1}}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontFamily: 'var(--f-mono)', fontSize: '9px',
                  color: 'var(--ink-3)', textTransform: 'uppercase',
                  letterSpacing: '1.5px', marginBottom: '7px'
                }}>
                  <span>Overall progress</span>
                  <span style={{color:'var(--grass-dark)',fontWeight:700}}>
                    {completedTasks.length} / {tasks.length} tasks
                  </span>
                </div>
                <div style={{
                  height: '7px', borderRadius: '4px',
                  background: 'rgba(176,208,232,0.3)', overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%', borderRadius: '4px',
                    width: tasks.length ? `${(completedTasks.length/tasks.length)*100}%` : '0%',
                    background: 'linear-gradient(90deg,#7AD660,#5DBE42)',
                    boxShadow: '0 0 8px rgba(93,190,66,0.3)',
                    transition: 'width 0.6s cubic-bezier(0.34,1.56,0.64,1)'
                  }}/>
                </div>
              </div>
              <div style={{
                fontFamily: 'var(--f-display)', fontSize: '28px',
                fontWeight: 800, color: 'var(--grass-dark)', lineHeight: 1,
                flexShrink: 0
              }}>
                {completionRate}%
              </div>
            </div>

            {/* ERROR STATE */}
            {error && (
              <div style={{
                textAlign: 'center', padding: '40px 20px',
                background: '#FDE8E8', borderRadius: '22px',
                border: '2px solid #E84040'
              }}>
                <div style={{fontSize:'28px',marginBottom:'12px'}}>⚠️</div>
                <div style={{fontFamily:'var(--f-display)',fontSize:'16px',fontWeight:700,color:'#E84040',marginBottom:'12px'}}>
                  {error}
                </div>
                <div style={{fontFamily:'var(--f-mono)',fontSize:'11px',color:'#B0586F',marginBottom:'20px'}}>
                  Check the browser console (F12) for more details.
                </div>
                <button
                  onClick={() => window.location.reload()}
                  style={{
                    background: '#E84040', color: 'white',
                    border: 'none', borderRadius: '8px',
                    padding: '8px 16px', cursor: 'pointer',
                    fontSize: '12px', fontWeight: 700
                  }}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* LOADING STATE */}
            {loading && !error && (
              <div style={{
                textAlign: 'center', padding: '60px 20px',
                background: 'rgba(255,255,255,0.6)', borderRadius: '22px',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.9)'
              }}>
                <div style={{fontSize:'24px',marginBottom:'12px'}}>⏳</div>
                <div style={{fontFamily:'var(--f-display)',fontSize:'16px',fontWeight:700,color:'var(--ink-0)'}}>
                  Loading tasks...
                </div>
              </div>
            )}

            {/* TASK GROUPS */}
            {!loading && !error && (
              <div style={{display:'flex', flexDirection:'column', gap:'20px', paddingBottom:'100px'}}>
                {grouped.length === 0 && (
                  <div style={{
                    textAlign: 'center', padding: '60px 20px',
                    background: 'rgba(255,255,255,0.6)', borderRadius: '22px',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.9)'
                  }}>
                    <div style={{fontSize:'40px',marginBottom:'12px'}}>🌤️</div>
                    <div style={{fontFamily:'var(--f-display)',fontSize:'20px',fontWeight:700,color:'var(--ink-0)',marginBottom:'6px'}}>
                      All clear here
                    </div>
                    <div style={{fontFamily:'var(--f-mono)',fontSize:'11px',color:'var(--ink-3)'}}>
                      No tasks yet. Add one below.
                    </div>
                  </div>
                )}

                {grouped.map(({ priority, tasks: ptasks }) => {
                  const meta = PRIORITY_META[priority]
                  const expanded = expandedSections[priority] !== false
                  const donePct = ptasks.length ? Math.round(ptasks.filter(t=>t.completed).length/ptasks.length*100) : 0

                  return (
                    <div key={priority}>
                      {/* Section header */}
                      <div
                        onClick={() => toggleSection(priority)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '10px',
                          padding: '6px 4px', marginBottom: '10px', cursor: 'pointer',
                          userSelect: 'none'
                        }}
                      >
                        <div style={{
                          width: '8px', height: '8px', borderRadius: '50%',
                          background: meta.dot, flexShrink: 0,
                          boxShadow: priority === 'urgent' ? `0 0 6px ${meta.dot}` : 'none',
                          animation: priority === 'urgent' ? 'blink 2s infinite' : 'none'
                        }}/>
                        <span style={{
                          fontFamily: 'var(--f-mono)', fontSize: '9px',
                          fontWeight: 700, color: meta.dot,
                          textTransform: 'uppercase', letterSpacing: '2px'
                        }}>
                          {meta.label} · {ptasks.length} task{ptasks.length !== 1 ? 's' : ''}
                        </span>
                        {/* Mini progress */}
                        <div style={{
                          flex: 1, height: '3px', borderRadius: '2px',
                          background: 'rgba(176,208,232,0.25)', overflow: 'hidden'
                        }}>
                          <div style={{
                            height: '100%', borderRadius: '2px',
                            width: `${donePct}%`,
                            background: meta.dot, opacity: 0.6,
                            transition: 'width 0.5s ease'
                          }}/>
                        </div>
                        <span style={{
                          fontFamily: 'var(--f-mono)', fontSize: '9px',
                          color: 'var(--ink-4)', flexShrink: 0
                        }}>{donePct}%</span>
                        <span style={{
                          fontFamily: 'Material Symbols Rounded',
                          fontSize: '16px', color: 'var(--ink-4)',
                          transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                          transition: 'transform 0.2s ease'
                        }}>expand_more</span>
                      </div>

                      {/* Task rows */}
                      {expanded && (
                        <div style={{display:'flex', flexDirection:'column', gap:'8px'}}>
                          {ptasks.map(task => (
                            <TaskCard
                              key={task.id}
                              task={task}
                              onClick={setSelectedTask}
                              onEdit={() => {
                                setEditingTask(task)
                                setShowForm(true)
                              }}
                              onDelete={() => handleDeleteTask(task.id)}
                              onUpdate={(updatedTask) => {
                                setTasks(prev =>
                                  prev.map(t => t.id === updatedTask.id ? updatedTask : t)
                                )
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TASK DETAIL OVERLAY */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 1000 }}
          >
            <TaskDetail 
              task={selectedTask}
              onClose={() => setSelectedTask(null)}
              onDelete={(id) => {
                handleDeleteTask(id)
                setSelectedTask(null)
              }}
              onUpdate={(updated) => {
                setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))
                setSelectedTask(updated)
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* TASK FORM MODAL */}
      {showForm && (
        <Modal
          open={showForm}
          onOpenChange={setShowForm}
          title={editingTask ? 'Edit Task' : 'New Task'}
        >
          <TaskForm
            defaultValues={editingTask || undefined}
            onSuccess={() => {
              // Reload tasks on success
              getTasks().then(setTasks)
              setShowForm(false)
              setEditingTask(null)
            }}
            onClose={() => {
              setShowForm(false)
              setEditingTask(null)
            }}
          />
        </Modal>
      )}

      {/* Floating Capture Bar */}
      <div style={{
        position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)',
        zIndex: 200, width: 540, maxWidth: 'calc(100vw - 320px)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.95)',
          borderRadius: 30, padding: '10px 10px 10px 22px',
          boxShadow: '0 12px 40px rgba(58,120,180,0.18)',
        }}>
          <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: 20, color: 'var(--ink-4)' }}>checklist</span>
          <input 
            value={quickInput} 
            onChange={e => setQuickInput(e.target.value)}
            onKeyDown={async e => {
              if (e.key === 'Enter' && quickInput.trim()) {
                const t = parseQuickTask(quickInput)
                await createTask(t)
                setQuickInput('')
                getTasks().then(setTasks)
                showToast({ type: 'success', message: 'Task captured' })
              }
            }}
            placeholder="Captured today's intention..."
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none',
              fontFamily: 'var(--f-body)', fontSize: 13, color: 'var(--ink-0)' }}
          />
          <button 
            onClick={() => {
              setEditingTask(null)
              setShowForm(true)
            }}
            style={{
            padding: '8px 16px', borderRadius: 20,
            background: 'var(--ink-0)', color: 'white',
            border: 'none', fontFamily: 'var(--f-body)', fontSize: 12, fontWeight: 700,
            cursor: 'pointer', transition: 'all 0.15s ease'
          }}>New Task</button>
        </div>
      </div>

      {/* TOAST PROVIDER */}
      <ToastProvider />
    </>
  )
}