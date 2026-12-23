import { useState, useEffect } from 'react'
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  User,
  Heart,
} from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { getItemImage, getFallbackImage, getCategoryLabel } from '../utils/images'
import {
  getErrorMessage,
  formatDate,
  getStatusBadgeClass,
  getConditionBadgeClass,
  getId,
} from '../utils/helpers'
import './Pages.css'

export function ItemDetails({ onNotify }) {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [item, setItem] = useState(location.state?.item || null)
  const [loading, setLoading] = useState(!location.state?.item)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [liking, setLiking] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [requestSuccess, setRequestSuccess] = useState('')

  useEffect(() => {
    let active = true
    async function loadItem() {
      setError('')
      try {
        // Matches exact backend route in routes/itemRoutes.js: router.get('/items:id', ...)
        const res = await api.get(`/items${id}`, { params: { t: Date.now() } })
        if (!active) return
        if (res.data && res.data._id) {
          setItem(res.data)
          setLoading(false)
          return
        }
      } catch {
        // Fallback: search available items and user's own items if state wasn't passed
        try {
          const [allRes, mineRes] = await Promise.all([
            api.get('/items', { params: { t: Date.now() } }),
            api.get('/myitems', { params: { t: Date.now() } }),
          ])
          if (!active) return
          const pool = [
            ...(Array.isArray(allRes.data) ? allRes.data : []),
            ...(Array.isArray(mineRes.data) ? mineRes.data : []),
          ]
          const found = pool.find((entry) => entry._id === id)
          if (found) {
            setItem(found)
          } else if (!location.state?.item) {
            setError('Item not found or no longer available.')
          }
        } catch (err) {
          if (!active) return
          if (!location.state?.item) {
            setError(getErrorMessage(err, 'Could not load item details.'))
          }
        } finally {
          if (active) setLoading(false)
        }
        return
      }
      if (active) setLoading(false)
    }

    loadItem()
    return () => {
      active = false
    }
  }, [id, location.state])

  const isOwner = item ? getId(item.owner) === user?._id : false
  const ownerLabel = isOwner
    ? `${user?.name} (You)`
    : typeof item?.owner === 'object' && item?.owner?.name
    ? item.owner.name
    : `Community Member (${String(getId(item?.owner)).slice(-6) || 'Verified'})`

  const likesArray = Array.isArray(item?.likes) ? item.likes : []
  const likesCount = likesArray.length
  const isLiked = Boolean(
    user?._id &&
      likesArray.some((likeId) => String(likeId?._id || likeId) === String(user._id))
  )

  const handleToggleLike = async () => {
    if (!item || liking) return
    setLiking(true)
    try {
      const res = await api.put(`/items/${item._id}/like`)
      if (res.data?.data) {
        setItem(res.data.data)
      }
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not update item like.'),
        })
      }
    } finally {
      setLiking(false)
    }
  }

  const handleRequestSubmit = async (e) => {
    e.preventDefault()
    if (!item) return
    setRequestError('')
    setRequestSuccess('')
    setSending(true)
    try {
      await api.post('/request', {
        itemId: item._id,
        message: message.trim(),
      })
      setMessage('')
      setRequestSuccess('Borrowing request sent! Track its status in My Requests.')
      if (onNotify) {
        onNotify({
          type: 'success',
          message: `Borrowing request sent for "${item.name}"!`,
        })
      }
    } catch (err) {
      setRequestError(getErrorMessage(err, 'Could not send borrowing request.'))
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading item details…</p>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="fade-up">
        <Link to="/browse" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}>
          <ArrowLeft size={16} />
          Back to Browse Items
        </Link>
        <div className="empty-state">
          <div className="empty-state-icon">
            <AlertCircle size={26} />
          </div>
          <h3>Item Unavailable</h3>
          <p>{error || 'We could not find this item.'}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/browse')}
          >
            Browse Available Items
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fade-up">
      <Link to="/browse" className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} />
        Back to Browse Items
      </Link>

      <div className="details-layout">
        <div className="details-image-card">
          <img
            src={getItemImage(item)}
            alt={item.name}
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = getFallbackImage(item.category, item._id)
            }}
          />
        </div>

        <div className="details-info-card">
          <div className="details-badges" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-category">{getCategoryLabel(item.category)}</span>
              <span className={`badge ${getStatusBadgeClass(item.availability)}`}>
                {item.availability}
              </span>
              <span className={`badge ${getConditionBadgeClass(item.condition)}`}>
                <Sparkles size={12} />
                {item.condition} Condition
              </span>
            </div>

            <button
              type="button"
              className={`item-like-btn ${isLiked ? 'liked' : ''}`}
              disabled={liking}
              onClick={handleToggleLike}
              aria-pressed={isLiked}
              title="Public item likes (separate from contribution likes)"
            >
              <Heart
                size={15}
                fill={isLiked ? '#e85d75' : 'none'}
                color={isLiked ? '#ff9eb0' : '#e5d7c5'}
              />
              <span>{likesCount} Item {likesCount === 1 ? 'Like' : 'Likes'}</span>
            </button>
          </div>

          <h2 className="details-title">{item.name}</h2>

          <p className="details-description">
            {item.description || 'No additional description provided by the owner.'}
          </p>

          <div className="details-meta-grid">
            <div className="details-meta-item">
              <span>Owner</span>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <User size={14} color="#f28c4b" />
                {ownerLabel}
              </strong>
            </div>
            <div className="details-meta-item">
              <span>Listed On</span>
              <strong>{formatDate(item.createdAt)}</strong>
            </div>
            <div className="details-meta-item">
              <span>Category</span>
              <strong>{getCategoryLabel(item.category)}</strong>
            </div>
            <div className="details-meta-item">
              <span>Borrowing Cost</span>
              <strong style={{ color: '#4ade80' }}>Free</strong>
            </div>
          </div>

          <div className="alert alert-info">
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Two-person confirmation applies: once accepted, both borrower and
              lender confirm handover and return in BorrowBox.
            </span>
          </div>

          {isOwner ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="alert alert-info">
                <span>This is your own listing. You cannot send a borrowing request to yourself.</span>
              </div>
              <Link to="/my-items" className="btn btn-secondary">
                Manage in My Items
              </Link>
            </div>
          ) : item.availability !== 'Available' ? (
            <div className="alert alert-error">
              <span>This item is currently {item.availability.toLowerCase()} and cannot be requested right now.</span>
            </div>
          ) : (
            <form onSubmit={handleRequestSubmit} className="auth-form">
              {requestError && (
                <div className="alert alert-error">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{requestError}</span>
                </div>
              )}
              {requestSuccess && (
                <div className="alert alert-success">
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    {requestSuccess}{' '}
                    <Link to="/requests" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                      View My Requests
                    </Link>
                  </span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="detail-request-msg" className="form-label">
                  Note for the Owner <span style={{ color: '#64748b' }}>(Optional)</span>
                </label>
                <textarea
                  id="detail-request-msg"
                  className="form-control"
                  placeholder="Let the lender know when you'd like to pick up and return the item…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{ minHeight: 88 }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={sending}
              >
                {sending ? (
                  <>
                    <span className="spinner spinner-sm" />
                    Sending Request…
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Request to Borrow
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default ItemDetails
