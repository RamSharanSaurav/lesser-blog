// Shared frame of the free passport forms pages (/tools/indian-passport-forms,
// LD-78): navbar, hero, related guides and the footer, plus FaqSection (a
// visible FAQ mirrored in FAQPage JSON-LD, also used by the tool pages).
// Content comes from shared/passport-forms (synced engine).

import type { ReactNode } from "react";
import { ArrowRight, HelpCircle } from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import { FaqJsonLd } from "@/components/json-ld";
import { HeroBackground } from "@/components/home/hero-background";
import { COLUMN, DISPLAY, GUTTER } from "@/components/home/home-ui";
import { GUIDES } from "@/components/related-guides";
import { SiteFooter } from "@/components/site-footer";
import { TK_H1, TickerGuides } from "@/components/tax-ticker/ticker-ui";
import { CheckSmIcon } from "@shared/passport-forms/ui/icons";

/**
 * Frame of the two free passport forms pages, in the Figma "Passport forms" design (DES-13):
 * navbar, the striped hero (PassportHero), the page, the guide links and the footer.
 */
export function FormsPageFrame({ sourcePage, children, guides = true }: { sourcePage: string; children: ReactNode; guides?: boolean }) {
  return (
    <div className="min-h-screen bg-white">
      <SharedNavbar variant="individual" sourcePage={sourcePage} />
      <main>{children}</main>
      {guides && <TickerGuides heading="Indian passport renewal guides" guides={GUIDES.passport} />}
      <SiteFooter />
    </div>
  );
}

/** The three mint check pills under the page title (Figma "Frame 1686566663"). */
export function CheckPills({ items }: { items: string[] }) {
  return (
    <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-2 p-0">
      {items.map((t) => (
        <li key={t} className="m-0 inline-flex items-center gap-2 rounded-[99px] bg-[#ecfff5] px-4 py-1 text-[14px] font-extrabold leading-6 text-[#28a291] sm:px-5">
          <CheckSmIcon className="shrink-0" />
          {t}
        </li>
      ))}
    </ul>
  );
}

/** The hub title: the design's 100px from laptops up, then the ticker title size so a long title still fits a phone. */
const HUB_H1 = `${DISPLAY} text-[clamp(32px,calc(22px_+_2.4vw),56px)] leading-[1.18] lg:text-[length:max(44px,calc(72*var(--fx)))] lg:leading-[1.2]`;

/**
 * The hero of both pages: the home page's diagonal stripes, a centred display title, the
 * lead and the "Talk to an expert" button. `big` is the hub's 100px title; the form pages
 * use the smaller ticker title because their names are longer.
 */
export function PassportHero({ crumbs, pills, title, big, children }: { crumbs?: ReactNode; pills?: string[]; title: string; big?: boolean; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-white pb-[max(24px,calc(48*var(--fx)))] pt-[max(96px,calc(150*var(--fx)))]" data-testid="section-passport-hero">
      <HeroBackground />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(100*var(--fx))] bg-gradient-to-t from-white to-transparent" />
      <div className={`relative ${GUTTER}`}>
        <div className={`${COLUMN} flex flex-col items-center gap-[max(14px,calc(20*var(--fx)))] text-center`}>
          {crumbs}
          {pills && <CheckPills items={pills} />}
          <h1 className={`hero-fade-up text-[#1d2826] [text-wrap:balance] ${big ? HUB_H1 : TK_H1}`}>{title}</h1>
          {children}
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ items }: { items: [string, string][] }) {
  return (
    <section className="mx-auto max-w-3xl px-6 py-14" aria-labelledby="pf-faq">
      <h2 id="pf-faq" className="mb-8 text-3xl font-extrabold tracking-[-0.03em] text-foreground md:text-4xl">
        Frequently asked questions
      </h2>
      <FaqJsonLd items={items.map(([question, answer]) => ({ question, answer }))} />
      <div className="space-y-3">
        {items.map(([q, a], i) => (
          <details key={i} className="group rounded-2xl border border-[#e0e8e5] bg-white p-5 shadow-[0_1px_3px_0_rgb(2_6_23/0.04),0_1px_2px_-1px_rgb(2_6_23/0.06)] transition-all duration-300 hover:border-primary/40">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
              <h3 className="m-0 flex items-start gap-3 text-base font-semibold tracking-normal text-foreground">
                <HelpCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                {q}
              </h3>
              <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-90" />
            </summary>
            <p className="mt-4 pl-8 text-sm leading-relaxed text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

