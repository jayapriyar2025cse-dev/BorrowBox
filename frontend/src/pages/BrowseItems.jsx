import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, Send, AlertCircle, PlusCircle, RefreshCw } from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { ItemCard } from '../components/ItemCard'
import { Modal } from '../components/Modal'
import { EmptyBoxIllustration } from '../components/BrandGraphics'
import { CATEGORY_OPTIONS } from '../utils/images'
import { getErrorMessage, getId } from '../utils/helpers'
import './Pages.css'

export function BrowseItems({ onNotify }) {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'All'

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)

  // Request modal state
  const [requestItem, setRequestItem] = useState(null)
  const [requestMessage, setRequestMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [requestError, setRequestError] = useState('')

  // Public item like state
  const [likingId, setLikingId] = useState(null)

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      // Cache-busting timestamp ensures live availability directly from MongoDB
      const res = await api.get('/items', { params: { t: Date.now() } })
      let data = Array.isArray(res.data) ? res.data : []
      // Strict safeguard: Browse Items only displays Available items
      let availableOnly = data.filter((item) => item.availability === 'Available')
      setItems(availableOnly)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load available items.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadItems()
    const handleFocus = () => loadItems()
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [loadItems])

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat)
    if (cat === 'All') {
      searchParams.delete('category')
      setSearchParams(searchParams, { replace: true })
    } else {
      setSearchParams({ category: cat }, { replace: true })
    }
  }

  const filteredItems = items.filter((item) => {
    const isAvailable = item.availability === 'Available'
    const matchesCategory =
      selectedCategory === 'All' ||
      (item.category || '').toLowerCase() === selectedCategory.toLowerCase()
    const query = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !query ||
      (item.name || '').toLowerCase().includes(query) ||
      (item.description || '').toLowerCase().includes(query)
    return isAvailable && matchesCategory && matchesSearch
  })

  const handleToggleLike = async (item) => {
    if (!item || likingId) return
    setLikingId(item._id)
    try {
      const res = await api.put(`/items/${item._id}/like`)
      const updated = res.data?.data
      if (updated) {
        setItems((prev) =>
          prev.map((entry) => (entry._id === item._id ? updated : entry))
        )
      } else {
        await loadItems()
      }
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not update item like.'),
        })
      }
    } finally {
      setLikingId(null)
    }
  }

  const openRequestModal = (item) => {
    setRequestItem(item)
    setRequestMessage('')
    setRequestError('')
  }

  const handleSendRequest = async (e) => {
    e.preventDefault()
    if (!requestItem) return
    setRequestError('')
    setSubmitting(true)
    try {
      await api.post('/request', {
        itemId: requestItem._id,
        message: requestMessage.trim(),
      })
      if (onNotify) {
        onNotify({
          type: 'success',
          message: `Borrowing request sent for "${requestItem.name}"!`,
        })
      }
      setRequestItem(null)
      setRequestMessage('')
      await loadItems()
    } catch (err) {
      setRequestError(getErrorMessage(err, 'Could not send borrowing request.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>Browse Available Items</h2>
          <p>Discover items shared by your community — completely free to borrow.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadItems}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
          <Link to="/add-item" className="btn btn-primary btn-sm">
            <PlusCircle size={16} />
            List Your Item
          </Link>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} className="search-box-icon" />
          <input
            type="text"
            className="form-control"
            placeholder="Search items by name or description…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search available items"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`filter-pill ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('All')}
          >
            All
          </button>
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.value}
              type="button"
              className={`filter-pill ${
                selectedCategory.toLowerCase() === cat.value.toLowerCase() ? 'active' : ''
              }`}
              onClick={() => handleCategoryChange(cat.value)}
            >
              {cat.label}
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
        <div className="items-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="glass-card" style={{ overflow: 'hidden' }}>
              <div className="skeleton" style={{ height: 190, borderRadius: 0 }} />
              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="skeleton" style={{ height: 20, width: '65%' }} />
                <div className="skeleton" style={{ height: 14, width: '100%' }} />
                <div className="skeleton" style={{ height: 14, width: '80%' }} />
                <div className="skeleton" style={{ height: 36, width: '100%', marginTop: 8 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="empty-state">
          <EmptyBoxIllustration />
          <h3>No matching items found</h3>
          <p>
            {items.length === 0
              ? 'There are no available items listed right now. Be the first to share something with the community!'
              : 'Try clearing your search or choosing a different category.'}
          </p>
          {(searchQuery || selectedCategory !== 'All') && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearchQuery('')
                handleCategoryChange('All')
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="items-grid">
          {filteredItems.map((item) => {
            const isOwner = getId(item.owner) === user?._id
            return (
              <ItemCard
                key={item._id}
                item={item}
                isOwner={isOwner}
                currentUserId={user?._id}
                liking={likingId === item._id}
                onToggleLike={handleToggleLike}
                onRequest={openRequestModal}
              />
            )
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(requestItem)}
        title={`Request "${requestItem?.name || ''}"`}
        onClose={() => setRequestItem(null)}
      >
        <form onSubmit={handleSendRequest} className="auth-form">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Send a friendly note to the owner explaining when you need the item and
            how you&apos;ll take care of it.
          </p>

          {requestError && (
            <div className="alert alert-error">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{requestError}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="req-msg" className="form-label">
              Message to Lender <span style={{ color: '#64748b' }}>(Optional)</span>
            </label>
            <textarea
              id="req-msg"
              className="form-control"
              placeholder="Hi! I'd love to borrow this for a few days. Let me know when works best for pickup."
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRequestItem(null)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner spinner-sm" />
                  Sending…
                </>
              ) : (
                <>
                  <Send size={16} />
                  Send Request
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default BrowseItems
