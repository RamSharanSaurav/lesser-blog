// Step 4, "Download" (Figma): "Your packet is ready" with a Download button per form,
// and "What happens next" with the hand-off to the paid renewal underneath.

import type { ReactNode } from "react";
import { FORM_BY_ID } from "../../engine/packet";
import { FileDocIcon, SpinnerIcon, TrayDownIcon } from "../icons";
import { H_BODY, H_CARD, H_GAP, H_PAD, H_PX, H_PY_ROW, H_STACK, H_SUBTITLE, H_TEXT, HB_OUTLINE, HubPanel, HubTile } from "./hub-ui";

type Status = Record<string, { ok: boolean; msg: string } | undefined>;

/** The four steps of "What happens next" (Figma). */
const NEXT_STEPS = [
  "Copy the answer sheet into Passport Seva and pay online.",
  "Register on VFS and print your return label.",
  "Sign each form; take the marked ones to a notary.",
  "Mail the packet with your documents to VFS.",
];

export function StepDownload({
  formIds,
  busy,
  status,
  onDownload,
  onBack,
  signup,
}: {
  formIds: string[];
  busy: string | null;
  status: Status;
  onDownload: (key: string) => void;
  onBack: () => void;
  signup: ReactNode;
}) {
  const n = formIds.length;
  return (
    <div className={H_STACK}>
      <div className={`grid items-start ${H_GAP} lg:grid-cols-[minmax(0,65%)_minmax(0,1fr)]`}>
        <section className={`${H_CARD} min-w-0 overflow-hidden`}>
          <div className={`flex flex-wrap items-center justify-between gap-x-5 gap-y-4 border-b border-[#eee] ${H_PAD}`}>
            <div className="flex min-w-0 flex-1 basis-[260px] items-center gap-3 lg:gap-5">
              <HubTile />
              <div className="flex min-w-0 flex-col gap-1">
                <h3 tabIndex={-1} data-hub-focus className="m-0 text-[length:clamp(17px,calc(20*var(--fx,1px)),20px)] font-extrabold leading-snug text-[#1d2826] outline-none">
                  Your packet is ready
                </h3>
                <p role="status" className={`m-0 text-[length:clamp(13px,calc(16*var(--fx,1px)),16px)] font-medium leading-6 ${status.all?.ok === false ? "text-red-600" : "text-[#778491]"}`}>
                  {status.all?.msg ?? `${n} forms filled from your answers. Print on A4, one side only, sign in ink.`}
                </p>
              </div>
            </div>
            <button type="button" className={HB_OUTLINE} disabled={busy !== null} onClick={() => onDownload("all")}>
              {busy === "all" ? "Preparing…" : "Download all"}
              {busy === "all" ? <SpinnerIcon /> : <TrayDownIcon />}
            </button>
          </div>
          <ul className={`m-0 flex list-none flex-col p-0 ${H_PX}`}>
            {formIds.map((f) => (
              <li key={f} className={`m-0 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#eee] last:border-b-0 ${H_PY_ROW}`}>
                <FileDocIcon className="h-9 w-7 shrink-0 text-[#778491] lg:h-10 lg:w-8" />
                <span className="flex min-w-[180px] flex-1 flex-col gap-1">
                  <b className={H_SUBTITLE}>{FORM_BY_ID[f].name}</b>
                  <span role="status" className={`${H_BODY} ${status[f]?.ok === false ? "!text-red-600" : status[f]?.msg ? "!text-[#07695c]" : ""}`}>
                    {status[f]?.msg ?? (f === "govform" ? "Answer sheet you copy into the Passport Seva site." : `Signs: ${FORM_BY_ID[f].signs}. Notary: ${FORM_BY_ID[f].notary}.`)}
                  </span>
                </span>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => onDownload(f)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full px-1 text-[14px] font-bold leading-6 text-[#07695c] transition-colors hover:text-[#055247] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy === f ? <SpinnerIcon /> : <TrayDownIcon />}
                  {busy === f ? "Preparing…" : "Download"}
                  <span className="sr-only"> {FORM_BY_ID[f].name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <HubPanel title="What happens next">
          <ol className={`m-0 flex list-none flex-col border-b border-[#eee] p-0 ${H_PX}`}>
            {NEXT_STEPS.map((t, i) => (
              <li key={t} className={`m-0 flex items-center gap-3 border-b border-[#eee] last:border-b-0 lg:gap-5 ${H_PY_ROW}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#eee] bg-[#fafafa] text-[12px] font-bold leading-5 text-black">{i + 1}</span>
                <span className={`min-w-0 flex-1 ${H_TEXT}`}>{t}</span>
              </li>
            ))}
          </ol>
          <div className={H_PAD}>{signup}</div>
        </HubPanel>
      </div>
      <div>
        <button type="button" className={HB_OUTLINE} onClick={onBack}>
          Back to my details
        </button>
      </div>
    </div>
  );
}
