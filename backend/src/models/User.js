import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    // Lowercase enforced in route layer; index for fast lookups
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    // `select: false` means it is excluded from query results by default.
    // Add `.select('+passwordHash')` explicitly when you need it (e.g. login).
    passwordHash: { type: String, required: true, select: false },
    role:         { type: String, enum: ['agent', 'admin'], default: 'agent' },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
