// Step 1, "Your situation" (Figma): one question at a time with a Next button,
// and a "Your answers" card that shows every answer with a pencil to go back to it.
// The questions are the same ones the blog widgets ask (SituationPicker); a minor
// gets the extra "both parents" question, so there are 6 questions or 7.

import { useId, type ReactNode } from "react";
import { CHANGES, STATUS, tatkalBlock, type Situation } from "../../engine/packet";
import { Chips } from "../bits";
import { ArrowRightIcon, EditIcon } from "../icons";
import { ZipQuestion } from "../SituationPicker";
import { FIELD_HINT } from "../styles";
import { H_BODY, H_CARD, H_GAP, H_PAD, H_SUBTITLE, HB_NEXT } from "./hub-ui";

export type QKey = "who" | "both" | "cond" | "changes" | "status" | "zip" | "speed";

const WHO: [string, string][] = [["adult", "Me (18 or over)"], ["minor", "My child (under 18)"]];
const BOTH: [string, string][] = [["yes", "Yes, both sign"], ["no", "No, one parent can’t (adds Annexure C)"]];
const COND: [string, string][] = [["valid", "Valid or expired, I have it"], ["lost", "Lost"], ["damaged", "Damaged"]];
const SPEED: [string, string][] = [["normal", "Normal"], ["tatkal", "Tatkal"]];
const PAGES: [string, string][] = [["36", "36 pages"], ["60", "60 pages (jumbo)"]];

/** The questions this reader gets, in order. */
export function questionsFor(situ: Situation): QKey[] {
  return ["who", ...(situ.who === "minor" ? (["both"] as QKey[]) : []), "cond", "changes", "status", "zip", "speed"];
}

const label = (opts: [string, string][], v: string) => opts.find(([k]) => k === v)?.[1] ?? v;

/** Short wording of each question for the "Your answers" card. */
const SHORT: Record<QKey, string> = {
  who: "For",
  both: "Both parents sign",
  cond: "The current passport is…",
  changes: "Is anything changing?",
  status: "US status document",
  zip: "Home ZIP code",
  speed: "Speed and booklet",
};

function answerOf(k: QKey, s: Situation): string {
  switch (k) {
    case "who":
      return s.who === "minor" ? "My child (under 18)" : "Me (18 or older)";
    case "both":
      return s.both === "no" ? "One parent can’t sign" : "Yes, both sign";
    case "cond":
      return label(COND, s.cond);
    case "changes":
      return s.changes.length ? s.changes.map((c) => label(CHANGES, c)).join(", ") : "Nothing";
    case "status":
      return label(STATUS, s.status);
    case "zip":
      return s.zip || "Not entered";
    case "speed":
      return `${label(SPEED, s.speed)}, ${s.pages} pages`;
  }
}

const TITLE: Record<QKey, string> = {
  who: "Who is the passport for?",
  both: "Can both parents sign Annexure D?",
  cond: "The current passport is…",
  changes: "Is anything changing?",
  status: "What is your US status document?",
  zip: "Where do you live?",
  speed: "How fast, and how many pages?",
};

export function StepSituation({
  id,
  situ,
  q,
  onQ,
  onSitu,
  onDone,
}: {
  id: string;
  situ: Situation;
  q: QKey;
  onQ: (k: QKey) => void;
  onSitu: (key: keyof Situation, value: string, checked?: boolean) => void;
  onDone: () => void;
}) {
  const list = questionsFor(situ);
  const cur = list.includes(q) ? q : list[0];
  const i = list.indexOf(cur);
  const last = i === list.length - 1;
  const titleId = useId();
  const n = (s: string) => `${id}-${s}`;
  const block = tatkalBlock(situ);

  let body: ReactNode;
  switch (cur) {
    case "who":
      body = <Chips big name={n("who")} value={situ.who} options={WHO} onToggle={(v) => onSitu("who", v)} />;
      break;
    case "both":
      body = <Chips big name={n("both")} value={situ.both} options={BOTH} onToggle={(v) => onSitu("both", v)} />;
      break;
    case "cond":
      body = <Chips big name={n("cond")} value={situ.cond} options={COND} onToggle={(v) => onSitu("cond", v)} />;
      break;
    case "changes":
      body = (
        <>
          <span className={FIELD_HINT}>Pick all that apply.</span>
          <Chips big name={n("changes")} multi value={situ.changes} options={CHANGES} onToggle={(v, c) => onSitu("changes", v, c)} />
        </>
      );
      break;
    case "status":
      body = <Chips big name={n("status")} value={situ.status} options={STATUS} onToggle={(v) => onSitu("status", v)} />;
      break;
    case "zip":
      body = <ZipQuestion situ={situ} idPrefix={id} onChange={onSitu} />;
      break;
    case "speed":
      body = (
        <div className="flex flex-col gap-4">
          <Chips big name={n("speed")} value={situ.speed} options={SPEED} isDisabled={(v) => v === "tatkal" && !!block} onToggle={(v) => onSitu("speed", v)} />
          {block && <span className={`${FIELD_HINT} !mt-0`}>Tatkal isn’t allowed for {block}.</span>}
          <Chips big name={n("pages")} value={situ.pages} options={PAGES} isDisabled={(v) => v === "60" && situ.who === "minor"} onToggle={(v) => onSitu("pages", v)} />
        </div>
      );
      break;
  }

  return (
    <div className={`grid items-start ${H_GAP} lg:grid-cols-[minmax(0,1fr)_minmax(0,36%)]`}>
      <div className={`${H_CARD} overflow-hidden`}>
        <div className={`flex flex-col gap-4 border-b border-[#eee] lg:gap-5 ${H_PAD}`}>
          <div className="flex flex-col gap-1 lg:gap-2">
            <p className="m-0 text-[length:clamp(13px,calc(14*var(--fx,1px)),14px)] font-bold leading-6 text-[#28a291]" aria-live="polite">
              Question {i + 1} of {list.length}
            </p>
            <h3 id={titleId} tabIndex={-1} data-hub-focus className="m-0 text-[length:clamp(18px,calc(20*var(--fx,1px)),20px)] font-bold leading-snug text-black outline-none">
              {TITLE[cur]}
            </h3>
          </div>
          <div role="group" aria-labelledby={titleId} className="flex flex-col gap-3">
            {body}
          </div>
        </div>
        <div className={`flex items-center gap-3 ${i > 0 ? "justify-between" : "justify-end"} ${H_PAD}`}>
          {i > 0 && (
            <button type="button" onClick={() => onQ(list[i - 1])} className="inline-flex min-h-11 items-center rounded-full px-2 text-[14px] font-bold leading-6 text-[#778491] transition-colors hover:text-[#1d2826]">
              Back
            </button>
          )}
          <button type="button" className={HB_NEXT} onClick={() => (last ? onDone() : onQ(list[i + 1]))} data-testid={last ? `${id}-packet` : `${id}-next`}>
            {last ? "See my packet" : "Next"}
            <ArrowRightIcon />
          </button>
        </div>
      </div>

      <section aria-label="Your answers" className={`${H_CARD} flex flex-col gap-4 lg:gap-5 ${H_PAD}`}>
        <h3 className={H_SUBTITLE}>Your answers</h3>
        <ul className="m-0 flex list-none flex-col gap-3 p-0 lg:gap-5">
          {list.map((k) => (
            <li key={k} className="m-0 flex items-center gap-3 lg:gap-5">
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <span className={`${H_BODY} font-semibold ${k === cur ? "!text-[#1d2826]" : ""}`}>{SHORT[k]}</span>
                <span className="min-w-0 text-right text-[length:clamp(13px,calc(14*var(--fx,1px)),14px)] font-bold leading-6 text-[#1d2826]">{answerOf(k, situ)}</span>
              </div>
              <button
                type="button"
                onClick={() => onQ(k)}
                aria-label={`Change: ${SHORT[k]}`}
                className="grid size-8 shrink-0 place-items-center rounded-full border border-[#eee] bg-[#f6f6f6] text-[#778491] transition-colors hover:border-[#07695c]/40 hover:text-[#07695c]"
              >
                <EditIcon />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
