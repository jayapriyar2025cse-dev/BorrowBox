import { useState, useEffect, useRef } from 'react'
import { Lock, CheckCircle2, Trophy, Award } from 'lucide-react'
import { getInitials } from '../utils/helpers'
import './Rewards.css'

// Exact 5 achievement milestones matching backend requestControllers.js
export const BADGE_LIST = [
  {
    name: 'First Share',
    required: 1,
    description: 'Complete 1 successful sharing transaction.',
  },
  {
    name: 'Helpful Contributor',
    required: 5,
    description: 'Complete 5 successful sharing transactions.',
  },
  {
    name: 'Community Hero',
    required: 10,
    description: 'Complete 10 successful sharing transactions.',
  },
  {
    name: 'Generous Lender',
    required: 25,
    description: 'Complete 25 successful sharing transactions.',
  },
  {
    name: 'Sharing Champion',
    required: 50,
    description: 'Complete 50 successful sharing transactions.',
  },
]

// Helper to find progress toward next locked badge
export function getNextBadgeInfo(shares) {
  let count = Number(shares) || 0
  for (let i = 0; i < BADGE_LIST.length; i += 1) {
    if (count < BADGE_LIST[i].required) {
      let badge = BADGE_LIST[i]
      let percent = Math.min(100, Math.round((count / badge.required) * 100))
      return {
        nextBadge: badge,
        current: count,
        target: badge.required,
        percent: percent,
        remaining: badge.required - count,
        allEarned: false,
      }
    }
  }
  return {
    nextBadge: BADGE_LIST[BADGE_LIST.length - 1],
    current: count,
    target: 50,
    percent: 100,
    remaining: 0,
    allEarned: true,
  }
}

// Simple animated count-up hook
function useCountUp(target) {
  let safeTarget = Number(target) || 0
  const [display, setDisplay] = useState(safeTarget)
  const prevRef = useRef(0)

  useEffect(() => {
    let start = prevRef.current
    if (start === safeTarget) {
      setDisplay(safeTarget)
      return
    }
    let duration = 650
    let startTime = Date.now()
    let timer = setInterval(() => {
      let elapsed = Date.now() - startTime
      let progress = Math.min(elapsed / duration, 1)
      let eased = 1 - Math.pow(1 - progress, 3)
      let current = Math.round(start + (safeTarget - start) * eased)
      setDisplay(current)
      if (progress >= 1) {
        clearInterval(timer)
        prevRef.current = safeTarget
      }
    }, 24)
    return () => clearInterval(timer)
  }, [safeTarget])

  return display
}

// 1. Premium 3D Spinning Contribution Score
export function SpinningScore3D({ score = 0, compact = false }) {
  let animatedScore = useCountUp(score)

  return (
    <div className="score-3d-wrap">
      <div className={`score-3d-stage ${compact ? 'compact' : ''}`}>
        <div className="score-3d-halo" aria-hidden="true" />
        <div className="score-3d-ring-outer" aria-hidden="true" />
        <div className="score-3d-disc">
          <div className="score-3d-rim-back" aria-hidden="true" />
          <div className="score-3d-bevel" aria-hidden="true" />
          <div className="score-3d-face">
            <span className="score-3d-value">{animatedScore}</span>
            <span className="score-3d-unit">Points</span>
          </div>
        </div>
      </div>
      <div className="score-3d-caption">
        <strong>Contribution Score</strong>
        <span>+10 pts per completed share</span>
      </div>
    </div>
  )
}

// 2. Sculpted 3D Contribution Heart / Likes
export function Heart3D({ likes = 0 }) {
  let animatedLikes = useCountUp(likes)
  const [pop, setPop] = useState(false)
  const prevLikes = useRef(likes)

  useEffect(() => {
    if (likes > prevLikes.current) {
      setPop(true)
      let t = setTimeout(() => setPop(false), 700)
      prevLikes.current = likes
      return () => clearTimeout(t)
    }
    prevLikes.current = likes
  }, [likes])

  return (
    <div className="heart-3d-box">
      <div className="heart-3d-stage">
        <div className="heart-3d-glow" aria-hidden="true" />
        <svg
          className={`heart-3d-svg ${pop ? 'pop' : ''}`}
          width="86"
          height="86"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="h3d_base" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#F28C4B" />
              <stop offset="32%" stopColor="#C93A4E" />
              <stop offset="72%" stopColor="#7C1B34" />
              <stop offset="100%" stopColor="#3B0B17" />
            </radialGradient>
            <radialGradient id="h3d_rim" cx="68%" cy="78%" r="55%">
              <stop offset="0%" stopColor="#E86A33" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#3B0B17" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Back shadow lip for 3D thickness */}
          <path
            d="M50 88C50 88 14 66 14 38C14 23 25 14 36 14C43 14 47 18 50 23C53 18 57 14 64 14C75 14 86 23 86 38C86 66 50 88 50 88Z"
            fill="#2E0913"
            transform="translate(0, 4)"
          />
          {/* Main sculpted heart */}
          <path
            d="M50 86C50 86 14 64 14 36C14 21 25 12 36 12C43 12 47 16 50 21C53 16 57 12 64 12C75 12 86 21 86 36C86 64 50 86 50 86Z"
            fill="url(#h3d_base)"
            stroke="rgba(251, 246, 239, 0.3)"
            strokeWidth="1.4"
          />
          {/* Warm bounce light */}
          <path
            d="M50 86C50 86 14 64 14 36C14 21 25 12 36 12C43 12 47 16 50 21C53 16 57 12 64 12C75 12 86 21 86 36C86 64 50 86 50 86Z"
            fill="url(#h3d_rim)"
          />
          {/* Glossy studio specular highlight */}
          <ellipse
            cx="32"
            cy="31"
            rx="10"
            ry="6"
            transform="rotate(-32 32 31)"
            fill="#FBF6EF"
            fillOpacity="0.48"
          />
          <circle cx="24" cy="40" r="2.6" fill="#FBF6EF" fillOpacity="0.34" />
        </svg>
      </div>
      <div className="heart-3d-count">{animatedLikes}</div>
      <div className="heart-3d-label">
        <strong>Contribution Likes</strong>
        <span>Auto-earned on completed returns</span>
      </div>
    </div>
  )
}

// 3. Unique 3D SVG Artwork for Each of the 5 Achievement Badges
export function BadgeArtwork({ name, size = 68 }) {
  if (name === 'First Share') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="b_fs_medal" x1="18" y1="22" x2="62" y2="66" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F8DFB4" />
            <stop offset="0.5" stopColor="#D98B45" />
            <stop offset="1" stopColor="#7C3F1A" />
          </linearGradient>
        </defs>
        <path d="M27 8L37 32L24 34L18 12L27 8Z" fill="#8C2340" />
        <path d="M53 8L43 32L56 34L62 12L53 8Z" fill="#C95224" />
        <circle cx="40" cy="47" r="23" fill="url(#b_fs_medal)" stroke="#FBF6EF" strokeOpacity="0.45" strokeWidth="1.8" />
        <circle cx="40" cy="47" r="16.5" fill="#2A1216" stroke="#F6D388" strokeOpacity="0.6" strokeWidth="1.2" />
        <text x="40" y="53" textAnchor="middle" fill="#FBF6EF" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="18">1</text>
      </svg>
    )
  }

  if (name === 'Helpful Contributor') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="b_hc_shield" x1="18" y1="10" x2="62" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F6D388" />
            <stop offset="0.5" stopColor="#B83B5E" />
            <stop offset="1" stopColor="#5A1529" />
          </linearGradient>
        </defs>
        <path
          d="M40 8L66 19V39C66 55 54 66 40 72C26 66 14 55 14 39V19L40 8Z"
          fill="url(#b_hc_shield)"
          stroke="#FBF6EF"
          strokeOpacity="0.42"
          strokeWidth="1.8"
        />
        <path
          d="M40 16L58 24V38C58 50 49 58 40 63C31 58 22 50 22 38V24L40 16Z"
          fill="#261015"
        />
        <path
          d="M40 28C36 28 32.5 31 32.5 35C32.5 42 40 48 40 48C40 48 47.5 42 47.5 35C47.5 31 44 28 40 28Z"
          fill="#E86A33"
        />
      </svg>
    )
  }

  if (name === 'Community Hero') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="b_ch_star" x1="14" y1="10" x2="66" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF0C4" />
            <stop offset="0.45" stopColor="#F28C4B" />
            <stop offset="1" stopColor="#8C2340" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="28" fill="#2A1216" stroke="#E86A33" strokeOpacity="0.6" strokeWidth="2" />
        <circle cx="40" cy="40" r="23" stroke="#F6D388" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="1.2" />
        <path
          d="M40 13L47.5 29.5L65.5 31.8L52 44.3L55.6 62L40 53.2L24.4 62L28 44.3L14.5 31.8L32.5 29.5L40 13Z"
          fill="url(#b_ch_star)"
          stroke="#FBF6EF"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
      </svg>
    )
  }

  if (name === 'Generous Lender') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="b_gl_cup" x1="18" y1="12" x2="62" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF1C9" />
            <stop offset="0.48" stopColor="#D99B3C" />
            <stop offset="1" stopColor="#7A3E12" />
          </linearGradient>
        </defs>
        <path d="M24 22H14C14 35 20 40 27 40" stroke="#D99B3C" strokeWidth="4" strokeLinecap="round" />
        <path d="M56 22H66C66 35 60 40 53 40" stroke="#D99B3C" strokeWidth="4" strokeLinecap="round" />
        <path d="M24 14H56V32C56 42 49 49 40 49C31 49 24 42 24 32V14Z" fill="url(#b_gl_cup)" stroke="#FBF6EF" strokeOpacity="0.48" strokeWidth="1.6" />
        <rect x="35" y="49" width="10" height="11" fill="#A86921" />
        <rect x="24" y="60" width="32" height="8" rx="3" fill="#8C2340" stroke="#F6D388" strokeOpacity="0.5" strokeWidth="1.2" />
        <circle cx="40" cy="30" r="6" fill="#5A1529" />
      </svg>
    )
  }

  // Sharing Champion (50 shares)
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="b_sc_crown" x1="14" y1="12" x2="66" y2="68" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF6DC" />
          <stop offset="0.4" stopColor="#F5C978" />
          <stop offset="0.72" stopColor="#E86A33" />
          <stop offset="1" stopColor="#6E1D34" />
        </linearGradient>
      </defs>
      <polygon
        points="40,6 68,22 68,54 40,70 12,54 12,22"
        fill="#261015"
        stroke="url(#b_sc_crown)"
        strokeWidth="3"
      />
      <path
        d="M20 48L24 25L34 36L40 20L46 36L56 25L60 48H20Z"
        fill="url(#b_sc_crown)"
        stroke="#FBF6EF"
        strokeOpacity="0.55"
        strokeWidth="1.4"
      />
      <rect x="20" y="48" width="40" height="7" rx="2.5" fill="#8C2340" />
      <circle cx="40" cy="51.5" r="2.2" fill="#FFF6DC" />
    </svg>
  )
}

// 4. Achievement Badges Grid
export function BadgeGrid({ earnedBadges = [] }) {
  return (
    <div className="badges-grid">
      {BADGE_LIST.map((badge) => {
        let isEarned = earnedBadges.includes(badge.name)
        return (
          <div
            key={badge.name}
            className={`badge-card ${isEarned ? 'earned' : 'locked'}`}
          >
            <div className="badge-artwork">
              <BadgeArtwork name={badge.name} size={68} />
            </div>
            <div className="badge-card-title">{badge.name}</div>
            <div className="badge-card-desc">{badge.description}</div>
            {isEarned ? (
              <span className="badge-earned-tag">
                <CheckCircle2 size={11} />
                Earned
              </span>
            ) : (
              <span className="badge-lock-tag">
                <Lock size={11} />
                {badge.required} {badge.required === 1 ? 'share' : 'shares'}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

// 5. Milestone Progress Bar
export function MilestoneProgress({ shares = 0 }) {
  let info = getNextBadgeInfo(shares)

  return (
    <div className="milestone-box">
      <div className="milestone-head">
        <strong>
          {info.allEarned
            ? 'All Badges Unlocked — Sharing Champion!'
            : `Next Badge: ${info.nextBadge.name}`}
        </strong>
        <span>
          {info.allEarned
            ? `${info.current} shares`
            : `${info.current} / ${info.target} shares`}
        </span>
      </div>
      <div className="milestone-track">
        <div
          className="milestone-fill"
          style={{ width: `${info.percent}%` }}
        />
      </div>
    </div>
  )
}

// 6. Community Contributors Leaderboard (NO emails or phones shown!)
export function LeaderboardPanel({ contributors = [], currentUserId = '' }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Trophy size={19} color="#f5c978" />
          Community Contributors
        </h3>
        <span className="badge badge-admin">
          <Award size={12} />
          Top Ranked
        </span>
      </div>

      {contributors.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          No community contributors ranked yet. Complete a sharing transaction to
          appear on the leaderboard!
        </p>
      ) : (
        <div className="leaderboard-list">
          {contributors.map((person, index) => {
            let rank = index + 1
            let isSelf = person._id === currentUserId
            let rankClass = rank <= 3 ? `rank-${rank}` : ''
            let badges = Array.isArray(person.badges) ? person.badges : []
            return (
              <div key={person._id} className={`leader-row ${rankClass}`}>
                <span className="leader-rank">{rank}</span>
                <span
                  className={`table-avatar ${
                    person.role === 'admin' ? 'table-avatar-admin' : ''
                  }`}
                >
                  {getInitials(person.name)}
                </span>
                <div className="leader-info">
                  <div className="leader-name">
                    {person.name}
                    {isSelf && <span className="you-tag">You</span>}
                  </div>
                  <div className="leader-sub">
                    {person.successfulShares || 0}{' '}
                    {(person.successfulShares || 0) === 1 ? 'share' : 'shares'} •{' '}
                    {person.contributionLikes || 0}{' '}
                    {(person.contributionLikes || 0) === 1 ? 'like' : 'likes'}
                  </div>
                </div>
                {badges.length > 0 && (
                  <div className="leader-badges" title={badges.join(', ')}>
                    {badges.slice(-3).map((bName) => (
                      <BadgeArtwork key={bName} name={bName} size={28} />
                    ))}
                  </div>
                )}
                <div className="leader-score">
                  <strong>{person.contributionScore || 0}</strong>
                  <span>Points</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
