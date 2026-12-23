import { useState, useEffect } from 'react'
import {
  Trash2,
  Shield,
  ShieldPlus,
  Users,
  UserCheck,
  AlertCircle,
  Search,
  Crown,
} from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { Modal } from '../components/Modal'
import { CornerGeometricMark, EmptyBoxIllustration } from '../components/BrandGraphics'
import { getErrorMessage, formatDate, getInitials } from '../utils/helpers'
import './Pages.css'

export function ManageUsers({ onNotify }) {
  const { user: currentUser, isAdmin } = useAuth()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Delete state
  const [targetUser, setTargetUser] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Promote to Admin state
  const [promoteTarget, setPromoteTarget] = useState(null)
  const [promoting, setPromoting] = useState(false)

  const loadUsers = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/users')
      setUsers(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load registered users.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const totalCount = users.length
  const adminCount = users.filter((u) => u.role === 'admin').length
  const memberCount = totalCount - adminCount

  const filtered = users.filter((u) => {
    const matchesRole =
      roleFilter === 'All' ||
      (roleFilter === 'Admins' && u.role === 'admin') ||
      (roleFilter === 'Members' && u.role !== 'admin')
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q)
    return matchesRole && matchesSearch
  })

  const handleDelete = async () => {
    if (!targetUser) return
    setDeleting(true)
    try {
      await api.delete(`/admin/users/${targetUser._id}`)
      setUsers((prev) => prev.filter((u) => u._id !== targetUser._id))
      if (onNotify) {
        onNotify({
          type: 'success',
          message: `User "${targetUser.name}" and their listed items were removed.`,
        })
      }
      setTargetUser(null)
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not delete user.'),
        })
      }
    } finally {
      setDeleting(false)
    }
  }

  const handlePromote = async () => {
    if (!promoteTarget || !isAdmin) return
    setPromoting(true)
    try {
      const res = await api.patch(`/admin/users/${promoteTarget._id}/role`)
      setUsers((prev) =>
        prev.map((u) =>
          u._id === promoteTarget._id ? { ...u, role: 'admin' } : u
        )
      )
      if (onNotify) {
        onNotify({
          type: 'success',
          message:
            res.data?.message ||
            `${promoteTarget.name} has been promoted to Admin.`,
        })
      }
      setPromoteTarget(null)
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not promote user to Admin.'),
        })
      }
    } finally {
      setPromoting(false)
    }
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>Manage Users</h2>
          <p>
            Review registered members, promote trusted users to Admin, or remove
            accounts when necessary.
          </p>
        </div>
      </div>

      <div className="stats-grid stats-grid-3">
        <div className="stat-card">
          <CornerGeometricMark />
          <div>
            <div className="stat-label">Total Accounts</div>
            <div className="stat-value">{totalCount}</div>
            <div className="stat-sub">Registered on BorrowBox</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(232,106,51,0.16)', color: '#f28c4b' }}>
            <Users size={22} />
          </div>
        </div>
        <div className="stat-card">
          <CornerGeometricMark />
          <div>
            <div className="stat-label">Community Members</div>
            <div className="stat-value">{memberCount}</div>
            <div className="stat-sub">Eligible for promotion</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(217,155,60,0.16)', color: '#f3c677' }}>
            <UserCheck size={22} />
          </div>
        </div>
        <div className="stat-card">
          <CornerGeometricMark />
          <div>
            <div className="stat-label">Administrators</div>
            <div className="stat-value">{adminCount}</div>
            <div className="stat-sub">Protected admin accounts</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(140,35,64,0.34)', color: '#f2c4cf' }}>
            <Crown size={22} />
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} className="search-box-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search users by name, email, or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter users by role">
          {['All', 'Members', 'Admins'].map((role) => (
            <button
              key={role}
              type="button"
              className={`filter-pill ${roleFilter === role ? 'active' : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 22 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="table-wrap" style={{ padding: 24 }}>
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 0',
                borderBottom: n < 4 ? '1px solid var(--border)' : 'none',
              }}
            >
              <div className="skeleton" style={{ width: 38, height: 38, borderRadius: 12 }} />
              <div className="skeleton" style={{ height: 16, flex: 1 }} />
              <div className="skeleton" style={{ height: 16, width: 120 }} />
              <div className="skeleton" style={{ height: 28, width: 90, borderRadius: 99 }} />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <EmptyBoxIllustration />
          <h3>No matching users found</h3>
          <p>Try a different search query or switch the role filter.</p>
          {(search || roleFilter !== 'All') && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearch('')
                setRoleFilter('All')
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => {
                const isSelf = member._id === currentUser?._id
                const isMemberAdmin = member.role === 'admin'

                return (
                  <tr key={member._id}>
                    <td>
                      <div className="table-user-cell">
                        <span
                          className={`table-avatar ${
                            isMemberAdmin ? 'table-avatar-admin' : ''
                          }`}
                        >
                          {getInitials(member.name)}
                        </span>
                        <div>
                          <div className="table-primary-text">
                            {member.name}{' '}
                            {isSelf && <span className="you-tag">You</span>}
                          </div>
                          <div className="table-secondary-text">
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {member.phone || '—'}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          isMemberAdmin ? 'badge-admin' : 'badge-category'
                        }`}
                      >
                        {isMemberAdmin && <Shield size={12} />}
                        {isMemberAdmin ? 'Admin' : 'Member'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(member.createdAt)}
                    </td>
                    <td>
                      <div className="table-actions">
                        {isMemberAdmin ? (
                          <span className="protected-label">
                            <Shield size={13} />
                            Protected
                          </span>
                        ) : (
                          <>
                            {isAdmin && (
                              <button
                                type="button"
                                className="btn btn-promote btn-sm"
                                onClick={() => setPromoteTarget(member)}
                              >
                                <ShieldPlus size={14} />
                                Promote to Admin
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setTargetUser(member)}
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Promote to Admin Confirmation Modal */}
      <Modal
        isOpen={Boolean(promoteTarget)}
        title="Promote User to Admin"
        onClose={() => !promoting && setPromoteTarget(null)}
        maxWidth={470}
      >
        <div className="modal-user-preview">
          <div className="user-avatar">{getInitials(promoteTarget?.name)}</div>
          <div>
            <strong>{promoteTarget?.name}</strong>
            <span>{promoteTarget?.email}</span>
          </div>
        </div>

        <p style={{ color: 'var(--beige)', fontSize: '0.94rem', marginBottom: 14, lineHeight: 1.65 }}>
          Promoting this account grants full{' '}
          <strong style={{ color: 'var(--cream)' }}>Administrator</strong>{' '}
          access on BorrowBox, including managing users, promoting others, and
          reviewing all platform requests.
        </p>

        <div className="alert alert-info" style={{ marginBottom: 22 }}>
          <Shield size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            Admins can still borrow and lend items normally. Admin accounts are
            protected from deletion in this panel.
          </span>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={promoting}
            onClick={() => setPromoteTarget(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={promoting}
            onClick={handlePromote}
          >
            {promoting ? (
              <>
                <span className="spinner spinner-sm" />
                Promoting…
              </>
            ) : (
              <>
                <ShieldPlus size={16} />
                Confirm Promotion
              </>
            )}
          </button>
        </div>
      </Modal>

      {/* Delete User Confirmation Modal */}
      <Modal
        isOpen={Boolean(targetUser)}
        title="Delete User Account"
        onClose={() => !deleting && setTargetUser(null)}
        maxWidth={460}
      >
        <div className="modal-user-preview">
          <div className="user-avatar">{getInitials(targetUser?.name)}</div>
          <div>
            <strong>{targetUser?.name}</strong>
            <span>{targetUser?.email}</span>
          </div>
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: 22, lineHeight: 1.65 }}>
          Are you sure you want to permanently remove this account? This will
          also delete all items listed by{' '}
          <strong style={{ color: 'var(--cream)' }}>{targetUser?.name}</strong>.
        </p>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={deleting}
            onClick={() => setTargetUser(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting ? 'Deleting…' : 'Delete User'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

export default ManageUsers
