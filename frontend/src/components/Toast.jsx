import { useEffect } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

export function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => {
      onClose()
    }, 3800)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null

  const type = toast.type || 'info'
  const Icon =
    type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info
  const iconColor =
    type === 'success' ? '#5cb382' : type === 'error' ? '#e25c5c' : '#f28c4b'

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast toast-${type}`}>
        <Icon size={18} color={iconColor} />
        <span>{toast.message}</span>
        <button
          type="button"
          className="toast-close"
          onClick={onClose}
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

export default Toast
