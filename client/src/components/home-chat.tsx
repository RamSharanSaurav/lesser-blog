// The home page opens the Intercom chat by itself, expanded (LD-207). It replaces
// the custom sign-up pop-up the home page used to show, and follows the same
// showing rules as the other pop-ups (shared/popup-rules.ts), with one exception:
// it also opens for signed-in visitors.
//
//   - Opens after 15 seconds on the page, or at 30% scroll, whichever comes first.
//   - Once it has opened it stays closed for the rest of the tab's session.
//   - Other pages are not affected.
//
// Intercom is loaded by the snippet in client/index.html. Until its script has
// finished loading, window.Intercom is a queue, so a "show" called early is
// kept and runs as soon as the chat is ready.
//
// Client-only: the effect never runs while pages are prerendered.

import { useEffect } from "react";
import { useLocation } from "wouter";
import { markPopupShown, popupShownThisSession } from "@shared/popup-rules";
import { watchPopupTrigger } from "@/components/popups/watch-trigger";

export default function HomeChat() {
  const [path] = useLocation();

  useEffect(() => {
    if (path !== "/" || popupShownThisSession("home-chat")) return;
    // Leaving the home page before a trigger fires stops the watching, so the chat never opens on another page.
    return watchPopupTrigger({
      onFire: () => {
        markPopupShown("home-chat");
        try {
          (window as unknown as { Intercom?: (command: string) => void }).Intercom?.("show");
        } catch {
          // No chat on this page (blocked by the browser): nothing to open.
        }
      },
    });
  }, [path]);

  return null;
}
