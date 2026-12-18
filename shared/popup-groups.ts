// Website pop-up rules shared by the marketing site and the passport forms.
//
// Pages that offer the same thing share one pop-up group. A group shows once
// per visit, on the first page where its trigger fires; the other pages in the
// group show nothing for the rest of that visit. On the next visit it shows
// again. Once the visitor acts (subscribes, signs up, claims), it never shows
// again.
//
// A visit ends after VISIT_IDLE_SECONDS with no page view, as in analytics.
// "Seen" lasts that long and every page view on lesser.tax (site or blog)
// renews it with keepVisitAlive(). It is not a session cookie: Chrome and Edge
// keep those across restarts when they restore tabs, so the visit never ended
// and a pop-up never came back in those browsers. "Done" is a long-lived
// cookie. Cookies, not localStorage, so the blog (/blog, its own app on the
// same domain) reads the same answer.
//
// Browser only: call these from effects and event handlers, never in render
// (pages are prerendered).

export type PopupGroup = "cpa" | "news" | "biz" | "offer" | "tools" | "report" | "passport";

const FIVE_YEARS = 60 * 60 * 24 * 365 * 5;
/** A visit ends after this long with no page view. */
export const VISIT_IDLE_SECONDS = 30 * 60;
const GROUPS: PopupGroup[] = ["cpa", "news", "biz", "offer", "tools", "report", "passport"];

function cookieName(group: PopupGroup) {
  return `lt-popup-${group}`;
}

export function popupGroupState(group: PopupGroup): "seen" | "done" | null {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${cookieName(group)}=(seen|done)`));
    return m ? (m[1] as "seen" | "done") : null;
  } catch {
    return null;
  }
}

function write(group: PopupGroup, value: string, maxAge?: number) {
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    const age = maxAge ? `; max-age=${maxAge}` : "";
    document.cookie = `${cookieName(group)}=${value}; path=/; SameSite=Lax${age}${secure}`;
  } catch {
    // Cookies blocked: the pop-up may show again, which is harmless.
  }
}

/** The group showed (or was closed) in this visit. */
export function markPopupSeen(group: PopupGroup) {
  if (popupGroupState(group) !== "done") write(group, "seen", VISIT_IDLE_SECONDS);
}

/** A page view: groups seen in this visit stay hidden for another VISIT_IDLE_SECONDS. */
export function keepVisitAlive() {
  for (const group of GROUPS) if (popupGroupState(group) === "seen") write(group, "seen", VISIT_IDLE_SECONDS);
}

/** The visitor acted on the group's offer: never show it again. */
export function markPopupDone(group: PopupGroup) {
  write(group, "done", FIVE_YEARS);
}

/** Things a visitor does that can open a pop-up, e.g. downloading a passport form. */
export type PopupAction = "passport-download" | "tool-report";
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

export function rememberSignupPrefill(data: { email: string; firstName?: string; source: string; detail?: string }) {
  try {
    sessionStorage.setItem(SIGNUP_PREFILL_KEY, JSON.stringify({ ...data, at: Date.now() }));
  } catch {
    // Private mode: sign-up just starts empty.
  }
}
