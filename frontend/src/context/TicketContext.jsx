import React, {
  createContext, useContext, useEffect, useMemo,
  useReducer, useCallback, useState,
} from 'react'
import { addHours, formatDistanceStrict, isBefore, parseISO } from '../utils/date'

const TicketContext = createContext(null)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

// ── SLA computation (frontend) ───────────────────────────────────────────────
function computeSLA(ticket) {
  const now     = new Date()
  const due     = parseISO(ticket.dueAt)
  const created = parseISO(ticket.createdAt)
  const breached = isBefore(due, now)

  let state = 'ok'
  if (breached) {
    state = 'breach'
  } else {
    const totalMs = due - created
    const leftMs  = due - now
    if (totalMs > 0 && leftMs / totalMs < 0.2) state = 'risk'
  }

  const totalMs   = due - created
  const leftMs    = due - now
  const percentLeft = totalMs > 0
    ? Math.max(0, Math.min(100, Math.round((leftMs / totalMs) * 100)))
    : 0

  return {
    state,
    label:    breached ? 'Breached' : state === 'risk' ? 'At Risk' : 'On Track',
    timeLeft: breached
      ? `-${formatDistanceStrict(due, now)}`
      : formatDistanceStrict(now, due),
    percentLeft,
  }
}

// ── Demo / fallback tickets (used when API is unreachable) ────────────────────
const DEMO_TICKETS = [
  {
    id: 'demo-1', _id: 'demo-1',
    title: 'Login issue on mobile app', customer: 'Acme Corp',
    priority: 'High', status: 'Open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    dueAt: addHours(new Date(), 8).toISOString(),
    assignee: 'Alex Rivera', tags: ['authentication', 'mobile'],
  },
  {
    id: 'demo-2', _id: 'demo-2',
    title: 'Email notifications not sent', customer: 'Globex',
    priority: 'Medium', status: 'In Progress',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    dueAt: addHours(new Date(), 24).toISOString(),
    assignee: 'Priya Sharma', tags: ['email'],
  },
  {
    id: 'demo-3', _id: 'demo-3',
    title: 'Billing discrepancy for March', customer: 'Soylent',
    priority: 'Urgent', status: 'Open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    dueAt: addHours(new Date(), 2).toISOString(),
    assignee: 'Unassigned', tags: ['billing'],
  },
]

// ── Normalise: MongoDB returns `_id`, local tickets already have `id` ─────────
function normalise(ticket) {
  return {
    ...ticket,
    id: ticket.id || String(ticket._id),
  }
}

// ── Reducer ───────────────────────────────────────────────────────────────────
const A = { SET: 'SET', ADD: 'ADD', UPDATE: 'UPDATE', STATUS: 'STATUS', DELETE: 'DELETE' }

function reducer(state, action) {
  switch (action.type) {
    case A.SET:    return action.payload.map(normalise)
    case A.ADD:    return [normalise(action.payload), ...state]
    case A.UPDATE: return state.map(t =>
      t.id === action.payload.id
        ? { ...t, ...normalise(action.payload), updatedAt: new Date().toISOString() }
        : t
    )
    case A.STATUS: return state.map(t =>
      t.id === action.payload.id
        ? { ...t, status: action.payload.status, updatedAt: new Date().toISOString() }
        : t
    )
    case A.DELETE: return state.filter(t => t.id !== action.payload.id)
    default:       return state
  }
}

// ── API helper ─────────────────────────────────────────────────────────────────
function getToken() { return localStorage.getItem('token') || '' }

async function apiCall(endpoint, options = {}) {
  const token = getToken()
  const res   = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  // 204 No Content has no body
  if (res.status === 204) return null

  const data = await res.json()
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

// ── Provider ───────────────────────────────────────────────────────────────────
export function TicketProvider({ children }) {
  const [tickets, dispatch] = useReducer(reducer, DEMO_TICKETS)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  // Fetch on mount
  useEffect(() => {
    let cancelled = false
    async function fetchTickets() {
      try {
        setLoading(true)
        const data = await apiCall('/tickets')
        const list = Array.isArray(data) ? data : (data?.data ?? [])
        if (!cancelled && list.length > 0) {
          dispatch({ type: A.SET, payload: list })
        }
      } catch (err) {
        console.error('Failed to fetch tickets:', err.message)
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchTickets()
    return () => { cancelled = true }
  }, [])

  // ── CRUD actions ─────────────────────────────────────────────────────────────
  const addTicket = useCallback(async (payload) => {
    // Optimistic local add first, then sync with server
    const localTicket = normalise({ ...payload, id: payload.id || `local-${Date.now()}` })
    dispatch({ type: A.ADD, payload: localTicket })
    try {
      const { id: _localId, ...body } = localTicket
      const result = await apiCall('/tickets', { method: 'POST', body: JSON.stringify(body) })
      if (result?.id || result?._id) {
        // Replace the local placeholder with the server id
        dispatch({ type: A.DELETE,  payload: { id: localTicket.id } })
        dispatch({ type: A.ADD,     payload: { ...localTicket, id: String(result.id || result._id), _id: String(result.id || result._id) } })
      }
    } catch (err) {
      console.error('Failed to create ticket on server:', err.message)
      // Keep the local copy as offline fallback
    }
  }, [])

  const updateTicket = useCallback(async (payload) => {
    dispatch({ type: A.UPDATE, payload })
    try {
      const { id, ...updates } = payload
      await apiCall(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(updates) })
    } catch (err) {
      console.error('Failed to update ticket:', err.message)
    }
  }, [])

  const setStatus = useCallback(async (id, status) => {
    dispatch({ type: A.STATUS, payload: { id, status } })
    try {
      await apiCall(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    } catch (err) {
      console.error('Failed to update ticket status:', err.message)
    }
  }, [])

  const deleteTicket = useCallback(async (id) => {
    dispatch({ type: A.DELETE, payload: { id } })
    try {
      await apiCall(`/tickets/${id}`, { method: 'DELETE' })
    } catch (err) {
      console.error('Failed to delete ticket:', err.message)
    }
  }, [])

  const refreshTickets = useCallback(async () => {
    try {
      setLoading(true)
      const data = await apiCall('/tickets')
      const list = Array.isArray(data) ? data : (data?.data ?? [])
      dispatch({ type: A.SET, payload: list })
    } catch (err) {
      console.error('Failed to refresh tickets:', err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // Attach computed SLA to every ticket
  // NOTE: we intentionally exclude the action callbacks from useMemo deps
  // because they are stable (useCallback). Including `tickets` ensures we
  // recompute when the data changes.
  const value = useMemo(() => ({
    tickets: tickets.map(t => ({ ...t, sla: computeSLA(t) })),
    loading,
    error,
    addTicket,
    updateTicket,
    setStatus,
    deleteTicket,
    refreshTickets,
  }), [tickets, loading, error, addTicket, updateTicket, setStatus, deleteTicket, refreshTickets])

  return <TicketContext.Provider value={value}>{children}</TicketContext.Provider>
}

export function useTickets() {
  const ctx = useContext(TicketContext)
  if (!ctx) throw new Error('useTickets must be used within TicketProvider')
  return ctx
}
