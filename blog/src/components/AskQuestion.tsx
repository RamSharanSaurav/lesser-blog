import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { AskContact, AskResult } from '../lib/intercom'
import { BLOG_QUESTION_MAX } from '../../../shared/blog-questions'
import topographic from '../../../client/public/images/home-v2/cta-topographic.svg?url'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * The blog's "ask" box: 5s into a post on desktop, after some scrolling on
 * phones (lib/intercom.ts decides when).
 * Styled like the website pop-ups, but it is a corner card: no backdrop and no
 * scroll lock, so the article stays readable. Send is never greyed out: pressing
 * it checks the form and says, under the field, what is missing or wrong.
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
  // Messages appear once the reader has pressed Send, then follow what they type.
  const [tried, setTried] = useState(false)
  const questionRef = useRef<HTMLTextAreaElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const typed = text.trim()
  // The title alone is not a question: the reader has to add something.
  const questionError =
    typed.length === 0
      ? 'Please type your question.'
      : typed === start.trim()
        ? 'Please add your question below the guide title.'
        : null
  const emailEntered = email.trim().length > 0
  const emailError = emailEntered
    ? EMAIL_OK.test(email.trim())
      ? null
      : 'Enter a valid email address.'
    : status === 'email-needed'
      ? 'Chat is not available here. Add your email so we can reply.'
      : null

  const send = async () => {
    if (status === 'sending') return
    setTried(true)
    // The first problem gets the cursor, so the reader sees what to fix.
    if (questionError) return questionRef.current?.focus()
    if (emailEntered && emailError) return emailRef.current?.focus()
    setStatus('sending')
    const result = await onSend(text, { name, email }, trap)
    setStatus(result)
    if (result === 'email-needed') emailRef.current?.focus()
  }

  const saved = status === 'saved'

  return createPortal(
    <form
      className="lsr-ask"
      noValidate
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
              ref={questionRef}
              className="lsr-ask-input"
              rows={5}
              maxLength={BLOG_QUESTION_MAX}
              placeholder="Type your question here"
              aria-invalid={(tried && !!questionError) || undefined}
              aria-describedby={tried && questionError ? 'lsr-ask-q-error' : undefined}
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
          {tried && questionError && (
            <p id="lsr-ask-q-error" className="lsr-ask-error" role="alert">
              {questionError}
            </p>
          )}
          <div className="lsr-ask-fields">
            <div className="lsr-ask-cell">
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
            </div>
            <div className="lsr-ask-cell">
              <label className="lsr-ask-label">
                <span>
                  Email <small>(optional)</small>
                </span>
                <input
                  ref={emailRef}
                  className="lsr-ask-field"
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                  placeholder="you@email.com"
                  aria-invalid={(!!emailError && (tried || status === 'email-needed')) || undefined}
                  aria-describedby={emailError && (tried || status === 'email-needed') ? 'lsr-ask-e-error' : undefined}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              {emailError && (tried || status === 'email-needed') && (
                <p id="lsr-ask-e-error" className="lsr-ask-error" role="alert">
                  {emailError}
                </p>
              )}
            </div>
          </div>
          <p className="lsr-ask-note">Add your email to get our reply in your inbox too.</p>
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
          <button type="submit" className="lsr-ask-send" disabled={status === 'sending'}>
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
