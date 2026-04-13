'use client'
import { usePathname } from 'next/navigation'
import { useSidebar } from '@/lib/sidebar-context'

const navItems = [
  { label: 'Dashboard', icon: 'space_dashboard', href: '/' },
  { label: 'Tasks', icon: 'check_circle', href: '/tasks' },
  { label: 'Calendar', icon: 'calendar_month', href: '/calendar' },
  { label: 'Goals', icon: 'trophy', href: '/goals' },
  { label: 'Focus Mode', icon: 'timer', href: '/focus' },
  { label: 'Diary', icon: 'edit_note', href: '/diary' },
  { label: 'Habits', icon: 'repeat', href: '/habits' },
  { label: 'AI Manager', icon: 'auto_awesome', href: '/ai' },
  { label: 'Analytics', icon: 'bar_chart', href: '/analytics' },
  { label: 'Finance', icon: 'account_balance_wallet', href: '/finance' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { isCollapsed, toggleSidebar } = useSidebar()

  return (
    <aside className={`sidebar${isCollapsed ? ' collapsed' : ''}`}>
      <div className="sb-top">
        <div className="logo-row">
          <div className="logo-mark">
            <span className="logo-icon">menu_book</span>
          </div>
          {!isCollapsed && <div className="logo-name">Studious</div>}
          <button 
            className="sb-toggle"
            onClick={toggleSidebar}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand' : 'Collapse'}
          >
            <span className="toggle-icon">{isCollapsed ? 'chevron_right' : 'chevron_left'}</span>
          </button>
        </div>
        {!isCollapsed && (
          <>
            <div className="logo-sub">Your Life OS</div>
            <div className="weather-badge">
              <span className="weather-emoji">☀️</span>
              <span className="weather-text">Great day ahead</span>
            </div>
          </>
        )}
      </div>

      <div className="nav-sec">
        {!isCollapsed && <div className="nav-sec-label">Workspace</div>}
        {navItems.slice(0, 4).map((item) => (
          <a
            key={item.href}
            className={`nav-item${pathname === item.href ? ' active' : ''}`}
            href={item.href}
            title={isCollapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!isCollapsed && (
              <>
                {item.label}
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </>
            )}
          </a>
        ))}
      </div>

      <div className="nav-sec">
        {!isCollapsed && <div className="nav-sec-label">Focus</div>}
        {navItems.slice(4, 7).map((item) => (
          <a
            key={item.href}
            className={`nav-item${pathname === item.href ? ' active' : ''}`}
            href={item.href}
            title={isCollapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!isCollapsed && item.label}
          </a>
        ))}
      </div>

      <div className="nav-sec">
        {!isCollapsed && <div className="nav-sec-label">Intelligence</div>}
        {navItems.slice(7).map((item) => (
          <a
            key={item.href}
            className={`nav-item${pathname === item.href ? ' active' : ''}`}
            href={item.href}
            title={isCollapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!isCollapsed && item.label}
          </a>
        ))}
      </div>

      <div className="sb-user">
        {!isCollapsed && (
          <div className="user-card">
            <div className="user-av">D</div>
            <div>
              <div className="user-name">Devang</div>
              <div className="user-plan">Pro · MUJ</div>
            </div>
            <span className="user-more">more_vert</span>
          </div>
        )}
        {isCollapsed && (
          <div className="user-av-collapsed">D</div>
        )}
      </div>
    </aside>
  )
}
