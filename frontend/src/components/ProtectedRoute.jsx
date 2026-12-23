import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, user, token, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Checking your session…</p>
      </div>
    )
  }

  // Strictly require authenticated flag, valid user object, and valid token
  if (
    isAuthenticated !== true ||
    !user ||
    !user._id ||
    !token
  ) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Normal users can never access admin-only pages
  if (adminOnly && isAdmin === false) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default ProtectedRoute
