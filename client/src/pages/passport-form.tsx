// /tools/indian-passport-forms/<slug>: one free form's page (LD-78), with its
// own title, H1, description and FAQ (FAQPage) from the synced CONTENT.
// The Figma "Passport forms" design has no page for a single form, so this one
// reuses its hero, cards and form rows (DES-13).

import { useEffect } from "react";
import { useParams } from "wouter";
import { FORMS_LIST, GovFormAnswers, HUB_PATH, SingleForm, formBySlug, formContent, formPath } from "@shared/passport-forms/ui";
import { FormsPageFrame, PassportHero } from "@/components/passport-forms-layout";
import { FaqSection } from "@/components/home/faq-section";
import { COLUMN, GUTTER, TalkToExpertButton } from "@/components/home/home-ui";
import { Crumbs, TK_CHIP, TK_LEAD } from "@/components/tax-ticker/ticker-ui";
import NotFound from "@/pages/not-found";

const PF_H2 = "font-display font-bold tracking-normal text-[clamp(26px,calc(20px_+_1.3vw),40px)] lg:text-[length:max(28px,calc(40*var(--fx)))] leading-[1.25] text-[#1d2826] [text-wrap:balance]";

export default function PassportFormPage() {
  const { slug } = useParams<{ slug: string }>();
  const form = formBySlug(slug ?? "");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);
  if (!form) return <NotFound />;
  const c = formContent(form.id);
  const path = formPath(form.id);

  return (
    <FormsPageFrame sourcePage={path}>
      <PassportHero
        crumbs={<Crumbs trail={[{ name: "NRI services", href: "/marketplace" }, { name: "Passport forms", href: HUB_PATH }]} current={form.name} />}
        title={c.h1}
      >
        <p className={`${TK_LEAD} max-w-[880px] [text-wrap:pretty]`}>{c.desc}</p>
        <p className="m-0 max-w-[880px] text-[14px] font-medium leading-6 text-[#778491]">
          {form.when} Signs: {form.signs}. Notary: {form.notary}. Source: {form.src}.
        </p>
        <TalkToExpertButton testId="button-passport-form-cta" />
      </PassportHero>

      <section className={`${GUTTER} pt-[max(8px,calc(20*var(--fx)))]`}>
        <div className={COLUMN}>
          {form.id === "govform" ? (
            <GovFormAnswers id={`pf-${form.id}`} source="hub" wide readLink level={2} />
          ) : (
            <SingleForm form={form.id} source="hub" wide readLink level={2} />
          )}
        </div>
      </section>

      <div className="pt-[max(24px,calc(60*var(--fx)))]">
        <FaqSection items={c.faq.map(([question, answer]) => ({ question, answer }))} testId="section-passport-faq" />
      </div>

      <section className={`${GUTTER} pb-[max(24px,calc(60*var(--fx)))]`} aria-labelledby="pf-other">
        <div className={COLUMN}>
          <h2 id="pf-other" className={`${PF_H2} mb-[max(14px,calc(24*var(--fx)))]`}>
            Other Indian passport renewal forms
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {FORMS_LIST.filter((f) => f.id !== form.id).map((f) => (
              <li key={f.id} className="m-0">
                <a href={formPath(f.id)} className={TK_CHIP}>
                  {f.name}
                </a>
              </li>
            ))}
            <li className="m-0">
              <a href={HUB_PATH} className={TK_CHIP}>
                All forms for your situation
              </a>
            </li>
          </ul>
        </div>
      </section>
    </FormsPageFrame>
  );
}
