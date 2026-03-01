// Simple client-side ID for optimistic UI updates before server response
export function uid() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
