// Step 3, "Fill the forms" (Figma): a card with progress and the list of forms beside
// the fields of the form picked, one card per section. Phones get the list as pills.

import { FORM_BY_ID, groupsFor, type Details } from "../../engine/packet";
import { Field, shortFormName } from "../bits";
import { ArrowRightIcon, StatusDot } from "../icons";
import { H_BODY, H_CARD, H_GAP, H_PAD, H_STACK, H_SUBTITLE, HB_OUTLINE, HB_PRIMARY } from "./hub-ui";

export function StepFill({
  id,
  formIds,
  active,
  done,
  d,
  errors,
  spouseVisible,
  idPrefix,
  onTab,
  onChange,
  onComplete,
  onBack,
  onNext,
}: {
  id: string;
  formIds: string[];
  active: string;
  done: string[];
  d: Details;
  errors: Record<string, string>;
  spouseVisible: boolean;
  idPrefix: string;
  onTab: (form: string) => void;
  onChange: (k: string, v: string) => void;
  onComplete: (field: string) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const n = formIds.length;
  const groups = groupsFor([active]);
  const errorCount = Object.keys(errors).length;
  const progress = (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-[12px] font-bold leading-5 text-[#778491]">
        {done.length} of {n} complete
      </p>
      <div className="h-0.5 w-full bg-[#f6f6f6]">
        <div className="h-0.5 bg-[#07695c] transition-[width] duration-300" style={{ width: `${(done.length / n) * 100}%` }} />
      </div>
    </div>
  );
  return (
    <div className={H_STACK}>
      <h3 tabIndex={-1} data-hub-focus className="sr-only">
        Fill the forms
      </h3>
      <div className={`grid items-start lg:grid-cols-[minmax(0,34%)_minmax(0,1fr)] ${H_GAP}`}>
        <div className={`${H_CARD} hidden flex-col overflow-hidden lg:sticky lg:top-24 lg:flex`} role="tablist" aria-label="Forms to fill" aria-orientation="vertical">
          <div className="flex flex-col gap-2 px-[clamp(16px,calc(24*var(--fx,1px)),24px)] pt-[clamp(16px,calc(24*var(--fx,1px)),24px)]">
            {progress}
          </div>
          <div className={`flex flex-col gap-2 ${H_PAD}`}>
            {formIds.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active === f}
                onClick={() => onTab(f)}
                className={`flex w-full items-center gap-2 rounded-xl border px-1 py-2.5 text-left text-[length:clamp(13px,calc(14*var(--fx,1px)),14px)] font-bold leading-6 text-[#1d2826] transition-colors ${
                  active === f ? "border-[#07695c] bg-[#ecfffc]" : "border-transparent hover:bg-[#fafafa]"
                }`}
              >
                <StatusDot state={done.includes(f) ? "done" : active === f ? "active" : "pending"} />
                <span className="min-w-0">{FORM_BY_ID[f].name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:hidden">
          {progress}
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Forms to fill">
            {formIds.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active === f}
                onClick={() => onTab(f)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
                  active === f ? "border-[#07695c] bg-[#07695c] text-white" : "border-[#eee] bg-white text-[#778491] hover:border-[#07695c]/40"
                }`}
              >
                {done.includes(f) && <span aria-hidden="true">✓</span>}
                {shortFormName(FORM_BY_ID[f].name)}
              </button>
            ))}
          </div>
        </div>

        <div className={`flex min-w-0 flex-col ${H_GAP}`}>
          {groups.map((g) => (
            <fieldset key={g.title} className={`${H_CARD} m-0 flex min-w-0 flex-col gap-2 ${H_PAD}`}>
              <legend className="sr-only">{g.title}</legend>
              <h4 aria-hidden="true" className={H_SUBTITLE}>
                {g.title}
              </h4>
              <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2 lg:gap-y-5">
                {g.keys
                  .filter((k) => spouseVisible || (k !== "spouseName" && k !== "spousePassport"))
                  .map((k) => (
                    <Field key={k} k={k} d={d} hub idPrefix={idPrefix} error={errors[k]} onChange={onChange} onComplete={onComplete} />
                  ))}
              </div>
            </fieldset>
          ))}
          <p role="status" className={`m-0 ${H_BODY} ${errorCount ? "!font-semibold !text-red-600" : ""}`}>
            {errorCount ? `${errorCount} detail${errorCount > 1 ? "s" : ""} still needed, marked in red.` : "Nothing you type leaves this page. Print on A4, one side only, sign in ink."}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" className={HB_OUTLINE} onClick={onBack}>
              Back to my packet
            </button>
            <button type="button" className={HB_PRIMARY} onClick={onNext} data-testid={`${id}-continue`}>
              Continue to download
              <ArrowRightIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
