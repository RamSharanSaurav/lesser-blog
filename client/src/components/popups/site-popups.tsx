// Website pop-ups (spec: "Lesser Tax website pop-ups" artifact). One pop-up per
// page, never on page load: each waits for a short stay on the page (desktop),
// a scroll share, or an action such as a passport form download. Pages that
// offer the same thing share a group (shared/popup-groups.ts), and a group
// shows once per visit.
//
// Client-only: nothing renders until a trigger fires in the browser, so the
// prerendered HTML and hydration are unchanged.

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { ArrowRight, Check, X } from "lucide-react";
import {
  POPUP_ACTION_EVENT,
  type PopupActionDetail,
  markPopupDone,
  keepVisitAlive,
  markPopupSeen,
  popupGroupState,
  rememberSignupPrefill,
  type PopupAction,
  type PopupGroup,
} from "@shared/popup-groups";
import { POPUP_LEAD_PATH, type PopupLead } from "@shared/popup-leads";
import { loadIdentity } from "@/lib/newsletter-client";
import { DISPLAY, IMG, SIGNUP_URL } from "@/components/home/home-ui";

/** "wait": the visitor has stayed on the page for DWELL_MS. A number is a scroll share (0 to 1). */
type Trigger = "wait" | "action" | number;

/** How long a visitor must stay on a page (tab in view) before a "wait" pop-up opens. */
const DWELL_MS = 5000;

interface PopupDef {
  id: string;
  group: PopupGroup;
  match: (path: string) => boolean;
  desktop: Trigger;
  phone: Trigger;
  action?: PopupAction;
  /** A sign-up offer: stays quiet for visitors who are already signed in. */
  signup?: boolean;
  /** Extra reason to stay quiet, e.g. already subscribed or out of season. */
  skip?: () => boolean;
}

const EMPLOYERS: Record<string, string> = {
  nextdoor: "Nextdoor",
  broadcom: "Broadcom",
  coupa: "Coupa",
  google: "Google",
  infosys: "Infosys",
  riverisland: "River Island",
};

/** 1 January to 15 March, the run-up to the partnership and S corp deadline. */
function businessSeason() {
  const d = new Date();
  return d.getMonth() < 2 || (d.getMonth() === 2 && d.getDate() <= 15);
}

const GATE_UNLOCK_KEY = "lsr_gate_unlocked";
function onLesserWeekly() {
  try {
    return Boolean(loadIdentity()) || localStorage.getItem(GATE_UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

const POPUPS: PopupDef[] = [
  { id: "home", group: "cpa", match: (p) => p === "/", desktop: "wait", phone: 0.25, signup: true },
  { id: "marketplace", group: "cpa", match: (p) => p === "/marketplace", desktop: "wait", phone: 0.25, signup: true },
  { id: "nris", group: "news", match: (p) => p === "/nris", desktop: 0.25, phone: 0.25, skip: onLesserWeekly },
  {
    id: "business",
    group: "biz",
    match: (p) => /^\/business(\/partnerships|\/realestate)?$/.test(p),
    desktop: "wait",
    phone: 0.25,
    signup: true,
    skip: () => !businessSeason(),
  },
  { id: "offers", group: "offer", match: (p) => /^\/offers\/[a-z]+$/.test(p), desktop: 0.2, phone: 0.2, signup: true },
  { id: "tools", group: "tools", match: (p) => p === "/tools", desktop: "wait", phone: 0.25 },
  {
    id: "passport",
    group: "passport",
    match: (p) => /^\/tools\/indian-passport-forms(\/[^/]+)?$/.test(p),
    desktop: "action",
    phone: "action",
    action: "passport-download",
    signup: true,
  },
];

function capture(event: string, props: Record<string, unknown>) {
  try {
    window.posthog?.capture(event, { ...props, page: window.location.pathname });
  } catch {
    // Analytics never gets in the way.
  }
}

/**
 * Is this visitor signed in? The session cookie is httpOnly, so ask the app
 * (same origin: nginx serves it under /app). Anything but a clear yes counts as
 * "not signed in", so a slow or missing app never costs a pop-up.
 */
async function isSignedIn(): Promise<boolean> {
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), 2500);
  try {
    const res = await fetch("/app/api/auth/me", { credentials: "same-origin", cache: "no-store", signal: ctl.signal });
    if (!res.ok) return false;
    const body = (await res.json()) as { user?: unknown } | null;
    return Boolean(body?.user);
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

function scrolledShare() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}

/** Mounted once in App. Watches the current page's trigger and opens its pop-up. */
export default function SitePopups() {
  const [path] = useLocation();
  const [open, setOpen] = useState<PopupDef | null>(null);
  const [label, setLabel] = useState<string | undefined>();

  useEffect(() => {
    setOpen(null);
    keepVisitAlive();
    let gone = false;
    const def = POPUPS.find((p) => p.match(path));
    if (!def || popupGroupState(def.group) || def.skip?.()) return;

    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const trigger = desktop ? def.desktop : def.phone;
    let fired = false;
    let frame = 0;

    const fire = (what?: string) => {
      if (fired) return;
      // Another dialog is open (a menu, the blog gate, a booking widget): try again later.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      fired = true;
      cleanup();
      void (async () => {
        if (def.signup && (await isSignedIn())) return;
        // The visitor may have moved on, or another tab or dialog taken the slot, meanwhile.
        if (gone || popupGroupState(def.group)) return;
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        markPopupSeen(def.group);
        setLabel(what);
        setOpen(def);
        capture("popup_shown", { popup: def.id, group: def.group, trigger: String(trigger) });
      })();
    };

    // Only a real scroll counts, so nothing opens on load even on a short page.
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (typeof trigger === "number" && scrolledShare() >= trigger) fire();
      });
    };
    // Stay-on-page: DWELL_MS of the tab being in view. The clock pauses while the tab is
    // hidden, so a page left in the background never pops up on its own. If another dialog
    // is open when the time is up, it tries again every second.
    let timer = 0;
    let remaining = DWELL_MS;
    let startedAt = 0;
    const startClock = () => {
      if (timer || fired || document.hidden) return;
      startedAt = Date.now();
      timer = window.setTimeout(onTime, remaining);
    };
    const onTime = () => {
      timer = 0;
      remaining = 1000;
      fire();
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
      if (detail?.action === def.action) fire(detail.label);
    };

    function cleanup() {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      if (timer) window.clearTimeout(timer);
      window.removeEventListener(POPUP_ACTION_EVENT, onAction);
      if (frame) window.cancelAnimationFrame(frame);
    }

    if (typeof trigger === "number") window.addEventListener("scroll", onScroll, { passive: true });
    else if (trigger === "wait") {
      document.addEventListener("visibilitychange", onVisibility);
      startClock();
    } else window.addEventListener(POPUP_ACTION_EVENT, onAction);
    return () => {
      gone = true;
      cleanup();
    };
  }, [path]);

  if (!open) return null;
  const close = () => {
    capture("popup_closed", { popup: open.id, group: open.group });
    setOpen(null);
  };
  const acted = (detail?: string) => {
    markPopupDone(open.group);
    capture("popup_submitted", { popup: open.id, group: open.group, detail });
  };
  return createPortal(<PopupBody def={open} path={path} label={label} onClose={close} onActed={acted} />, document.body);
}

/**
 * Saves what the visitor typed as a lead (admin Leads > Website pop-ups). Waits
 * a moment so the request is on its way before the page changes, but never fails
 * the visitor's next step: sign-up opens whatever happens here.
 */
async function saveLead(lead: PopupLead): Promise<void> {
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), 2500);
  try {
    await fetch(POPUP_LEAD_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, pagePath: window.location.pathname }),
      keepalive: true,
      signal: ctl.signal,
    });
  } catch {
    // Offline, blocked or slow: the lead is lost, the visitor's step is not.
  } finally {
    window.clearTimeout(timer);
  }
}

function goToSignup(source: string, email: string, extra: { firstName?: string; detail?: string } = {}) {
  rememberSignupPrefill({ email, source, ...extra });
  window.location.href = `${SIGNUP_URL}?utm_source=website&utm_medium=popup&utm_campaign=${encodeURIComponent(source)}`;
}

function PopupBody({ def, path, label, onClose, onActed }: { def: PopupDef; path: string; label?: string; onClose: () => void; onActed: (detail?: string) => void }) {
  switch (def.id) {
    case "home":
      return (
        <SplitShell onClose={onClose} side={<SideTicks title="Talk to a CPA before you file" ticks={["Free call with a CPA", "Expert CPAs", "Audit Guarantee"]} />}>
          <SignupForm
            title="Get started free"
            intro="Tell us where to reach you and pick a time with a Lesser Tax CPA."
            askName
            button="Talk to an expert"
            fine="No payment required."
            onSubmit={async (email, firstName, _c, trap) => {
              onActed();
              await saveLead({ email, popup: "home", firstName, lsr_trap: trap });
              goToSignup("home", email, { firstName });
            }}
          />
        </SplitShell>
      );
    case "marketplace":
      return (
        <SplitShell onClose={onClose} side={<SideTicks title="US and India taxes, done by CPAs" ticks={["Expert CPAs", "US and India filing", "Audit Guarantee"]} />}>
          <SignupForm
            title="What do you need help with?"
            intro="Pick one and we will match you with the right Lesser Tax CPA."
            choices={{ label: "Service", options: ["US tax filing", "India tax filing", "Business taxes"] }}
            button="Get started"
            fine="Free to sign up."
            onSubmit={async (email, _n, choice, trap) => {
              onActed(choice);
              await saveLead({ email, popup: "marketplace", choice, lsr_trap: trap });
              goToSignup("marketplace", email, { detail: choice });
            }}
          />
        </SplitShell>
      );
    case "business":
      return (
        <SplitShell
          onClose={onClose}
          side={
            <>
              <h2 className={`${DISPLAY} m-0 mb-3 text-[30px] leading-[1.12] text-white md:text-[42px]`}>Don't miss March 15</h2>
              <p className="m-0 hidden text-[16px] leading-7 text-[#d7e3e0] md:block">
                Calendar-year partnerships and S corporations generally file by March 15.
              </p>
            </>
          }
        >
          <SignupForm
            title="File your business return"
            intro="Upload your documents and let our team handle the rest."
            choices={{ label: "Your return", options: ["Form 1120", "Form 1120-S", "Form 1065"], start: 1 }}
            emailLabel="Work email"
            placeholder="you@company.com"
            button="Start my return"
            trust={["48hr turnaround", "CPA-reviewed", "Review before you pay"]}
            onSubmit={async (email, _n, choice, trap) => {
              onActed(choice);
              await saveLead({ email, popup: "business", choice, lsr_trap: trap });
              goToSignup("business", email, { detail: choice });
            }}
          />
        </SplitShell>
      );
    case "nris":
      return <ChecklistPopup onClose={onClose} onActed={onActed} />;
    case "offers": {
      const slug = path.split("/")[2] ?? "";
      const employer = EMPLOYERS[slug] ?? "Your employer";
      return (
        <CardShell onClose={onClose} dark>
          <span className="mb-3 inline-flex h-[30px] items-center rounded-full bg-[rgb(40_162_145/0.2)] px-3 text-[13px] font-extrabold text-[#7fe0cf]">
            {employer} employees
          </span>
          <SignupForm
            dark
            title={`Your ${employer} offer is waiting`}
            intro="Tax filing and planning for your salary, RSUs and capital gains, with expert CPAs."
            button="Claim my offer"
            inline
            fine="Expert CPAs. Modern software. Audit Guarantee."
            onSubmit={async (email, _n, _c, trap) => {
              onActed(slug);
              await saveLead({ email, popup: "offers", choice: slug, lsr_trap: trap });
              goToSignup(`offer-${slug}`, email);
            }}
          />
        </CardShell>
      );
    }
    case "tools":
      return (
        <CardShell onClose={onClose}>
          <Title>Not sure where to start?</Title>
          <Intro>Pick one. They are free to use.</Intro>
          <div className="grid gap-2.5">
            {[
              ["Estimate my 2026 tax", "Tax estimator", "/tools/tax-estimator"],
              ["Plan the tax on my RSUs", "RSU calculator", "/tools/rsu-calculator"],
              ["Plan my 401(k)", "401(k) calculator", "/tools/401k-calculator"],
            ].map(([title, name, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => onActed(href)}
                className="grid grid-cols-[1fr_auto] items-center gap-x-3 rounded-2xl border border-[#d3ddda] px-[18px] py-4 text-[#1d2826] no-underline transition-colors hover:border-[#07695c] hover:bg-[#f0f7f6]"
              >
                <b className="text-[16px]">{title}</b>
                <ArrowRight className="row-span-2 h-[18px] w-[18px] text-[#07695c]" aria-hidden />
                <span className="text-[13px] font-semibold text-[#6b7673]">{name}</span>
              </a>
            ))}
          </div>
        </CardShell>
      );
    case "passport":
      return (
        <CardShell onClose={onClose} art={<DocArt title={label ?? "Your passport form"} lines={["Downloaded, filled"]} />}>
          <Title>Want us to handle the renewal?</Title>
          <Intro>Guided application, document checklist and live tracking. Most users finish in about 10 minutes.</Intro>
          <div className="flex flex-col gap-2.5 md:flex-row">
            <button
              type="button"
              className={BTN}
              onClick={() => {
                onActed();
                // The page's own hand-off button carries the typed details to sign-up.
                const own = document.querySelector<HTMLAnchorElement>('[data-testid="passport-signup"]');
                if (own) own.click();
                else window.location.href = `${SIGNUP_URL}?service=passport&utm_source=lesser.tax&utm_medium=popup&utm_campaign=free_passport_forms`;
              }}
            >
              Let Lesser Tax handle it <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" className={LINK} onClick={onClose}>
              No thanks
            </button>
          </div>
        </CardShell>
      );
    default:
      return null;
  }
}

/* ---------- building blocks ---------- */

const BTN_BASE =
  "inline-flex h-[52px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-0 px-8 text-[14px] font-extrabold transition-colors disabled:opacity-60";
const BTN = `${BTN_BASE} bg-[#07695c] text-white hover:bg-[#055247]`;
const BTN_ON_DARK = `${BTN_BASE} bg-white text-[#07695c] hover:bg-[#e8f3f1]`;
const LINK = "inline-flex h-[52px] cursor-pointer items-center justify-center border-0 bg-transparent px-3 text-[14px] font-bold text-[#3e4b48]";
const INPUT =
  "block h-[52px] w-full rounded-xl border border-[#d3ddda] bg-white px-4 text-[16px] font-medium text-[#1d2826] placeholder:text-[#8a9592] focus:border-[#07695c] focus:outline-none focus:ring-2 focus:ring-[#07695c]/20";

function useDialog(onClose: () => void) {
  const box = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    box.current?.querySelector<HTMLElement>("input, a, button:not([aria-label='Close'])")?.focus({ preventScroll: true });
    // The chat bubble sits on top of the sheet's button on phones: hide it while open.
    const chat = (show: boolean) => {
      try {
        const ic = (window as unknown as { Intercom?: (cmd: string, opts?: object) => void }).Intercom;
        if (!show) ic?.("hide");
        ic?.("update", { hide_default_launcher: !show });
      } catch {
        /* no chat on this page */
      }
    };
    chat(false);
    return () => {
      root.style.overflow = before;
      document.removeEventListener("keydown", onKey);
      chat(true);
    };
  }, []);
  return box;
}

function Overlay({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center md:items-center md:p-6">
      <div className="lt-popup-fade absolute inset-0 bg-[rgb(29_40_38/0.55)] backdrop-blur-[3px]" onClick={onClose} aria-hidden />
      {children}
    </div>
  );
}

function CloseButton({ onClose, light }: { onClose: () => void; light?: boolean }) {
  return (
    <button
      type="button"
      aria-label="Close"
      onClick={onClose}
      className={`absolute right-4 top-4 z-[2] grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 ${light ? "bg-white/15 text-white" : "bg-[#f1f5f4] text-[#1d2826]"}`}
    >
      <X className="h-4 w-4" aria-hidden />
    </button>
  );
}

const PANEL =
  "lt-popup-in relative max-h-[92vh] w-full overflow-y-auto overflow-x-hidden rounded-t-[28px] shadow-[0_30px_80px_rgb(0_0_0/0.28)] md:rounded-[32px]";

function SplitShell({ onClose, side, children }: { onClose: () => void; side: ReactNode; children: ReactNode }) {
  const box = useDialog(onClose);
  return (
    <Overlay onClose={onClose}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="lt-popup-title" className={`${PANEL} bg-white text-[#1d2826] md:grid md:max-w-[900px] md:grid-cols-[380px_1fr]`}>
        <CloseButton onClose={onClose} light />
        <div className="relative isolate flex flex-col justify-center overflow-hidden bg-[#25312f] px-[22px] pb-[22px] pt-7 text-white md:px-11 md:py-[52px]">
          <img src={`${IMG}/cta-topographic.svg`} alt="" className="absolute -right-[120px] -top-[60px] -z-[1] h-[150%] max-w-none opacity-90" />
          {side}
        </div>
        <div className="px-[22px] pb-[30px] pt-[22px] md:px-11 md:py-12">{children}</div>
      </div>
    </Overlay>
  );
}

function CardShell({ onClose, dark, art, children }: { onClose: () => void; dark?: boolean; art?: ReactNode; children: ReactNode }) {
  const box = useDialog(onClose);
  return (
    <Overlay onClose={onClose}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lt-popup-title"
        className={`${PANEL} isolate md:max-w-[580px] ${dark ? "bg-[#1d2826] text-white" : "bg-white text-[#1d2826]"}`}
      >
        <CloseButton onClose={onClose} light={dark} />
        {dark && (
          <div className="pointer-events-none absolute inset-0 -z-[1] overflow-hidden" aria-hidden>
            <img src={`${IMG}/cta-topographic.svg`} alt="" className="absolute -right-[90px] -top-[80px] h-[170%] max-w-none opacity-80" />
          </div>
        )}
        {art}
        <div className={`px-[22px] pb-[30px] pt-[22px] md:px-11 md:pb-10 ${art ? "md:pt-9" : "md:pt-12"}`}>{children}</div>
      </div>
    </Overlay>
  );
}

function SideTicks({ title, ticks }: { title: string; ticks: string[] }) {
  return (
    <>
      <h2 className={`${DISPLAY} m-0 pr-10 text-[30px] leading-[1.12] text-white md:mb-[18px] md:text-[42px]`}>{title}</h2>
      <ul className="m-0 hidden list-none gap-3 p-0 text-[16px] font-bold md:grid">
        {ticks.map((t) => (
          <li key={t} className="flex items-center gap-2.5">
            <img src={`${IMG}/check-circle-white.svg`} alt="" className="h-5 w-5" />
            {t}
          </li>
        ))}
      </ul>
    </>
  );
}

function Title({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <h2 id="lt-popup-title" className={`${DISPLAY} m-0 mb-2.5 pr-10 text-[26px] leading-[1.15] md:text-[34px] ${dark ? "text-white" : "text-[#1d2826]"}`}>
      {children}
    </h2>
  );
}

function Intro({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <p className={`m-0 mb-4 text-[15px] leading-6 md:mb-[22px] md:text-[16px] md:leading-7 ${dark ? "text-[#cfdcd9]" : "text-[#3e4b48]"}`}>{children}</p>;
}

function DocArt({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="grid h-[150px] place-items-center overflow-hidden bg-[#dfffed] md:h-[190px]">
      <div className="w-[230px] -rotate-3 translate-y-3 rounded-[14px] bg-white px-[18px] py-4 shadow-[0_14px_30px_rgb(7_105_92/0.18)]">
        <b className="mb-2 block text-[13px]">{title}</b>
        {lines.map((l) => (
          <div key={l} className="flex items-center gap-2 border-t border-[#eef3f1] py-[5px] text-[12px] font-bold">
            <img src={`${IMG}/check-circle-green.svg`} alt="" className="h-[15px] w-[15px]" />
            {l}
          </div>
        ))}
      </div>
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignupForm(props: {
  title: string;
  intro: string;
  button: string;
  fine?: string;
  askName?: boolean;
  emailLabel?: string;
  placeholder?: string;
  choices?: { label: string; options: string[]; start?: number };
  trust?: string[];
  inline?: boolean;
  dark?: boolean;
  onSubmit: (email: string, firstName: string, choice?: string, trap?: string) => void | Promise<void>;
}) {
  const { title, intro, button, fine, askName, emailLabel = "Email", placeholder = "you@email.com", choices, trust, inline, dark } = props;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [choice, setChoice] = useState(choices ? choices.options[choices.start ?? 0] : undefined);
  const [error, setError] = useState("");
  const [trap, setTrap] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!EMAIL_RE.test(email.trim())) return setError("Enter a valid email address.");
    setBusy(true);
    try {
      await props.onSubmit(email.trim().toLowerCase(), name.trim(), choice, trap);
    } finally {
      setBusy(false);
    }
  };
  const label = `mb-1.5 block text-[14px] font-bold ${dark ? "text-white" : ""}`;
  return (
    <form onSubmit={submit} noValidate>
      <Title dark={dark}>{title}</Title>
      <Intro dark={dark}>{intro}</Intro>
      {askName && (
        <>
          <label className={label} htmlFor="lt-popup-name">First name</label>
          <input id="lt-popup-name" className={`${INPUT} mb-3.5`} autoComplete="given-name" placeholder="Priya" value={name} onChange={(e) => setName(e.target.value)} />
        </>
      )}
      {choices && (
        <>
          <span className={label}>{choices.label}</span>
          <div className="mb-4 flex flex-wrap gap-2" role="radiogroup" aria-label={choices.label}>
            {choices.options.map((o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={o === choice}
                onClick={() => setChoice(o)}
                className={`h-10 cursor-pointer rounded-full border px-4 text-[14px] font-bold ${o === choice ? "border-[#07695c] bg-[#07695c] text-white" : "border-[#d3ddda] bg-white text-[#1d2826]"}`}
              >
                {o}
              </button>
            ))}
          </div>
        </>
      )}
      <div className={inline ? "flex flex-col gap-2.5 md:flex-row" : ""}>
        {!inline && <label className={label} htmlFor="lt-popup-email">{emailLabel}</label>}
        <input
          id="lt-popup-email"
          type="email"
          autoComplete="email"
          aria-label={inline ? emailLabel : undefined}
          aria-invalid={error ? true : undefined}
          className={`${INPUT} ${inline ? "md:flex-1" : "mb-3.5"}`}
          placeholder={placeholder}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
        />
        {/* Honeypot for form bots, as on the NRI checklist form. */}
        <input
          type="text"
          name="lsr_trap"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px opacity-0"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
        <button type="submit" disabled={busy} className={`${dark ? BTN_ON_DARK : BTN} ${inline ? "" : "w-full"}`}>
          {button} <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {error && <p role="alert" className="m-0 mt-2 text-[14px] font-semibold text-[#b42318]">{error}</p>}
      {trust && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-bold text-[#07695c]">
          {trust.map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <Check className="h-4 w-4" aria-hidden />
              {t}
            </span>
          ))}
        </div>
      )}
      {fine && <small className={`mt-3 block text-[13px] leading-5 ${dark ? "text-[#a9bab6]" : "text-[#6b7673]"}`}>{fine}</small>}
    </form>
  );
}

/** NRIs page: joins Lesser Weekly through the same Kit sign-up the site's newsletter forms use (no PDF is sent: none is signed off yet). */
function ChecklistPopup({ onClose, onActed }: { onClose: () => void; onActed: (detail?: string) => void }) {
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setError("Enter a valid email address.");
    setStatus("sending");
    setError("");
    // The lead is kept whether or not the newsletter sign-up goes through.
    void saveLead({ email: email.trim().toLowerCase(), popup: "nris", lsr_trap: trap });
    try {
      const res = await fetch("/api/newsletters/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), lsr_trap: trap }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error ?? "We could not sign you up just now. Please try again.");
        setStatus("idle");
        return;
      }
      const ok = (await res.json().catch(() => null)) as { status?: string } | null;
      setConfirmed(ok?.status === "confirmed");
      onActed("nri-newsletter");
      try {
        localStorage.setItem(GATE_UNLOCK_KEY, "1"); // blog posts stay open for subscribers
      } catch {
        /* private mode */
      }
      setStatus("done");
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
      setStatus("idle");
    }
  }

  return (
    <CardShell
      onClose={onClose}
      art={<DocArt title="NRI US tax, week by week" lines={["FBAR for Indian accounts", "FATCA, Form 8938", "India income and TDS", "Foreign tax credit"]} />}
    >
      {status === "done" ? (
        <>
          <Title>Check your inbox</Title>
          <Intro>
            {confirmed
              ? `You are subscribed to Lesser Weekly at ${email.trim()}.`
              : `We sent a confirmation to ${email.trim()}. Confirm it to start getting Lesser Weekly.`}
          </Intro>
          <button type="button" className={BTN} onClick={onClose}>
            Back to the page
          </button>
        </>
      ) : (
        <form onSubmit={submit} noValidate>
          <Title>NRI US tax, in plain English</Title>
          <Intro>What to report, which forms to file and by when, in our free weekly email for NRIs.</Intro>
          <div className="flex flex-col gap-2.5 md:flex-row">
            <input
              type="email"
              autoComplete="email"
              aria-label="Email"
              aria-invalid={error ? true : undefined}
              className={`${INPUT} md:flex-1`}
              placeholder="you@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
            />
            {/* Honeypot for form bots, as on the blog's gate. */}
            <input
              type="text"
              name="lsr_trap"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px opacity-0"
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
            />
            <button type="submit" className={BTN} disabled={status === "sending"}>
              {status === "sending" ? "Subscribing..." : "Subscribe"} <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
          {error && <p role="alert" className="m-0 mt-2 text-[14px] font-semibold text-[#b42318]">{error}</p>}
          <small className="mt-3 block text-[13px] leading-5 text-[#6b7673]">
            Free, and you can unsubscribe any time. See our <a href="/privacy" className="text-[#07695c]">privacy policy</a>.
          </small>
        </form>
      )}
    </CardShell>
  );
}
