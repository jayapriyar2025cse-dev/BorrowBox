import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, AlertCircle } from 'lucide-react'
import api from '../api/api'
import { EmptyBoxIllustration } from '../components/BrandGraphics'
import { getItemImage, getFallbackImage } from '../utils/images'
import {
  getErrorMessage,
  formatDate,
  getStatusBadgeClass,
} from '../utils/helpers'
import './Pages.css'

export function BorrowingHistory() {
  const [filter, setFilter] = useState('all')
  const [sent, setSent] = useState([])
  const [received, setReceived] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadHistory() {
      setLoading(true)
      setError('')
      try {
        const [sentRes, receivedRes] = await Promise.all([
          api.get('/request/sent'),
          api.get('/request/received'),
        ])
        if (!active) return
        setSent(Array.isArray(sentRes.data?.data) ? sentRes.data.data : [])
        setReceived(
          Array.isArray(receivedRes.data?.data) ? receivedRes.data.data : []
        )
      } catch (err) {
        if (!active) return
        setError(getErrorMessage(err, 'Could not load borrowing history.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    loadHistory()
    return () => {
      active = false
    }
  }, [])

  const combined = [
    ...sent.map((r) => ({ ...r, roleLabel: 'Borrowed', partner: r.lenderId?.name || 'Lender' })),
    ...received.map((r) => ({ ...r, roleLabel: 'Lent', partner: r.borrowerId?.name || 'Borrower' })),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

  const rows =
    filter === 'all'
      ? combined
      : combined.filter((r) => r.roleLabel.toLowerCase() === filter)

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>Borrowing &amp; Lending History</h2>
          <p>Complete timeline of items you have borrowed and lent through BorrowBox.</p>
        </div>

        <div className="filter-pills">
          {['all', 'borrowed', 'lent'].map((opt) => (
            <button
              key={opt}
              type="button"
              className={`filter-pill ${filter === opt ? 'active' : ''}`}
              onClick={() => setFilter(opt)}
              style={{ textTransform: 'capitalize' }}
            >
              {opt === 'all' ? 'All Records' : opt}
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
          <p>Loading history…</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <EmptyBoxIllustration />
          <h3>No history records found</h3>
          <p>
            Once you borrow or lend items, your complete transaction log will appear
            here automatically.
          </p>
          <Link to="/browse" className="btn btn-primary btn-sm">
            Browse Items
          </Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Type</th>
                <th>With</th>
                <th>Request Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((req) => {
                const item = req.itemId || {}
                const isBorrowed = req.roleLabel === 'Borrowed'
                return (
                  <tr key={`${req.roleLabel}-${req._id}`}>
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
                      <span
                        className={`badge ${isBorrowed ? 'badge-borrowed' : 'badge-category'}`}
                      >
                        {isBorrowed ? (
                          <ArrowDownLeft size={12} />
                        ) : (
                          <ArrowUpRight size={12} />
                        )}
                        {req.roleLabel}
                      </span>
                    </td>
                    <td>{req.partner}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {formatDate(req.createdAt)}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td>
                      {item._id ? (
                        <Link
                          to={`/items/${item._id}`}
                          state={{ item }}
                          className="panel-link"
                        >
                          Details
                        </Link>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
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

export default BorrowingHistory
