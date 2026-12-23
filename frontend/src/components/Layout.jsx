import { useState, useRef, useEffect } from 'react'
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
  PlusCircle,
  Package,
  ClipboardList,
  MessageSquare,
  History,
  User,
  Users,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BorrowBoxLogo } from './BrandGraphics'
import { getInitials } from '../utils/helpers'
import './Layout.css'

const USER_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/browse', label: 'Browse Items', icon: Search },
  { to: '/add-item', label: 'Add Item', icon: PlusCircle },
  { to: '/my-items', label: 'My Items', icon: Package },
  { to: '/requests', label: 'My Requests', icon: ClipboardList },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/history', label: 'Borrowing History', icon: History },
  { to: '/profile', label: 'Profile', icon: User },
]

const ADMIN_NAV = [
  { to: '/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Manage Users', icon: Users },
  { to: '/admin/requests', label: 'Manage Requests', icon: ShieldCheck },
]

function getPageTitle(pathname) {
  if (pathname.startsWith('/admin/users')) return 'Manage Users'
  if (pathname.startsWith('/admin/requests')) return 'Manage Requests'
  if (pathname === '/admin') return 'Admin Dashboard'
  if (pathname === '/dashboard') return 'Dashboard'
  if (pathname === '/browse') return 'Browse Items'
  if (pathname.startsWith('/items/')) return 'Item Details'
  if (pathname === '/add-item') return 'Add Item'
  if (pathname === '/my-items') return 'My Items'
  if (pathname === '/requests') return 'My Requests'
  if (pathname.startsWith('/messages')) return 'Messages'
  if (pathname === '/history') return 'Borrowing History'
  if (pathname === '/profile') return 'Profile'
  return 'BorrowBox'
}

export function Layout({ children }) {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const pageTitle = getPageTitle(location.pathname)
  const isAdminRoute = location.pathname.startsWith('/admin')

  useEffect(() => {
    setSidebarOpen(false)
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Link to={isAdmin ? '/admin' : '/dashboard'} className="sidebar-brand">
          <span className="brand-mark">
            <BorrowBoxLogo size={26} />
          </span>
          <span>
            <span className="brand-name">BorrowBox</span>
            <span className="brand-tag">Share More. Own Less.</span>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {/* Admins get full Admin Console controls AND full Community Hub access */}
          {isAdmin && (
            <div className="sidebar-group">
              <div className="sidebar-section-label">Admin Console</div>
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `nav-item ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </div>
          )}

          <div className="sidebar-group">
            <div className="sidebar-section-label">
              {isAdmin ? 'Borrow & Lend' : 'Workspace'}
            </div>
            {USER_NAV.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-chip">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div className="user-chip-info">
              <div className="user-chip-name">{user?.name || 'Member'}</div>
              <div className="user-chip-role">
                {isAdmin ? 'Administrator' : 'Community Member'}
              </div>
            </div>
          </div>
          <button type="button" className="nav-item" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="topbar-title">{pageTitle}</h1>
            <span className="topbar-breadcrumb">
              {isAdminRoute ? 'Admin Console' : 'Community Hub'}
            </span>
          </div>

          <div className="topbar-right">
            <Link to="/add-item" className="btn btn-primary btn-sm">
              <PlusCircle size={16} />
              <span>List Item</span>
            </Link>

            <div className="profile-menu-wrap" ref={menuRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
              >
                <span className="user-avatar">{getInitials(user?.name)}</span>
                <span className="profile-trigger-name">{user?.name}</span>
                <ChevronDown size={15} color="#b9a899" />
              </button>

              {menuOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <Link to="/profile" className="dropdown-item">
                    <User size={16} />
                    <span>My Profile</span>
                  </Link>
                  <Link to="/my-items" className="dropdown-item">
                    <Package size={16} />
                    <span>My Items</span>
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="dropdown-item">
                      <ShieldCheck size={16} />
                      <span>Admin Console</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    className="dropdown-item danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="app-content fade-up">{children}</main>
      </div>
    </div>
  )
}

export default Layout
