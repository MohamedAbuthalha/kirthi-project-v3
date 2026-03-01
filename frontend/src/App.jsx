import React, { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { TicketProvider } from './context/TicketContext'
import TopNav      from './components/TopNav'
import Sidebar     from './components/Sidebar'
import TicketList  from './components/TicketList'
import TicketForm  from './components/TicketForm'
import Dashboard   from './components/Dashboard'
import Reports     from './components/Reports'
import Escalations from './components/Escalations'
import Login       from './components/Login'
import Register    from './components/Register'

// ── Loading Spinner ───────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-muted">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-10 w-10">
          <div className="absolute inset-0 rounded-full border-4 border-brand-100" />
          <div className="absolute inset-0 rounded-full border-4 border-brand-600 border-t-transparent animate-spin" />
        </div>
        <p className="text-sm text-gray-500 font-medium">Loading…</p>
      </div>
    </div>
  )
}

// ── Auth guard ────────────────────────────────────────────────────────────────
function AuthGuard({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading)          return <LoadingScreen />
  if (!isAuthenticated) return <UnauthApp />
  return children
}

function UnauthApp() {
  const [mode, setMode] = useState('login')
  return mode === 'login'
    ? <Login    onSwitchToRegister={() => setMode('register')} />
    : <Register onSwitchToLogin={  () => setMode('login')}    onRegisterSuccess={() => setMode('login')} />
}

// ── Authenticated shell ───────────────────────────────────────────────────────
function AuthenticatedApp() {
  const [route,       setRoute]       = useState('tickets')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [ticketFilter, setTicketFilter] = useState(null)

  function navigate(newRoute, filter = null) {
    setRoute(newRoute)
    setTicketFilter(filter)
    setSidebarOpen(false)
  }

  return (
    <TicketProvider>
      <div className="min-h-screen flex bg-surface-muted text-gray-900">
        <Sidebar
          route={route}
          onNavigate={navigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <TopNav
            currentRoute={route}
            onNavigate={navigate}
            onMenuToggle={() => setSidebarOpen(o => !o)}
          />

          <main className="flex-1 p-4 md:p-6 lg:p-8">
            {route === 'tickets'     && <TicketList  onCreate={() => navigate('create')} filter={ticketFilter} />}
            {route === 'create'      && <TicketForm  onDone={() => navigate('tickets')} />}
            {route === 'dashboard'   && <Dashboard   onNavigate={navigate} />}
            {route === 'reports'     && <Reports />}
            {route === 'escalations' && <Escalations onGoToTickets={() => navigate('tickets')} />}
          </main>
        </div>
      </div>
    </TicketProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGuard>
        <AuthenticatedApp />
      </AuthGuard>
    </AuthProvider>
  )
}
