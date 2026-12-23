import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  ClipboardList,
  Handshake,
  CheckCircle2,
  PlusCircle,
  Search,
  MessageSquare,
  History,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { CategoryGlyph, CornerGeometricMark } from '../components/BrandGraphics'
import {
  SpinningScore3D,
  Heart3D,
  BadgeArtwork,
  MilestoneProgress,
  LeaderboardPanel,
} from '../components/Rewards'
import { getItemImage, getFallbackImage, getCategoryLabel } from '../utils/images'
import {
  getErrorMessage,
  formatDate,
  getStatusBadgeClass,
} from '../utils/helpers'
import './Pages.css'

const STATUS_META = [
  { key: 'Pending', color: '#d99b3c' },
  { key: 'Accepted', color: '#8ee0af' },
  { key: 'Borrowed', color: '#e86a33' },
  { key: 'Completed', color: '#5cb382' },
  { key: 'Rejected', color: '#e25c5c' },
]

export function Dashboard() {
  const { user, refreshProfile } = useAuth()
  const [myItems, setMyItems] = useState([])
  const [sentRequests, setSentRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      setLoading(true)
      setError('')
      try {
        const [itemsRes, sentRes, receivedRes, boardRes] = await Promise.all([
          api.get('/myitems', { params: { t: Date.now() } }),
          api.get('/request/sent', { params: { t: Date.now() } }),
          api.get('/request/received', { params: { t: Date.now() } }),
          api.get('/leaderboard', { params: { t: Date.now() } }),
        ])
        if (!active) return
        setMyItems(Array.isArray(itemsRes.data) ? itemsRes.data : [])
        setSentRequests(Array.isArray(sentRes.data?.data) ? sentRes.data.data : [])
        setReceivedRequests(
          Array.isArray(receivedRes.data?.data) ? receivedRes.data.data : []
        )
        setLeaderboard(Array.isArray(boardRes.data) ? boardRes.data : [])
        if (refreshProfile) {
          refreshProfile()
        }
      } catch (err) {
        if (!active) return
        setError(getErrorMessage(err, 'Could not load your dashboard data.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  const allRequests = [...sentRequests, ...receivedRequests]
  const activeRequestsCount = allRequests.filter(
    (r) => r.status === 'Pending' || r.status === 'Accepted'
  ).length
  const currentlyBorrowedCount = sentRequests.filter(
    (r) => r.status === 'Borrowed'
  ).length
  const completedCount = allRequests.filter(
    (r) => r.status === 'Completed'
  ).length

  const recentItems = [...myItems]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4)

  const recentActivity = [
    ...sentRequests.map((r) => ({ ...r, direction: 'Sent' })),
    ...receivedRequests.map((r) => ({ ...r, direction: 'Received' })),
  ]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
    .slice(0, 5)

  // Real category counts derived strictly from user's listed items
  const categoryKeys = ['Books', 'Electronics', 'Sports', 'Tools', 'others']
  const categoryCounts = categoryKeys.map((cat) => ({
    key: cat,
    label: getCategoryLabel(cat),
    count: myItems.filter(
      (i) => (i.category || '').toLowerCase() === cat.toLowerCase()
    ).length,
  }))
  const totalItems = myItems.length

  // Real request status breakdown derived strictly from user's sent + received requests
  const totalRequests = allRequests.length
  const statusBreakdown = STATUS_META.map((meta) => ({
    ...meta,
    count: allRequests.filter((r) => r.status === meta.key).length,
  }))

  const stats = [
    {
      label: 'Items Listed',
      value: myItems.length,
      sub: `${myItems.filter((i) => i.availability === 'Available').length} available now`,
      icon: Package,
      color: '#f28c4b',
      bg: 'rgba(232, 106, 51, 0.16)',
    },
    {
      label: 'Active Requests',
      value: activeRequestsCount,
      sub: 'Pending & accepted',
      icon: ClipboardList,
      color: '#d99b3c',
      bg: 'rgba(217, 155, 60, 0.16)',
    },
    {
      label: 'Currently Borrowed',
      value: currentlyBorrowedCount,
      sub: 'In your possession',
      icon: Handshake,
      color: '#e6a0b0',
      bg: 'rgba(140, 35, 64, 0.3)',
    },
    {
      label: 'Completed Shares',
      value: completedCount,
      sub: 'Returned & verified',
      icon: CheckCircle2,
      color: '#5cb382',
      bg: 'rgba(78, 154, 111, 0.18)',
    },
  ]

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading your dashboard…</p>
      </div>
    )
  }

  return (
    <div className="fade-up">
      <div className="welcome-banner">
        <CornerGeometricMark />
        <div>
          <h2>
            Welcome back, <span className="gradient-text">{user?.name}</span>
          </h2>
          <p>
            Track your listed items, review incoming requests, confirm handovers,
            and stay connected with your community.
          </p>
        </div>
        <div className="welcome-actions">
          <Link to="/browse" className="btn btn-secondary">
            <Search size={17} />
            Browse Items
          </Link>
          <Link to="/add-item" className="btn btn-primary">
            <PlusCircle size={17} />
            Add New Item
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
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="stat-card">
              <div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-sub">{stat.sub}</div>
              </div>
              <div
                className="stat-icon"
                style={{ background: stat.bg, color: stat.color }}
              >
                <Icon size={22} />
              </div>
            </div>
          )
        })}
      </div>

      {/* 3D Community Contribution Summary */}
      {(() => {
        let userScore = user?.contributionScore || 0
        let userLikes = user?.contributionLikes || 0
        let userShares = user?.successfulShares || 0
        let userBadges = Array.isArray(user?.badges) ? user.badges : []
        let latestBadge = userBadges.length > 0 ? userBadges[userBadges.length - 1] : null
        return (
          <section className="contribution-panel">
            <CornerGeometricMark />
            <div className="contribution-grid">
              <div className="contribution-hero-stats">
                <SpinningScore3D score={userScore} compact />
                <div className="contribution-divider" />
                <Heart3D likes={userLikes} />
              </div>
              <div className="contribution-divider" />
              <div className="contribution-details">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ fontSize: '1.22rem', marginBottom: 3 }}>
                      Community Rewards &amp; Impact
                    </h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      Earn +1 like and +10 points automatically each time a lent item is returned and verified by both parties.
                    </p>
                  </div>
                  <Link to="/profile" className="panel-link">
                    View All Badges <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="contribution-meta-chips">
                  <div className="contribution-chip">
                    <CheckCircle2 size={16} color="#5cb382" />
                    <span>
                      <strong>{userShares}</strong> Successful {userShares === 1 ? 'Share' : 'Shares'}
                    </span>
                  </div>
                  <div className="contribution-chip">
                    {latestBadge ? (
                      <>
                        <BadgeArtwork name={latestBadge} size={24} />
                        <span>
                          Latest Badge: <strong>{latestBadge}</strong>
                        </span>
                      </>
                    ) : (
                      <span>Complete 1 share to unlock <strong>First Share</strong></span>
                    )}
                  </div>
                </div>

                <MilestoneProgress shares={userShares} />
              </div>
            </div>
          </section>
        )
      })()}

      {/* Live SaaS Breakdown Strip (real backend counts only) */}
      <div className="insights-strip">
        <section className="panel">
          <CornerGeometricMark />
          <div className="panel-header">
            <h3>Your Listings by Category</h3>
            <span className="badge badge-category">{totalItems} Listed</span>
          </div>
          <div className="breakdown-list">
            {categoryCounts.map((row) => {
              const pct = totalItems > 0 ? Math.round((row.count / totalItems) * 100) : 0
              return (
                <div key={row.key} className="breakdown-row">
                  <div className="breakdown-top">
                    <span className="breakdown-label">
                      <CategoryGlyph category={row.key} size={18} />
                      {row.label}
                    </span>
                    <span className="breakdown-count">
                      {row.count} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({pct}%)</span>
                    </span>
                  </div>
                  <div className="breakdown-track">
                    <div
                      className="breakdown-fill"
                      style={{
                        width: `${pct}%`,
                        background: 'linear-gradient(90deg, #e86a33, #8c2340)',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="panel">
          <CornerGeometricMark />
          <div className="panel-header">
            <h3>Request Status Mix</h3>
            <span className="badge badge-pink">{totalRequests} Total</span>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Combined breakdown of requests you have sent and received.
          </p>
          <div className="summary-bar-stack" aria-label="Request status distribution">
            {totalRequests > 0 ? (
              statusBreakdown.map((seg) =>
                seg.count > 0 ? (
                  <div
                    key={seg.key}
                    className="summary-bar-seg"
                    title={`${seg.key}: ${seg.count}`}
                    style={{
                      width: `${(seg.count / totalRequests) * 100}%`,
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
                <strong style={{ color: 'var(--cream)', fontVariantNumeric: 'tabular-nums' }}>
                  {seg.count}
                </strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="dash-grid">
        <section className="panel">
          <div className="panel-header">
            <h3>Recent Activity</h3>
            <Link to="/requests" className="panel-link">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <div className="empty-state" style={{ padding: '36px 18px' }}>
              <div className="empty-state-icon">
                <ClipboardList size={24} />
              </div>
              <h3>No borrowing activity yet</h3>
              <p>
                Browse community items to send your first request, or list an item
                to start lending.
              </p>
              <Link to="/browse" className="btn btn-primary btn-sm">
                Explore Items
              </Link>
            </div>
          ) : (
            <div className="mini-list">
              {recentActivity.map((req) => {
                const item = req.itemId || {}
                const otherPerson =
                  req.direction === 'Sent'
                    ? req.lenderId?.name || 'Lender'
                    : req.borrowerId?.name || 'Borrower'
                return (
                  <Link key={req._id} to="/requests" className="mini-row">
                    <img
                      src={getItemImage(item)}
                      alt={item.name || 'Item'}
                      className="mini-thumb"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = getFallbackImage(item.category, item._id)
                      }}
                    />
                    <div className="mini-info">
                      <div className="mini-title">
                        {item.name || 'Removed Item'}
                      </div>
                      <div className="mini-sub">
                        {req.direction} • {req.direction === 'Sent' ? 'To' : 'From'}{' '}
                        {otherPerson} • {formatDate(req.updatedAt || req.createdAt)}
                      </div>
                    </div>
                    <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                      {req.status}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <section className="panel">
            <div className="panel-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="quick-actions-grid">
              <Link to="/add-item" className="quick-action-tile">
                <div
                  className="stat-icon"
                  style={{ width: 38, height: 38, background: 'rgba(232,106,51,0.16)', color: '#f28c4b' }}
                >
                  <PlusCircle size={18} />
                </div>
                <div>
                  <strong>Add Item</strong>
                  <span>List something unused</span>
                </div>
              </Link>
              <Link to="/browse" className="quick-action-tile">
                <div
                  className="stat-icon"
                  style={{ width: 38, height: 38, background: 'rgba(140,35,64,0.32)', color: '#f2c4cf' }}
                >
                  <Search size={18} />
                </div>
                <div>
                  <strong>Browse</strong>
                  <span>Find items nearby</span>
                </div>
              </Link>
              <Link to="/messages" className="quick-action-tile">
                <div
                  className="stat-icon"
                  style={{ width: 38, height: 38, background: 'rgba(217,155,60,0.18)', color: '#f3c677' }}
                >
                  <MessageSquare size={18} />
                </div>
                <div>
                  <strong>Messages</strong>
                  <span>Coordinate handovers</span>
                </div>
              </Link>
              <Link to="/history" className="quick-action-tile">
                <div
                  className="stat-icon"
                  style={{ width: 38, height: 38, background: 'rgba(78,154,111,0.2)', color: '#8ee0af' }}
                >
                  <History size={18} />
                </div>
                <div>
                  <strong>History</strong>
                  <span>Borrowed &amp; lent log</span>
                </div>
              </Link>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h3>Recently Listed by You</h3>
              <Link to="/my-items" className="panel-link">
                Manage <ArrowRight size={14} />
              </Link>
            </div>
            {recentItems.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                You haven&apos;t listed any items yet. Add your first item to share
                with the community!
              </p>
            ) : (
              <div className="mini-list">
                {recentItems.map((item) => (
                  <Link
                    key={item._id}
                    to={`/items/${item._id}`}
                    state={{ item }}
                    className="mini-row"
                  >
                    <img
                      src={getItemImage(item)}
                      alt={item.name}
                      className="mini-thumb"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = getFallbackImage(item.category, item._id)
                      }}
                    />
                    <div className="mini-info">
                      <div className="mini-title">{item.name}</div>
                      <div className="mini-sub">{item.condition} Condition</div>
                    </div>
                    <span className={`badge ${getStatusBadgeClass(item.availability)}`}>
                      {item.availability}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
      {/* Community Contributors Leaderboard */}
      <div style={{ marginTop: 26 }}>
        <LeaderboardPanel contributors={leaderboard} currentUserId={user?._id} />
      </div>
    </div>
  )
}

export default Dashboard
