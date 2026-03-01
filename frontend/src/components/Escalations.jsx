import React, { useMemo } from 'react'
import { useTickets } from '../context/TicketContext'
import { useTicker }  from '../hooks/useTicker'

function EscalationCard({ ticket, onStatusChange }) {
  const isBreached = ticket.sla.state === 'breach'
  const isRisk     = ticket.sla.state === 'risk'

  return (
    <div className={`card p-4 ${isBreached ? 'border-red-200 bg-red-50/40' : isRisk ? 'border-amber-200 bg-amber-50/40' : ''}`}>
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {isBreached && <span className="badge badge-danger text-xs">BREACHED</span>}
            {isRisk     && <span className="badge badge-warning text-xs">AT RISK</span>}
            <span className={`badge text-xs ${
              ticket.priority === 'Urgent' ? 'badge-danger' :
              ticket.priority === 'High'   ? 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200' :
              'badge-neutral'
            }`}>{ticket.priority}</span>
          </div>
          <h3 className="font-semibold text-sm text-gray-900 truncate">{ticket.title}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{ticket.customer}</p>
          <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
            <span>Assignee: <span className="font-medium text-gray-700">{ticket.assignee}</span></span>
            <span>Status: <span className="font-medium text-gray-700">{ticket.status}</span></span>
            <span>Created: <span className="font-medium text-gray-700">{new Date(ticket.createdAt).toLocaleDateString()}</span></span>
          </div>
        </div>

        <div className="text-right flex-shrink-0 min-w-[90px]">
          <p className={`text-lg font-bold font-mono tabular-nums ${isBreached ? 'text-red-600' : isRisk ? 'text-amber-600' : 'text-gray-600'}`}>
            {ticket.sla.timeLeft}
          </p>
          <p className="text-xs text-gray-400">remaining</p>
          <div className="mt-1.5 h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-1.5 ${isBreached ? 'bg-red-500' : isRisk ? 'bg-amber-400' : 'bg-emerald-500'} rounded-full`}
              style={{ width: `${ticket.sla.percentLeft}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-200">
        <span className="text-xs text-gray-400 mr-1">Quick actions:</span>
        {['In Progress', 'Resolved', 'Closed'].map(s => (
          <button
            key={s}
            onClick={() => onStatusChange(ticket.id, s)}
            disabled={ticket.status === s}
            className="btn-secondary text-xs py-1 px-3 disabled:opacity-40"
          >
            {s === 'In Progress' ? 'Start' : s}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Escalations({ onGoToTickets }) {
  const { tickets, setStatus } = useTickets()
  useTicker()

  const escalated = useMemo(() => (
    tickets
      .filter(t => {
        const isOpen    = t.status === 'Open' || t.status === 'In Progress'
        const needsAttn = t.sla.state === 'breach' || t.sla.state === 'risk' || t.priority === 'Urgent' || t.priority === 'High'
        return isOpen && needsAttn
      })
      .sort((a, b) => {
        const rank = { breach: 0, risk: 1, ok: 2 }
        const rDiff = (rank[a.sla.state] ?? 2) - (rank[b.sla.state] ?? 2)
        if (rDiff !== 0) return rDiff
        const pRank = { Urgent: 0, High: 1, Medium: 2, Low: 3 }
        return (pRank[a.priority] ?? 3) - (pRank[b.priority] ?? 3)
      })
  ), [tickets])

  const breachedCount = escalated.filter(t => t.sla.state === 'breach').length
  const riskCount     = escalated.filter(t => t.sla.state === 'risk').length
  const highCount     = escalated.filter(t => t.priority === 'Urgent' || t.priority === 'High').length

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Escalations</h1>
          <p className="text-gray-500 text-sm mt-0.5">Tickets requiring immediate attention</p>
        </div>
        <button onClick={onGoToTickets} className="btn-secondary text-sm">View All Tickets</button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-red-600 tabular-nums">{breachedCount}</p>
          <p className="text-xs font-medium text-red-700 mt-0.5">Breached</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-amber-600 tabular-nums">{riskCount}</p>
          <p className="text-xs font-medium text-amber-700 mt-0.5">At Risk</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-orange-600 tabular-nums">{highCount}</p>
          <p className="text-xs font-medium text-orange-700 mt-0.5">High Priority</p>
        </div>
      </div>

      {escalated.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-3xl mb-3">✅</p>
          <p className="font-semibold text-gray-800">All clear!</p>
          <p className="text-gray-400 text-sm mt-1">No tickets require escalation right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">
            {escalated.length} ticket{escalated.length !== 1 ? 's' : ''} requiring attention
          </p>
          {escalated.map(t => (
            <EscalationCard key={t.id} ticket={t} onStatusChange={setStatus} />
          ))}
        </div>
      )}
    </div>
  )
}
