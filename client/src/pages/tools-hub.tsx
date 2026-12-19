// /tools: the hub of Lesser Tax's free calculators and planners (LD-41). Each
// card is a plain link, so crawlers and AI search find every tool from here.

import "@fontsource-variable/dm-sans/opsz.css";
import SharedNavbar from "@/components/shared-navbar";
import { JsonLd } from "@/components/json-ld";
import { FaqSection } from "@/components/home/faq-section";
import { BODY, COLUMN, GUTTER, H2 } from "@/components/home/home-ui";
import { SiteFooter } from "@/components/site-footer";
import { BASE_URL } from "@shared/page-meta";
import { TAX_YEAR } from "@shared/tools/federal";

export const TOOLS: { id: string; path: string; name: string; blurb: string }[] = [
  {
    id: "tax-estimator",
    path: "/tools/tax-estimator",
    name: "Tax Estimator",
    blurb: `Estimate your ${TAX_YEAR} federal and state income tax, payroll tax, effective rate and refund or amount owed, with RSUs and bonuses.`,
  },
  {
    id: "rsu-calculator",
    path: "/tools/rsu-calculator",
    name: "RSU Calculator",
    blurb: "See the tax when RSUs vest, whether 22% withholding is enough, and the gain or loss when you sell.",
  },
  {
    id: "401k-calculator",
    path: "/tools/401k-calculator",
    name: "401(k) Calculator",
    blurb: "Project your balance, see tax saved and room under the limit, compare Roth and traditional, and compare options if you move back to India.",
  },
  {
    id: "tax-ticker",
    path: "/tax-ticker",
    name: "Stock Tax Ticker",
    blurb: "Any US stock, a tender offer before an IPO, or Kalshi and Polymarket winnings: the live price and the tax if you sell today or wait a year.",
  },
  {
    id: "tax-glossary",
    path: "/tools/tax-glossary",
    name: "Tax Glossary",
    blurb: "RSUs, withholding, FBAR, PFIC and more: the US and India tax terms you run into, in plain words with an example.",
  },
];

// Figma "Desktop - 22" (701:310867). The hub shows four cards; the glossary has its own page,
// linked from the footer and from the tools' related links.
const HUB_ICON: Record<string, string> = {
  "tax-estimator": "calculator",
  "rsu-calculator": "bar-chart",
  "401k-calculator": "piggy",
  "tax-ticker": "finance",
};
// The cards' text is DM Sans (optical size 14) in Figma; everything else on the page is the site's own faces.
// Figma sets these titles in Parafina Trial Medium S; the site only ships Bold S. A same-colour outline
// painted over the glyphs thins the strokes to the Medium weight (0.0375em is 3px at 80px).
const MEDIUM_TITLE = "[-webkit-text-stroke:0.0375em_#fff]";
const DM_SANS = "font-['DM_Sans_Variable'] [font-variation-settings:'opsz'_14]";
const HUB_TOOLS = TOOLS.filter((t) => t.id in HUB_ICON);

// White card, 20px radius, #eee border, round mint icon badge, outlined "View details" pill.
// The whole card is one real link so crawlers and keyboards follow it.
function ToolCard({ tool }: { tool: (typeof TOOLS)[number] }) {
  return (
    <a
      href={tool.path}
      className="group flex h-full flex-col gap-[calc(32*var(--fx))] rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(24*var(--fx))] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07695c]/40"
      data-testid={`card-tool-${tool.id}`}
    >
      <div className="flex flex-1 flex-col gap-[calc(20*var(--fx))]">
        <span className="flex size-[max(48px,calc(60*var(--fx)))] items-center justify-center rounded-full bg-[#ecfffc]">
          <img src={`/images/tools-hub/${HUB_ICON[tool.id]}.svg`} alt="" width={24} height={24} className="size-6" />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className={`${DM_SANS} text-[length:max(18px,calc(20*var(--fx)))] font-bold leading-[max(28px,calc(36*var(--fx)))] text-[#292f37]`}>{tool.name}</h2>
          <p className={`${DM_SANS} text-[14px] font-semibold leading-6 text-[#778491]`}>{tool.blurb}</p>
        </div>
      </div>
      <span className="flex h-[max(44px,calc(52*var(--fx)))] items-center justify-center gap-2 rounded-[calc(99*var(--fx))] border border-[#07695c] px-[calc(40*var(--fx))] text-[14px] font-extrabold leading-6 text-[#07695c] transition-colors group-hover:bg-[#ecfffc]">
        View details
        <img src="/images/home-v2/arrow-right-teal.svg" alt="" width={16} height={16} className="size-4" />
      </span>
    </a>
  );
}

export default function ToolsHubPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Lesser Tax free tax tools",
    itemListElement: HUB_TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${BASE_URL}${t.path}` })),
  };
  return (
    <div className="min-h-screen bg-white">
      <SharedNavbar variant="individual" sourcePage="/tools" />
      <main>
        <section
          className={`bg-white pb-[calc(60*var(--fx))] pt-[max(104px,calc(240*var(--fx)))] ${GUTTER}`}
          aria-labelledby="tools-hero-heading"
          data-testid="section-tools"
        >
          <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
            <div className="flex flex-col items-center gap-[calc(20*var(--fx))] text-center text-[#1d2826]">
              <h1 id="tools-hero-heading" className={`${H2} ${MEDIUM_TITLE} hero-fade-up max-w-[calc(1260*var(--fx))] [text-wrap:balance] lg:max-w-none`}>
                Free Tax Tools and Calculators for Tech Professionals and NRIs
              </h1>
              <p className={`${BODY} hero-fade-up max-w-[calc(1426*var(--fx))]`}>
                Estimate your {TAX_YEAR} taxes, see what your RSUs really cost, and plan your 401(k). Made by Lesser Tax, a
                CPA-led tax firm. Free, with no sign-up.
              </p>
            </div>
            <JsonLd data={list} />
            <ul className="grid gap-[calc(32*var(--fx))] sm:grid-cols-2 lg:grid-cols-4" data-testid="tools-list">
              {HUB_TOOLS.map((t) => (
                <li key={t.path}>
                  <ToolCard tool={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
        <div className="pb-[calc(60*var(--fx))]">
          <FaqSection testId="section-tools-faq" titleClassName={`${MEDIUM_TITLE} xl:whitespace-nowrap xl:tracking-[-0.03em]`} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
