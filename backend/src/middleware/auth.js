import jwt from 'jsonwebtoken'

export function authRequired(req, res, next) {
  const header = req.headers.authorization || ''
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token)
    return res.status(401).json({ error: 'Authentication required' })

  const secret = process.env.JWT_SECRET
  if (!secret) {
    console.error('JWT_SECRET is not configured')
    return res.status(500).json({ error: 'Server configuration error' })
  }

  try {
    req.user = jwt.verify(token, secret)
    next()
  } catch (err) {
    const message = err.name === 'TokenExpiredError'
      ? 'Token has expired'
      : 'Invalid token'
    return res.status(401).json({ error: message })
  }
}
