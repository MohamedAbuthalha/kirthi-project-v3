import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './src/routes/auth.js'
import ticketRoutes from './src/routes/tickets.js'
import reportRoutes from './src/routes/reports.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// ── Security & Parsing ──────────────────────────────────────────────────────
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
  : ['http://localhost:5173', 'http://localhost:4000']

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (e.g. server-to-server, curl)
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
    cb(new Error(`CORS: origin ${origin} not allowed`))
  },
  credentials: true,
}))

app.use(express.json({ limit: '10kb' }))   // Prevent oversized payloads
app.use(express.urlencoded({ extended: false, limit: '10kb' }))

// ── Simple request logger ───────────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// ── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/tickets', ticketRoutes)
app.use('/api/reports', reportRoutes)

// ── Static client (production build) ────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')))
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

// ── Centralised error handler ────────────────────────────────────────────────
// Must be declared AFTER all routes
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  const status = err.status || err.statusCode || 500
  const message = process.env.NODE_ENV === 'production' && status === 500
    ? 'Internal server error'
    : err.message || 'Internal server error'

  console.error(`[ERROR] ${status} – ${err.message}`, err.stack)
  res.status(status).json({ error: message })
})

// ── Bootstrap ────────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '4000', 10)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sla_support'

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✓ MongoDB connected')
    app.listen(PORT, () =>
      console.log(`✓ Server running on http://localhost:${PORT}`)
    )
  })
  .catch((err) => {
    console.error('✗ MongoDB connection error:', err)
    process.exit(1)
  })
