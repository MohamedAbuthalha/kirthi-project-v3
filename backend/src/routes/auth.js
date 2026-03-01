import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const router = express.Router()

// ── Helpers ──────────────────────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function signToken(user) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is not set')
  return jwt.sign(
    { uid: user._id, email: user.email, role: user.role },
    secret,
    { expiresIn: '12h' }
  )
}

// ── POST /api/auth/register ──────────────────────────────────────────────────
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    // Validate presence
    if (!name?.trim() || !email?.trim() || !password)
      return res.status(400).json({ error: 'name, email and password are required' })

    // Validate email format
    if (!EMAIL_RE.test(email.trim()))
      return res.status(400).json({ error: 'Invalid email address' })

    // Validate password length
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' })

    // Normalise email to lowercase
    const normEmail = email.trim().toLowerCase()

    const existing = await User.findOne({ email: normEmail })
    if (existing)
      return res.status(409).json({ error: 'Email already registered' })

    const passwordHash = await bcrypt.hash(password, 12) // cost 12 instead of 10
    const user = await User.create({
      name: name.trim(),
      email: normEmail,
      passwordHash,
    })

    return res.status(201).json({ id: user._id, message: 'Account created' })
  } catch (err) {
    next(err)
  }
})

// ── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email?.trim() || !password)
      return res.status(400).json({ error: 'email and password are required' })

    const normEmail = email.trim().toLowerCase()
    const user = await User.findOne({ email: normEmail }).select('+passwordHash')

    // Constant-time check – always compare even when user not found to prevent
    // user enumeration via timing side-channel
    const dummyHash = '$2a$12$invalidhashfortimingprotection000000000000000000000'
    const candidateHash = user?.passwordHash ?? dummyHash
    const ok = await bcrypt.compare(password, candidateHash)

    if (!user || !ok)
      return res.status(401).json({ error: 'Invalid credentials' })

    const token = signToken(user)
    return res.json({ token, name: user.name, role: user.role })
  } catch (err) {
    next(err)
  }
})

export default router
