import React, { useMemo } from 'react'
import { useTickets } from '../context/TicketContext'
import { useTicker }  from '../hooks/useTicker'

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ title, value, sub, icon, colorClass, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="card p-5 text-left hover:shadow-card-md transition-shadow duration-200 w-full group"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1 tabular-nums">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
          {icon}
        </div>
      </div>
    </button>
  )
}

function GaugeBar({ percent, colorClass }) {
  return (
    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
      <div
        className={`h-2 rounded-full transition-all duration-700 ${colorClass}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function Dashboard({ onNavigate }) {
  const { tickets } = useTickets()
  // Re-render every second to keep SLA countdowns live
  useTicker()

  const m = useMemo(() => {
    const total      = tickets.length
    const byStatus   = tickets.reduce((a, t) => { a[t.status]   = (a[t.status]   || 0) + 1; return a }, {})
    const byPriority = tickets.reduce((a, t) => { a[t.priority] = (a[t.priority] || 0) + 1; return a }, {})
    const sla = {
      ok:     tickets.filter(t => t.sla.state === 'ok').length,
      risk:   tickets.filter(t => t.sla.state === 'risk').length,
      breach: tickets.filter(t => t.sla.state === 'breach').length,
    }
    const compliance     = total ? Math.round(((sla.ok + sla.risk * 0.3) / total) * 100) : 100
    const resolutionRate = byStatus['Resolved'] ? Math.round((byStatus['Resolved'] / total) * 100) : 0
    return { total, byStatus, byPriority, sla, compliance, resolutionRate }
  }, [tickets])

  const complianceColor = m.compliance > 90 ? 'bg-emerald-500' : m.compliance > 70 ? 'bg-amber-400' : 'bg-red-500'
  const complianceText  = m.compliance > 90 ? 'text-emerald-600' : m.compliance > 70 ? 'text-amber-600' : 'text-red-600'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Tickets"
          value={m.total}
          colorClass="bg-brand-50 text-brand-600"
          onClick={() => onNavigate('tickets')}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>}
        />
        <StatCard
          title="SLA On Track"
          value={m.sla.ok}
          colorClass="bg-emerald-50 text-emerald-600"
          onClick={() => onNavigate('tickets', 'ok')}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard
          title="SLA At Risk"
          value={m.sla.risk}
          colorClass="bg-amber-50 text-amber-600"
          onClick={() => onNavigate('tickets', 'risk')}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
        />
        <StatCard
          title="SLA Breached"
          value={m.sla.breach}
          colorClass="bg-red-50 text-red-600"
          onClick={() => onNavigate('tickets', 'breach')}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
      </div>

      {/* Second row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* SLA Compliance */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-gray-800 text-sm">SLA Compliance</p>
            <span className={`text-xl font-bold tabular-nums ${complianceText}`}>
              {m.compliance}%
            </span>
          </div>
          <GaugeBar percent={m.compliance} colorClass={complianceColor} />
          <p className="text-xs text-gray-400 mt-2">Target: 95%</p>
        </div>

        {/* By Status */}
        <div className="card p-5">
          <p className="font-semibold text-gray-800 text-sm mb-4">By Status</p>
          <div className="space-y-2.5">
            {[
              { label: 'Open',        dot: 'bg-amber-400'  },
              { label: 'In Progress', dot: 'bg-blue-400'   },
              { label: 'Resolved',    dot: 'bg-emerald-400'},
              { label: 'Closed',      dot: 'bg-gray-300'   },
            ].map(({ label, dot }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${dot}`} />
                  <span className="text-gray-600">{label}</span>
                </div>
                <span className="font-semibold text-gray-900 tabular-nums">{m.byStatus[label] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        {/* By Priority */}
        <div className="card p-5">
          <p className="font-semibold text-gray-800 text-sm mb-4">By Priority</p>
          <div className="space-y-2.5">
            {[
              { label: 'Low',    dot: 'bg-emerald-400' },
              { label: 'Medium', dot: 'bg-amber-400'   },
              { label: 'High',   dot: 'bg-orange-400'  },
              { label: 'Urgent', dot: 'bg-red-500'     },
            ].map(({ label, dot }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${dot}`} />
                  <span className="text-gray-600">{label}</span>
                </div>
                <span className="font-semibold text-gray-900 tabular-nums">{m.byPriority[label] || 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live SLA Feed */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-semibold text-gray-800 text-sm">Live SLA Feed</p>
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </div>
        </div>

        {tickets.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No tickets yet.</p>
        ) : (
          <div className="divide-y divide-surface-border max-h-72 overflow-y-auto scroll-thin">
            {tickets.map(t => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-4 hover:bg-surface-muted -mx-2 px-2 rounded-lg transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`sla-dot flex-shrink-0 ${t.sla.state === 'breach' ? 'sla-breach' : t.sla.state === 'risk' ? 'sla-risk' : 'sla-ok'}`} />
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-gray-900 truncate">{t.title}</p>
                    <p className="text-xs text-gray-400">{t.customer} · {t.priority} · {t.status}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-xs font-semibold ${t.sla.state === 'breach' ? 'text-red-600' : t.sla.state === 'risk' ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {t.sla.label}
                  </p>
                  <p className="text-xs text-gray-400 font-mono">{t.sla.timeLeft}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
