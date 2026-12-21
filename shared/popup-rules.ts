// One set of showing rules for every website pop-up (and the home page chat).
//
//   1. Never for a visitor who is signed in (the home chat is the one exception).
//   2. Never again for 5 years once the visitor has filled it in. Each pop-up
//      counts on its own: filling in one does not hide the others.
//   3. Opens after POPUP_DELAY_MS on the page, or once the visitor has scrolled
//      POPUP_SCROLL_SHARE of it, whichever comes first. Same on desktop and phones.
//   4. Closing it hides it for the rest of the browser tab's session. A new tab,
//      or a visit after the tab was closed, shows it again. Once a pop-up has
//      opened it counts as shown, even if the visitor leaves the page without
//      closing it.
//
// "Filled in" is remembered twice, because no single place lasts 5 years in
// every browser: localStorage keeps a date (5 years, the blog on the same domain
// reads it too), and a cookie covers the browsers that clear script storage
// (Safari). Chrome and Safari cut any cookie to 400 days, so the cookie alone
// would forget after about 13 months. "Shown" is sessionStorage: it belongs to
// one tab and goes when the tab is closed.
//
// Browser only: call these from effects and event handlers, never in render
// (pages are prerendered).

import type { SignupAnswers } from "./popup-answers";

export type PopupId = "marketplace" | "nris" | "business" | "offers" | "tools" | "passport" | "home-chat" | "email-gate";

/** How long a visitor stays on a page (tab in view) before a pop-up opens. */
export const POPUP_DELAY_MS = 15_000;
/** The share of the page (0 to 1) that opens a pop-up when scrolled. */
export const POPUP_SCROLL_SHARE = 0.3;

const FIVE_YEARS_MS = 5 * 365 * 24 * 60 * 60 * 1000;

/** The cookie that remembers a filled-in pop-up. The server sets the same one when it saves a lead. */
export const FILLED_COOKIE_PREFIX = "lt-popup-done-";
/** 400 days, the longest a browser keeps a cookie. */
export const FILLED_COOKIE_MAX_AGE = 400 * 24 * 60 * 60;

/**
 * Before 22 Dec 2026 pop-ups were grouped, and the cookie `lt-popup-<group>=done`
 * meant "filled in". Visitors who filled one in then are still counted.
 */
const LEGACY_GROUP: Partial<Record<PopupId, string>> = {
  marketplace: "cpa",
  nris: "news",
  "email-gate": "news",
  business: "biz",
  offers: "offer",
  tools: "tools",
  passport: "passport",
};

function hasCookie(name: string, value: string): boolean {
  try {
    return new RegExp(`(?:^|; )${name}=${value}(?:;|$)`).test(document.cookie);
  } catch {
    return false;
  }
}

/** Rule 2: the visitor filled this pop-up in at some point in the last 5 years. */
export function popupFilled(id: PopupId): boolean {
  try {
    const at = Number(localStorage.getItem(`${FILLED_COOKIE_PREFIX}${id}`));
    if (at && Date.now() - at < FIVE_YEARS_MS) return true;
  } catch {
    // Storage blocked: the cookie below still answers.
  }
  if (hasCookie(`${FILLED_COOKIE_PREFIX}${id}`, "1")) return true;
  const legacy = LEGACY_GROUP[id];
  return legacy ? hasCookie(`lt-popup-${legacy}`, "done") : false;
}

/** The visitor filled the pop-up in (or took its one action): never show it again. */
export function markPopupFilled(id: PopupId) {
  try {
    localStorage.setItem(`${FILLED_COOKIE_PREFIX}${id}`, String(Date.now()));
  } catch {
    // Private mode: the cookie below still remembers.
  }
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${FILLED_COOKIE_PREFIX}${id}=1; path=/; max-age=${FILLED_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  } catch {
    // Cookies blocked: the pop-up may show again, which is harmless.
  }
}

const SHOWN_KEY_PREFIX = "lt-popup-shown-";

/** Rule 4: the pop-up already opened in this tab's session. */
export function popupShownThisSession(id: PopupId): boolean {
  try {
    return sessionStorage.getItem(`${SHOWN_KEY_PREFIX}${id}`) === "1";
  } catch {
    return false;
  }
}

/** The pop-up opens now: it stays hidden for the rest of this tab's session. */
export function markPopupShown(id: PopupId) {
  try {
    sessionStorage.setItem(`${SHOWN_KEY_PREFIX}${id}`, "1");
  } catch {
    // Storage blocked: the pop-up may show again on the next page, which is harmless.
  }
}

/** Things a visitor does that can also open a pop-up, e.g. downloading a passport form. */
export type PopupAction = "passport-download";
export const POPUP_ACTION_EVENT = "lesser:popup-action";

export interface PopupActionDetail {
  action: PopupAction;
  /** What the visitor just did it with, e.g. the passport form's name, shown in the pop-up. */
  label?: string;
}

export function firePopupAction(action: PopupAction, label?: string) {
  try {
    window.dispatchEvent(new CustomEvent<PopupActionDetail>(POPUP_ACTION_EVENT, { detail: { action, label } }));
  } catch {
    // Old browsers without CustomEvent: no pop-up, nothing breaks.
  }
}

/**
 * What a visitor typed into a pop-up before going to sign-up. Kept in this
 * tab's sessionStorage (same origin as lesser.tax/app), never in the URL, so
 * the app's sign-up page can fill it in.
 */
export const SIGNUP_PREFILL_KEY = "lesser-signup-prefill";

export function rememberSignupPrefill(data: { email: string; firstName?: string; source: string; detail?: string; answers?: SignupAnswers }) {
  try {
    sessionStorage.setItem(SIGNUP_PREFILL_KEY, JSON.stringify({ ...data, at: Date.now() }));
  } catch {
    // Private mode: sign-up just starts empty.
  }
}
