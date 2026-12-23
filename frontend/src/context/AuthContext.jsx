import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api, {
  getStoredToken,
  setStoredToken,
  clearStoredToken,
} from '../api/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    clearStoredToken()
    setToken(null)
    setUser(null)
  }, [])

  // Fetch the authenticated user's profile from the backend
  const fetchProfile = useCallback(async () => {
    const activeToken = getStoredToken()
    if (!activeToken) {
      setUser(null)
      setToken(null)
      setLoading(false)
      return null
    }

    try {
      const response = await api.get('/profile', { params: { t: Date.now() } })
      if (response.data && response.data._id) {
        setUser(response.data)
        setToken(activeToken)
        return response.data
      }
      clearSession()
      return null
    } catch {
      clearSession()
      return null
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  // Verify token on initial app mount (never auto-logs in without a valid stored token)
  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  // Listen for 401 unauthorized events from Axios interceptor
  useEffect(() => {
    function handleUnauthorized() {
      clearSession()
    }
    window.addEventListener('borrowbox:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('borrowbox:unauthorized', handleUnauthorized)
  }, [clearSession])

  // Keep tabs synchronized if another tab logs out or switches accounts
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === 'borrowbox_token') {
        if (!event.newValue) {
          setToken(null)
          setUser(null)
        } else {
          setToken(event.newValue)
          setLoading(true)
          fetchProfile()
        }
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [fetchProfile])

  // Login using exact backend response: { message, Token }
  const login = async (email, password) => {
    clearSession()
    const response = await api.post('/login', { email, password })
    const data = response.data || {}

    if (!data.Token) {
      throw new Error(data.message || 'Invalid email or password.')
    }

    setStoredToken(data.Token)
    setToken(data.Token)

    const profileRes = await api.get('/profile')
    const profile = profileRes.data

    if (!profile || !profile._id) {
      clearSession()
      throw new Error('Could not load your account profile.')
    }

    setUser(profile)
    return profile
  }

  // Logout calls backend endpoint (best effort) and always clears local session
  const logout = async () => {
    try {
      if (getStoredToken()) {
        await api.post('/logout')
      }
    } catch {
      // Clear local session even if backend logout fails or token expired
    } finally {
      clearSession()
    }
  }

  const updateUserState = (updatedUser) => {
    setUser(updatedUser)
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === 'admin',
    login,
    logout,
    refreshProfile: fetchProfile,
    updateUserState,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
