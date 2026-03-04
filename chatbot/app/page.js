'use client'

import { useState, useRef, useEffect } from 'react'

const BotIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 2a4 4 0 0 1 4 4v1h1a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3h1V6a4 4 0 0 1 4-4z"/>
    <circle cx="9" cy="13" r="1" fill="currentColor" stroke="none"/>
    <circle cx="15" cy="13" r="1" fill="currentColor" stroke="none"/>
  </svg>
)

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="7" r="4"/>
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
)

const SendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
)

function Message({ msg, isStreaming }) {
  const isUser = msg.role === 'user'
  return (
    <div className="message-enter" style={{
      display: 'flex',
      gap: '14px',
      alignItems: 'flex-start',
      padding: '20px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      {/* Avatar */}
      <div style={{
        flexShrink: 0,
        width: 34,
        height: 34,
        borderRadius: 10,
        background: isUser ? 'var(--surface-2)' : 'var(--accent-dim)',
        border: `1px solid ${isUser ? 'var(--border)' : 'rgba(249,115,22,0.3)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: isUser ? 'var(--text-muted)' : 'var(--accent)',
        marginTop: 2,
      }}>
        {isUser ? <UserIcon /> : <BotIcon />}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '11px',
          fontWeight: 500,
          color: isUser ? 'var(--text-muted)' : 'var(--accent)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          marginBottom: 8,
        }}>
          {isUser ? 'You' : 'Claude'}
        </div>
        <div style={{
          color: 'var(--text)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: 1.8,
        }}>
          {msg.content}
          {isStreaming && <span className="cursor-blink" />}
        </div>
      </div>
    </div>
  )
}

const STARTERS = [
  'Explain quantum computing simply',
  'Write a haiku about the ocean',
  'What should I learn to code in 2025?',
  'Give me a fun fact',
]

export default function ChatPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent])

  const autoResize = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }

  const send = async (text) => {
    const content = (text ?? input).trim()
    if (!content || loading) return

    const userMsg = { role: 'user', content }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    setStreamingContent('')

    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      })

      if (!res.ok) throw new Error('API error')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let full = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value, { stream: true })
        setStreamingContent(full)
      }

      setMessages(prev => [...prev, { role: 'assistant', content: full }])
      setStreamingContent('')
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Something went wrong. Check your API key or try again.',
      }])
      setStreamingContent('')
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const isEmpty = messages.length === 0 && !streamingContent

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100dvh',
      maxWidth: 760,
      margin: '0 auto',
      padding: '0 20px',
    }}>

      {/* Header */}
      <header style={{
        padding: '24px 0 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        flexShrink: 0,
      }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
        }}>
          <BotIcon />
        </div>
        <div>
          <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 20, lineHeight: 1 }}>
            Claude Chat
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, letterSpacing: '0.04em' }}>
            powered by Anthropic
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e' }} />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>online</span>
        </div>
      </header>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', paddingTop: 8 }}>
        {isEmpty ? (
          <div style={{ paddingTop: 60, textAlign: 'center' }}>
            <div style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 36,
              marginBottom: 12,
              color: 'var(--text)',
            }}>
              What's on your mind?
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 40, fontSize: 14 }}>
              Ask anything — I'm here to help.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {STARTERS.map(s => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: '10px 16px',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: 13,
                    transition: 'all 0.15s',
                    fontFamily: 'inherit',
                  }}
                  onMouseEnter={e => {
                    e.target.style.borderColor = 'var(--accent)'
                    e.target.style.color = 'var(--text)'
                  }}
                  onMouseLeave={e => {
                    e.target.style.borderColor = 'var(--border)'
                    e.target.style.color = 'var(--text-muted)'
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <Message key={i} msg={msg} isStreaming={false} />
            ))}
            {(loading || streamingContent) && (
              <Message
                msg={{ role: 'assistant', content: streamingContent || '' }}
                isStreaming={!streamingContent ? false : true}
              />
            )}
            {loading && !streamingContent && (
              <div style={{ padding: '20px 0', display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: 'var(--accent-dim)',
                  border: '1px solid rgba(249,115,22,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent)',
                }}>
                  <BotIcon />
                </div>
                <div className="spinner" />
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '16px 0 24px',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 10,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: var(--radius),
          padding: '12px 14px',
          transition: 'border-color 0.2s',
        }}
          onFocus={() => {}}
        >
          <textarea
            ref={el => { textareaRef.current = el; inputRef.current = el }}
            rows={1}
            value={input}
            onChange={e => { setInput(e.target.value); autoResize() }}
            onKeyDown={handleKey}
            placeholder="Message Claude..."
            disabled={loading}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text)',
              fontFamily: 'inherit',
              fontSize: 14,
              lineHeight: 1.6,
              resize: 'none',
              overflowY: 'auto',
              maxHeight: 160,
            }}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || loading}
            style={{
              flexShrink: 0,
              width: 34,
              height: 34,
              borderRadius: 9,
              border: 'none',
              background: input.trim() && !loading ? 'var(--accent)' : 'var(--surface-2)',
              color: input.trim() && !loading ? '#fff' : 'var(--text-muted)',
              cursor: input.trim() && !loading ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s',
              marginBottom: 1,
            }}
          >
            <SendIcon />
          </button>
        </div>
        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 10, opacity: 0.6 }}>
          Claude can make mistakes. Verify important info.
        </p>
      </div>
    </div>
  )
}
