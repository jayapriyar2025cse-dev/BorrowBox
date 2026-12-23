import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  ArrowUpRight,
  Handshake,
  RotateCcw,
  AlertCircle,
  Inbox,
  Send,
} from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { EmptyBoxIllustration } from '../components/BrandGraphics'
import { getItemImage, getFallbackImage } from '../utils/images'
import {
  getErrorMessage,
  formatDate,
  getStatusBadgeClass,
} from '../utils/helpers'
import './Pages.css'

export function MyRequests({ onNotify }) {
  const { refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('received')
  const [sentRequests, setSentRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const loadRequests = async () => {
    setLoading(true)
    setError('')
    try {
      const [sentRes, receivedRes] = await Promise.all([
        api.get('/request/sent'),
        api.get('/request/received'),
      ])
      setSentRequests(Array.isArray(sentRes.data?.data) ? sentRes.data.data : [])
      setReceivedRequests(
        Array.isArray(receivedRes.data?.data) ? receivedRes.data.data : []
      )
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load borrowing requests.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleStatusUpdate = async (reqId, status) => {
    setBusyId(`${reqId}-${status}`)
    try {
      await api.patch(`/request/${reqId}/status`, { status })
      if (onNotify) {
        onNotify({
          type: 'success',
          message: `Request ${status.toLowerCase()} successfully.`,
        })
      }
      await loadRequests()
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not update request status.'),
        })
      }
    } finally {
      setBusyId(null)
    }
  }

  const handleHandover = async (reqId) => {
    setBusyId(`${reqId}-handover`)
    try {
      await api.put(`/request/${reqId}/handover`)
      if (onNotify) {
        onNotify({
          type: 'success',
          message: 'Handover confirmed!',
        })
      }
      await loadRequests()
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not confirm handover.'),
        })
      }
    } finally {
      setBusyId(null)
    }
  }

  const handleReturn = async (reqId) => {
    setBusyId(`${reqId}-return`)
    try {
      const res = await api.put(`/request/${reqId}/return`)
      const awarded = res.data?.rewardAwarded
      const newBadges = Array.isArray(res.data?.newBadges) ? res.data.newBadges : []
      if (onNotify) {
        if (awarded && newBadges.length > 0) {
          onNotify({
            type: 'success',
            message: `Return completed! Lender earned +1 like, +10 pts & unlocked: ${newBadges.join(', ')}!`,
          })
        } else if (awarded) {
          onNotify({
            type: 'success',
            message: 'Return completed! Item is Available again & lender earned +1 like and +10 points!',
          })
        } else {
          onNotify({
            type: 'success',
            message: 'Return confirmed! Waiting for the other person to confirm.',
          })
        }
      }
      await loadRequests()
      if (awarded && refreshProfile) {
        await refreshProfile()
      }
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not confirm return.'),
        })
      }
    } finally {
      setBusyId(null)
    }
  }

  const list = activeTab === 'received' ? receivedRequests : sentRequests

  const getHandoverText = (req) => {
    if (req.borrowerHandoverConfirmed && req.lenderHandoverConfirmed) {
      return 'Both parties confirmed handover — Item is Borrowed.'
    }
    if (req.borrowerHandoverConfirmed && !req.lenderHandoverConfirmed) {
      return 'Borrower confirmed. Waiting for lender handover confirmation.'
    }
    if (!req.borrowerHandoverConfirmed && req.lenderHandoverConfirmed) {
      return 'Lender confirmed. Waiting for borrower handover confirmation.'
    }
    return 'Waiting for both borrower and lender to confirm handover.'
  }

  const getReturnText = (req) => {
    if (req.borrowerReturnConfirmed && req.lenderReturnConfirmed) {
      return 'Both parties confirmed return — Completed and item is Available again.'
    }
    if (req.borrowerReturnConfirmed && !req.lenderReturnConfirmed) {
      return 'Borrower confirmed return. Waiting for lender confirmation.'
    }
    if (!req.borrowerReturnConfirmed && req.lenderReturnConfirmed) {
      return 'Lender confirmed return. Waiting for borrower confirmation.'
    }
    return 'Currently Borrowed. Confirm return once the item is handed back.'
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>My Requests</h2>
          <p>
            Manage incoming and outgoing borrowing requests, two-person handovers,
            and returns.
          </p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'received'}
          className={`tab-btn ${activeTab === 'received' ? 'active' : ''}`}
          onClick={() => setActiveTab('received')}
        >
          <Inbox size={16} />
          Received Requests
          <span className="tab-count">{receivedRequests.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'sent'}
          className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`}
          onClick={() => setActiveTab('sent')}
        >
          <Send size={16} />
          Sent Requests
          <span className="tab-count">{sentRequests.length}</span>
        </button>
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
          <p>Loading requests…</p>
        </div>
      ) : list.length === 0 ? (
        <div className="empty-state">
          <EmptyBoxIllustration />
          <h3>
            {activeTab === 'received'
              ? 'No received requests yet'
              : 'No sent requests yet'}
          </h3>
          <p>
            {activeTab === 'received'
              ? 'When someone requests to borrow one of your listed items, it will appear here.'
              : 'Browse available items to send your first borrowing request.'}
          </p>
          <Link
            to={activeTab === 'received' ? '/add-item' : '/browse'}
            className="btn btn-primary btn-sm"
          >
            {activeTab === 'received' ? 'List an Item' : 'Browse Items'}
          </Link>
        </div>
      ) : (
        <div className="requests-list">
          {list.map((req) => {
            const item = req.itemId || {}
            const isLender = activeTab === 'received'
            const otherPartyName = isLender
              ? req.borrowerId?.name || 'Borrower'
              : req.lenderId?.name || 'Lender'

            const userHandoverDone = isLender
              ? req.lenderHandoverConfirmed
              : req.borrowerHandoverConfirmed
            const userReturnDone = isLender
              ? req.lenderReturnConfirmed
              : req.borrowerReturnConfirmed

            const canChat =
              req.status === 'Accepted' ||
              req.status === 'Borrowed' ||
              req.status === 'Completed'

            return (
              <article key={req._id} className="request-card">
                <div className="request-top">
                  <img
                    src={getItemImage(item)}
                    alt={item.name || 'Requested item'}
                    className="request-thumb"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = getFallbackImage(item.category, item._id)
                    }}
                  />
                  <div className="request-main">
                    <div className="request-title-row">
                      <h3>{item.name || 'Item no longer available'}</h3>
                      <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                        {req.status}
                      </span>
                    </div>
                    <div className="request-meta">
                      <span>
                        {isLender ? 'Requested by' : 'Lender'}:{' '}
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {otherPartyName}
                        </strong>
                      </span>
                      <span>Date: {formatDate(req.createdAt)}</span>
                      {item._id && (
                        <Link
                          to={`/items/${item._id}`}
                          state={{ item }}
                          style={{
                            color: 'var(--orange-bright)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                          }}
                        >
                          View Item <ArrowUpRight size={14} />
                        </Link>
                      )}
                    </div>
                    {req.message && (
                      <div className="request-note">&ldquo;{req.message}&rdquo;</div>
                    )}
                  </div>
                </div>

                {/* Visual 4-Stage Request Lifecycle Timeline */}
                {req.status !== 'Rejected' && (() => {
                  const stages = ['Pending', 'Accepted', 'Borrowed', 'Completed']
                  const labels = ['Requested', 'Accepted', 'Borrowed', 'Completed']
                  const currentIdx = stages.indexOf(req.status)
                  return (
                    <div className="lifecycle-track" aria-label="Request progress timeline">
                      {labels.map((label, idx) => {
                        const isDone = idx < currentIdx || req.status === 'Completed'
                        const isActive = idx === currentIdx && req.status !== 'Completed'
                        return (
                          <div
                            key={label}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              flex: idx < labels.length - 1 ? 1 : 'none',
                            }}
                          >
                            <div
                              className={`lifecycle-step ${isDone ? 'done' : ''} ${
                                isActive ? 'active' : ''
                              }`}
                            >
                              <span className="lifecycle-dot">
                                {isDone ? <CheckCircle2 size={12} /> : idx + 1}
                              </span>
                              <span>{label}</span>
                            </div>
                            {idx < labels.length - 1 && (
                              <span
                                className={`lifecycle-line ${idx < currentIdx ? 'done' : ''}`}
                              />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}

                {/* Handover Progress (Accepted) */}
                {req.status === 'Accepted' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="request-status-line">
                      <Handshake size={16} color="#f28c4b" />
                      <span>{getHandoverText(req)}</span>
                    </div>
                    <div className="confirm-grid">
                      <div className={`confirm-box ${req.borrowerHandoverConfirmed ? 'done' : ''}`}>
                        <span>Borrower Handover</span>
                        {req.borrowerHandoverConfirmed ? (
                          <span className="badge badge-completed">
                            <CheckCircle2 size={12} /> Confirmed
                          </span>
                        ) : (
                          <span className="badge badge-pending">
                            <Clock size={12} /> Pending
                          </span>
                        )}
                      </div>
                      <div className={`confirm-box ${req.lenderHandoverConfirmed ? 'done' : ''}`}>
                        <span>Lender Handover</span>
                        {req.lenderHandoverConfirmed ? (
                          <span className="badge badge-completed">
                            <CheckCircle2 size={12} /> Confirmed
                          </span>
                        ) : (
                          <span className="badge badge-pending">
                            <Clock size={12} /> Pending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Return Progress (Borrowed) */}
                {req.status === 'Borrowed' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="request-status-line">
                      <RotateCcw size={16} color="#d99b3c" />
                      <span>{getReturnText(req)}</span>
                    </div>
                    <div className="confirm-grid">
                      <div className={`confirm-box ${req.borrowerReturnConfirmed ? 'done' : ''}`}>
                        <span>Borrower Return</span>
                        {req.borrowerReturnConfirmed ? (
                          <span className="badge badge-completed">
                            <CheckCircle2 size={12} /> Confirmed
                          </span>
                        ) : (
                          <span className="badge badge-pending">
                            <Clock size={12} /> Pending
                          </span>
                        )}
                      </div>
                      <div className={`confirm-box ${req.lenderReturnConfirmed ? 'done' : ''}`}>
                        <span>Lender Return</span>
                        {req.lenderReturnConfirmed ? (
                          <span className="badge badge-completed">
                            <CheckCircle2 size={12} /> Confirmed
                          </span>
                        ) : (
                          <span className="badge badge-pending">
                            <Clock size={12} /> Pending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {req.status === 'Completed' && (
                  <div className="request-status-line" style={{ color: '#4ade80' }}>
                    <CheckCircle2 size={16} />
                    <span>Completed — item has been safely returned and marked Available.</span>
                  </div>
                )}

                <div className="request-actions">
                  {/* Only lender can accept/reject pending requests */}
                  {isLender && req.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        disabled={Boolean(busyId)}
                        onClick={() => handleStatusUpdate(req._id, 'Accepted')}
                      >
                        <CheckCircle2 size={15} />
                        {busyId === `${req._id}-Accepted` ? 'Accepting…' : 'Accept Request'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={Boolean(busyId)}
                        onClick={() => handleStatusUpdate(req._id, 'Rejected')}
                      >
                        <XCircle size={15} />
                        {busyId === `${req._id}-Rejected` ? 'Rejecting…' : 'Reject'}
                      </button>
                    </>
                  )}

                  {!isLender && req.status === 'Pending' && (
                    <span className="request-status-line">
                      <Clock size={15} color="#fbbf24" />
                      Waiting for {otherPartyName} to accept or reject.
                    </span>
                  )}

                  {/* Handover confirmation */}
                  {req.status === 'Accepted' && !userHandoverDone && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={Boolean(busyId)}
                      onClick={() => handleHandover(req._id)}
                    >
                      <Handshake size={15} />
                      {busyId === `${req._id}-handover`
                        ? 'Confirming…'
                        : 'Confirm Handover'}
                    </button>
                  )}

                  {/* Return confirmation */}
                  {req.status === 'Borrowed' && !userReturnDone && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={Boolean(busyId)}
                      onClick={() => handleReturn(req._id)}
                    >
                      <RotateCcw size={15} />
                      {busyId === `${req._id}-return`
                        ? 'Confirming…'
                        : 'Confirm Return'}
                    </button>
                  )}

                  {/* Private request chat link */}
                  {canChat && (
                    <Link
                      to={`/messages/${req._id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      <MessageSquare size={15} />
                      {req.status === 'Completed' ? 'View Chat History' : 'Open Chat'}
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyRequests
