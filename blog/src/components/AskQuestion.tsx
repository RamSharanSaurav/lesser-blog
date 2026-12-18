import { useState } from 'react'
import { createPortal } from 'react-dom'
import type { AskContact, AskResult } from '../lib/intercom'
import { BLOG_QUESTION_MAX } from '../../../shared/blog-questions'
import topographic from '../../../client/public/images/home-v2/cta-topographic.svg?url'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * The blog's "ask" box: 5s into a post on desktop, after some scrolling on
 * phones (lib/intercom.ts decides when).
 * Styled like the website pop-ups, but it is a corner card: no backdrop and no
 * scroll lock, so the article stays readable. The Send button stays off until
 * the reader adds their own words.
 * Name and email are optional; with an email, our reply also reaches their inbox.
 * The question starts with the guide's title (the reader adds their words below
 * it), so we can see what they were reading. The box never takes focus: the
 * reader may be halfway through the article.
 */
export function AskQuestion({
  title,
  onSend,
  onClose,
}: {
  /** Title of the guide being read; the question starts with it. */
  title: string
  onSend: (text: string, contact: AskContact, trap: string) => Promise<AskResult>
  onClose: () => void
}) {
  const start = `${title.trim()}\n\n`
  const [text, setText] = useState(start)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [trap, setTrap] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | AskResult>('idle')
  const emailBad = email.trim().length > 0 && !EMAIL_OK.test(email.trim())
  // The title alone is not a question: the reader has to add something.
  const ready = text.trim() !== start.trim() && text.trim().length > 0 && !emailBad && status !== 'sending'

  const send = async () => {
    if (!ready) return
    setStatus('sending')
    setStatus(await onSend(text, { name, email }, trap))
  }

  const saved = status === 'saved'

  return createPortal(
    <form
      className="lsr-ask"
      role="dialog"
      aria-labelledby="lsr-ask-title"
      onSubmit={(e) => {
        e.preventDefault()
        void send()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div className="lsr-ask-head">
        <img className="lsr-ask-art" src={topographic} alt="" />
        <button type="button" className="lsr-ask-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <p id="lsr-ask-title" className="lsr-ask-title font-parafina">
          {saved ? 'Thanks, we have your question' : 'Got a question about this guide?'}
        </p>
        {!saved && <p className="lsr-ask-intro">Ask the Lesser Tax team about your own situation.</p>}
      </div>
      {saved ? (
        <div className="lsr-ask-body">
          <p className="lsr-ask-done" role="status">
            We will reply by email.
          </p>
        </div>
      ) : (
        <div className="lsr-ask-body">
          <label className="lsr-ask-label">
            Your question
            <textarea
              className="lsr-ask-input"
              rows={5}
              maxLength={BLOG_QUESTION_MAX}
              placeholder="Type your question here"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void send()
                }
              }}
            />
          </label>
          <div className="lsr-ask-fields">
            <label className="lsr-ask-label">
              <span>
                Name <small>(optional)</small>
              </span>
              <input
                className="lsr-ask-field"
                type="text"
                name="name"
                autoComplete="name"
                maxLength={80}
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="lsr-ask-label">
              <span>
                Email <small>(optional)</small>
              </span>
              <input
                className="lsr-ask-field"
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                placeholder="you@email.com"
                aria-invalid={emailBad || undefined}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
          </div>
          <p className="lsr-ask-note">Add your email to get our reply in your inbox too.</p>
          {emailBad && <p className="lsr-ask-error">Check the email address.</p>}
          {status === 'email-needed' && !email.trim() && (
            <p className="lsr-ask-error" role="alert">Chat is not available here. Add your email so we can reply.</p>
          )}
          {status === 'failed' && (
            <p className="lsr-ask-error" role="alert">We could not send that. Please try again.</p>
          )}
          <input
            className="lsr-ask-trap"
            type="text"
            name="lsr_trap"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />
          <button type="submit" className="lsr-ask-send" disabled={!ready}>
            {status === 'sending' ? 'Sending…' : 'Send question'}
          </button>
          <p className="lsr-ask-privacy">
            We save this so we can reply. <a href="/privacy">Privacy policy</a>
          </p>
        </div>
      )}
    </form>,
    document.body
  )
}
