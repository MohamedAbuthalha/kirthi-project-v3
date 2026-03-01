import express from 'express'
import Ticket from '../models/Ticket.js'
import { authRequired } from '../middleware/auth.js'

const router = express.Router()

// All ticket routes require authentication
router.use(authRequired)

// ── SLA helper ───────────────────────────────────────────────────────────────
function computeSLA(doc) {
  const now = new Date()
  const due = new Date(doc.dueAt)
  const created = new Date(doc.createdAt)
  const totalMs = due - created
  const leftMs = due - now
  const breached = leftMs < 0

  let state = 'ok'
  if (breached) {
    state = 'breach'
  } else if (totalMs > 0 && leftMs / totalMs < 0.2) {
    state = 'risk'
  }

  const percentLeft = totalMs > 0
    ? Math.max(0, Math.min(100, Math.round((leftMs / totalMs) * 100)))
    : 0

  return { state, percentLeft }
}

// ── GET /api/tickets ─────────────────────────────────────────────────────────
router.get('/', async (req, res, next) => {
  try {
    const tickets = await Ticket.find({}).sort({ createdAt: -1 }).lean()
    const withSla = tickets.map((t) => ({ ...t, id: t._id, sla: computeSLA(t) }))
    res.json(withSla)
  } catch (err) {
    next(err)
  }
})

// ── POST /api/tickets ────────────────────────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const {
      title,
      customer,
      priority = 'Medium',
      assignee = 'Unassigned',
      tags = [],
      slaHours = 24,
    } = req.body

    if (!title?.trim())
      return res.status(400).json({ error: 'title is required' })
    if (!customer?.trim())
      return res.status(400).json({ error: 'customer is required' })

    const hours = Number(slaHours)
    if (!Number.isFinite(hours) || hours < 1)
      return res.status(400).json({ error: 'slaHours must be a positive number' })

    const dueAt = new Date(Date.now() + hours * 3_600_000)
    const ticket = await Ticket.create({
      title: title.trim(),
      customer: customer.trim(),
      priority,
      assignee,
      tags: Array.isArray(tags) ? tags : [],
      dueAt,
    })

    res.status(201).json({ id: ticket._id })
  } catch (err) {
    next(err)
  }
})

// ── PATCH /api/tickets/:id ───────────────────────────────────────────────────
// Only allow whitelisted fields to be updated (no mass-assignment exploit)
const ALLOWED_PATCH_FIELDS = new Set([
  'title', 'customer', 'priority', 'status', 'assignee', 'tags', 'escalated',
])

router.patch('/:id', async (req, res, next) => {
  try {
    const updates = {}
    for (const [key, value] of Object.entries(req.body)) {
      if (ALLOWED_PATCH_FIELDS.has(key)) updates[key] = value
    }

    if (Object.keys(updates).length === 0)
      return res.status(400).json({ error: 'No valid fields provided for update' })

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )

    if (!ticket) return res.status(404).json({ error: 'Ticket not found' })
    res.json({ ...ticket.toObject(), id: ticket._id, sla: computeSLA(ticket) })
  } catch (err) {
    next(err)
  }
})

// ── DELETE /api/tickets/:id ──────────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id)
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

export default router
