import { useState, useEffect } from 'react'

/**
 * Forces a re-render every `ms` milliseconds.
 * Used to keep SLA countdown timers updated in the UI.
 * Extracted into a shared hook so it isn't copy-pasted across
 * Dashboard, TicketList, and Escalations.
 */
export function useTicker(ms = 1000) {
  const [, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), ms)
    return () => clearInterval(id)
  }, [ms])
}
