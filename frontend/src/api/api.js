import axios from 'axios'

const TOKEN_KEY = 'borrowbox_token'

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

// Attach JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Broadcast unauthorized event when a protected request gets 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    const isAuthRoute = url.includes('/login') || url.includes('/register')

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event('borrowbox:unauthorized'))
    }

    return Promise.reject(error)
  }
)

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export default api
