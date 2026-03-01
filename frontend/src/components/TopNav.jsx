import React, { useState, useRef, useEffect } from 'react'
import { useAuth }    from '../context/AuthContext'
import { useTickets } from '../context/TicketContext'

const NAV_LINKS = [
  { id: 'dashboard',   label: 'Dashboard'   },
  { id: 'tickets',     label: 'Tickets'     },
  { id: 'escalations', label: 'Escalations' },
  { id: 'reports',     label: 'Reports'     },
]

export default function TopNav({ currentRoute, onNavigate, onMenuToggle }) {
  const { user, logout }  = useAuth()
  const { tickets }       = useTickets()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const breachCount = tickets.filter(t => t.sla.state === 'breach').length
  const riskCount   = tickets.filter(t => t.sla.state === 'risk').length

  // Close dropdown when clicking outside
  useEffect(() => {
    function handler(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-surface-border flex items-center px-4 sm:px-6 gap-4 shadow-sm">
      {/* Mobile hamburger */}
      <button
        onClick={onMenuToggle}
        className="md:hidden p-2 -ml-1 rounded-lg text-gray-500 hover:bg-surface-subtle transition-colors"
        aria-label="Toggle sidebar"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Desktop nav links */}
      <nav className="hidden md:flex items-center gap-1 flex-1">
        {NAV_LINKS.map(link => (
          <button
            key={link.id}
            onClick={() => onNavigate(link.id)}
            className={`
              px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150
              ${currentRoute === link.id
                ? 'bg-brand-50 text-brand-700'
                : 'text-gray-600 hover:text-gray-900 hover:bg-surface-subtle'
              }
            `}
          >
            {link.label}
          </button>
        ))}
      </nav>

      {/* Spacer on mobile */}
      <div className="flex-1 md:hidden" />

      {/* Right-side controls */}
      <div className="flex items-center gap-3">
        {/* SLA indicator pills */}
        <div className="hidden sm:flex items-center gap-2">
          {breachCount > 0 && (
            <button
              onClick={() => onNavigate('tickets', 'breach')}
              className="flex items-center gap-1.5 bg-danger-light text-danger-text px-2.5 py-1 rounded-full text-xs font-semibold hover:opacity-80 transition-opacity"
              title={`${breachCount} SLA breached`}
            >
              <span className="sla-dot sla-breach" />
              {breachCount}
            </button>
          )}
          {riskCount > 0 && (
            <button
              onClick={() => onNavigate('tickets', 'risk')}
              className="flex items-center gap-1.5 bg-warning-light text-warning-text px-2.5 py-1 rounded-full text-xs font-semibold hover:opacity-80 transition-opacity"
              title={`${riskCount} SLA at risk`}
            >
              <span className="sla-dot sla-risk" />
              {riskCount}
            </button>
          )}
        </div>

        {/* New Ticket */}
        <button
          onClick={() => onNavigate('create')}
          className="btn-primary text-xs sm:text-sm px-3 py-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">New Ticket</span>
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(o => !o)}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-surface-subtle transition-colors"
            aria-haspopup="true"
            aria-expanded={menuOpen}
          >
            <div className="h-8 w-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold text-sm ring-2 ring-white">
              {user?.name?.charAt(0).toUpperCase() ?? 'U'}
            </div>
            <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
              {user?.name ?? 'User'}
            </span>
            <svg className="w-4 h-4 text-gray-400 hidden sm:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-card-lg border border-surface-border py-1 z-50 animate-scale-in">
              <div className="px-4 py-3 border-b border-surface-border">
                <p className="font-semibold text-sm text-gray-900 truncate">{user?.name ?? 'User'}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role ?? 'agent'}</p>
              </div>
              <button
                onClick={() => { logout(); setMenuOpen(false) }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
