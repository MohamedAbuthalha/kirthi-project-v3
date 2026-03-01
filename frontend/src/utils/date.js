export function addHours(date, hours) {
  const d = new Date(date)
  d.setHours(d.getHours() + hours)
  return d
}

export function parseISO(str) {
  return new Date(str)
}

export function isBefore(a, b) {
  return a.getTime() < b.getTime()
}

export function formatDistanceStrict(a, b) {
  const ms  = Math.abs(b - a)
  const sec = Math.floor(ms / 1000)
  const min = Math.floor(sec / 60)
  const hr  = Math.floor(min / 60)
  const day = Math.floor(hr / 24)

  if (day > 0) return `${day}d ${hr % 24}h`
  if (hr  > 0) return `${hr}h ${min % 60}m`
  if (min > 0) return `${min}m ${sec % 60}s`
  return `${sec}s`
}
