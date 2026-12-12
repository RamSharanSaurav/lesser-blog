// Fill and download: the fields of one form (single form) or of the whole
// packet (packet builder), a live preview of the paper, and the downloads.
// Validation runs on download; the first missing field gets focus. On phones a
// Preview / Download bar sticks to the bottom of the widget (LD-81), inside
// the article rather than over it.

import { useEffect, useMemo, useRef, useState } from "react";
import { FORM_BY_ID, buildPacket, groupsFor, hasChange, validate, type Details, type Situation } from "../engine/packet";
import { previewHtml } from "../engine/preview";
import { DocTile, Field, Tag, shortFormName } from "./bits";
import { GovSheet } from "./GovSheet";
import { DownloadIcon, FileDocIcon, SpinnerIcon, StatusDot, TrayDownIcon } from "./icons";
import { track } from "./analytics";
import { useDownloads } from "./useDownloads";
import { BTN_OUTLINE, BTN_PILL_SM, BTN_PRIMARY, BTN_TEXT, SECTION_TITLE } from "./styles";

export function FormFill({
  formIds,
  situ,
  d,
  onChange,
  idPrefix,
  source,
  wide,
}: {
  /** The forms whose fields are asked here: one form, or the packet. */
  formIds: string[];
  situ: Situation;
  d: Details;
  onChange: (k: string, v: string) => void;
  idPrefix: string;
  /** Analytics source: "hub" or the blog slug. */
  source: string;
  /** Fields and preview side by side (the forms pages); stacked in a blog post. */
  wide?: boolean;
}) {
  const packet = useMemo(() => buildPacket(situ), [situ]);
  const groups = useMemo(() => {
    const out: { form: string; title: string; keys: string[] }[] = [];
    groupsFor(formIds).forEach((g) => out.push(g));
    return out;
  }, [formIds]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState<string>(formIds.find((x) => x !== "govform") ?? formIds[0]);
  const active = formIds.includes(tab) ? tab : formIds[0];
  const previewRef = useRef<HTMLDivElement>(null);
  const multi = formIds.length > 1;
  // A form counts as complete once nothing it requires is missing (the same check the download runs).
  const done = useMemo(() => formIds.filter((id) => Object.keys(validate([id], d)).length === 0), [formIds, d]);
  const spouseVisible = d.married === "yes" || hasChange(situ, "spouse");
  const { busy, status, download } = useDownloads(situ, d, (key) =>
    key === "all" ? track("packet_download", { forms: formIds.length, source }) : track("pdf_download", { form: key, source }),
  );

  // Preview seen once (analytics).
  useEffect(() => {
    const el = previewRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        track("preview_open", { form: active, source });
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [active, source]);

  const change = (k: string, v: string) => {
    onChange(k, v);
    if (errors[k]) setErrors(({ [k]: _gone, ...rest }) => rest);
  };

  const start = (key: string) => {
    const e = validate(key === "all" ? formIds : [key], d);
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => (document.querySelector(`[id^="${idPrefix}-"][aria-invalid="true"]`) as HTMLElement | null)?.focus());
      return;
    }
    void download(key);
  };

  const mainKey = formIds.length > 1 ? "all" : formIds[0];
  const errorCount = Object.keys(errors).length;
  const filtered = (keys: string[]) => keys.filter((k) => spouseVisible || (k !== "spouseName" && k !== "spousePassport"));
  // The form list sits beside the fields on wide screens (the design's "Your details" list);
  // below that, and in a blog post, the preview tabs do the same job.
  const sideList = !!wide && multi;

  return (
    <div className="relative flex flex-col gap-4">
      <div className={`grid items-start gap-4 ${wide ? (sideList ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,260px)_minmax(0,1.5fr)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]") : ""}`}>
        {sideList && (
          <div className="hidden rounded-[max(14px,calc(20*var(--fx,1px)))] border border-[#eee] bg-white p-4 xl:sticky xl:top-24 xl:flex xl:flex-col xl:gap-4" role="tablist" aria-label="Preview a form" aria-orientation="vertical">
            <div className="flex flex-col gap-2">
              <p className="m-0 text-[12px] font-bold leading-5 text-[#778491]">
                {done.length} of {formIds.length} complete
              </p>
              <div className="h-0.5 w-full bg-[#f6f6f6]">
                <div className="h-0.5 bg-[#07695c] transition-[width] duration-300" style={{ width: `${(done.length / formIds.length) * 100}%` }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              {formIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active === id}
                  onClick={() => setTab(id)}
                  className={`flex w-full items-center gap-2 rounded-xl border px-1 py-2 text-left text-[13px] font-bold leading-5 text-[#1d2826] transition-colors ${
                    active === id ? "border-[#07695c] bg-[#ecfffc]" : "border-transparent hover:bg-[#fafafa]"
                  }`}
                >
                  <StatusDot state={done.includes(id) ? "done" : active === id ? "active" : "pending"} />
                  <span className="min-w-0">{FORM_BY_ID[id].name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-4">
          {groups.map((g, i) => (
            <div key={g.title + g.form} className="rounded-[max(14px,calc(20*var(--fx,1px)))] border border-[#eee] bg-white p-[max(14px,calc(20*var(--fx,1px)))]">
              <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
                {multi && (i === 0 || groups[i - 1].form !== g.form) && (
                  <span className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#28a291]">For {g.form}</span>
                )}
                <legend className={`${SECTION_TITLE} mb-2 p-0`}>{g.title}</legend>
                <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                  {filtered(g.keys).map((k) => (
                    <Field key={k} k={k} d={d} idPrefix={idPrefix} error={errors[k]} onChange={change} onComplete={(field) => track("field_complete", { form: active, field, source })} />
                  ))}
                </div>
              </fieldset>
            </div>
          ))}
          <p role="status" className={`m-0 text-[13px] leading-5 ${errorCount ? "font-semibold text-red-600" : "font-medium text-[#778491]"}`}>
            {errorCount ? `${errorCount} detail${errorCount > 1 ? "s" : ""} still needed, marked in red.` : "Nothing you type leaves this page. Print on A4, one side only, sign in ink."}
          </p>
        </div>

        <div className={`flex min-w-0 flex-col gap-3 ${wide ? "lg:sticky lg:top-24" : ""}`}>
          {multi && (
            <div className={`flex flex-wrap gap-1.5 ${sideList ? "xl:hidden" : ""}`} role="tablist" aria-label="Preview a form">
              {formIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active === id}
                  onClick={() => setTab(id)}
                  className={`min-h-9 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
                    active === id ? "border-[#07695c] bg-[#07695c] text-white" : "border-[#eee] bg-white text-[#778491] hover:border-[#07695c]/40"
                  }`}
                >
                  {shortFormName(FORM_BY_ID[id].name)}
                </button>
              ))}
            </div>
          )}
          <div ref={previewRef} id={`${idPrefix}-preview`} className="pf-paper min-w-0 scroll-mt-24">
            {active === "govform" ? <GovSheet situ={situ} d={d} /> : <div dangerouslySetInnerHTML={{ __html: previewHtml(active, situ, d, packet) }} />}
          </div>
          <span className="text-[12px] font-medium leading-5 text-[#778491]">{FORM_BY_ID[active].src}. Live preview; the download is the PDF.</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-[max(14px,calc(20*var(--fx,1px)))] border border-[#eee] bg-white">
        {multi && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eee] p-[max(14px,calc(20*var(--fx,1px)))]">
            <div className="flex min-w-[240px] flex-1 basis-[240px] items-center gap-3 sm:gap-4">
              <DocTile />
              <span className="flex min-w-[180px] flex-1 flex-col gap-1">
                <b className="text-[length:max(16px,calc(19*var(--fx,1px)))] font-extrabold leading-snug text-[#1d2826]">All {formIds.length} forms in one PDF</b>
                <span role="status" className={`min-h-[24px] text-[length:max(13px,calc(14*var(--fx,1px)))] font-medium leading-5 ${status.all?.ok === false ? "text-red-600" : "text-[#778491]"}`}>
                  {status.all?.msg ?? "In packet order: the checklist goes on top."}
                </span>
              </span>
            </div>
            <button type="button" className={BTN_OUTLINE} disabled={busy !== null} onClick={() => start("all")}>
              {busy === "all" ? <SpinnerIcon /> : <TrayDownIcon />}
              {busy === "all" ? "Preparing…" : "Download all"}
            </button>
          </div>
        )}
        <ul className="m-0 flex list-none flex-col p-0 px-[max(14px,calc(20*var(--fx,1px)))]">
          {formIds.map((id) => (
            <li key={id} className="m-0 flex flex-wrap items-center gap-3 border-b border-[#eee] py-[max(10px,calc(14*var(--fx,1px)))] last:border-b-0">
              <FileDocIcon className="h-10 w-8 shrink-0 text-[#778491]" />
              <span className="flex min-w-[180px] flex-1 flex-col gap-1.5">
                <b className="text-[length:max(14px,calc(15*var(--fx,1px)))] font-bold leading-6 text-black">{FORM_BY_ID[id].name}</b>
                <span role="status" className={`min-h-[24px] text-[length:max(13px,calc(14*var(--fx,1px)))] font-medium leading-5 ${status[id]?.ok === false ? "text-red-600" : status[id]?.msg ? "text-[#07695c]" : "text-[#778491]"}`}>
                  {status[id]?.msg ?? `Signs: ${FORM_BY_ID[id].signs}. Notary: ${FORM_BY_ID[id].notary}.`}
                </span>
              </span>
              <button type="button" className={BTN_TEXT} disabled={busy !== null} onClick={() => start(id)}>
                {busy === id ? <SpinnerIcon /> : <TrayDownIcon />}
                {busy === id ? "Preparing…" : id === "govform" ? "Download answers (PDF)" : "Download PDF"}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Phones: Preview / Download within thumb reach, stuck to the bottom of this widget. */}
      <div className="sticky bottom-0 z-10 -mx-1 flex gap-2 border-t border-[#eee] bg-white/95 px-1 py-3 backdrop-blur sm:hidden">
        <a href={`#${idPrefix}-preview`} className={`${BTN_PILL_SM} h-12 flex-1 justify-center`}>
          Preview
        </a>
        <button type="button" className={`${BTN_PRIMARY} !h-12 flex-1 !px-4`} disabled={busy !== null} onClick={() => start(mainKey)}>
          {busy === mainKey ? <SpinnerIcon /> : <DownloadIcon />}
          {busy === mainKey ? "Preparing…" : mainKey === "all" ? "Download all" : "Download"}
        </button>
      </div>
      {formIds.length === 1 && !packet.forms.includes(formIds[0]) && (
        <p className="m-0 text-[13px] font-medium text-[#778491]">
          <Tag tone="w">Not in your packet</Tag> Your situation doesn’t need this form.
        </p>
      )}
    </div>
  );
}
