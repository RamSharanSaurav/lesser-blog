// Shared look of the hub's four steps (Figma "Passport forms", DES-13): the
// stepper, the cards and the buttons. Every size is clamp(floor, N x --fx, N):
// N is the Figma value at 1920 and it is also the ceiling, so nothing grows past
// the design on a large monitor, and the floor keeps text readable on a laptop.
// Below 1024px --fx is 1px, so a phone gets the design value with its own paddings.
// Every class is written out in full so Tailwind finds it.

import type { ReactNode } from "react";
import { CheckSmIcon, DocCheckIcon, LockIcon } from "../icons";

export const H_CARD = "rounded-[clamp(14px,calc(20*var(--fx,1px)),20px)] border border-[#eee] bg-white";
/** Inner padding of a card or a card section: 24px in the design. */
export const H_PAD = "p-4 sm:p-5 lg:p-[clamp(16px,calc(24*var(--fx,1px)),24px)]";
export const H_PX = "px-4 sm:px-5 lg:px-[clamp(16px,calc(24*var(--fx,1px)),24px)]";
export const H_PY_ROW = "py-4 lg:py-[clamp(14px,calc(24*var(--fx,1px)),24px)]";
/** Gap between the big blocks of a step: 32px in the design. */
export const H_GAP = "gap-4 lg:gap-[clamp(16px,calc(32*var(--fx,1px)),32px)]";
export const H_STACK = `flex flex-col ${H_GAP}`;
/** 20px ExtraBold card title. */
export const H_TITLE = "m-0 text-[length:clamp(17px,calc(20*var(--fx,1px)),20px)] font-extrabold leading-snug text-[#1d2826]";
/** 16px Bold block title (the field sections, "Your answers"). */
export const H_SUBTITLE = "m-0 text-[length:clamp(15px,calc(16*var(--fx,1px)),16px)] font-bold leading-snug text-black";
/** 14px Medium muted body text. */
export const H_BODY = "text-[length:clamp(13px,calc(14*var(--fx,1px)),14px)] font-medium leading-6 text-[#778491]";
/** 16px Medium body text, for the "What happens next" steps. */
export const H_TEXT = "text-[length:clamp(14px,calc(16*var(--fx,1px)),16px)] font-medium leading-relaxed text-black";

const BTN =
  "inline-flex h-[clamp(44px,calc(52*var(--fx,1px)),52px)] items-center justify-center gap-2 px-6 text-[14px] font-extrabold leading-6 no-underline transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 lg:px-[clamp(24px,calc(40*var(--fx,1px)),40px)]";
/** Teal pill ("Let lesser do it"). */
export const HB_PRIMARY = `${BTN} rounded-full bg-[#07695c] text-white hover:bg-[#055247]`;
/** Outlined pill ("Download all"). */
export const HB_OUTLINE = `${BTN} rounded-full border border-[#07695c] bg-white text-[#07695c] hover:bg-[#ecfffc]`;
/** The question card's "Next": outlined with the design's 12px corners. */
export const HB_NEXT = `${BTN} rounded-xl border border-[#07695c] bg-white text-[#07695c] hover:bg-[#ecfffc]`;

/** The mint tile that leads a form row (60px in the design). */
export function HubTile() {
  return (
    <span className="hidden size-11 shrink-0 place-items-center rounded-xl bg-[#ecfffc] text-[#07695c] sm:grid sm:size-[clamp(48px,calc(60*var(--fx,1px)),60px)]">
      <DocCheckIcon />
    </span>
  );
}

/** A card with a titled header and a hairline under it (Fees, Documents to gather, What happens next). */
export function HubPanel({ title, sub, aside, children, className = "" }: { title: string; sub?: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`${H_CARD} min-w-0 overflow-hidden ${className}`}>
      <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-[#eee] ${H_PAD}`}>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className={H_TITLE}>{title}</h3>
          {sub && <p className={`m-0 ${H_BODY} font-semibold`}>{sub}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** The four step cards (Your situation, Your packet, Fill the forms, Download). A step opens once the one before it is complete; a completed step can be revisited. */
export function HubStepper({
  steps,
  current,
  completed,
  locked,
  onSelect,
}: {
  steps: { title: string; note: string }[];
  current: number;
  completed: boolean[];
  locked: boolean[];
  onSelect: (step: number) => void;
}) {
  return (
    <ol className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:gap-3 lg:grid-cols-4 lg:gap-[clamp(12px,calc(20*var(--fx,1px)),20px)]" aria-label="Steps">
      {steps.map((st, i) => {
        const on = i + 1 === current;
        const done = completed[i];
        const lock = locked[i];
        const box = on ? "border-[#07695c] bg-[#ecfffc]" : done ? "border-[#07695c]/40 bg-white" : lock ? "border-[#eee] bg-[#fafafa]" : "border-[#eee] bg-white";
        const dot = on || done ? "border-[#07695c] bg-[#07695c] text-white" : "border-[#eee] bg-[#fafafa] text-black";
        return (
          <li
            key={st.title}
            aria-current={on ? "step" : undefined}
            className={`relative m-0 flex min-w-0 items-center gap-2.5 rounded-xl border p-2.5 sm:p-3 lg:gap-[clamp(10px,calc(20*var(--fx,1px)),20px)] ${box} ${lock ? "opacity-70" : ""}`}
          >
            <span className={`grid size-8 shrink-0 place-items-center rounded-full border text-[12px] font-bold leading-5 sm:size-9 ${dot} ${lock ? "!text-[#778491]" : ""}`}>
              {done ? <CheckSmIcon /> : lock ? <LockIcon className="size-4" /> : i + 1}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[length:clamp(13px,calc(16*var(--fx,1px)),16px)] font-bold leading-5 text-[#1d2826] sm:truncate sm:leading-6">{st.title}</span>
              <span className="text-[length:clamp(12px,calc(14*var(--fx,1px)),14px)] font-semibold leading-5 text-[#778491]">
                {lock ? `Finish step ${i} first` : done && !on ? "Completed" : st.note}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onSelect(i + 1)}
              disabled={lock}
              aria-label={lock ? `Step ${i + 1}: ${st.title}, locked until step ${i} is complete` : `Go to step ${i + 1}: ${st.title}${done ? ", completed" : ""}`}
              className={`absolute inset-0 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-[#07695c]/25 ${lock ? "cursor-not-allowed" : "hover:bg-[#07695c]/[0.03]"}`}
            />
          </li>
        );
      })}
    </ol>
  );
}
