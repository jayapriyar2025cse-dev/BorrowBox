import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  ClipboardList,
  Handshake,
  CheckCircle2,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  Search,
  PlusCircle,
} from 'lucide-react'
import api from '../api/api'
import { CornerGeometricMark } from '../components/BrandGraphics'
import { getErrorMessage, formatDate, getStatusBadgeClass } from '../utils/helpers'
import './Pages.css'

const REQUEST_STATUSES = [
  { key: 'Pending', color: '#d99b3c' },
  { key: 'Accepted', color: '#8ee0af' },
  { key: 'Borrowed', color: '#e86a33' },
  { key: 'Completed', color: '#5cb382' },
  { key: 'Rejected', color: '#e25c5c' },
]

export function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadAdminData() {
      setLoading(true)
      setError('')
      try {
        const [usersRes, requestsRes] = await Promise.all([
          api.get('/users'),
          api.get('/request'),
        ])
        if (!active) return
        setUsers(Array.isArray(usersRes.data) ? usersRes.data : [])
        setRequests(Array.isArray(requestsRes.data) ? requestsRes.data : [])
      } catch (err) {
        if (!active) return
        setError(getErrorMessage(err, 'Could not load admin dashboard data.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    loadAdminData()
    return () => {
      active = false
    }
  }, [])

  const borrowedCount = requests.filter((r) => r.status === 'Borrowed').length
  const completedCount = requests.filter((r) => r.status === 'Completed').length
  const adminCount = users.filter((u) => u.role === 'admin').length
  const memberCount = users.length - adminCount

  const statusBreakdown = REQUEST_STATUSES.map((meta) => ({
    ...meta,
    count: requests.filter((r) => r.status === meta.key).length,
  }))

  const recentUsers = [...users]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5)

  const recentRequests = [...requests]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5)

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading admin overview…</p>
      </div>
    )
  }

  return (
    <div className="fade-up">
      <div className="welcome-banner">
        <CornerGeometricMark />
        <div>
          <h2>
            BorrowBox <span className="gradient-text">Admin Console</span>
          </h2>
          <p>
            Monitor registered community members, oversee borrowing requests, and
            participate in borrowing or lending with your same account.
          </p>
        </div>
        <div className="welcome-actions">
          <Link to="/browse" className="btn btn-secondary">
            <Search size={17} />
            Browse Items
          </Link>
          <Link to="/add-item" className="btn btn-secondary">
            <PlusCircle size={17} />
            List Item
          </Link>
          <Link to="/admin/users" className="btn btn-primary">
            <ShieldCheck size={17} />
            Manage Users
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 22 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Registered Users</div>
            <div className="stat-value">{users.length}</div>
            <div className="stat-sub">{memberCount} members • {adminCount} admin</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(232,106,51,0.16)', color: '#f28c4b' }}>
            <Users size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Requests</div>
            <div className="stat-value">{requests.length}</div>
            <div className="stat-sub">Platform-wide activity</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(140,35,64,0.3)', color: '#f2c4cf' }}>
            <ClipboardList size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Currently Borrowed</div>
            <div className="stat-value">{borrowedCount}</div>
            <div className="stat-sub">Active handovers</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(217,155,60,0.16)', color: '#f3c677' }}>
            <Handshake size={22} />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Completed Shares</div>
            <div className="stat-value">{completedCount}</div>
            <div className="stat-sub">Returned &amp; verified</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(78,154,111,0.18)', color: '#8ee0af' }}>
            <CheckCircle2 size={22} />
          </div>
        </div>
      </div>

      {/* Live Platform Breakdown */}
      <div className="insights-strip">
        <section className="panel">
          <CornerGeometricMark />
          <div className="panel-header">
            <h3>Platform Request Pipeline</h3>
            <span className="badge badge-category">{requests.length} Total</span>
          </div>
          <div className="summary-bar-stack">
            {requests.length > 0 ? (
              statusBreakdown.map((seg) =>
                seg.count > 0 ? (
                  <div
                    key={seg.key}
                    className="summary-bar-seg"
                    title={`${seg.key}: ${seg.count}`}
                    style={{
                      width: `${(seg.count / requests.length) * 100}%`,
                      background: seg.color,
                    }}
                  />
                ) : null
              )
            ) : (
              <div style={{ width: '100%', background: 'rgba(229,215,197,0.08)' }} />
            )}
          </div>
          <div className="legend-grid">
            {statusBreakdown.map((seg) => (
              <div key={seg.key} className="legend-item">
                <span className="legend-left">
                  <span className="legend-dot" style={{ background: seg.color }} />
                  {seg.key}
                </span>
                <strong style={{ color: 'var(--cream)' }}>{seg.count}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <CornerGeometricMark />
          <div className="panel-header">
            <h3>Member Roles</h3>
            <span className="badge badge-pink">{users.length} Accounts</span>
          </div>
          <div className="breakdown-list">
            <div className="breakdown-row">
              <div className="breakdown-top">
                <span className="breakdown-label">Community Members</span>
                <span className="breakdown-count">{memberCount}</span>
              </div>
              <div className="breakdown-track">
                <div
                  className="breakdown-fill"
                  style={{
                    width: `${users.length ? (memberCount / users.length) * 100 : 0}%`,
                    background: 'linear-gradient(90deg, #e86a33, #f28c4b)',
                  }}
                />
              </div>
            </div>
            <div className="breakdown-row">
              <div className="breakdown-top">
                <span className="breakdown-label">Administrators</span>
                <span className="breakdown-count">{adminCount}</span>
              </div>
              <div className="breakdown-track">
                <div
                  className="breakdown-fill"
                  style={{
                    width: `${users.length ? (adminCount / users.length) * 100 : 0}%`,
                    background: 'linear-gradient(90deg, #8c2340, #c94c6b)',
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-header">
            <h3>Recent Requests</h3>
            <Link to="/admin/requests" className="panel-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              No requests recorded yet.
            </p>
          ) : (
            <div className="mini-list">
              {recentRequests.map((req) => (
                <div key={req._id} className="mini-row">
                  <div className="mini-info">
                    <div className="mini-title">
                      {req.itemId?.name || 'Removed Item'}
                    </div>
                    <div className="mini-sub">
                      {req.borrowerId?.name || 'Borrower'} →{' '}
                      {req.lenderId?.name || 'Lender'} • {formatDate(req.createdAt)}
                    </div>
                  </div>
                  <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3>Recent Users</h3>
            <Link to="/admin/users" className="panel-link">
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          {recentUsers.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              No users found.
            </p>
          ) : (
            <div className="mini-list">
              {recentUsers.map((member) => (
                <div key={member._id} className="mini-row">
                  <div className="mini-info">
                    <div className="mini-title">{member.name}</div>
                    <div className="mini-sub">{member.email}</div>
                  </div>
                  <span
                    className={`badge ${
                      member.role === 'admin' ? 'badge-pink' : 'badge-category'
                    }`}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminDashboard
