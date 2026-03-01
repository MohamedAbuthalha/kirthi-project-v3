import React, { useState, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'

function PasswordStrength({ password }) {
  const strength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-gray-200' }
    let s = 0
    if (password.length >= 6)        s++
    if (password.length >= 10)       s++
    if (/[A-Z]/.test(password))      s++
    if (/[0-9]/.test(password))      s++
    if (/[^A-Za-z0-9]/.test(password)) s++
    const levels = [
      { label: '',           color: 'bg-gray-200' },
      { label: 'Weak',       color: 'bg-red-400'    },
      { label: 'Fair',       color: 'bg-orange-400'  },
      { label: 'Good',       color: 'bg-yellow-400'  },
      { label: 'Strong',     color: 'bg-green-400'   },
      { label: 'Excellent',  color: 'bg-emerald-500' },
    ]
    return { score: s, ...levels[Math.min(s, 5)] }
  }, [password])

  if (!password) return null
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(n => (
          <div key={n} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${strength.score >= n ? strength.color : 'bg-gray-200'}`} />
        ))}
      </div>
      {strength.label && <p className="text-xs text-gray-500">{strength.label}</p>}
    </div>
  )
}

export default function Register({ onSwitchToLogin, onRegisterSuccess }) {
  const { register } = useAuth()
  const [name,           setName]           = useState('')
  const [email,          setEmail]          = useState('')
  const [password,       setPassword]       = useState('')
  const [confirm,        setConfirm]        = useState('')
  const [showPw,         setShowPw]         = useState(false)
  const [error,          setError]          = useState('')
  const [loading,        setLoading]        = useState(false)

  const passwordsMatch = confirm ? password === confirm : null

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm)    return setError('Passwords do not match')
    if (password.length < 6)     return setError('Password must be at least 6 characters')
    setLoading(true)
    try {
      await register(name.trim(), email.trim(), password)
      onRegisterSuccess?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-surface-muted">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-nav-bg flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-bold">SLA Monitor</p>
              <p className="text-gray-500 text-xs">Support Desk</p>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white leading-tight">
            Join your team<br />on SLA Monitor.
          </h2>
          <p className="text-gray-400 mt-4 text-lg max-w-sm leading-relaxed">
            Create an account to start managing tickets and tracking SLAs with your team.
          </p>
        </div>

        <p className="relative z-10 text-gray-600 text-xs">© {new Date().getFullYear()} SLA Monitor. All rights reserved.</p>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="h-9 w-9 rounded-lg bg-brand-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <p className="font-bold text-gray-900">SLA Monitor</p>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Get started in seconds.</p>

          {error && (
            <div className="mt-5 flex items-start gap-3 bg-danger-light border border-red-200 text-danger-text px-4 py-3 rounded-lg text-sm" role="alert">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
              <input id="reg-name" type="text" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} className="field" placeholder="Jane Smith" />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input id="reg-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} className="field" placeholder="you@company.com" />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  required minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="field pr-10"
                  placeholder="Min. 6 characters"
                />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors" aria-label="Toggle password visibility">
                  {showPw
                    ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  }
                </button>
              </div>
              <PasswordStrength password={password} />
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-sm font-medium text-gray-700 mb-1.5">Confirm password</label>
              <input
                id="reg-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                className={`field ${passwordsMatch === false ? 'field-error' : ''}`}
                placeholder="Re-enter password"
              />
              {passwordsMatch === false && (
                <p className="mt-1 text-xs text-danger">Passwords don't match</p>
              )}
              {passwordsMatch === true && (
                <p className="mt-1 text-xs text-success">Passwords match ✓</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || passwordsMatch === false}
              className="btn-primary w-full justify-center py-2.5 mt-2"
            >
              {loading
                ? <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Creating account…</>
                : 'Create account'
              }
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <button onClick={onSwitchToLogin} className="text-brand-600 font-medium hover:text-brand-700 transition-colors">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
