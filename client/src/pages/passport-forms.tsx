// /tools/indian-passport-forms: the free Indian passport forms hub (LD-78),
// targeting "Indian passport renewal forms USA". The packet builder does the
// work; every form also has its own page. No login, nothing stored.
// Laid out as the Figma "Passport forms" frames (DES-13): striped hero, the
// three-step packet builder (Assessment, Your details, Documents), "Find the
// form you need" with one card per form, and the footer (which carries the closing band).

import { useEffect, useState } from "react";
import { FORMS_LIST, HUB_CONTENT, PacketBuilder, formPath } from "@shared/passport-forms/ui";
import { ArrowRightIcon, FileSignIcon, SealIcon } from "@shared/passport-forms/ui/icons";
import { DocTile } from "@shared/passport-forms/ui/bits";
import { FormsPageFrame, PassportHero } from "@/components/passport-forms-layout";
import { COLUMN, GUTTER, TalkToExpertButton } from "@/components/home/home-ui";
import { FaqSection } from "@/components/home/faq-section";
import { TK_LEAD } from "@/components/tax-ticker/ticker-ui";

const GROUPS: { key: string; label: string; ids: string[] }[] = [
  { key: "every", label: "Every application", ids: ["govform", "checklist", "annexe", "affidavit"] },
  { key: "situation", label: "Your situation", ids: ["namechange", "annexj", "annexf"] },
  { key: "minors", label: "Minors", ids: ["annexd", "annexc"] },
];

// The hub's FAQ (HUB_CONTENT.faq, synced from the app) shown on the page and mirrored in
// FAQPage JSON-LD, as on every form page. The synced copy says "Lesser" alone; the site's
// copy rule is "Lesser Tax", so the brand is completed here until the app copy changes.
const HUB_FAQ = HUB_CONTENT.faq.map(([question, answer]) => ({ question, answer: answer.replace(/\bLesser is\b/g, "Lesser Tax is") }));

const SECTION = `${GUTTER} pt-[max(36px,calc(72*var(--fx)))]`;
const CARD = "rounded-[max(14px,calc(20*var(--fx)))] border border-[#eee] bg-white";
const TAB_BASE = "inline-flex min-h-9 items-center rounded-full border px-4 py-1.5 text-[13px] font-semibold leading-6 transition-colors";

export default function PassportFormsHubPage() {
  // A blog post's inline card names itself (?from=<slug>) so analytics credit it.
  const [source, setSource] = useState("hub");
  // "All forms" first, so the prerendered page and crawlers see every card.
  const [group, setGroup] = useState("all");
  useEffect(() => {
    window.scrollTo(0, 0);
    const from = new URLSearchParams(window.location.search).get("from");
    if (from && /^[a-z0-9-]{3,120}$/.test(from)) setSource(from);
  }, []);

  const shown = GROUPS.filter((g) => group === "all" || g.key === group).flatMap((g) => g.ids);

  return (
    <FormsPageFrame sourcePage="/tools/indian-passport-forms" guides={false}>
      <PassportHero big pills={["9 forms, including Annexure C, D, E, F and J", "Nothing stored, it runs in your browser", "Checked against the VFS USA checklists, Nov 2026"]} title={HUB_CONTENT.h1}>
        <p className={`${TK_LEAD} max-w-[min(1364px,calc(1364*var(--fx)))] [text-wrap:pretty] lg:max-w-[max(720px,calc(1364*var(--fx)))]`}>
          An Indian passport renewal from the USA needs the government online form, the VFS checklist, Annexure E and the appearance affidavit.
          A lost passport, a name change, a new spouse or a child adds Annexure F, the name change affidavit, Annexure J or Annexures D and C.
          Pick your situation below and download each form, filled, for free.
        </p>
        <TalkToExpertButton testId="button-passport-hero-cta" />
      </PassportHero>

      <section className={`${GUTTER} pt-[max(8px,calc(20*var(--fx)))]`}>
        <div className={COLUMN}>
          <PacketBuilder id="pf-hub" source={source} wide readLink level={2} title="Your situation, your packet" />
        </div>
      </section>

      <section className={SECTION} aria-labelledby="pf-all-forms">
        <div className={COLUMN}>
          <div className="mb-[max(16px,calc(28*var(--fx)))] flex flex-col items-center gap-3 text-center">
            <h2 id="pf-all-forms" className="font-display font-bold tracking-normal text-[clamp(26px,calc(20px_+_1.3vw),40px)] lg:text-[length:max(28px,calc(40*var(--fx)))] leading-[1.25] text-[#1d2826] [text-wrap:balance]">
              Find the form you need
            </h2>
            <p className={`${TK_LEAD} max-w-[880px]`}>From the government application to situation-specific annexures, start with the right form.</p>
          </div>
          <div className="mb-[max(16px,calc(24*var(--fx)))] flex flex-wrap gap-2" role="group" aria-label="Filter the forms">
            {[{ key: "all", label: "All forms" }, ...GROUPS].map((g) => (
              <button
                key={g.key}
                type="button"
                aria-pressed={group === g.key}
                onClick={() => setGroup(g.key)}
                className={`${TAB_BASE} ${group === g.key ? "border-[#07695c] bg-[#07695c] text-white" : "border-[#eee] bg-white text-[#778491] hover:border-[#07695c]/40 hover:text-[#07695c]"}`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((id) => {
              const f = FORMS_LIST.find((x) => x.id === id)!;
              const notaryYes = /^Yes/.test(f.notary);
              return (
                <li key={id} className="m-0">
                  <a href={formPath(id)} className={`group flex h-full flex-col justify-between gap-4 p-4 no-underline transition-colors hover:border-[#07695c]/40 ${CARD}`}>
                    <span className="flex flex-col gap-3">
                      <DocTile />
                      <span className="flex flex-col gap-2">
                        <h3 className="m-0 text-[length:max(14px,calc(15*var(--fx)))] font-bold leading-6 text-black">{f.name}</h3>
                        <span className="text-[14px] font-medium leading-6 text-[#778491]">
                          {f.aka}. {f.when}
                        </span>
                      </span>
                      <span className="flex flex-col gap-3">
                        <span className="flex items-start">
                          <span className="flex w-[110px] shrink-0 items-center gap-2 text-[13px] font-semibold leading-5 text-[#778491]">
                            <FileSignIcon className="shrink-0 text-[#28a291]" />
                            Signs
                          </span>
                          <span className="min-w-0 text-[14px] font-semibold leading-6 text-black">{f.signs}</span>
                        </span>
                        <span className="flex items-center">
                          <span className="flex w-[110px] shrink-0 items-center gap-2 text-[13px] font-semibold leading-5 text-[#778491]">
                            <SealIcon className="shrink-0 text-[#28a291]" />
                            Notary
                          </span>
                          <span className={`rounded-full border px-2.5 text-[13px] font-bold leading-6 ${notaryYes ? "border-dashed border-[#07695c] bg-[#ecfffc] text-[#07695c]" : "border-[#eee] bg-[#fafafa] text-[#778491]"}`}>
                            {notaryYes ? "Needed" : "No"}
                          </span>
                        </span>
                      </span>
                    </span>
                    <span className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#07695c] px-5 py-2 text-center text-[14px] font-extrabold leading-6 text-white transition-colors group-hover:bg-[#055247]">
                      {id === "govform" ? "Prepare my answers" : "Fill this form"}
                      <ArrowRightIcon className="shrink-0" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div className="pt-[max(24px,calc(60*var(--fx)))]">
        <FaqSection items={HUB_FAQ} testId="section-passport-hub-faq" />
      </div>
    </FormsPageFrame>
  );
}
