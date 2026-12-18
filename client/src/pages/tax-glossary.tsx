// /tools/tax-glossary: the US and India tax terms Lesser Tax customers run
// into, in plain words. Every term is visible at load (no accordions) so search
// engines and AI answer engines read all of it. Content: shared/tools/tax-glossary.ts.

import { ArrowRight } from "lucide-react";
import SharedNavbar from "@/components/shared-navbar";
import PageBackdrop from "@/components/page-backdrop";
import RelatedGuides, { GUIDES } from "@/components/related-guides";
import { BookCallCta } from "@/components/tools/tool-frame";
import { SiteFooter } from "@/components/site-footer";
import { GLOSSARY, GLOSSARY_COUNT, type GlossaryTerm } from "@shared/tools/tax-glossary";

function Term({ t }: { t: GlossaryTerm }) {
  return (
    <article id={t.id} className="scroll-mt-28 rounded-[20px] border border-[#e0e8e5] bg-white p-6">
      <h3 className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-xl font-extrabold tracking-[-0.3px] text-primary">{t.term}</span>
        {t.full && <span className="text-sm font-semibold text-muted-foreground">{t.full}</span>}
      </h3>
      <p className="mt-2 text-[15px] font-semibold leading-relaxed text-foreground">{t.short}</p>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[#374151]">
        {t.details.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {t.links && (
        <ul className="mt-4 flex flex-col gap-1.5">
          {t.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-primary hover:text-[#023d35]">
                {l.text}
                <ArrowRight className="h-[13px] w-[13px]" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function TaxGlossaryPage() {
  return (
    <div className="min-h-screen bg-white">
      <SharedNavbar variant="individual" sourcePage="/tools/tax-glossary" />
      <div className="relative">
        <PageBackdrop />
        <main className="relative pt-28 pb-16">
          <section className="mx-auto max-w-6xl px-6">
            <nav aria-label="Breadcrumb" className="mb-3 text-xs font-semibold text-muted-foreground">
              <a href="/tools" className="text-primary hover:underline">
                Free tools
              </a>
              <span aria-hidden="true"> / </span>
              Tax glossary
            </nav>
            <h1 className="hero-fade-up mb-4 max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground md:text-5xl">
              Tax Glossary: US and India Tax Terms in Plain Words
            </h1>
            <p className="mb-8 max-w-3xl text-lg leading-relaxed text-muted-foreground">
              {GLOSSARY_COUNT} terms tech workers and NRIs in the US run into, from RSUs and withholding to FBAR and PFIC.
              Each has a one-line meaning, then an example with Priya, an engineer from India on an H-1B at a US tech
              company.
            </p>
            <ul className="mb-4 flex flex-wrap gap-2" aria-label="Sections">
              {GLOSSARY.map((g) => (
                <li key={g.id}>
                  <a
                    href={`#${g.id}`}
                    className="inline-flex h-10 items-center rounded-full border border-[#e0e8e5] bg-white px-4 text-sm font-bold text-foreground hover:border-primary"
                  >
                    {g.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {GLOSSARY.map((g) => (
            <section key={g.id} id={g.id} className="mx-auto max-w-6xl scroll-mt-24 px-6 pt-10" aria-labelledby={`${g.id}-h`}>
              <h2 id={`${g.id}-h`} className="text-2xl font-extrabold tracking-[-0.03em] text-foreground md:text-3xl">
                {g.title}
              </h2>
              <p className="mb-5 mt-1 text-muted-foreground">{g.lead}</p>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {g.terms.map((t) => (
                  <Term key={t.id} t={t} />
                ))}
              </div>
            </section>
          ))}

          <section className="mx-auto max-w-6xl px-6 pt-10">
            <p className="rounded-xl border border-[#e0e8e5] bg-[#f8faf9] px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <strong className="font-semibold text-foreground">General information, not tax advice.</strong> These
              explanations are simplified so they are easy to follow, and the rules have exceptions. Talk to a CPA before you
              act on them.
            </p>
          </section>

          <section className="mx-auto max-w-6xl px-6 pt-10 pb-6">
            <BookCallCta
              toolId="tax-glossary"
              heading="Rather have a CPA explain your situation?"
              body="Lesser Tax prepares and files returns for tech professionals and NRIs for a flat fee, with a CPA who knows RSUs, FBAR and the India-U.S. treaty."
            />
          </section>
        </main>
      </div>
      <RelatedGuides heading="Tax guides to read next" guides={GUIDES.nri} />
      <SiteFooter />
    </div>
  );
}
