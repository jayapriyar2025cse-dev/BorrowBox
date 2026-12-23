import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Send,
  RefreshCw,
  Lock,
  AlertCircle,
  MessageSquare,
} from 'lucide-react'
import api from '../api/api'
import { useAuth } from '../context/AuthContext'
import { EmptyBoxIllustration } from '../components/BrandGraphics'
import { getItemImage, getFallbackImage } from '../utils/images'
import {
  getErrorMessage,
  formatDateTime,
  getStatusBadgeClass,
  getId,
} from '../utils/helpers'
import './Pages.css'

const CHAT_STATUSES = ['Accepted', 'Borrowed', 'Completed']

export function Messages({ onNotify }) {
  const { requestId: routeRequestId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const bottomRef = useRef(null)

  const [threads, setThreads] = useState([])
  const [selectedId, setSelectedId] = useState(routeRequestId || '')
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [loadingThreads, setLoadingThreads] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadThreads() {
      setLoadingThreads(true)
      setError('')
      try {
        const [sentRes, receivedRes] = await Promise.all([
          api.get('/request/sent'),
          api.get('/request/received'),
        ])
        if (!active) return

        const sentList = Array.isArray(sentRes.data?.data) ? sentRes.data.data : []
        const receivedList = Array.isArray(receivedRes.data?.data)
          ? receivedRes.data.data
          : []

        const eligible = [
          ...sentList.map((r) => ({
            ...r,
            roleLabel: 'Borrower',
            otherName: r.lenderId?.name || 'Lender',
          })),
          ...receivedList.map((r) => ({
            ...r,
            roleLabel: 'Lender',
            otherName: r.borrowerId?.name || 'Borrower',
          })),
        ]
          .filter((r) => CHAT_STATUSES.includes(r.status))
          .sort(
            (a, b) =>
              new Date(b.updatedAt || b.createdAt || 0) -
              new Date(a.updatedAt || a.createdAt || 0)
          )

        setThreads(eligible)

        if (routeRequestId) {
          setSelectedId(routeRequestId)
        } else if (eligible.length > 0) {
          setSelectedId((prev) => prev || eligible[0]._id)
        }
      } catch (err) {
        if (!active) return
        setError(getErrorMessage(err, 'Could not load your conversations.'))
      } finally {
        if (active) setLoadingThreads(false)
      }
    }
    loadThreads()
    return () => {
      active = false
    }
  }, [routeRequestId])

  const selectedThread = threads.find((t) => t._id === selectedId) || null
  const canSend =
    selectedThread &&
    (selectedThread.status === 'Accepted' || selectedThread.status === 'Borrowed')

  const fetchMessages = async (reqId) => {
    if (!reqId) return
    setLoadingMessages(true)
    setError('')
    try {
      const res = await api.get(`/request/${reqId}/messages`)
      setMessages(Array.isArray(res.data?.data) ? res.data.data : [])
    } catch (err) {
      setMessages([])
      setError(
        getErrorMessage(
          err,
          'Chat is not available for this request or you do not have access.'
        )
      )
    } finally {
      setLoadingMessages(false)
    }
  }

  useEffect(() => {
    if (selectedId && selectedThread) {
      fetchMessages(selectedId)
    } else {
      setMessages([])
    }
  }, [selectedId, Boolean(selectedThread)])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSelectThread = (threadId) => {
    setSelectedId(threadId)
    navigate(`/messages/${threadId}`, { replace: true })
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!selectedId || !canSend) return
    const trimmed = draft.trim()
    if (!trimmed) return

    setSending(true)
    setError('')
    try {
      await api.post(`/request/${selectedId}/messages`, { message: trimmed })
      setDraft('')
      await fetchMessages(selectedId)
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not send message.')
      setError(msg)
      if (onNotify) {
        onNotify({ type: 'error', message: msg })
      }
    } finally {
      setSending(false)
    }
  }

  if (loadingThreads) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading conversations…</p>
      </div>
    )
  }

  return (
    <div className="fade-up">
      <div className="page-header" style={{ marginBottom: 18 }}>
        <div>
          <h2>Private Messages</h2>
          <p>
            Coordinate pickup and return details for accepted, borrowed, and
            completed requests. Messages refresh via API.
          </p>
        </div>
      </div>

      {threads.length === 0 ? (
        <div className="empty-state">
          <EmptyBoxIllustration />
          <h3>No active conversations</h3>
          <p>
            Chat becomes available once a borrowing request is Accepted or
            Borrowed. Completed conversations remain readable here.
          </p>
          <Link to="/requests" className="btn btn-primary btn-sm">
            Go to My Requests
          </Link>
        </div>
      ) : (
        <div className="chat-layout">
          {/* Conversation list */}
          <aside className="chat-sidebar">
            <div className="chat-sidebar-header">
              <strong style={{ fontSize: '0.94rem' }}>Conversations</strong>
              <span className="badge badge-category">{threads.length}</span>
            </div>

            <div className="chat-thread-list">
              {threads.map((thread) => {
                const item = thread.itemId || {}
                const isActive = thread._id === selectedId
                return (
                  <button
                    key={thread._id}
                    type="button"
                    className={`chat-thread ${isActive ? 'active' : ''}`}
                    onClick={() => handleSelectThread(thread._id)}
                  >
                    <img
                      src={getItemImage(item)}
                      alt={item.name || 'Item'}
                      className="mini-thumb"
                      style={{ width: 46, height: 42 }}
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = getFallbackImage(item.category, item._id)
                      }}
                    />
                    <div className="mini-info">
                      <div className="mini-title">
                        {item.name || 'Borrowed Item'}
                      </div>
                      <div className="mini-sub">
                        {thread.otherName} • {thread.status}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Active chat window */}
          <section className="chat-main">
            {!selectedThread ? (
              <div className="loading-screen" style={{ minHeight: 300 }}>
                <Lock size={28} color="#94a3b8" />
                <p style={{ maxWidth: 360, textAlign: 'center' }}>
                  {routeRequestId
                    ? 'Chat is unavailable for this request. Only Accepted, Borrowed, or Completed requests you participate in can be accessed.'
                    : 'Select a conversation on the left to read or send messages.'}
                </p>
              </div>
            ) : (
              <>
                <div className="chat-header">
                  <div>
                    <h3 style={{ fontSize: '1.08rem' }}>
                      {selectedThread.itemId?.name || 'Borrowed Item'}
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Chatting with <strong>{selectedThread.otherName}</strong> (You
                      are the {selectedThread.roleLabel})
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      className={`badge ${getStatusBadgeClass(selectedThread.status)}`}
                    >
                      {selectedThread.status}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => fetchMessages(selectedId)}
                      disabled={loadingMessages}
                    >
                      <RefreshCw size={14} />
                      Refresh
                    </button>
                  </div>
                </div>

                <div className="chat-messages">
                  {error && (
                    <div className="alert alert-error">
                      <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{error}</span>
                    </div>
                  )}

                  {loadingMessages ? (
                    <div className="loading-screen" style={{ minHeight: 200 }}>
                      <div className="spinner spinner-sm" />
                      <p>Loading messages…</p>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="loading-screen" style={{ minHeight: 220 }}>
                      <MessageSquare size={28} color="#64748b" />
                      <p>No messages yet. Say hello to coordinate pickup!</p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const senderId = getId(msg.senderId)
                      const isMine = senderId === user?._id
                      const senderName = isMine
                        ? 'You'
                        : msg.senderId?.name || selectedThread.otherName
                      return (
                        <div
                          key={msg._id}
                          className={`msg-row ${isMine ? 'mine' : 'theirs'}`}
                        >
                          <div className="msg-meta">
                            {senderName}
                            {msg.createdAt ? ` • ${formatDateTime(msg.createdAt)}` : ''}
                          </div>
                          <div className="msg-bubble">{msg.message}</div>
                        </div>
                      )
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {canSend ? (
                  <form onSubmit={handleSend} className="chat-input-bar">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Write a message (max 1000 characters)…"
                      maxLength={1000}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={sending || !draft.trim()}
                    >
                      <Send size={16} />
                      {sending ? 'Sending…' : 'Send'}
                    </button>
                  </form>
                ) : (
                  <div className="chat-readonly-bar">
                    <Lock size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
                    This request is Completed. You can read the conversation history,
                    but new messages are disabled.
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default Messages
