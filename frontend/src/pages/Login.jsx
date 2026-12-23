import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, LogIn, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BorrowBoxLogo } from '../components/BrandGraphics'
import { AUTH_IMAGE } from '../utils/images'
import { getErrorMessage } from '../utils/helpers'
import './Auth.css'

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const registeredMessage = location.state?.registered
    ? 'Account created successfully! Please sign in with your credentials.'
    : ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanEmail = email.trim()
    if (!cleanEmail || !password) {
      setError('Please enter both your email and password.')
      return
    }

    setSubmitting(true)
    try {
      const profile = await login(cleanEmail, password)
      const fromPath = location.state?.from?.pathname
      const allowedUserPaths = [
        '/dashboard',
        '/browse',
        '/items',
        '/add-item',
        '/my-items',
        '/requests',
        '/my-requests',
        '/history',
        '/messages',
        '/profile',
      ]
      let isSafeUserPath = false
      if (typeof fromPath === 'string' && fromPath.startsWith('/') && !fromPath.startsWith('//')) {
        isSafeUserPath = allowedUserPaths.some(
          (base) => fromPath === base || fromPath.startsWith(`${base}/`)
        )
      }
      let isSafeAdminPath =
        typeof fromPath === 'string' &&
        (fromPath === '/admin' || fromPath.startsWith('/admin/'))

      let destination = '/dashboard'
      if (profile.role === 'admin') {
        if (isSafeAdminPath || isSafeUserPath) {
          destination = fromPath
        } else {
          destination = '/admin'
        }
      } else if (isSafeUserPath) {
        destination = fromPath
      } else {
        destination = '/dashboard'
      }
      navigate(destination, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in. Please check your credentials.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual-panel">
        <Link to="/" className="landing-brand">
          <span className="brand-mark">
            <BorrowBoxLogo size={26} />
          </span>
          <span>
            <span className="brand-name">BorrowBox</span>
            <span className="brand-tag">Share More. Own Less.</span>
          </span>
        </Link>

        <div className="auth-visual-body">
          <div className="auth-3d-wrap">
            <img src={AUTH_IMAGE} alt="3D translucent glowing glass cube representing community trust" />
          </div>
          <h2>
            Welcome back to your <span className="gradient-text">sharing community</span>
          </h2>
          <p>
            Manage your listings, approve borrowing requests, coordinate handovers,
            and chat privately with trusted members.
          </p>
        </div>

        <div className="auth-visual-footer">
          Each login starts a private, isolated session tied only to your account.
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card fade-up">
          <Link to="/" className="auth-mobile-brand">
            <span className="brand-mark">
              <BorrowBoxLogo size={24} />
            </span>
            <span className="brand-name">BorrowBox</span>
          </Link>

          <div className="auth-card-header">
            <h1>Sign In</h1>
            <p>Access your BorrowBox dashboard and community items.</p>
          </div>

          {registeredMessage && !error && (
            <div className="alert alert-success" style={{ marginBottom: 18 }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{registeredMessage}</span>
            </div>
          )}

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 18 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={submitting}
              style={{ marginTop: 6 }}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner-sm" />
                  Signing in…
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            New to BorrowBox? <Link to="/register">Create an account</Link>
          </p>

          <div style={{ textAlign: 'center' }}>
            <Link to="/" className="auth-back-home">
              <ArrowLeft size={14} />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
