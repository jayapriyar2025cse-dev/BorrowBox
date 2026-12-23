import { useState, useEffect } from 'react'
import {
  ClipboardList,
  AlertCircle,
  CheckCircle2,
  Clock,
  Handshake,
  Search,
} from 'lucide-react'
import api from '../api/api'
import { CornerGeometricMark, EmptyBoxIllustration } from '../components/BrandGraphics'
import { getItemImage, getFallbackImage } from '../utils/images'
import {
  getErrorMessage,
  formatDate,
  getStatusBadgeClass,
  getInitials,
} from '../utils/helpers'
import './Pages.css'

const STATUS_FILTERS = ['All', 'Pending', 'Accepted', 'Borrowed', 'Completed', 'Rejected']

export function ManageRequests() {
  const [requests, setRequests] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadAllRequests() {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/request')
        if (!active) return
        setRequests(Array.isArray(res.data) ? res.data : [])
      } catch (err) {
        if (!active) return
        setError(getErrorMessage(err, 'Could not load requests.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    loadAllRequests()
    return () => {
      active = false
    }
  }, [])

  const pendingCount = requests.filter((r) => r.status === 'Pending').length
  const borrowedCount = requests.filter((r) => r.status === 'Borrowed').length
  const completedCount = requests.filter((r) => r.status === 'Completed').length

  const filtered = requests.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      (r.itemId?.name || '').toLowerCase().includes(q) ||
      (r.borrowerId?.name || '').toLowerCase().includes(q) ||
      (r.lenderId?.name || '').toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>Manage Requests</h2>
          <p>
            Platform-wide overview of all borrowing requests and two-person
            confirmation states.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <CornerGeometricMark />
          <div>
            <div className="stat-label">Total Requests</div>
            <div className="stat-value">{requests.length}</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(232,106,51,0.16)', color: '#f28c4b' }}>
            <ClipboardList size={21} />
          </div>
        </div>
        <div className="stat-card">
          <CornerGeometricMark />
          <div>
            <div className="stat-label">Pending Review</div>
            <div className="stat-value">{pendingCount}</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(217,155,60,0.16)', color: '#f3c677' }}>
            <Clock size={21} />
          </div>
        </div>
        <div className="stat-card">
          <CornerGeometricMark />
          <div>
            <div className="stat-label">Active Borrows</div>
            <div className="stat-value">{borrowedCount}</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(140,35,64,0.32)', color: '#f2c4cf' }}>
            <Handshake size={21} />
          </div>
        </div>
        <div className="stat-card">
          <CornerGeometricMark />
          <div>
            <div className="stat-label">Completed</div>
            <div className="stat-value">{completedCount}</div>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(78,154,111,0.18)', color: '#8ee0af' }}>
            <CheckCircle2 size={21} />
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} className="search-box-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search by item, borrower, or lender…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-pills">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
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
        <div className="loading-screen">
          <div className="spinner" />
          <p>Loading platform requests…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <EmptyBoxIllustration />
          <h3>No requests match this filter</h3>
          <p>Try clearing your search or switching status filters.</p>
          {(statusFilter !== 'All' || search) && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setStatusFilter('All')
                setSearch('')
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
                <th>Item</th>
                <th>Borrower</th>
                <th>Lender</th>
                <th>Handover</th>
                <th>Return</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((req) => {
                const item = req.itemId || {}
                return (
                  <tr key={req._id}>
                    <td>
                      <div className="table-item-cell">
                        <img
                          src={getItemImage(item)}
                          alt={item.name || 'Item'}
                          className="table-thumb"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = getFallbackImage(item.category, item._id)
                          }}
                        />
                        <strong>{item.name || 'Removed Item'}</strong>
                      </div>
                    </td>
                    <td>
                      <div className="mini-person">
                        <span className="mini-person-avatar">
                          {getInitials(req.borrowerId?.name)}
                        </span>
                        <span>{req.borrowerId?.name || 'Borrower'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="mini-person">
                        <span className="mini-person-avatar alt">
                          {getInitials(req.lenderId?.name)}
                        </span>
                        <span>{req.lenderId?.name || 'Lender'}</span>
                      </div>
                    </td>
                    <td>
                      {req.borrowerHandoverConfirmed && req.lenderHandoverConfirmed ? (
                        <span className="badge badge-completed">
                          <CheckCircle2 size={12} /> Verified
                        </span>
                      ) : (
                        <span className="badge badge-pending">
                          <Clock size={12} />{' '}
                          {req.borrowerHandoverConfirmed || req.lenderHandoverConfirmed
                            ? '1/2'
                            : '0/2'}
                        </span>
                      )}
                    </td>
                    <td>
                      {req.borrowerReturnConfirmed && req.lenderReturnConfirmed ? (
                        <span className="badge badge-completed">
                          <CheckCircle2 size={12} /> Verified
                        </span>
                      ) : (
                        <span className="badge badge-pending">
                          <Clock size={12} />{' '}
                          {req.borrowerReturnConfirmed || req.lenderReturnConfirmed
                            ? '1/2'
                            : '0/2'}
                        </span>
                      )}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(req.createdAt)}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ManageRequests
