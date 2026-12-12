// Form 1: the government online form as an answer sheet, in the portal's
// order, each answer with a copy button. Ported from the app.

import { useMemo, useState } from "react";
import { govSections } from "../engine/preview";
import type { Details, Situation } from "../engine/packet";

export function GovSheet({ situ, d }: { situ: Situation; d: Details }) {
  const sections = useMemo(() => govSections(situ, d), [situ, d]);
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    const done = () => {
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1400);
    };
    try {
      navigator.clipboard.writeText(text).then(done, done);
    } catch {
      done();
    }
  };
  return (
    <div className="flex flex-col gap-3">
      {sections.map((s, si) => (
        <div key={s.h} className="overflow-hidden rounded-[max(14px,calc(20*var(--fx,1px)))] border border-[#eee] bg-white">
          <p className="m-0 border-b border-[#eee] bg-[#fafafa] px-4 py-2 text-[length:max(14px,calc(15*var(--fx,1px)))] font-bold leading-6 text-[#1d2826]">{s.h}</p>
          {s.rows.map(([label, value], ri) => {
            const key = `${si}-${ri}`;
            return (
              <div key={key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto] items-center gap-3 border-b border-[#eee] px-4 py-2 text-[length:max(13px,calc(14*var(--fx,1px)))] font-medium leading-5 last:border-b-0 max-sm:grid-cols-[minmax(0,1fr)_auto]">
                <span className="font-semibold text-[#778491] max-sm:col-span-2">{label}</span>
                {value ? (
                  <>
                    <span className="break-words font-mono text-[13.5px] font-bold text-[#1d2826]">{value}</span>
                    <button type="button" onClick={() => copy(key, value)} aria-label={`Copy ${label}`} className="min-h-8 rounded-full border border-[#07695c] bg-white px-4 text-[12.5px] font-extrabold text-[#07695c] transition-colors hover:bg-[#ecfffc]">
                      {copied === key ? "Copied" : "Copy"}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="italic text-[#778491]">Answer this yourself</span>
                    <span />
                  </>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
