// The one trigger every website pop-up and the home chat use (rule 3 in
// shared/popup-rules.ts): the visitor has stayed POPUP_DELAY_MS on the page, or
// has scrolled POPUP_SCROLL_SHARE of it, whichever comes first. A pop-up that is
// tied to an action (a passport form download) also opens on that action.
//
// Browser only: call it from an effect.

import { POPUP_ACTION_EVENT, POPUP_DELAY_MS, POPUP_SCROLL_SHARE, type PopupAction, type PopupActionDetail } from "@shared/popup-rules";

export type PopupCause = "time" | "scroll" | "action";

function scrolledShare() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}

/** Another dialog is open (a menu, the blog gate, a booking widget): not now. */
export function anotherDialogOpen() {
  return Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
}

/**
 * Starts watching the current page. `onFire` runs once, when a trigger fires and
 * no other dialog is open. Returns a function that stops the watching.
 */
export function watchPopupTrigger(opts: { action?: PopupAction; onFire: (cause: PopupCause, label?: string) => void }): () => void {
  let fired = false;
  let frame = 0;
  let timer = 0;
  let remaining = POPUP_DELAY_MS;
  let startedAt = 0;

  const fire = (cause: PopupCause, label?: string) => {
    if (fired || anotherDialogOpen()) return;
    fired = true;
    stop();
    opts.onFire(cause, label);
  };

  // Only a real scroll counts, so nothing opens on load even on a short page.
  const onScroll = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (scrolledShare() >= POPUP_SCROLL_SHARE) fire("scroll");
    });
  };

  // Time on the page counts only while the tab is in view, so a page left in the
  // background never opens on its own. If another dialog is open when the time
  // is up, it tries again every second.
  const startClock = () => {
    if (timer || fired || document.hidden) return;
    startedAt = Date.now();
    timer = window.setTimeout(onTime, remaining);
  };
  const onTime = () => {
    timer = 0;
    remaining = 1000;
    fire("time");
    if (!fired) startClock();
  };
  const onVisibility = () => {
    if (document.hidden) {
      if (!timer) return;
      window.clearTimeout(timer);
      timer = 0;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
    } else {
      startClock();
    }
  };
  const onAction = (e: Event) => {
    const detail = (e as CustomEvent<PopupActionDetail>).detail;
    if (opts.action && detail?.action === opts.action) fire("action", detail.label);
  };

  function stop() {
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener(POPUP_ACTION_EVENT, onAction);
    if (timer) window.clearTimeout(timer);
    timer = 0;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  if (opts.action) window.addEventListener(POPUP_ACTION_EVENT, onAction);
  startClock();
  return stop;
}
