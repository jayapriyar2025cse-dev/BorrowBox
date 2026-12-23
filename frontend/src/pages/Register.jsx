import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, UserPlus, AlertCircle } from 'lucide-react'
import api from '../api/api'
import { BorrowBoxLogo } from '../components/BrandGraphics'
import { AUTH_IMAGE } from '../utils/images'
import { getErrorMessage } from '../utils/helpers'
import './Auth.css'

export function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    bio: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const name = form.name.trim()
    const email = form.email.trim()
    const phone = form.phone.trim()

    if (name.length < 3) {
      return 'Name must be at least 3 characters long.'
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return 'Please enter a valid email address.'
    }
    if (form.password.length < 8) {
      return 'Password must be at least 8 characters long.'
    }
    if (!/^\d{10}$/.test(phone)) {
      return 'Phone number must be exactly 10 digits.'
    }
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)
    try {
      // Backend userSchema requires: name, email, password, role, phone (and optional bio)
      await api.post('/register', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: 'user',
        phone: form.phone.trim(),
        bio: form.bio.trim(),
      })

      // Never auto-login after registration; redirect to Login Page
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Registration failed. This email may already be registered or the input is invalid.'
        )
      )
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
            Share more with <span className="gradient-text">zero rental fees</span>
          </h2>
          <p>
            One free account lets you both lend unused items and borrow what you
            need from neighbors and peers.
          </p>
        </div>

        <div className="auth-visual-footer">
          After registering, sign in on the Login page to start your private session.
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
            <h1>Create Account</h1>
            <p>Join BorrowBox and start sharing with your community.</p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 18 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                Full Name
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className="form-control"
                placeholder="At least 3 characters"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Email Address
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-row-2">
              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password
                </label>
                <div className="password-wrap">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    placeholder="Min 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  placeholder="10-digit number"
                  maxLength={10}
                  value={form.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-bio" className="form-label">
                Short Bio <span style={{ color: '#64748b' }}>(Optional)</span>
              </label>
              <textarea
                id="reg-bio"
                name="bio"
                className="form-control"
                placeholder="Tell neighbors a bit about yourself or what you love to share…"
                value={form.bio}
                onChange={handleChange}
                style={{ minHeight: 82 }}
              />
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
                  Creating account…
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Free Account
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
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

export default Register
