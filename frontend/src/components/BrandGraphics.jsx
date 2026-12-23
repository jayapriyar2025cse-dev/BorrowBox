// Custom BorrowBox geometric brand symbols, category marks & editorial ornaments
// Pure inline SVG — zero external dependencies, simple and beginner-friendly

// Signature BorrowBox "B + Box" brand symbol
export function BorrowBoxLogo({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Isometric 3D box shell */}
      <path
        d="M20 3L35 11.2V28.8L20 37L5 28.8V11.2L20 3Z"
        fill="url(#bb_box_outer)"
      />
      {/* Top open-box lid facet */}
      <path
        d="M20 3L35 11.2L20 19.2L5 11.2L20 3Z"
        fill="#FBF6EF"
        fillOpacity="0.94"
      />
      {/* Left shaded box wall */}
      <path
        d="M5 11.2L20 19.2V37L5 28.8V11.2Z"
        fill="#5A1529"
      />
      {/* Right warm orange box wall */}
      <path
        d="M35 11.2L20 19.2V37L35 28.8V11.2Z"
        fill="#C95224"
      />
      {/* Top flap seam diamond */}
      <path
        d="M20 7.2L26.6 10.9L20 14.6L13.4 10.9L20 7.2Z"
        fill="#E86A33"
        fillOpacity="0.9"
      />
      {/* Crisp geometric "B" integrated across the front face of the box */}
      <path
        d="M14.2 19.6H21.2C23.5 19.6 25 20.8 25 22.7C25 24 24.2 25 23 25.4C24.6 25.8 25.6 27 25.6 28.6C25.6 30.8 23.8 32.2 21.1 32.2H14.2V19.6ZM17.6 24.4H20.4C21.3 24.4 21.9 23.9 21.9 23.1C21.9 22.4 21.3 21.9 20.4 21.9H17.6V24.4ZM17.6 29.8H20.7C21.7 29.8 22.3 29.2 22.3 28.4C22.3 27.5 21.7 26.9 20.7 26.9H17.6V29.8Z"
        fill="#FBF6EF"
      />
      <defs>
        <linearGradient
          id="bb_box_outer"
          x1="5"
          y1="3"
          x2="35"
          y2="37"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#E86A33" />
          <stop offset="1" stopColor="#6E1D34" />
        </linearGradient>
      </defs>
    </svg>
  )
}

// Custom warm-toned geometric category icons
export function CategoryGlyph({ category, size = 20 }) {
  const key = (category || 'others').toLowerCase()

  if (key === 'books') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="4" y="5" width="9" height="18" rx="2.5" fill="#E86A33" />
        <rect x="14" y="3" width="10" height="20" rx="2.5" fill="#FBF6EF" />
        <path d="M17.5 3V11L19.5 9.4L21.5 11V3H17.5Z" fill="#8C2340" />
        <rect x="4" y="23" width="20" height="2.4" rx="1.2" fill="#D99B3C" />
      </svg>
    )
  }

  if (key === 'electronics') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="3" y="6" width="22" height="14" rx="3" fill="#6E1D34" stroke="#FBF6EF" strokeOpacity="0.7" strokeWidth="1.4" />
        <rect x="6" y="9" width="16" height="8" rx="1.5" fill="#E86A33" />
        <path d="M9.5 13H12.5L14 10.5L15.8 15.5L17.4 13H19" stroke="#FBF6EF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 22.5H20" stroke="#FBF6EF" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )
  }

  if (key === 'sports') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="10.5" fill="#E86A33" />
        <path d="M4.2 14H23.8M14 3.5V24.5" stroke="#241616" strokeWidth="1.8" />
        <path d="M7.5 6.8C10 9.4 10 18.6 7.5 21.2M20.5 6.8C18 9.4 18 18.6 20.5 21.2" stroke="#FBF6EF" strokeOpacity="0.75" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  }

  if (key === 'tools') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="4" y="10" width="20" height="13" rx="3" fill="#8C2340" />
        <path d="M10 10V7.5C10 6.1 11.1 5 12.5 5H15.5C16.9 5 18 6.1 18 7.5V10" stroke="#FBF6EF" strokeWidth="1.8" />
        <rect x="4" y="14.5" width="20" height="2.4" fill="#FBF6EF" fillOpacity="0.25" />
        <rect x="11.5" y="13.5" width="5" height="4.5" rx="1.2" fill="#E86A33" />
      </svg>
    )
  }

  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="9" height="9" rx="2.5" fill="#E86A33" />
      <circle cx="19.5" cy="8.5" r="4.5" fill="#FBF6EF" />
      <circle cx="8.5" cy="19.5" r="4.5" fill="#8C2340" />
      <rect x="15" y="15" width="9" height="9" rx="2.5" fill="#D99B3C" />
    </svg>
  )
}

export function SectionOrnament() {
  return (
    <div className="section-ornament" aria-hidden="true">
      <span className="ornament-line" />
      <svg width="30" height="16" viewBox="0 0 30 16" fill="none">
        <path d="M15 1L22 8L15 15L8 8L15 1Z" fill="#E86A33" fillOpacity="0.92" />
        <circle cx="15" cy="8" r="2.2" fill="#FBF6EF" />
        <circle cx="2.5" cy="8" r="1.8" fill="#8C2340" />
        <circle cx="27.5" cy="8" r="1.8" fill="#8C2340" />
      </svg>
      <span className="ornament-line ornament-line-right" />
    </div>
  )
}

export function CornerGeometricMark({ className = '' }) {
  return (
    <svg
      className={`corner-geo-mark ${className}`}
      width="92"
      height="92"
      viewBox="0 0 92 92"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="70" cy="22" r="30" stroke="#E86A33" strokeOpacity="0.18" strokeWidth="1.2" />
      <circle cx="70" cy="22" r="20" stroke="#FBF6EF" strokeOpacity="0.1" strokeWidth="1" />
      <path d="M70 9L81 22L70 35L59 22L70 9Z" fill="#8C2340" fillOpacity="0.28" />
      <circle cx="70" cy="22" r="3.2" fill="#E86A33" fillOpacity="0.72" />
    </svg>
  )
}

export function EmptyBoxIllustration({ size = 84 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="40" fill="url(#empty_glow)" />
      <ellipse cx="48" cy="74" rx="26" ry="6" fill="#000000" fillOpacity="0.42" />
      <path d="M48 22L74 35.5V60.5L48 74L22 60.5V35.5L48 22Z" fill="#5A1529" stroke="#FBF6EF" strokeOpacity="0.2" strokeWidth="1.2" />
      <path d="M48 22L74 35.5L48 49L22 35.5L48 22Z" fill="#FBF6EF" fillOpacity="0.92" />
      <path d="M22 35.5L48 49V74L22 60.5V35.5Z" fill="#6E1D34" />
      <path d="M74 35.5L48 49V74L74 60.5V35.5Z" fill="#C95224" />
      <path d="M48 28.5L60.5 35L48 41.5L35.5 35L48 28.5Z" fill="#E86A33" fillOpacity="0.88" />
      <circle cx="74" cy="22" r="4" fill="#F28C4B" fillOpacity="0.85" />
      <circle cx="20" cy="28" r="2.6" fill="#D99B3C" fillOpacity="0.75" />
      <defs>
        <radialGradient id="empty_glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(48 48) rotate(90) scale(40)">
          <stop stopColor="#E86A33" stopOpacity="0.24" />
          <stop offset="1" stopColor="#5A1529" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}
