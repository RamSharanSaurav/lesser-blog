// Small building blocks of the public passport forms. Ported from the app's
// components/passport-forms/ui.tsx (lesser repo) so both look the same.

import { Fragment, type ReactNode } from "react";
import { FIELDS, isRequired, type Details } from "../engine/packet";
import { FIELD_ERROR, FIELD_HINT, FIELD_LABEL, ICON_TILE, chipClass, fieldClass } from "./styles";
import { DocCheckIcon, ExternalIcon } from "./icons";

export function Chips({
  name,
  options,
  value,
  multi,
  isDisabled,
  big,
  onToggle,
}: {
  name: string;
  options: [string, string][];
  value: string | string[];
  multi?: boolean;
  isDisabled?: (v: string) => boolean;
  /** The Figma size of the hub's question card. */
  big?: boolean;
  onToggle: (v: string, checked: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role={multi ? "group" : "radiogroup"}>
      {options.map(([v, label]) => {
        const on = multi ? (value as string[]).includes(v) : value === v;
        const off = isDisabled?.(v) ?? false;
        return (
          <label key={v} className="relative">
            <input
              type={multi ? "checkbox" : "radio"}
              name={name}
              value={v}
              checked={on}
              disabled={off}
              onChange={(e) => onToggle(v, e.target.checked)}
              className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
            <span className={`${chipClass(on, big)} ${off ? "opacity-50" : ""} peer-focus-visible:ring-2 peer-focus-visible:ring-[#07695c] peer-focus-visible:ring-offset-2`}>
              {label}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function Question({ legend, hint, children }: { legend: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-1 p-0 text-[length:max(14px,calc(15*var(--fx,1px)))] font-bold leading-6 text-[#1d2826]">{legend}</legend>
      {hint && <span className={FIELD_HINT}>{hint}</span>}
      {children}
    </fieldset>
  );
}

/** One field of the engine's registry (engine/forms.ts FIELDS). `idPrefix` keeps ids unique when two widgets share a page. */
export function Field({
  k,
  d,
  error,
  idPrefix,
  hub,
  onChange,
  onComplete,
}: {
  k: string;
  d: Details;
  error?: string;
  idPrefix: string;
  /** The Figma field size of the hub's "Fill the forms" step. */
  hub?: boolean;
  onChange: (k: string, v: string) => void;
  onComplete?: (k: string) => void;
}) {
  const f = FIELDS[k];
  if (!f) return null;
  const id = `${idPrefix}-${k}`;
  const v = d[k] ?? "";
  const sel: [string, string][] | undefined = typeof f.sel === "function" ? f.sel(d) : f.sel;
  const common = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-err` : undefined,
    className: fieldClass(error, hub),
    onBlur: (e: { target: { value: string } }) => {
      if (e.target.value.trim()) onComplete?.(k);
    },
  };
  return (
    <div className={`flex min-w-0 flex-col ${f.span || f.area ? "sm:col-span-2" : ""}`}>
      <label htmlFor={id} className={FIELD_LABEL}>
        {f.l}
        {isRequired(k, d) ? <span className="ml-0.5 text-red-500">*</span> : <span className="ml-1 whitespace-nowrap text-[10px] font-semibold text-[#778491]">(optional)</span>}
      </label>
      {sel ? (
        <select {...common} value={v} onChange={(e) => onChange(k, e.target.value)}>
          {sel.map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
      ) : f.area ? (
        <textarea {...common} rows={3} value={v} placeholder={f.ph} onChange={(e) => onChange(k, e.target.value)} />
      ) : (
        <input {...common} type={f.type || "text"} value={v} placeholder={f.ph} autoComplete={f.ac} inputMode={f.im} onChange={(e) => onChange(k, e.target.value)} />
      )}
      {error ? (
        <span id={`${id}-err`} className={FIELD_ERROR}>
          {error}
        </span>
      ) : f.help ? (
        <span className={FIELD_HINT}>{f.help}</span>
      ) : null}
    </div>
  );
}

export function Tag({ children, tone }: { children: ReactNode; tone?: "g" | "w" }) {
  const cls =
    tone === "g" ? "bg-[#ecfffc] text-[#07695c] border-transparent" : tone === "w" ? "bg-amber-50 text-amber-800 border-transparent" : "bg-[#fafafa] text-[#778491] border-[#eee]";
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-bold leading-5 ${cls}`}>{children}</span>;
}

export function PacketHeading({ children }: { children: ReactNode }) {
  return <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#778491]">{children}</span>;
}

/** An official site (government form, VFS): always a new tab (LD-81). */
export function ExtLink({ href, primary, children }: { href: string; primary?: boolean; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-5 text-[14px] font-extrabold no-underline transition-colors ${
        primary ? "border-[#07695c] bg-[#07695c] text-white hover:bg-[#055247]" : "border-[#eee] bg-white text-[#1d2826] hover:border-[#07695c]/40"
      }`}
    >
      {children}
      <ExternalIcon />
    </a>
  );
}

export function shortFormName(name: string): string {
  return name
    .replace(" (cover page)", "")
    .replace(" (answer sheet)", "")
    .replace("Government online application form", "Government form")
    .replace("Affidavit for Change in Appearance and Signature", "Appearance affidavit")
    .replace("Annexure J: Joint Photo Declaration", "Annexure J");
}

/** One of the three steps (Assessment, Details, Documents) in the packet builder's header. */
function StepCard({ n, title, note, state, onSelect }: { n: number; title: string; note: string; state: "active" | "done" | "todo"; onSelect?: () => void }) {
  const on = state === "active";
  const done = state === "done";
  return (
    <li aria-current={on ? "step" : undefined} className={`relative m-0 flex min-w-0 flex-1 flex-col items-center gap-2 rounded-xl border p-3 text-center sm:flex-row sm:gap-4 sm:text-left ${on ? "border-[#07695c] bg-[#ecfffc]" : "border-[#eee] bg-white"}`}>
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full border text-[12px] font-bold leading-5 ${
          on ? "border-[#07695c] bg-[#07695c] text-white" : done ? "border-[#07695c] bg-[#ecfffc] text-[#07695c]" : "border-[#eee] bg-[#fafafa] text-black"
        }`}
      >
        {done ? "✓" : n}
      </span>
      <span className="flex min-w-0 flex-col sm:gap-1">
        <span className="text-[13px] font-bold leading-5 text-[#1d2826] sm:truncate sm:text-[length:max(14px,calc(15*var(--fx,1px)))] sm:leading-6">{title}</span>
        <span className="text-[11px] font-semibold leading-4 text-[#778491] sm:truncate sm:text-[length:max(12px,calc(13*var(--fx,1px)))] sm:leading-5">{note}</span>
      </span>
      {onSelect && (
        <button type="button" onClick={onSelect} aria-label={`Go to step ${n}: ${title}`} className="absolute inset-0 rounded-xl outline-none hover:bg-[#07695c]/[0.03] focus-visible:ring-[3px] focus-visible:ring-[#07695c]/25" />
      )}
    </li>
  );
}

/** Where the reader is. With `onSelect` each card is also a button that goes to that step (the hub's three-step flow). */
export function Stepper({ steps, current, onSelect }: { steps: { title: string; note: string }[]; current: number; onSelect?: (step: number) => void }) {
  return (
    <ol className="m-0 flex list-none items-stretch gap-2 p-0 sm:gap-4" aria-label="Steps">
      {steps.map((st, i) => (
        <Fragment key={st.title}>
          {i > 0 && <li role="presentation" aria-hidden="true" className="m-0 hidden w-10 shrink-0 self-center border-t-2 border-[#eee] sm:block" />}
          <StepCard n={i + 1} title={st.title} note={st.note} state={i + 1 === current ? "active" : i + 1 < current ? "done" : "todo"} onSelect={onSelect ? () => onSelect(i + 1) : undefined} />
        </Fragment>
      ))}
    </ol>
  );
}

/** Mint tile with the document icon, the lead of every form row. */
export function DocTile({ small }: { small?: boolean }) {
  return (
    <span className={small ? "grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#ecfffc] text-[#07695c]" : ICON_TILE}>
      <DocCheckIcon />
    </span>
  );
}
