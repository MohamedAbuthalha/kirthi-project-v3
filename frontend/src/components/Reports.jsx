import React, { useMemo, useState } from 'react'
import { useTickets } from '../context/TicketContext'

function MetricCard({ title, value, sub, colorClass }) {
  return (
    <div className={`card p-4 ${colorClass}`}>
      <p className="text-xs font-medium opacity-75">{title}</p>
      <p className="text-3xl font-bold mt-1 tabular-nums">{value}</p>
      {sub && <p className="text-xs mt-0.5 opacity-60">{sub}</p>}
    </div>
  )
}

function ProgressRow({ label, count, total, colorClass }) {
  const pct = total ? Math.round((count / total) * 100) : 0
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-gray-600">{label}: <span className="font-medium text-gray-900">{count}</span></span>
        <span className="text-gray-500 tabular-nums">{pct}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-2 rounded-full transition-all duration-500 ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function Reports() {
  const { tickets }      = useTickets()
  const [dateRange, setDateRange] = useState('all')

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

    const resolved = tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed')
    const avgResolutionHours = resolved.length > 0
      ? Math.round(resolved.reduce((acc, t) => acc + (new Date(t.updatedAt) - new Date(t.createdAt)) / 3_600_000, 0) / resolved.length)
      : 0

    return { total, byStatus, byPriority, sla, compliance, resolutionRate, avgResolutionHours }
  }, [tickets])

  function exportReport(fmt) {
    const payload = {
      generatedAt: new Date().toISOString(),
      dateRange,
      metrics: { ...m },
      tickets: tickets.map(t => ({
        id: t.id, title: t.title, customer: t.customer,
        priority: t.priority, status: t.status,
        slaState: t.sla.state, slaTimeLeft: t.sla.timeLeft,
      })),
    }

    if (fmt === 'json') {
      download(JSON.stringify(payload, null, 2), `sla-report-${dateRange}.json`, 'application/json')
    } else {
      const headers = ['ID','Title','Customer','Priority','Status','SLA State','SLA Time Left']
      const rows    = payload.tickets.map(t => [t.id, t.title, t.customer, t.priority, t.status, t.slaState, t.slaTimeLeft])
      download([headers, ...rows].map(r => r.join(',')).join('\n'), `sla-report-${dateRange}.csv`, 'text/csv')
    }
  }

  function download(content, filename, type) {
    const url = URL.createObjectURL(new Blob([content], { type }))
    Object.assign(document.createElement('a'), { href: url, download: filename }).click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Summary of ticket performance and SLA health</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={dateRange} onChange={e => setDateRange(e.target.value)} className="field py-2 text-sm">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </select>
          <button onClick={() => exportReport('json')} className="btn-secondary text-sm py-2">Export JSON</button>
          <button onClick={() => exportReport('csv')}  className="btn-secondary text-sm py-2">Export CSV</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Tickets"    value={m.total}                                        colorClass="text-blue-700"   />
        <MetricCard title="SLA Compliance"   value={`${m.compliance}%`}   sub="Target: 95%"        colorClass={m.compliance >= 95 ? 'text-emerald-700' : m.compliance >= 70 ? 'text-amber-700' : 'text-red-700'} />
        <MetricCard title="Resolution Rate"  value={`${m.resolutionRate}%`} sub="Resolved tickets"  colorClass="text-purple-700" />
        <MetricCard title="Avg Resolution"   value={`${m.avgResolutionHours}h`} sub="Per ticket"   colorClass="text-gray-700"  />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* SLA Performance */}
        <div className="card p-5">
          <p className="font-semibold text-gray-800 text-sm mb-4">SLA Performance</p>
          <div className="space-y-4">
            <ProgressRow label="On Track"  count={m.sla.ok}     total={m.total} colorClass="bg-emerald-500" />
            <ProgressRow label="At Risk"   count={m.sla.risk}   total={m.total} colorClass="bg-amber-400"   />
            <ProgressRow label="Breached"  count={m.sla.breach} total={m.total} colorClass="bg-red-500"     />
          </div>
        </div>

        {/* Status distribution */}
        <div className="card p-5">
          <p className="font-semibold text-gray-800 text-sm mb-4">Status Distribution</p>
          <div className="space-y-3">
            {[
              { status: 'Open',        dot: 'bg-amber-400' },
              { status: 'In Progress', dot: 'bg-blue-400'  },
              { status: 'Resolved',    dot: 'bg-emerald-400'},
              { status: 'Closed',      dot: 'bg-gray-300'  },
            ].map(({ status, dot }) => {
              const count = m.byStatus[status] || 0
              const pct   = m.total ? Math.round((count / m.total) * 100) : 0
              return (
                <div key={status} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-[110px]">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dot}`} />
                    <span className="text-sm text-gray-600">{status}</span>
                  </div>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-2 bg-brand-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 w-6 text-right tabular-nums">{count}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Priority analysis */}
      <div className="card p-5">
        <p className="font-semibold text-gray-800 text-sm mb-4">Priority Breakdown</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { p: 'Low',    color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { p: 'Medium', color: 'text-amber-600',   bg: 'bg-amber-50'   },
            { p: 'High',   color: 'text-orange-600',  bg: 'bg-orange-50'  },
            { p: 'Urgent', color: 'text-red-600',     bg: 'bg-red-50'     },
          ].map(({ p, color, bg }) => {
            const count = m.byPriority[p] || 0
            const pct   = m.total ? Math.round((count / m.total) * 100) : 0
            return (
              <div key={p} className={`${bg} rounded-xl p-4 text-center`}>
                <p className={`text-2xl font-bold tabular-nums ${color}`}>{count}</p>
                <p className="text-xs font-medium text-gray-600 mt-0.5">{p}</p>
                <p className="text-xs text-gray-400">{pct}%</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Ticket summary table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-border">
          <p className="font-semibold text-gray-800 text-sm">Recent Tickets</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-surface-border">
            <thead className="bg-surface-subtle">
              <tr>
                {['Ticket','Customer','Priority','Status','SLA'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {tickets.slice(0, 10).map(t => (
                <tr key={t.id} className="hover:bg-surface-muted transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 max-w-xs truncate">{t.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{t.customer}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${
                      t.priority === 'Urgent' ? 'badge-danger'  :
                      t.priority === 'High'   ? 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200' :
                      t.priority === 'Medium' ? 'badge-warning' : 'badge-success'
                    }`}>{t.priority}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{t.status}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${
                      t.sla.state === 'breach' ? 'text-red-600' :
                      t.sla.state === 'risk'   ? 'text-amber-600' : 'text-emerald-600'
                    }`}>{t.sla.label}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
