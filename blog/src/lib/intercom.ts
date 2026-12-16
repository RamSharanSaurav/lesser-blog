import { useCallback, useEffect, useState } from 'react'
import { isGateOpen } from './lead-magnets'
import { INTERCOM_CONTACT_PATH } from '../../../shared/intercom-contact'

// Lesser workspace. The app_id is public — it only identifies which
// workspace's Messenger to load; all data access happens server-side.
const APP_ID = 'o461n2j4'
const WIDGET_SRC = `https://widget.intercom.io/widget/${APP_ID}`
// The widget is loaded early so it is booted when the composer opens. The script
// is async and layout-stable, so LCP/CLS are unaffected.
const LOAD_DELAY_MS = 1_000
const AUTO_OPEN_DELAY_MS = 30_000
/** Closing the ask box keeps it shut on other posts for the rest of the visit. */
const ASK_DISMISSED_KEY = 'lsr_ask_dismissed'


type IntercomFn = ((command: string, ...args: unknown[]) => void) & {
  q?: unknown[]
  c?: (args: unknown) => void
}

declare global {
  interface Window {
    Intercom?: IntercomFn
    intercomSettings?: Record<string, unknown>
  }
}

let loaded = false

/**
 * Inject the Messenger script and boot it. Idempotent, client-only.
 * Called after the window "load" event, never during it: the widget is ~250KB
 * and loading it earlier would compete with the post's LCP image.
 */
function ensureLoaded(attributes: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  if (loaded) {
    window.Intercom?.('update', attributes)
    return
  }
  loaded = true

  // Standard Intercom queue shim: buffers calls until the widget script
  // replaces window.Intercom with the real implementation.
  const shim: IntercomFn = (...args: unknown[]) => {
    shim.q?.push(args)
  }
  shim.q = []
  window.Intercom = shim
  window.intercomSettings = { app_id: APP_ID, ...attributes }

  const script = document.createElement('script')
  script.src = WIDGET_SRC
  script.async = true
  script.onload = () => window.Intercom?.('boot', { app_id: APP_ID, ...attributes })
  document.body.appendChild(script)
}

export interface PostContext {
  title: string
  slug: string
  category?: string
}

export interface AskContact {
  name?: string
  email?: string
}

/** Wait for Intercom to create the chat (and so the lead) before saving the email. */
const CONTACT_SAVE_DELAY_MS = 3_000

function saveEmail(email: string, name?: string, retries = 1): void {
  const getId = window.Intercom as unknown as ((cmd: string) => unknown) | undefined
  const visitorId = getId?.('getVisitorId')
  if (typeof visitorId !== 'string' || !visitorId) return
  fetch(INTERCOM_CONTACT_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitorId, email, ...(name ? { name } : {}) }),
  })
    .then((res) => {
      if (!res.ok && res.status >= 500 && retries > 0) {
        window.setTimeout(() => saveEmail(email, name, retries - 1), 5_000)
      }
    })
    .catch(() => {
      // The question is already sent; only the email copy of the reply is lost.
    })
}

function askDismissed(): boolean {
  try {
    return sessionStorage.getItem(ASK_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Blog-post Messenger:
 * - loads the widget 1s after the post renders (launcher appears)
 * - at 30s, shows our own "ask" box (components/AskQuestion.tsx) with the hint
 *   "Got a question about this guide? Ask it here." as greyed placeholder text.
 *   The hint is never sent. Only what the reader types is sent, with Intercom's
 *   startConversation, so empty chats are no longer created.
 * - never over the email gate; closing the box hides it for the rest of the visit.
 * - post title/slug/category ride along as custom attributes so the inbox
 *   shows what the visitor was reading and Fin can tailor answers.
 */
export function useIntercomForPost(post: PostContext | null) {
  const title = post?.title
  const slug = post?.slug
  const category = post?.category
  const [askOpen, setAskOpen] = useState(false)

  useEffect(() => {
    if (!title || !slug || typeof window === 'undefined') return

    const attributes = {
      blog_post_title: title,
      blog_post_slug: slug,
      ...(category ? { blog_post_category: category } : {}),
    }

    const loadTimer = window.setTimeout(() => ensureLoaded(attributes), LOAD_DELAY_MS)
    const askTimer = window.setTimeout(() => {
      ensureLoaded(attributes)
      if (isGateOpen() || askDismissed()) return
      setAskOpen(true)
    }, AUTO_OPEN_DELAY_MS)

    return () => {
      window.clearTimeout(loadTimer)
      window.clearTimeout(askTimer)
    }
  }, [title, slug, category])

  const closeAsk = useCallback(() => {
    setAskOpen(false)
    try {
      sessionStorage.setItem(ASK_DISMISSED_KEY, '1')
    } catch {
      // Private mode: the box may show again on the next post.
    }
  }, [])

  /**
   * Sends the reader's own words as the first message and opens the Messenger.
   * A name is set on the contact from the page; an email goes through our server
   * (server/intercom-contact.ts) once the chat exists, so the reply reaches their inbox.
   */
  const sendQuestion = useCallback((text: string, contact: AskContact = {}) => {
    const question = text.trim()
    if (!question || !window.Intercom) return
    const name = contact.name?.trim()
    const email = contact.email?.trim()
    if (name) window.Intercom('update', { name })
    window.Intercom('startConversation', question)
    setAskOpen(false)
    if (email) window.setTimeout(() => saveEmail(email, name), CONTACT_SAVE_DELAY_MS)
  }, [])

  return { askOpen, closeAsk, sendQuestion }
}
