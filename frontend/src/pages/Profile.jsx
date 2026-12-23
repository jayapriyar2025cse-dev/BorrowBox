import { useState, useEffect } from 'react'
import { Save, User, Shield, CheckCircle2, AlertCircle, Package } from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { CornerGeometricMark } from '../components/BrandGraphics'
import {
  SpinningScore3D,
  Heart3D,
  BadgeGrid,
  MilestoneProgress,
} from '../components/Rewards'
import { formatDate, getErrorMessage, getInitials } from '../utils/helpers'
import './Pages.css'

export function Profile() {
  const { user, updateUserState, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    name: '',
    phone: '',
    bio: '',
  })
  const [itemsCount, setItemsCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        bio: user.bio || '',
      })
    }
  }, [user])

  useEffect(() => {
    let active = true
    async function loadContributionData() {
      try {
        const res = await api.get('/myitems', { params: { t: Date.now() } })
        if (!active) return
        setItemsCount(Array.isArray(res.data) ? res.data.length : 0)
        if (refreshProfile) {
          refreshProfile()
        }
      } catch {
        // Leave count at 0 if unavailable
      }
    }
    loadContributionData()
    return () => {
      active = false
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const name = form.name.trim()
    const phone = form.phone.trim()

    if (name.length < 3) {
      setError('Name must be at least 3 characters long.')
      return
    }
    if (!/^\d{10}$/.test(phone)) {
      setError('Phone number must be exactly 10 digits.')
      return
    }

    setSaving(true)
    try {
      const response = await api.put('/profile', {
        name,
        phone,
        bio: form.bio.trim(),
      })
      if (response.data && response.data._id) {
        updateUserState(response.data)
      }
      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update your profile.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>My Profile</h2>
          <p>View your account details and keep your community profile up to date.</p>
        </div>
      </div>

      <div className="form-layout">
        <div className="panel">
          <div className="panel-header">
            <h3>Edit Profile Information</h3>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 18 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success" style={{ marginBottom: 18 }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="profile-name" className="form-label">
                Full Name
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                className="form-control"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="profile-email" className="form-label">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-control"
                  value={user?.email || ''}
                  disabled
                  style={{ opacity: 0.7, cursor: 'not-allowed' }}
                />
                <span className="form-hint">Email cannot be changed.</span>
              </div>

              <div className="form-group">
                <label htmlFor="profile-phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  maxLength={10}
                  className="form-control"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="profile-bio" className="form-label">
                Bio
              </label>
              <textarea
                id="profile-bio"
                name="bio"
                className="form-control"
                placeholder="Share a short note about yourself with the BorrowBox community…"
                value={form.bio}
                onChange={handleChange}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner spinner-sm" />
                    Saving Changes…
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="panel profile-hero-card">
          <CornerGeometricMark />
          <div className="profile-avatar-lg">{getInitials(user?.name)}</div>
          <h3>{user?.name || 'Member'}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {user?.email}
          </p>
          <span
            className={`badge ${
              user?.role === 'admin' ? 'badge-admin' : 'badge-category'
            }`}
            style={{ textTransform: 'capitalize' }}
          >
            {user?.role === 'admin' ? <Shield size={12} /> : <User size={12} />}
            {user?.role === 'admin' ? 'Administrator' : 'Community Member'}
          </span>

          <div className="profile-meta-list">
            <div className="profile-meta-row">
              <span>Phone</span>
              <strong>{user?.phone || '—'}</strong>
            </div>
            <div className="profile-meta-row">
              <span>Member Since</span>
              <strong>{formatDate(user?.createdAt)}</strong>
            </div>
            <div className="profile-meta-row">
              <span>Last Updated</span>
              <strong>{formatDate(user?.updatedAt)}</strong>
            </div>
          </div>

          <div className="profile-capabilities">
            <div className="profile-cap-item">
              <CheckCircle2 size={14} color="#5cb382" />
              <span>Borrow &amp; lend community items</span>
            </div>
            <div className="profile-cap-item">
              <CheckCircle2 size={14} color="#5cb382" />
              <span>Handover &amp; return verification + chat</span>
            </div>
            {user?.role === 'admin' && (
              <div className="profile-cap-item">
                <Shield size={14} color="#f3c677" />
                <span>Admin Console &amp; user role management</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Community Contribution & 3D Achievement Badges Section */}
      {(() => {
        let likes = user?.contributionLikes || 0
        let score = user?.contributionScore || 0
        let shares = user?.successfulShares || 0
        let badges = Array.isArray(user?.badges) ? user.badges : []
        return (
          <section className="contribution-panel" style={{ marginTop: 28, marginBottom: 0 }}>
            <CornerGeometricMark />
            <div className="panel-header" style={{ marginBottom: 22 }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', marginBottom: 4 }}>
                  Community Contribution
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Your impact on BorrowBox — Contribution Likes are earned automatically when both parties confirm a completed return (separate from public likes on individual items).
                </p>
              </div>
              <span className="badge badge-admin">{badges.length} / 5 Badges</span>
            </div>

            <div className="profile-contrib-top">
              <SpinningScore3D score={score} />
              <Heart3D likes={likes} />
              <div className="contribution-details">
                <div className="contribution-meta-chips">
                  <div className="contribution-chip">
                    <CheckCircle2 size={16} color="#5cb382" />
                    <span>
                      <strong>{shares}</strong> Successful {shares === 1 ? 'Share' : 'Shares'}
                    </span>
                  </div>
                  <div className="contribution-chip">
                    <Package size={16} color="#f28c4b" />
                    <span>
                      <strong>{itemsCount}</strong> Items Listed
                    </span>
                  </div>
                </div>
                <MilestoneProgress shares={shares} />
              </div>
            </div>

            <div style={{ marginTop: 8 }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: 14, color: 'var(--beige)' }}>
                Achievement Badges
              </h4>
              <BadgeGrid earnedBadges={badges} />
            </div>
          </section>
        )
      })()}
    </div>
  )
}

export default Profile
