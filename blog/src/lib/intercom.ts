import { useCallback, useEffect, useState } from 'react'
import { isGateOpen } from './lead-magnets'
import { INTERCOM_CONTACT_PATH } from '../../../shared/intercom-contact'
import { BLOG_QUESTION_PATH } from '../../../shared/blog-questions'

// Lesser workspace. The app_id is public — it only identifies which
// workspace's Messenger to load; all data access happens server-side.
const APP_ID = 'o461n2j4'
const WIDGET_SRC = `https://widget.intercom.io/widget/${APP_ID}`
// The widget is loaded early so it is booted when the composer opens. The script
// is async and layout-stable, so LCP/CLS are unaffected.
const LOAD_DELAY_MS = 1_000
const AUTO_OPEN_DELAY_MS = 5_000
/** Phones wait for this much of the page to be scrolled, as the website pop-ups do. */
const PHONE_SCROLL_SHARE = 0.25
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
/** True once the Messenger script has run; stays false when it is blocked. */
let chatReady = false
/** True once the reader has had the Messenger open in this visit. */
let messengerOpened = false
const openListeners = new Set<() => void>()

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
  script.onload = () => {
    chatReady = true
    window.Intercom?.('boot', { app_id: APP_ID, ...attributes })
    window.Intercom?.('onShow', () => {
      messengerOpened = true
      openListeners.forEach((listener) => listener())
    })
  }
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

/** Where a sent question went: into the chat, or only to us (chat blocked). */
export type AskResult = 'chat' | 'saved' | 'email-needed' | 'failed'

/** Saves the question in our database, so it is kept even when Intercom is not. */
async function saveQuestion(question: string, contact: AskContact, trap: string): Promise<boolean> {
  try {
    const res = await fetch(BLOG_QUESTION_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        pagePath: window.location.pathname,
        ...(contact.email ? { email: contact.email } : {}),
        ...(contact.name ? { name: contact.name } : {}),
        ...(trap ? { lsr_trap: trap } : {}),
      }),
      // Finish even if the reader leaves the page straight after sending.
      keepalive: true,
    })
    return res.ok
  } catch {
    return false
  }
}

/** Asks our server to put the email on the Intercom lead; it retries until the lead exists. */
function saveChatEmail(email: string, name: string | undefined, trap: string): void {
  const getId = window.Intercom as unknown as ((cmd: string) => unknown) | undefined
  const visitorId = getId?.('getVisitorId')
  if (typeof visitorId !== 'string' || !visitorId) return
  fetch(INTERCOM_CONTACT_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitorId, email, ...(name ? { name } : {}), ...(trap ? { lsr_trap: trap } : {}) }),
    keepalive: true,
  }).catch(() => {
    // The question and email are already saved; only the Intercom copy is lost.
  })
}

function dismissAsk(): void {
  try {
    sessionStorage.setItem(ASK_DISMISSED_KEY, '1')
  } catch {
    // Private mode: the box may show again on the next post.
  }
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
 * - shows our own "ask" box (components/AskQuestion.tsx), titled "Got a
 *   question about this guide?": after 5s on desktop, and on phones once the
 *   reader has scrolled a quarter of the page, so it never covers the article on
 *   arrival. Only what the reader types is sent, with Intercom's
 *   startConversation, so empty chats are no longer created.
 * - the question is also saved in our database (server/blog-questions.ts), so it
 *   is kept when Intercom is blocked.
 * - never over the email gate or an open Messenger; closing or sending hides the
 *   box for the rest of the visit.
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

    const openAsk = () => {
      ensureLoaded(attributes)
      if (isGateOpen() || askDismissed() || messengerOpened) return
      setAskOpen(true)
    }
    let askTimer = 0
    let frame = 0
    const checkScroll = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      // Under the email gate: keep listening, the box can come after it.
      if (max <= 0 || window.scrollY / max < PHONE_SCROLL_SHARE || isGateOpen()) return
      window.removeEventListener('scroll', onScroll)
      openAsk()
    }
    // Only a real scroll counts, so nothing opens on load.
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(checkScroll)
    }
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      askTimer = window.setTimeout(openAsk, AUTO_OPEN_DELAY_MS)
    } else {
      window.addEventListener('scroll', onScroll, { passive: true })
    }

    return () => {
      window.clearTimeout(loadTimer)
      window.clearTimeout(askTimer)
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [title, slug, category])

  // The reader opened the chat themselves: our box would only cover it.
  useEffect(() => {
    const close = () => setAskOpen(false)
    openListeners.add(close)
    return () => {
      openListeners.delete(close)
    }
  }, [])

  const closeAsk = useCallback(() => {
    setAskOpen(false)
    dismissAsk()
  }, [])

  /**
   * Saves the question in our database, then sends the reader's own words as the
   * first chat message. With the chat blocked, an email is needed so we can
   * reply, and the box stays open to say what happened.
   */
  const sendQuestion = useCallback(async (text: string, contact: AskContact = {}, trap = ''): Promise<AskResult> => {
    const question = text.trim()
    const name = contact.name?.trim() || undefined
    const email = contact.email?.trim() || undefined
    if (!chatReady || !window.Intercom) {
      if (!email) return 'email-needed'
      if (!(await saveQuestion(question, { name, email }, trap))) return 'failed'
      dismissAsk()
      return 'saved'
    }
    void saveQuestion(question, { name, email }, trap)
    // A bot that filled the hidden field gets no chat.
    if (!trap) {
      if (name) window.Intercom('update', { name })
      window.Intercom('startConversation', question)
      if (email) saveChatEmail(email, name, trap)
    }
    dismissAsk()
    setAskOpen(false)
    return 'chat'
  }, [])

  return { askOpen, closeAsk, sendQuestion }
}
