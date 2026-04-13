'use client'

import { useEffect, useState } from 'react'
import { subscribe, type Toast } from '@/lib/hooks'

export function ToastProvider() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const unsubscribe = subscribe((toast) => {
      const id = Math.random()
      setToasts((prev) => [...prev, { ...toast, id } as any])

      setTimeout(() => {
        setToasts((prev) => prev.filter((t: any) => t.id !== id))
      }, toast.duration || 3000)
    })

    return unsubscribe
  }, [])

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      pointerEvents: 'none',
    }}>
      {toasts.map((toast: any) => (
        <div
          key={toast.id}
          style={{
            background: toast.type === 'success' ? '#5DBE42' : toast.type === 'error' ? '#E84040' : '#3A9FD4',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            animation: 'slideIn 0.3s ease',
            pointerEvents: 'auto',
          }}
        >
          {toast.message}
        </div>
      ))}

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  children: React.ReactNode
}

export function Modal({ open, onOpenChange, title, children }: ModalProps) {
  if (!open) return null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(26,58,82,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(12px)',
        padding: '24px',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onOpenChange(false)
        }
      }}
    >
      <div
        style={{
          background: 'rgba(255,255,255,0.98)',
          borderRadius: '28px',
          maxHeight: '85vh',
          maxWidth: '900px',
          width: '95%',
          boxShadow: '0 24px 80px rgba(58,120,180,0.22)',
          border: '1px solid rgba(255,255,255,0.9)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          animation: 'modalFadeIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {title && (
          <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(91,189,224,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontFamily: 'var(--f-display)', fontSize: '24px', fontWeight: 850, color: 'var(--ink-0)', margin: 0 }}>{title}</h2>
            <button onClick={() => onOpenChange(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Material Symbols Rounded', fontSize: '20px', color: 'var(--ink-3)' }}>close</span>
            </button>
          </div>
        )}
        <div className="thin-scroll" style={{ flex: 1, overflowY: 'auto' }}>
          {children}
        </div>
      </div>

      <style>{`
        @keyframes modalFadeIn {
          from {
            transform: scale(0.96) translateY(10px);
            opacity: 0;
          }
          to {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }
        .thin-scroll::-webkit-scrollbar { width:4px }
        .thin-scroll::-webkit-scrollbar-thumb { background:rgba(91,189,224,0.15); border-radius:10px }
      `}</style>
    </div>
  )
}
