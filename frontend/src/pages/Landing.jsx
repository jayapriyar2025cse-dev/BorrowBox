import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShieldCheck,
  MessageSquare,
  RefreshCw,
  HeartHandshake,
  Sparkles,
  CheckCircle2,
  PackagePlus,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  BorrowBoxLogo,
  CategoryGlyph,
  SectionOrnament,
  CornerGeometricMark,
} from '../components/BrandGraphics'
import { CATEGORY_OPTIONS, HERO_IMAGE, AUTH_IMAGE } from '../utils/images'
import './Landing.css'

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: PackagePlus,
    title: 'List or Browse',
    desc: 'Share unused books, electronics, gear, or tools — or discover items available nearby.',
  },
  {
    step: '02',
    icon: HeartHandshake,
    title: 'Request to Borrow',
    desc: 'Send a simple borrowing request with a short note. The owner accepts or declines.',
  },
  {
    step: '03',
    icon: MessageSquare,
    title: 'Chat & Hand Over',
    desc: 'Once accepted, coordinate privately in request chat and confirm handover together.',
  },
  {
    step: '04',
    icon: RefreshCw,
    title: 'Return & Complete',
    desc: 'Both borrower and lender confirm the return so the item becomes available again.',
  },
]

const CATEGORY_COPY = {
  Books: 'Textbooks, novels, study guides, and design references ready for your next chapter.',
  Electronics: 'Laptops, headphones, cameras, and gadgets shared safely within your community.',
  Sports: 'Basketballs, rackets, and fitness gear for weekend matches without buying new.',
  Tools: 'Cordless drills, wrench sets, and DIY kits for quick home repairs and builds.',
  others: 'Camping lanterns, tripods, backpacks, speakers, and everyday essentials.',
}

const BENEFITS = [
  {
    icon: Sparkles,
    color: '#f28c4b',
    bg: 'rgba(232, 106, 51, 0.16)',
    title: 'Completely Free Sharing',
    desc: 'BorrowBox is built for community trust — zero rental fees, zero deposits, and zero payment walls.',
  },
  {
    icon: ShieldCheck,
    color: '#d99b3c',
    bg: 'rgba(217, 155, 60, 0.16)',
    title: 'Two-Person Verification',
    desc: 'Every handover and return requires confirmation from both borrower and lender to protect everyone.',
  },
  {
    icon: MessageSquare,
    color: '#c94c6b',
    bg: 'rgba(140, 35, 64, 0.28)',
    title: 'Private Request Messaging',
    desc: 'Each accepted borrowing request unlocks a private conversation exclusively for the two people involved.',
  },
]

const TICKER_ITEMS = [
  'Books & Textbooks',
  'Electronics & Audio',
  'Sports Gear',
  'Tools & DIY',
  'Zero Rental Fees',
  'Two-Person Verification',
  'Private Request Chat',
  'Community First',
]

export function Landing() {
  const { isAuthenticated, isAdmin, user, token, loading } = useAuth()
  const isLoggedIn = !loading && isAuthenticated === true && Boolean(user?._id) && Boolean(token)
  const dashboardPath = isLoggedIn ? (isAdmin ? '/admin' : '/dashboard') : '/login'
const browsePath = isLoggedIn ? '/browse' : '/login'
const openDashboardPath = isLoggedIn ? (isAdmin ? '/admin' : '/dashboard') : '/login'

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="container landing-nav-inner">
          <Link to="/" className="landing-brand">
            <span className="brand-mark">
              <BorrowBoxLogo size={26} />
            </span>
            <span>
              <span className="brand-name">BorrowBox</span>
              <span className="brand-tag">Share More. Own Less.</span>
            </span>
          </Link>

          <nav className="landing-nav-links" aria-label="Landing navigation">
            <a href="#how-it-works">How It Works</a>
            <a href="#categories">Featured Categories</a>
            <a href="#benefits">Why BorrowBox</a>
          </nav>

          <div className="landing-nav-actions">
            {isLoggedIn ? (
              <Link to={dashboardPath} className="btn btn-primary btn-sm">
                Go to Dashboard
                <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-watermark" aria-hidden="true">SHARE</div>
        <div className="hero-glow hero-glow-orange" />
        <div className="hero-glow hero-glow-burgundy" />
        <div className="hero-glow hero-glow-gold" />

        <div className="container hero-grid">
          <div className="fade-up">
            <div className="hero-pill">
              <Sparkles size={14} color="#f28c4b" />
              <span>Community Borrowing &amp; Lending</span>
            </div>

            <h1 className="hero-title">
              Borrow More.
              <br />
              <span className="gradient-text">Own Less.</span>
            </h1>

            <p className="hero-subtitle">
              BorrowBox connects neighbors and students to share books, electronics,
              sports gear, tools, and everyday essentials — completely free, verified
              by two-person handover confirmation.
            </p>

            <div className="hero-actions">
              <Link
                to={browsePath}
                state={isLoggedIn ? undefined : { from: { pathname: '/browse' } }}
                className="btn btn-primary btn-lg"
              >
                <Search size={18} />
                Browse Items
              </Link>
              <Link
                to={openDashboardPath}
                state={isLoggedIn ? undefined : { from: { pathname: '/dashboard' } }}
                className="btn btn-secondary btn-lg"
              >
                Open Dashboard
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="hero-highlights">
              <div className="hero-highlight-item">
                <CheckCircle2 size={17} className="hero-highlight-icon" />
                <span>Free community sharing</span>
              </div>
              <div className="hero-highlight-item">
                <CheckCircle2 size={17} className="hero-highlight-icon" />
                <span>Dual handover verification</span>
              </div>
              <div className="hero-highlight-item">
                <CheckCircle2 size={17} className="hero-highlight-icon" />
                <span>One account to borrow &amp; lend</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-stage-ring" aria-hidden="true" />

            <div className="floating-chip floating-chip-top">
              <div
                className="floating-chip-icon"
                style={{ background: 'rgba(78, 154, 111, 0.2)', color: '#8ee0af' }}
              >
                <ShieldCheck size={18} />
              </div>
              <div>
                <strong>Handover Verified</strong>
                <span>Both parties confirmed</span>
              </div>
            </div>

            <div className="hero-orbit-card orbit-tools" aria-hidden="true">
              <img src="/images/cat-tools.jpg" alt="" />
              <span className="hero-orbit-label">
                <CategoryGlyph category="Tools" size={14} />
                Tools &amp; DIY
              </span>
            </div>

            <div className="hero-image-frame">
              <span className="hero-frame-corner corner-tl" aria-hidden="true" />
              <span className="hero-frame-corner corner-br" aria-hidden="true" />
              <img
                src={HERO_IMAGE}
                alt="3D translucent BorrowBox container with floating books, laptop, headphones, camera, basketball, and cordless drill"
              />
            </div>

            <div className="hero-orbit-card orbit-books" aria-hidden="true">
              <img src="/images/cat-books.jpg" alt="" />
              <span className="hero-orbit-label">
                <CategoryGlyph category="Books" size={14} />
                Books
              </span>
            </div>

            <div className="floating-chip floating-chip-bottom">
              <div
                className="floating-chip-icon"
                style={{ background: 'rgba(232, 106, 51, 0.18)', color: '#f28c4b' }}
              >
                <MessageSquare size={18} />
              </div>
              <div>
                <strong>Private Request Chat</strong>
                <span>Unlocked when accepted</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker-strip" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((label, idx) => (
            <span key={`${label}-${idx}`} className="ticker-item">
              <span className="ticker-dot" />
              {label}
            </span>
          ))}
        </div>
      </div>

      <section id="how-it-works" className="section">
        <div className="container">
          <div className="section-header">
            <SectionOrnament />
            <span className="section-eyebrow">Simple Workflow</span>
            <h2 className="section-title">How BorrowBox Works</h2>
            <p className="section-desc">
              From discovering an item to confirming its safe return, every step is
              transparent and built around mutual trust.
            </p>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.step} className="step-card">
                  <span className="step-bg-num" aria-hidden="true">{item.step}</span>
                  <span className="step-number">Step {item.step}</span>
                  <div className="step-icon">
                    <Icon size={23} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="categories" className="section">
        <div className="container">
          <div className="section-header">
            <SectionOrnament />
            <span className="section-eyebrow">Explore Categories</span>
            <h2 className="section-title">Things Your Community Shares</h2>
            <p className="section-desc">
              Browse across five curated categories. Sign in or create a free account
              to explore live listings from members.
            </p>
          </div>

          <div className="bento-showcase">
            {CATEGORY_OPTIONS.map((cat, index) => (
              <Link
                key={cat.value}
                to={isLoggedIn ? `/browse?category=${encodeURIComponent(cat.value)}` : '/login'}
                state={isLoggedIn ? undefined : { from: { pathname: '/browse' } }}
                className="showcase-card"
              >
                <div className="showcase-media">
                  <img src={cat.image} alt={`${cat.label} category showcase`} loading="lazy" />
                  <div className="showcase-scrim" />
                </div>

                <div className="showcase-top">
                  <span className="showcase-badge-pair">
                    <span className="showcase-glyph-chip">
                      <CategoryGlyph category={cat.value} size={20} />
                    </span>
                    <span className="showcase-index">0{index + 1}</span>
                  </span>
                  <span className="showcase-arrow" aria-hidden="true">
                    <ArrowUpRight size={18} />
                  </span>
                </div>

                <div className="showcase-body">
                  <span className="badge badge-category" style={{ width: 'fit-content' }}>
                    {cat.label}
                  </span>
                  <h3>{cat.label}</h3>
                  <p>{CATEGORY_COPY[cat.value]}</p>
                </div>
              </Link>
            ))}
          </div>

          <p className="showcase-note">
            Category previews shown above. Live available items are protected and displayed after you sign in.
          </p>
        </div>
      </section>

      <section id="benefits" className="section">
        <div className="container">
          <div className="section-header">
            <SectionOrnament />
            <span className="section-eyebrow">Why BorrowBox</span>
            <h2 className="section-title">Built for Trust &amp; Simplicity</h2>
            <p className="section-desc">
              A focused sharing experience with no clutter, no hidden fees, and clear
              accountability between borrower and lender.
            </p>
          </div>

          <div className="benefits-grid">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon
              return (
                <div
                  key={benefit.title}
                  className="benefit-card"
                  style={{ '--benefit-color': benefit.color }}
                >
                  <CornerGeometricMark />
                  <div
                    className="benefit-icon"
                    style={{ background: benefit.bg, color: benefit.color }}
                  >
                    <Icon size={24} />
                  </div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <CornerGeometricMark />
            <div className="cta-content">
              <h2>
                Ready to share more and{' '}
                <span className="gradient-text">own less?</span>
              </h2>
              <p>
                Join BorrowBox with your own private account. List items you rarely use
                and borrow what you need with confidence.
              </p>
              <div className="cta-actions">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Create Free Account
                  <ArrowRight size={18} />
                </Link>
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign In to Existing Account
                </Link>
              </div>
            </div>

            <div className="cta-visual" aria-hidden="true">
              <div className="cta-cube-frame">
                <img src={AUTH_IMAGE} alt="" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-about">
              <Link to="/" className="landing-brand">
                <span className="brand-mark">
                  <BorrowBoxLogo size={24} />
                </span>
                <span className="brand-name">BorrowBox</span>
              </Link>
              <p>
                Share More. Own Less. A modern community borrowing and lending platform
                for everyday items.
              </p>
            </div>

            <div className="footer-col">
              <h4>Platform</h4>
              <ul>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#categories">Categories</a></li>
                <li><a href="#benefits">Why BorrowBox</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Account</h4>
              <ul>
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/register">Register</Link></li>
                <li>
                  <Link
                    to={isLoggedIn ? '/browse' : '/login'}
                    state={isLoggedIn ? undefined : { from: { pathname: '/browse' } }}
                  >
                    Browse Items
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} BorrowBox. Community Borrowing &amp; Lending Platform.</span>
            <span>Share More. Own Less.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
