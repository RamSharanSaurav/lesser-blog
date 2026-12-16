import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * The blog's "ask" box, shown 30s into a post (lib/intercom.ts decides when).
 * The hint is the textarea's placeholder: light grey, never sent. The Send
 * button stays off until the reader types, and only their words are sent.
 */
export function AskQuestion({
  onSend,
  onClose,
}: {
  onSend: (text: string) => void
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const ready = text.trim().length > 0

  useEffect(() => {
    // Focus without scrolling the article under the reader.
    box.current?.focus({ preventScroll: true })
  }, [])

  const send = () => {
    if (ready) onSend(text)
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
      <button type="submit" className="lsr-ask-send" disabled={!ready}>
        Send
      </button>
    </form>,
    document.body
  )
}
