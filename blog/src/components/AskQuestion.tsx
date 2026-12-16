import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { AskContact } from '../lib/intercom'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * The blog's "ask" box, shown 30s into a post (lib/intercom.ts decides when).
 * The hint is the textarea's placeholder: light grey, never sent. The Send
 * button stays off until the reader types, and only their words are sent.
 * Name and email are optional; with an email, our reply also reaches their inbox.
 */
export function AskQuestion({
  onSend,
  onClose,
}: {
  onSend: (text: string, contact: AskContact) => void
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const emailBad = email.trim().length > 0 && !EMAIL_OK.test(email.trim())
  const ready = text.trim().length > 0 && !emailBad

  useEffect(() => {
    // Focus without scrolling the article under the reader.
    box.current?.focus({ preventScroll: true })
  }, [])

  const send = () => {
    if (ready) onSend(text, { name, email })
  }

  return createPortal(
    <form
      className="lsr-ask"
      role="dialog"
      aria-label="Ask the Lesser Tax team a question"
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <button type="button" className="lsr-ask-close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <textarea
        ref={box}
        className="lsr-ask-input"
        rows={3}
        maxLength={2000}
        placeholder="Got a question about this guide? Ask it here."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            send()
          }
        }}
      />
      <p className="lsr-ask-note">Add your email to get our reply in your inbox too.</p>
      <div className="lsr-ask-row">
        <input
          className="lsr-ask-field"
          type="text"
          name="name"
          autoComplete="name"
          maxLength={80}
          placeholder="Name"
          aria-label="Your name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="lsr-ask-field"
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          placeholder="Email"
          aria-label="Your email (optional)"
          aria-invalid={emailBad || undefined}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {emailBad && <p className="lsr-ask-error">Check the email address.</p>}
      <button type="submit" className="lsr-ask-send" disabled={!ready}>
        Send
      </button>
    </form>,
    document.body
  )
}
