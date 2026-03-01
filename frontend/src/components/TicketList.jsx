import React, { useEffect, useMemo, useState, useCallback } from 'react'
import { useTickets } from '../context/TicketContext'
import { useTicker }  from '../hooks/useTicker'

// ── Shared mini-components ────────────────────────────────────────────────────

function PriorityBadge({ priority }) {
  const cls = {
    Low:    'priority-low',
    Medium: 'priority-medium',
    High:   'priority-high',
    Urgent: 'priority-urgent',
  }[priority] || 'badge-neutral'
  return <span className={cls}>{priority}</span>
}

function StatusBadge({ status }) {
  const cls = {
    'Open':        'badge-warning',
    'In Progress': 'badge-info',
    'Resolved':    'badge-success',
    'Closed':      'badge-neutral',
  }[status] || 'badge-neutral'
  return <span className={cls}>{status}</span>
}

function SLABar({ percent, state }) {
  const color = state === 'breach' ? 'bg-red-500' : state === 'risk' ? 'bg-amber-400' : 'bg-emerald-500'
  return (
    <div className="mt-1.5 w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
      <div className={`h-1.5 ${color} rounded-full transition-all duration-500`} style={{ width: `${percent}%` }} />
    </div>
  )
}

function SortIcon({ active, dir }) {
  return (
    <span className={`ml-1 text-xs ${active ? 'opacity-100' : 'opacity-25'}`}>
      {dir === 'asc' ? '▲' : '▼'}
    </span>
  )
}

// ── Constants ─────────────────────────────────────────────────────────────────
const PRIORITY_RANK = { Low: 0, Medium: 1, High: 2, Urgent: 3 }
const STATUS_RANK   = { Open: 0, 'In Progress': 1, Resolved: 2, Closed: 3 }

// ── Main component ────────────────────────────────────────────────────────────
export default function TicketList({ onCreate, filter }) {
  const { tickets, setStatus, deleteTicket } = useTickets()
  useTicker() // live SLA countdown

  const [query,      setQuery]      = useState('')
  const [statusF,    setStatusF]    = useState('All')
  const [priorityF,  setPriorityF]  = useState('All')
  const [slaFilter,  setSlaFilter]  = useState('All')
  const [sortBy,     setSortBy]     = useState('sla')
  const [sortDir,    setSortDir]    = useState('asc')
  const [page,       setPage]       = useState(1)
  const [pageSize,   setPageSize]   = useState(10)
  const [selected,   setSelected]   = useState(new Set())

  // Apply external filter (e.g. clicking dashboard cards)
  useEffect(() => {
    setSlaFilter(filter || 'All')
    setPage(1)
  }, [filter])

  // Reset page when any filter changes
  useEffect(() => { setPage(1) }, [query, statusF, priorityF, slaFilter])

  // Filtered list
  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return tickets.filter(t => {
      if (q && !t.title.toLowerCase().includes(q) && !t.customer.toLowerCase().includes(q) && !t.tags.join(' ').toLowerCase().includes(q)) return false
      if (statusF   !== 'All' && t.status   !== statusF)   return false
      if (priorityF !== 'All' && t.priority !== priorityF) return false
      if (slaFilter !== 'All' && t.sla.state !== slaFilter) return false
      return true
    })
  }, [tickets, query, statusF, priorityF, slaFilter])

  // Sorted list
  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let va, vb
      if (sortBy === 'title')    { va = a.title.toLowerCase();    vb = b.title.toLowerCase()    }
      else if (sortBy === 'customer') { va = a.customer.toLowerCase(); vb = b.customer.toLowerCase() }
      else if (sortBy === 'priority') { va = PRIORITY_RANK[a.priority] ?? 0; vb = PRIORITY_RANK[b.priority] ?? 0 }
      else if (sortBy === 'assignee') { va = a.assignee.toLowerCase(); vb = b.assignee.toLowerCase() }
      else if (sortBy === 'status')   { va = STATUS_RANK[a.status] ?? 0; vb = STATUS_RANK[b.status] ?? 0 }
      else { // sla
        va = a.sla.state === 'breach' ? -1 : a.sla.percentLeft
        vb = b.sla.state === 'breach' ? -1 : b.sla.percentLeft
      }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ?  1 : -1
      return 0
    })
  }, [filtered, sortBy, sortDir])

  // Pagination
  const total      = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const curPage    = Math.min(page, totalPages)
  const start      = (curPage - 1) * pageSize
  const pageItems  = sorted.slice(start, start + pageSize)

  // Keep selected IDs in sync with current filter
  useEffect(() => {
    const ids = new Set(filtered.map(t => t.id))
    setSelected(prev => new Set([...prev].filter(id => ids.has(id))))
  }, [filtered])

  const toggleSort = useCallback((col) => {
    setSortBy(prev => {
      if (prev === col) { setSortDir(d => d === 'asc' ? 'desc' : 'asc'); return col }
      setSortDir('asc'); return col
    })
  }, [])

  const toggleRow = useCallback((id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }, [])

  const toggleAllVisible = useCallback(() => {
    const ids = pageItems.map(t => t.id)
    const allSel = ids.every(id => selected.has(id))
    setSelected(prev => {
      const next = new Set(prev)
      allSel ? ids.forEach(id => next.delete(id)) : ids.forEach(id => next.add(id))
      return next
    })
  }, [pageItems, selected])

  function bulkSetStatus(status) {
    selected.forEach(id => setStatus(id, status))
    setSelected(new Set())
  }

  function bulkDelete() {
    if (!window.confirm(`Delete ${selected.size} ticket(s)? This cannot be undone.`)) return
    selected.forEach(id => deleteTicket(id))
    setSelected(new Set())
  }

  function Th({ col, children }) {
    return (
      <th
        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-gray-700 transition-colors whitespace-nowrap"
        onClick={() => toggleSort(col)}
      >
        {children}<SortIcon active={sortBy === col} dir={sortDir} />
      </th>
    )
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header + filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <h1 className="text-xl font-bold text-gray-900">Tickets</h1>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search…"
              aria-label="Search tickets"
              className="field w-52 pl-9 py-2"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <select aria-label="Filter by status"   value={statusF}   onChange={e => setStatusF(e.target.value)}   className="field py-2 text-xs">
            {['All','Open','In Progress','Resolved','Closed'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select aria-label="Filter by priority" value={priorityF} onChange={e => setPriorityF(e.target.value)} className="field py-2 text-xs">
            {['All','Low','Medium','High','Urgent'].map(s => <option key={s}>{s}</option>)}
          </select>
          <select aria-label="Filter by SLA"      value={slaFilter} onChange={e => setSlaFilter(e.target.value)} className="field py-2 text-xs">
            <option value="All">All SLA</option>
            <option value="ok">On Track</option>
            <option value="risk">At Risk</option>
            <option value="breach">Breached</option>
          </select>
          <button onClick={onCreate} className="btn-primary text-xs py-2 px-3">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            New
          </button>
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 bg-brand-50 border border-brand-200 px-4 py-2.5 rounded-xl text-sm animate-slide-up">
          <span className="font-semibold text-brand-700">{selected.size} selected</span>
          <div className="h-4 w-px bg-brand-300" />
          {['In Progress', 'Resolved', 'Closed'].map(s => (
            <button key={s} onClick={() => bulkSetStatus(s)} className="text-brand-700 font-medium hover:underline">
              {s}
            </button>
          ))}
          <div className="h-4 w-px bg-brand-300" />
          <button onClick={bulkDelete} className="text-red-600 font-medium hover:underline">Delete</button>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-surface-subtle border-b border-surface-border">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input type="checkbox" className="rounded border-gray-300 text-brand-600 focus:ring-brand-500 focus:ring-offset-0" checked={pageItems.length > 0 && pageItems.every(t => selected.has(t.id))} onChange={toggleAllVisible} aria-label="Select all" />
                </th>
                <Th col="title">Ticket</Th>
                <Th col="customer">Customer</Th>
                <Th col="priority">Priority</Th>
                <Th col="assignee">Assignee</Th>
                <Th col="sla">SLA</Th>
                <Th col="status">Status</Th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-gray-400 text-sm">
                    No tickets match your filters.
                  </td>
                </tr>
              )}
              {pageItems.map(t => (
                <tr key={t.id} className="hover:bg-surface-muted transition-colors">
                  <td className="px-4 py-3.5">
                    <input type="checkbox" className="rounded border-gray-300 text-brand-600 focus:ring-brand-500 focus:ring-offset-0" checked={selected.has(t.id)} onChange={() => toggleRow(t.id)} aria-label={`Select ${t.title}`} />
                  </td>
                  <td className="px-4 py-3.5 max-w-xs">
                    <p className="font-medium text-sm text-gray-900 truncate">{t.title}</p>
                    {t.tags.length > 0 && (
                      <p className="text-xs text-gray-400 mt-0.5 truncate">{t.tags.map(x => `#${x}`).join(' ')}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 whitespace-nowrap">{t.customer}</td>
                  <td className="px-4 py-3.5"><PriorityBadge priority={t.priority} /></td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 whitespace-nowrap">{t.assignee}</td>
                  <td className="px-4 py-3.5 w-48">
                    <div className="flex items-center gap-2">
                      <span className={`sla-dot ${t.sla.state === 'breach' ? 'sla-breach' : t.sla.state === 'risk' ? 'sla-risk' : 'sla-ok'}`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-gray-700">{t.sla.label}</p>
                        <p className="text-xs text-gray-400 font-mono">{t.sla.timeLeft}</p>
                        <SLABar percent={t.sla.percentLeft} state={t.sla.state} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <select
                        value={t.status}
                        onChange={e => setStatus(t.id, e.target.value)}
                        aria-label="Update status"
                        className="field py-1 px-2 text-xs"
                      >
                        {['Open','In Progress','Resolved','Closed'].map(s => <option key={s}>{s}</option>)}
                      </select>
                      <button
                        onClick={() => { if (window.confirm('Delete this ticket?')) deleteTicket(t.id) }}
                        className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded"
                        aria-label="Delete ticket"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-surface-border bg-surface-muted">
          <p className="text-xs text-gray-500">
            {total === 0 ? 'No results' : `${start + 1}–${Math.min(total, start + pageItems.length)} of ${total}`}
          </p>
          <div className="flex items-center gap-2">
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1) }} className="field py-1 px-2 text-xs">
              {[10, 25, 50].map(n => <option key={n} value={n}>{n} / page</option>)}
            </select>
            <div className="flex items-center gap-1">
              {[
                { label: '⏮', fn: () => setPage(1),          disabled: curPage <= 1 },
                { label: '◀', fn: () => setPage(p => p - 1), disabled: curPage <= 1 },
                null,
                { label: '▶', fn: () => setPage(p => p + 1), disabled: curPage >= totalPages },
                { label: '⏭', fn: () => setPage(totalPages), disabled: curPage >= totalPages },
              ].map((btn, i) => btn === null
                ? <span key="mid" className="px-2 text-xs text-gray-500">{curPage} / {totalPages}</span>
                : <button key={i} onClick={btn.fn} disabled={btn.disabled} className="px-2.5 py-1 rounded border border-surface-border text-xs hover:bg-white disabled:opacity-40 transition-colors">{btn.label}</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
