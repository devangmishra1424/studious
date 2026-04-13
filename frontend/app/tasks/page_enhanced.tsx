'use client'

import { useState } from 'react'
import Sidebar from '@/components/SidebarDynamic'

export default function TasksPageEnhanced() {
  const [viewMode, setViewMode] = useState<'today' | 'upcoming' | 'anytime' | 'someday'>('today')
  const [energyFilter, setEnergyFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'p1' | 'p2' | 'p3'>('all')
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [quickAddText, setQuickAddText] = useState('')

  // Mock task data with ecosystem properties
  const tasks = [
    { id: 1, title: 'Finalize Q3 report for board', bucket: 'today', energy: 'high' as const, priority: 'p1', due: 'Today 4:00 PM', status: 'active' },
    { id: 2, title: 'Push portfolio to GitHub', bucket: 'today', energy: 'medium' as const, priority: 'p2', due: 'Today 11:59 PM', status: 'active' },
    { id: 3, title: 'Review ML internship apps', bucket: 'upcoming', energy: 'high' as const, priority: 'p2', due: 'Fri Apr 11', status: 'active' },
    { id: 4, title: 'Complete DSA problem set', bucket: 'upcoming', energy: 'medium' as const, priority: 'p3', due: 'Wed Apr 9', status: 'active' },
    { id: 5, title: 'Read system design book', bucket: 'anytime', energy: 'low' as const, priority: 'p3', due: 'No deadline', status: 'active' },
    { id: 6, title: 'Build hackathon project', bucket: 'someday', energy: 'high' as const, priority: 'p2', due: 'Someday', status: 'active' },
  ]

  const bucketLabels = {
    today: { label: 'Today', desc: 'Tasks due today' },
    upcoming: { label: 'Upcoming', desc: 'Next 7 days' },
    anytime: { label: 'Anytime', desc: 'No deadline' },
    someday: { label: 'Someday', desc: 'Aspirational backlog' },
  }

  const energyColors = {
    high: { bg: '#FFE8E8', color: '#E84040', label: '⚡ High energy' },
    medium: { bg: '#FFF0E8', color: '#F07830', label: '→ Medium energy' },
    low: { bg: '#E8F4FD', color: '#3A9FD4', label: '😴 Low energy' },
  }

  const priorityColors = {
    p1: { bg: '#FFE8E8', color: '#E84040', label: 'Urgent' },
    p2: { bg: '#FFF0E8', color: '#F07830', label: 'Important' },
    p3: { bg: '#E8F4FD', color: '#3A9FD4', label: 'Nice-to-have' },
  }

  const filteredTasks = tasks.filter(
    (task) =>
      task.bucket === viewMode &&
      (energyFilter === 'all' || task.energy === energyFilter) &&
      (priorityFilter === 'all' || task.priority === priorityFilter)
  )

  return (
    <>
      <div className="scene-hills" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, height: '120px', zIndex: 0, pointerEvents: 'none' }}>
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,120 Q120,40 280,70 Q440,95 560,30 Q680,-10 820,45 Q940,80 1100,20 Q1260,-20 1440,50 L1440,120 Z" fill="rgba(62,139,40,0.35)"/>
          <path d="M0,120 Q160,55 340,80 Q520,100 660,45 Q780,10 920,60 Q1060,95 1200,40 Q1330,0 1440,55 L1440,120 Z" fill="rgba(77,172,50,0.5)"/>
          <path d="M0,120 Q200,70 400,90 Q560,105 700,65 Q840,30 980,75 Q1120,105 1280,60 Q1380,30 1440,70 L1440,120 Z" fill="rgba(93,190,66,0.75)"/>
          <rect x="0" y="105" width="1440" height="15" fill="rgba(62,139,40,0.6)"/>
        </svg>
      </div>

      <div style={{ display: 'flex', minHeight: '100vh', position: 'relative', zIndex: 1 }}>
        <Sidebar />

        <div style={{ marginLeft: '232px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* HEADER */}
          <div style={{ padding: '28px 44px 0', borderBottom: '1px solid rgba(91,189,224,0.12)', background: 'linear-gradient(180deg, #5BBDE0 0%, #7ECFEE 100%)', paddingBottom: '16px' }}>
            <h1 style={{ fontSize: '32px', fontFamily: 'Bricolage Grotesque', fontWeight: 800, color: 'white', marginBottom: '18px' }}>Tasks</h1>

            {/* BUCKET TABS */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
              {(['today', 'upcoming', 'anytime', 'someday'] as const).map((bucket) => (
                <button
                  key={bucket}
                  onClick={() => setViewMode(bucket)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '12px',
                    transition: 'all 0.2s',
                    background: viewMode === bucket ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.3)',
                    color: viewMode === bucket ? '#1A3A52' : 'rgba(255,255,255,0.9)',
                  }}
                >
                  {bucketLabels[bucket].label}
                </button>
              ))}
            </div>

            {/* FILTER CONTROLS */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                value={energyFilter}
                onChange={(e) => setEnergyFilter(e.target.value as any)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.4)',
                  background: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <option value="all">All Energy Levels</option>
                <option value="high">⚡ High Energy</option>
                <option value="medium">→ Medium Energy</option>
                <option value="low">😴 Low Energy</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as any)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.4)',
                  background: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <option value="all">All Priorities</option>
                <option value="p1">Urgent</option>
                <option value="p2">Important</option>
                <option value="p3">Nice-to-have</option>
              </select>

              <button
                onClick={() => setShowQuickAdd(!showQuickAdd)}
                style={{
                  marginLeft: 'auto',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.25)',
                  border: '1px solid rgba(255,255,255,0.5)',
                  color: 'white',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                + Quick Add
              </button>
            </div>
          </div>

          {/* QUICK ADD INPUT */}
          {showQuickAdd && (
            <div style={{ padding: '16px 44px', background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(91,189,224,0.12)' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  type="text"
                  value={quickAddText}
                  onChange={(e) => setQuickAddText(e.target.value)}
                  placeholder="E.g., 'Submit report Friday 5pm urgent #coursework'"
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(91,189,224,0.3)',
                    fontFamily: 'Plus Jakarta Sans',
                    fontSize: '13px',
                  }}
                />
                <button
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    background: '#5DBE42',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '12px',
                  }}
                >
                  Add Task
                </button>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--ink-3)', marginTop: '8px' }}>
                💡 Try: "Fix bug", "tomorrow", "urgent", "@home", "#project"
              </div>
            </div>
          )}

          {/* CONTENT */}
          <div style={{ padding: '24px 44px', flex: 1, overflowY: 'auto', paddingBottom: '120px' }}>
            {/* BUCKET INFO */}
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#2A5272', marginBottom: '4px' }}>
                {bucketLabels[viewMode].label}
              </h2>
              <p style={{ fontSize: '12px', color: '#7AAAC8', marginBottom: '12px' }}>
                {bucketLabels[viewMode].desc} • {filteredTasks.length} tasks
              </p>
            </div>

            {/* TASK LIST */}
            {filteredTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#7AAAC8' }}>
                <div style={{ fontSize: '14px', marginBottom: '8px' }}>No tasks here yet</div>
                <button
                  onClick={() => setShowQuickAdd(true)}
                  style={{
                    fontSize: '12px',
                    color: '#3A9FD4',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Add your first task
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {filteredTasks.map((task) => (
                  <div
                    key={task.id}
                    style={{
                      background: 'rgba(255,255,255,0.6)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255,255,255,0.6)',
                      borderRadius: '12px',
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      transition: 'all 0.2s',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as any).style.background = 'rgba(255,255,255,0.85)'
                      ;(e.currentTarget as any).style.boxShadow = '0 4px 12px rgba(58,120,180,0.1)'
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as any).style.background = 'rgba(255,255,255,0.6)'
                      ;(e.currentTarget as any).style.boxShadow = 'none'
                    }}
                  >
                    {/* CHECKBOX */}
                    <input
                      type="checkbox"
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '6px',
                        border: '2px solid rgba(91,189,224,0.2)',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    />

                    {/* TASK INFO */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 500, color: '#2A5272', marginBottom: '3px' }}>
                        {task.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#7AAAC8', display: 'flex', gap: '12px' }}>
                        <span>📅 {task.due}</span>
                      </div>
                    </div>

                    {/* BADGES */}
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                      {/* ENERGY BADGE */}
                      <div
                        style={{
                          background: energyColors[task.energy].bg,
                          color: energyColors[task.energy].color,
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          cursor: 'pointer',
                        }}
                        title={energyColors[task.energy].label}
                      >
                        {task.energy === 'high' ? '⚡' : task.energy === 'medium' ? '→' : '😴'}
                      </div>

                      {/* PRIORITY BADGE */}
                      <div
                        style={{
                          background: priorityColors[task.priority].bg,
                          color: priorityColors[task.priority].color,
                          padding: '4px 8px',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                        title={priorityColors[task.priority].label}
                      >
                        {priorityColors[task.priority].label}
                      </div>
                    </div>

                    {/* MENU BUTTON */}
                    <button
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '18px',
                        color: '#7AAAC8',
                        padding: '4px',
                        flexShrink: 0,
                      }}
                      title="More options"
                    >
                      ⋯
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
