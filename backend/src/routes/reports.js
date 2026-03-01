import express from 'express'
import Ticket from '../models/Ticket.js'
import { authRequired } from '../middleware/auth.js'

const router = express.Router()
router.use(authRequired)

// ── GET /api/reports/metrics ─────────────────────────────────────────────────
// BEFORE: ran 3 separate DB queries (countDocuments + 2 aggregates) + a full
//         collection fetch for SLA calc — O(4n) round trips.
// AFTER:  single aggregate with $facet — one round trip, much faster at scale.
router.get('/metrics', async (req, res, next) => {
  try {
    const now = new Date()

    const [result] = await Ticket.aggregate([
      {
        $facet: {
          // Count by priority
          byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
          // Count by status
          byStatus:   [{ $group: { _id: '$status',   count: { $sum: 1 } } }],
          // All tickets for SLA calc (only the fields we need)
          slaData: [{ $project: { createdAt: 1, dueAt: 1, status: 1 } }],
        },
      },
    ])

    const byPriority = Object.fromEntries(
      result.byPriority.map((x) => [x._id, x.count])
    )
    const byStatus = Object.fromEntries(
      result.byStatus.map((x) => [x._id, x.count])
    )

    let ok = 0, risk = 0, breach = 0
    for (const t of result.slaData) {
      const due     = new Date(t.dueAt)
      const created = new Date(t.createdAt)
      const totalMs = due - created
      const leftMs  = due - now

      if (leftMs < 0) {
        breach++
      } else if (totalMs > 0 && leftMs / totalMs < 0.2) {
        risk++
      } else {
        ok++
      }
    }

    const total      = result.slaData.length
    // Compliance formula: ok tickets count fully, at-risk tickets count as 30%
    const compliance = total
      ? Math.round(((ok + risk * 0.3) / total) * 100)
      : 100

    res.json({ total, byPriority, byStatus, sla: { ok, risk, breach }, compliance })
  } catch (err) {
    next(err)
  }
})

export default router
