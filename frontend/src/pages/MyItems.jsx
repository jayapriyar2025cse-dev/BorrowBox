import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, Pencil, Trash2, AlertCircle, Save } from 'lucide-react'
import api from '../api/api'
import { ItemCard } from '../components/ItemCard'
import { Modal } from '../components/Modal'
import { EmptyBoxIllustration } from '../components/BrandGraphics'
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  AVAILABILITY_OPTIONS,
} from '../utils/images'
import { getErrorMessage } from '../utils/helpers'
import './Pages.css'

export function MyItems({ onNotify }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Edit state
  const [editingItem, setEditingItem] = useState(null)
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    category: 'Books',
    condition: 'Good',
    image: '',
    availability: 'Available',
  })
  const [saving, setSaving] = useState(false)
  const [editError, setEditError] = useState('')

  // Delete confirmation state
  const [deletingItem, setDeletingItem] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadMyItems = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/myitems', { params: { t: Date.now() } })
      setItems(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your items.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMyItems()
    const handleFocus = () => loadMyItems()
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [])

  const openEditModal = (item) => {
    setEditingItem(item)
    setEditForm({
      name: item.name || '',
      description: item.description || '',
      category: item.category || 'Books',
      condition: item.condition || 'Good',
      image: item.image || '',
      availability: item.availability || 'Available',
    })
    setEditError('')
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    if (!editingItem) return
    setEditError('')

    if (!editForm.name.trim() || !editForm.description.trim()) {
      setEditError('Name and description are required.')
      return
    }

    setSaving(true)
    try {
      const res = await api.put(`/items/${editingItem._id}`, {
        name: editForm.name.trim(),
        description: editForm.description.trim(),
        category: editForm.category,
        condition: editForm.condition,
        image: editForm.image.trim(),
        availability: editForm.availability,
      })

      const updated = res.data?.data
      if (updated) {
        setItems((prev) =>
          prev.map((item) => (item._id === editingItem._id ? updated : item))
        )
      } else {
        await loadMyItems()
      }

      if (onNotify) {
        onNotify({ type: 'success', message: 'Item updated successfully.' })
      }
      setEditingItem(null)
    } catch (err) {
      setEditError(getErrorMessage(err, 'Could not update item.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return
    setDeleting(true)
    try {
      await api.delete(`/items/${deletingItem._id}`)
      setItems((prev) => prev.filter((item) => item._id !== deletingItem._id))
      if (onNotify) {
        onNotify({ type: 'success', message: `"${deletingItem.name}" deleted.` })
      }
      setDeletingItem(null)
    } catch (err) {
      if (onNotify) {
        onNotify({
          type: 'error',
          message: getErrorMessage(err, 'Could not delete item.'),
        })
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>My Listed Items</h2>
          <p>Edit details, toggle availability, or remove items you own.</p>
        </div>
        <Link to="/add-item" className="btn btn-primary">
          <PlusCircle size={17} />
          Add Item
        </Link>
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
          <p>Loading your items…</p>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <EmptyBoxIllustration />
          <h3>You haven&apos;t listed any items yet</h3>
          <p>
            Share books, gadgets, tools, or sports gear that sit unused — help your
            community and keep clutter down.
          </p>
          <Link to="/add-item" className="btn btn-primary">
            <PlusCircle size={17} />
            List Your First Item
          </Link>
        </div>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <ItemCard
              key={item._id}
              item={item}
              footerActions={
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEditModal(item)}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setDeletingItem(item)}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </>
              }
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={Boolean(editingItem)}
        title={`Edit "${editingItem?.name || ''}"`}
        onClose={() => setEditingItem(null)}
        maxWidth={560}
      >
        <form onSubmit={handleEditSave} className="auth-form">
          {editError && (
            <div className="alert alert-error">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{editError}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Item Name</label>
            <input
              type="text"
              className="form-control"
              value={editForm.name}
              onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={editForm.description}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, description: e.target.value }))
              }
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={editForm.category}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, category: e.target.value }))
                }
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Condition</label>
              <select
                className="form-control"
                value={editForm.condition}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, condition: e.target.value }))
                }
              >
                {CONDITION_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Availability</label>
              <select
                className="form-control"
                value={editForm.availability}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, availability: e.target.value }))
                }
              >
                {AVAILABILITY_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://…"
                value={editForm.image}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, image: e.target.value }))
                }
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditingItem(null)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <span className="spinner spinner-sm" />
                  Saving…
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingItem)}
        title="Delete Item"
        onClose={() => setDeletingItem(null)}
        maxWidth={440}
      >
        <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
          Are you sure you want to permanently remove{' '}
          <strong style={{ color: 'var(--text-primary)' }}>
            {deletingItem?.name}
          </strong>{' '}
          from BorrowBox?
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setDeletingItem(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={deleting}
            onClick={handleDeleteConfirm}
          >
            {deleting ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

export default MyItems
