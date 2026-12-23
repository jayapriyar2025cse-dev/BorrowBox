export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback

  if (typeof error === 'string') return error

  if (error.response) {
    const data = error.response.data
    if (typeof data === 'string' && data.trim()) return data
    if (data?.message) return data.message
    if (data?.[' message']) return data[' message']
    if (error.response.status === 429) {
      return 'Too many attempts. Please wait a few minutes and try again.'
    }
    if (error.response.status === 401) {
      return 'Your session has expired. Please sign in again.'
    }
    if (error.response.status === 403) {
      return 'You do not have permission to perform this action.'
    }
    if (error.response.status === 404) {
      return 'The requested resource was not found.'
    }
  }

  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
    return 'Cannot connect to the BorrowBox server. Please make sure the backend is running on port 3001.'
  }

  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.'
  }

  return error.message || fallback
}

export function formatDate(dateString) {
  if (!dateString) return '—'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function getStatusBadgeClass(status) {
  switch ((status || '').toLowerCase()) {
    case 'available':
      return 'badge-available'
    case 'not available':
      return 'badge-not-available'
    case 'pending':
      return 'badge-pending'
    case 'accepted':
      return 'badge-accepted'
    case 'borrowed':
      return 'badge-borrowed'
    case 'completed':
      return 'badge-completed'
    case 'rejected':
      return 'badge-rejected'
    default:
      return 'badge-category'
  }
}

export function getConditionBadgeClass(condition) {
  switch ((condition || '').toLowerCase()) {
    case 'good':
      return 'badge-good'
    case 'fair':
      return 'badge-fair'
    case 'bad':
      return 'badge-bad'
    default:
      return 'badge-category'
  }
}

export function getInitials(name) {
  if (!name) return 'BB'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

export function getId(value) {
  if (!value) return ''
  if (typeof value === 'string') return value
  return value._id || ''
}
