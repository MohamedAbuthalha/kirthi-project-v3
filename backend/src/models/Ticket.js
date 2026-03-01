import mongoose from 'mongoose'

// NOTE: We rely on Mongoose's built-in `timestamps` option for createdAt /
// updatedAt. The original schema manually defined `createdAt` AND used
// `{ timestamps: true }`, which caused a conflict where the field could be
// set to different values.  Removed the manual `createdAt` field entirely.
const ticketSchema = new mongoose.Schema(
  {
    title:     { type: String, required: true, trim: true },
    customer:  { type: String, required: true, trim: true },
    priority:  { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
    status:    { type: String, enum: ['Open', 'In Progress', 'Resolved', 'Closed'], default: 'Open' },
    assignee:  { type: String, default: 'Unassigned', trim: true },
    tags:      { type: [String], default: [] },
    dueAt:     { type: Date, required: true },
    escalated: { type: Boolean, default: false },
  },
  { timestamps: true }   // provides createdAt + updatedAt automatically
)

// Index: most common query is listing tickets newest-first
ticketSchema.index({ createdAt: -1 })

export default mongoose.model('Ticket', ticketSchema)
