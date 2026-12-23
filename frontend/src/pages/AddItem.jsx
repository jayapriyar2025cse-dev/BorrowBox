import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusCircle, AlertCircle, Image as ImageIcon } from 'lucide-react'
import api from '../api/api'
import { ItemCard } from '../components/ItemCard'
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  AVAILABILITY_OPTIONS,
} from '../utils/images'
import { getErrorMessage } from '../utils/helpers'
import './Pages.css'

export function AddItem({ onNotify }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Books',
    condition: 'Good',
    image: '',
    availability: 'Available',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Please enter an item name.')
      return
    }
    if (!form.description.trim()) {
      setError('Please enter a short description of your item.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/addItem', {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        condition: form.condition,
        image: form.image.trim(),
        availability: form.availability,
      })

      if (onNotify) {
        onNotify({
          type: 'success',
          message: `"${form.name.trim()}" has been listed on BorrowBox!`,
        })
      }
      navigate('/my-items')
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add your item. Please check the fields.'))
    } finally {
      setSubmitting(false)
    }
  }

  const previewItem = {
    _id: 'preview',
    name: form.name.trim() || 'Your Item Name',
    description:
      form.description.trim() ||
      'A helpful description lets neighbors know what condition your item is in and how it can be used.',
    category: form.category,
    condition: form.condition,
    image: form.image.trim(),
    availability: form.availability,
  }

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <h2>Add New Item</h2>
          <p>Share an unused item with your community for free borrowing.</p>
        </div>
      </div>

      <div className="form-layout">
        <div className="panel">
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 18 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="item-name" className="form-label">
                Item Name
              </label>
              <input
                id="item-name"
                name="name"
                type="text"
                className="form-control"
                placeholder="e.g., Cordless Drill Kit, Calculus Textbook, DSLR Camera"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="item-desc" className="form-label">
                Description
              </label>
              <textarea
                id="item-desc"
                name="description"
                className="form-control"
                placeholder="Include brand, included accessories, or any care notes…"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="item-category" className="form-label">
                  Category
                </label>
                <select
                  id="item-category"
                  name="category"
                  className="form-control"
                  value={form.category}
                  onChange={handleChange}
                >
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="item-condition" className="form-label">
                  Condition
                </label>
                <select
                  id="item-condition"
                  name="condition"
                  className="form-control"
                  value={form.condition}
                  onChange={handleChange}
                >
                  {CONDITION_OPTIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="item-availability" className="form-label">
                  Availability
                </label>
                <select
                  id="item-availability"
                  name="availability"
                  className="form-control"
                  value={form.availability}
                  onChange={handleChange}
                >
                  {AVAILABILITY_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="item-image" className="form-label">
                  Image URL <span style={{ color: '#64748b' }}>(Optional)</span>
                </label>
                <input
                  id="item-image"
                  name="image"
                  type="url"
                  className="form-control"
                  placeholder="https://example.com/photo.jpg"
                  value={form.image}
                  onChange={handleChange}
                />
                <span className="form-hint">
                  Leave empty to use our category 3D image automatically.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner spinner-sm" />
                    Publishing…
                  </>
                ) : (
                  <>
                    <PlusCircle size={18} />
                    Publish Item
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => navigate('/my-items')}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        <div className="preview-card">
          <div className="panel-header" style={{ marginBottom: 12 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ImageIcon size={18} color="#f28c4b" />
              Live Card Preview
            </h3>
          </div>
          <ItemCard
            item={previewItem}
            isOwner={false}
            footerActions={
              <span className="btn btn-secondary btn-sm" style={{ pointerEvents: 'none', opacity: 0.75 }}>
                Preview Only
              </span>
            }
          />
        </div>
      </div>
    </div>
  )
}

export default AddItem
