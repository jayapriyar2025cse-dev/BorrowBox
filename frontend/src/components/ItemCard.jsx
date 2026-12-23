import { Link } from 'react-router-dom'
import { ArrowUpRight, Sparkles, Heart } from 'lucide-react'
import { CategoryGlyph } from './BrandGraphics'
import { getItemImage, getFallbackImage, getCategoryLabel } from '../utils/images'
import { getStatusBadgeClass, getConditionBadgeClass } from '../utils/helpers'
import './ItemCard.css'

export function ItemCard({
  item,
  onRequest,
  onToggleLike,
  currentUserId = '',
  liking = false,
  isOwner = false,
  footerActions = null,
}) {
  const imageUrl = getItemImage(item)
  const likesArray = Array.isArray(item.likes) ? item.likes : []
  const likesCount = likesArray.length
  const isLiked = Boolean(
    currentUserId &&
      likesArray.some((id) => String(id?._id || id) === String(currentUserId))
  )

  return (
    <article className="item-card">
      <div className="item-card-media">
        <img
          src={imageUrl}
          alt={item.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = getFallbackImage(item.category, item._id)
          }}
        />
        <div className="item-card-overlay" />
        <div className="item-card-badges">
          <span className="badge badge-category">
            {getCategoryLabel(item.category)}
          </span>
          <span className={`badge ${getStatusBadgeClass(item.availability)}`}>
            {item.availability}
          </span>
        </div>
      </div>

      <div className="item-card-body">
        <div className="item-card-heading-row">
          <h3 className="item-card-title">{item.name}</h3>
          <span className="item-card-glyph" title={getCategoryLabel(item.category)}>
            <CategoryGlyph category={item.category} size={20} />
          </span>
        </div>
        <p className="item-card-desc">
          {item.description || 'Community item available for borrowing.'}
        </p>

        <div className="item-like-row">
          <div className="item-card-meta" style={{ marginTop: 0, paddingTop: 0 }}>
            <span className={`badge ${getConditionBadgeClass(item.condition)}`}>
              <Sparkles size={12} />
              {item.condition || 'Good'} Condition
            </span>
            {isOwner && <span className="badge badge-pink">Your Listing</span>}
          </div>

          {onToggleLike ? (
            <button
              type="button"
              className={`item-like-btn ${isLiked ? 'liked' : ''}`}
              disabled={liking}
              onClick={() => onToggleLike(item)}
              aria-pressed={isLiked}
              title={isLiked ? 'Remove item like' : 'Like this item'}
            >
              <Heart
                size={14}
                fill={isLiked ? '#e85d75' : 'none'}
                color={isLiked ? '#ff9eb0' : '#e5d7c5'}
              />
              <span className="item-like-count">{likesCount}</span>
            </button>
          ) : (
            <span
              className="item-like-btn readonly"
              title="Public item likes (separate from contribution likes)"
            >
              <Heart size={13} fill={likesCount > 0 ? '#c94c6b' : 'none'} color="#e5d7c5" />
              <span className="item-like-count">{likesCount}</span>
            </span>
          )}
        </div>

        <div className="item-card-actions">
          {footerActions ? (
            footerActions
          ) : (
            <>
              <Link
                to={`/items/${item._id}`}
                state={{ item }}
                className="btn btn-secondary btn-sm"
              >
                View Details
                <ArrowUpRight size={15} />
              </Link>
              {onRequest && !isOwner && item.availability === 'Available' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onRequest(item)}
                >
                  Request to Borrow
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export default ItemCard
