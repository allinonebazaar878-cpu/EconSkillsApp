import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

const GOOGLE_CLIENT_ID = '602047149090-4q3vgqfhdoqib3bq45m37ptcie519kb0.apps.googleusercontent.com'

export default function Login() {
  const navigate = useNavigate()
  const { signInWithEmail, signUpWithEmail } = useAuth()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)
  const googleBtnRef = useRef(null)

  useEffect(() => {
    const initGoogle = () => {
      if (!window.google || !googleBtnRef.current) return
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async ({ credential }) => {
          const { error: authError } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: credential,
          })
          if (authError) setError(authError.message)
          else navigate('/')
        },
      })
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: googleBtnRef.current.offsetWidth || 360,
        text: 'continue_with',
      })
    }

    if (window.google) {
      initGoogle()
    } else {
      const script = document.querySelector('script[src*="accounts.google.com/gsi/client"]')
      if (script) script.addEventListener('load', initGoogle)
    }
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    const { error: authError } = mode === 'signin'
      ? await signInWithEmail(email, password)
      : await signUpWithEmail(email, password)

    setLoading(false)

    if (authError) {
      setError(authError.message)
    } else if (mode === 'signup') {
      setMessage('Check your email to confirm your account, then sign in.')
    } else {
      navigate('/')
    }
  }

  return (
    <div className="home" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="wizard-card" style={{ maxWidth: '420px', width: '100%', margin: '0 auto' }}>
        <div className="logo-group" style={{ justifyContent: 'center', marginBottom: '8px' }}>
          <span className="logo-icon">📊</span>
          <h1 className="logo-text">EconSkills</h1>
        </div>
        <p style={{ textAlign: 'center', color: '#717171', marginBottom: '32px', fontSize: '0.95rem' }}>
          {mode === 'signin' ? 'Sign in to access your saved results' : 'Create an account to save your results'}
        </p>

        <div ref={googleBtnRef} style={{ width: '100%', marginBottom: '20px', minHeight: '44px' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ebebeb' }} />
          <span style={{ color: '#717171', fontSize: '0.85rem' }}>or</span>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ebebeb' }} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="data-field" style={{ marginBottom: '16px' }}>
            <label className="data-label">Email</label>
            <input
              type="email"
              className="data-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="data-field" style={{ marginBottom: '24px' }}>
            <label className="data-label">Password</label>
            <input
              type="password"
              className="data-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p style={{ color: '#FF385C', fontSize: '0.9rem', marginBottom: '16px', textAlign: 'center' }}>{error}</p>
          )}
          {message && (
            <p style={{ color: '#00a699', fontSize: '0.9rem', marginBottom: '16px', textAlign: 'center' }}>{message}</p>
          )}

          <button
            type="submit"
            className="wizard-btn primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: '#717171' }}>
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); setMessage(null) }}
            style={{ background: 'none', border: 'none', color: '#484848', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline', fontSize: '0.9rem' }}
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}
