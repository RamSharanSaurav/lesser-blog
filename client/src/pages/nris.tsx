import {
  BarChart3,
  Building2,
  ChevronDown,
  DollarSign,
  ExternalLink,
  FileText,
  Landmark,
  Plane,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import SharedNavbar from "@/components/shared-navbar";
import { TaxTeamSection } from "@/components/home/tax-team-section";
import { HomeFooter } from "@/components/home/home-footer";
import { ReviewsSection } from "@/components/home/reviews-section";
import {
  BODY,
  COLUMN,
  DISPLAY,
  GUTTER,
  H2,
  IMG,
  PRICE_60,
  SectionIntro,
  SIGNUP_URL,
  TalkToExpertButton,
} from "@/components/home/home-ui";
import { FaqJsonLd } from "@/components/json-ld";
import RelatedGuides, { GUIDES } from "@/components/related-guides";
import { CONTENT_UPDATED } from "@/components/quick-answer";
import { QUICK_ANSWERS } from "@/components/quick-answers";
import "./nris.css";

const ASSETS = "/images/nris";
const PAD = "py-[clamp(60px,6.25vw,120px)]";
const COVERAGE_PAD = "pt-[clamp(48px,3.125vw,60px)] pb-[clamp(60px,6.25vw,120px)]";
const TITLE = "font-display font-bold tracking-normal text-[#1d2826]";
const ACCENT = "text-[#28a291]";
const CARD_SHADOW = "shadow-[4px_4px_30px_rgba(0,0,0,0.08)]";

const keyAreas = [
  {
    id: "fbar",
    icon: Building2,
    title: "Indian Bank Accounts (NRE / NRO)",
    description: "If your total foreign account balance exceeds $10,000 at any point, you must file FBAR (FinCEN Form 114). Penalties for non-filing can be severe, even if no tax is owed.",
    highlight: "We ensure full compliance.",
  },
  {
    id: "fatca",
    icon: FileText,
    title: "FATCA (Form 8938)",
    description: "Indian bank accounts, brokerage accounts, foreign pension accounts, and ownership in Indian entities must be disclosed under FATCA.",
    highlight: "We determine whether you must file, and prepare it accurately.",
  },
  {
    id: "pfic",
    icon: BarChart3,
    title: "PFIC Filings (Indian Mutual Funds)",
    description: "Most Indian mutual funds are classified as PFICs under U.S. tax law. Without proper Form 8621 filing, gains can be taxed at punitive rates with interest penalties.",
    highlight: "We handle PFIC calculations properly, including elections and annual reporting.",
  },
  {
    id: "rental",
    icon: Landmark,
    title: "Indian Rental Income",
    description: "Own property in India? We help with reporting rental income in the U.S., claiming Foreign Tax Credit, avoiding double taxation, and currency conversion handling.",
    highlight: "No double taxation on your Indian property.",
  },
  {
    id: "ftc",
    icon: DollarSign,
    title: "Foreign Tax Credits (India–U.S. Treaty)",
    description: "Paid tax in India? You may be able to reduce your U.S. tax using the Foreign Tax Credit. We ensure proper credit calculation and treaty benefits applied correctly.",
    highlight: "Maximize your treaty benefits.",
  },
  {
    id: "rnor",
    icon: Plane,
    title: "RNOR Planning (Returning to India)",
    description: "Planning to move back? RNOR status impacts tax on foreign income, timing of stock sales, repatriation of U.S. assets, and investment account structures.",
    highlight: "We help you plan your exit strategically, before relocating.",
  },
];

const howItWorksSteps = [
  {
    title: "We assess your U.S. residency status",
    desc: "We determine your tax residency, identify required disclosures (FBAR, FATCA, PFIC), and map your India + U.S. filing obligations.",
    imageAlt: "Example residency assessment: U.S. tax resident, with FBAR, FATCA and PFIC disclosures and Form 1040 and ITR-2 filings listed",
  },
  {
    title: "We prepare and file accurately",
    desc: "Your dedicated tax professional handles all cross-border forms, treaty calculations, and ensures every filing is accurate and compliant.",
    imageAlt: "Example cross-border return: foreign tax credit applied, with Form 1040, Form 1116, Form 8621 and FBAR prepared and e-filed",
  },
  {
    title: "Ongoing compliance support",
    desc: "We stay with you year-round for continued compliance, planning, and any changes in your residency or financial situation.",
    imageAlt: "Example compliance calendar: Q4 estimated tax, U.S. return and FBAR, India income tax return and a mid-year planning call",
  },
];

const plans = [
  {
    id: "essential",
    name: "Essential",
    price: 99,
    period: "/yr",
    subtitle: "Ideal for W-2 employees with straightforward tax needs",
    featured: false,
    features: [
      "Federal & State Filing",
      "W-2 & Bank Interest",
      "Annual CPA Check-in",
      "Basic Deductions Review",
      "Standard Support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: 399,
    period: "/yr",
    subtitle: "Tech professionals with equity compensation & complex income",
    featured: true,
    features: [
      "RSU / ISO / NSO Planning",
      "Semi-Annual CPA Check-ins",
      "Foreign Reporting (FBAR / FATCA)",
      "Home Mortgage Optimization",
      "Priority Support",
    ],
  },
  {
    id: "private",
    name: "Private Client",
    price: 999,
    period: "/yr",
    subtitle: "Founders, investors & business owners who need proactive strategy",
    featured: false,
    features: [
      "Quarterly CPA Strategy Calls",
      "Business & Rental Income",
      "Trust & Estate Planning",
      "Advanced Tax Strategies",
      "Dedicated Account Manager",
    ],
  },
];

const faqs = [
  {
    question: "Do you specialize in NRI tax filing?",
    answer: "Yes. We focus on cross-border tax compliance for Indian immigrants in the U.S. Our team understands both U.S. and Indian tax frameworks, from FBAR and FATCA to PFIC and RNOR planning."
  },
  {
    question: "What happens if I haven't filed FBAR in past years?",
    answer: "There are IRS programs available for catching up on missed FBAR filings. We can help you understand your options and get compliant without unnecessary risk. Penalties for willful non-filing can be severe, so it's important to address this proactively."
  },
  {
    question: "Are Indian mutual funds really taxed differently?",
    answer: "Yes. Most Indian mutual funds are classified as PFICs (Passive Foreign Investment Companies) under U.S. tax law. Without proper Form 8621 filing, gains can be taxed at punitive rates with interest penalties. We handle these calculations properly."
  },
  {
    question: "Can you help me plan my return to India?",
    answer: "Absolutely. We help with RNOR (Resident but Not Ordinarily Resident) planning, timing stock sales, structuring investment accounts, and repatriating U.S. assets, all before you relocate."
  },
  {
    question: "Do you work with all visa types?",
    answer: "Yes, we work with F1, H1B, L1, O1 visa holders, Green Card holders, and dual-filers. Your visa type affects your residency status and filing requirements, and we account for all of this."
  },
];

const residencyConsiderations = [
  "Taxed on worldwide income",
  "Required to report Indian bank accounts",
  "Subject to PFIC rules on Indian mutual funds",
  "Navigating NRE / NRO reporting",
  "Claiming Foreign Tax Credits",
  "Planning RNOR status before moving back",
];

const audiences = [
  "F1, H1B, L1, O1 Visa Holders",
  "Green Card Holders",
  "Indian Professionals in Tech",
  "Planning to Return to India",
  "Families with NRE/NRO Accounts",
  "NRIs with Indian Mutual Funds",
  "Dual-Filers (India + U.S.)",
];

function HeroSection() {
  return (
    <section className={GUTTER} aria-labelledby="nri-hero-heading" data-testid="section-nri-hero">
      <div className={`${COLUMN} nris-hero grid items-center gap-[calc(40*var(--fx))] pb-[calc(64*var(--fx))] pt-[calc(112*var(--fx))] lg:gap-0 lg:py-[calc(80*var(--fx))]`}>
        <div className="flex flex-col items-start gap-[clamp(28px,3.125vw,60px)]">
          <div className="flex flex-col gap-[clamp(16px,1.67vw,32px)]">
            <h1 id="nri-hero-heading" className={`${TITLE} text-[clamp(40px,4.17vw,80px)] leading-[1.3]`}>
              U.S. &amp; India Tax Filing
              <br className="hidden lg:block" /> for <span className={ACCENT}>NRIs Living in America</span>
            </h1>
            <p className={`${BODY} font-semibold`}>
              Holding Indian bank accounts? Own Indian mutual funds? Planning to move back to India someday?
            </p>
            <p className={`${BODY} font-semibold`}>
              We help NRIs file correctly in the U.S., without missing FBAR, FATCA, or PFIC rules.
            </p>
          </div>
          <TalkToExpertButton testId="button-nri-hero-cta" />
        </div>
        <img
          src={`${ASSETS}/nri-hero.webp`}
          alt="Family sitting together on a yellow sofa"
          width={1359}
          height={1158}
          {...{ fetchpriority: "high" }}
          className="mx-auto h-auto w-full max-w-[calc(819*var(--fx))]"
        />
      </div>
    </section>
  );
}

function TaxFilingSection() {
  const { id, question, answer, facts, factsCaption, sources } = QUICK_ANSWERS.nri;

  return (
    <section className={`${GUTTER} pb-[calc(60*var(--fx))]`} aria-labelledby={`${id}-heading`} data-testid={`section-${id}`}>
      <div className={`${COLUMN} flex flex-col gap-[clamp(32px,3.125vw,60px)]`}>
        <div className="mx-auto flex max-w-[calc(1504*var(--fx))] flex-col items-center gap-[calc(20*var(--fx))] text-center">
          <h2 id={`${id}-heading`} className={`${H2} max-w-[calc(1114*var(--fx))] text-[#1d2826]`}>{question}</h2>
          <p className={BODY}>{answer}</p>
        </div>
        <dl aria-label={factsCaption} className="grid gap-px overflow-hidden rounded-[calc(24*var(--fx))] bg-[#eeeeee] sm:grid-cols-2 xl:grid-cols-4">
          {facts.map(({ label, value }) => (
            <div key={label} className="bg-[#f6f6f6] p-[clamp(20px,1.67vw,32px)]">
              <dt className={`flex items-center gap-3 ${DISPLAY} text-[clamp(24px,1.67vw,32px)] leading-tight text-[#167c6e] xl:min-h-[calc(64*var(--fx))]`}>
                <img src={`${ASSETS}/file-check.svg`} alt="" width={32} height={32} className="shrink-0" />
                {label}
              </dt>
              <dd className="mt-2 text-base font-medium leading-8">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-baseline justify-between gap-x-[calc(20*var(--fx))] gap-y-2 text-sm leading-7">
          <p className="flex flex-wrap items-center gap-x-[calc(20*var(--fx))] gap-y-2 font-semibold">
            <span className="font-extrabold">Official sources:</span>
            {sources.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#2066a4] hover:underline">
                {label}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
            ))}
          </p>
          <p className="text-xs text-[#5e6b68]">Updated {CONTENT_UPDATED}. General information, not advice for your situation.</p>
        </div>
      </div>
    </section>
  );
}

function BridgeSection() {
  return (
    <section className={`${GUTTER} py-[clamp(48px,3.125vw,60px)]`} aria-labelledby="nri-bridge-heading" data-testid="section-why-nris">
      <div className={`${COLUMN} grid items-center gap-[clamp(32px,8.44vw,162px)] lg:grid-cols-[minmax(0,866fr)_minmax(0,652fr)]`}>
        <div className="flex flex-col items-start gap-[clamp(16px,1.67vw,32px)]">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#ecfffc] px-[calc(20*var(--fx))] py-1 text-sm font-bold text-[#167c6e]">
            <Zap className="size-4 fill-current" aria-hidden="true" />
            Why NRIs Need Specialized Help
          </p>
          <h2 id="nri-bridge-heading" className={`${H2} text-[#1d2826]`}>Moving to the U.S. changes everything.</h2>
          <p className={BODY}>As an Indian immigrant in the U.S., you may now be:</p>
          <ul className="flex flex-col gap-4 text-base font-bold leading-8">
            {residencyConsiderations.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <img src={`${IMG}/check-circle-green.svg`} alt="" width={24} height={24} className="shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="nris-bridge flex flex-col gap-[calc(32*var(--fx))] rounded-[calc(32*var(--fx))] p-[clamp(22px,1.67vw,32px)] text-white">
          <p className="text-sm font-bold text-[#02e1c3]">The lesser bridge</p>
          <div className="relative flex h-[clamp(135px,10vw,192px)] items-end justify-between" aria-hidden="true">
            <svg className="absolute inset-x-0 bottom-[calc(24*var(--fx))] h-[80%] w-full px-[calc(20*var(--fx))]" viewBox="0 0 520 115" preserveAspectRatio="none" fill="none">
              <path d="M8 109 Q260 -94 512 109" stroke="#ffd979" strokeWidth="3" strokeDasharray="6 6" />
            </svg>
            <span className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full bg-[#ffd979] px-[calc(20*var(--fx))] py-1 text-sm font-extrabold text-[#1d2826]">Lesser</span>
            <span className="relative grid size-[calc(48*var(--fx))] place-items-center rounded-[calc(20*var(--fx))] bg-white text-sm font-extrabold text-[#1d2826] sm:size-[calc(60*var(--fx))]">US</span>
            <span className="relative grid size-[calc(48*var(--fx))] place-items-center rounded-[calc(20*var(--fx))] bg-white text-sm font-extrabold text-[#1d2826] sm:size-[calc(60*var(--fx))]">IN</span>
          </div>
          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-[calc(20*var(--fx))] bg-white/5 p-[clamp(12px,1.15vw,22px)]">
              <dt className="font-extrabold">U.S. Tax Law</dt>
              <dd className="mt-2 text-sm font-semibold">IRS compliance &amp; filing</dd>
            </div>
            <div className="rounded-[calc(20*var(--fx))] bg-white/5 p-[clamp(12px,1.15vw,22px)]">
              <dt className="font-extrabold">Indian Tax Law</dt>
              <dd className="mt-2 text-sm font-semibold">Cross-border structures</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-4">
            <h3 className={`${DISPLAY} text-[length:max(19px,calc(32*var(--fx)))] leading-tight text-white`}>We bridge both worlds.</h3>
            <p className="text-base font-medium leading-8">
              Most U.S. CPAs don't understand Indian tax structures. Most Indian CAs don't understand U.S. reporting.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CoverageSection() {
  return (
    <section className={`${GUTTER} ${COVERAGE_PAD}`} aria-labelledby="nri-coverage-heading" data-testid="section-key-areas">
      <div className={`${COLUMN} flex flex-col gap-[clamp(32px,3.125vw,60px)]`}>
        <SectionIntro id="nri-coverage-heading" title="Comprehensive NRI tax coverage.">
          <p>From FBAR to RNOR, we handle the most complex NRI tax situations with precision.</p>
        </SectionIntro>
        <div className="grid gap-[calc(32*var(--fx))] sm:grid-cols-2 xl:grid-cols-3">
          {keyAreas.map(({ id, icon: Icon, title, description, highlight }) => (
            <article key={id} className={`flex flex-col justify-between gap-[calc(40*var(--fx))] rounded-[calc(20*var(--fx))] bg-white p-[calc(32*var(--fx))] ${CARD_SHADOW} xl:min-h-[clamp(360px,25.21vw,484px)]`}>
              <div className="flex flex-col gap-[clamp(24px,3.125vw,60px)]">
                <div className="grid size-[clamp(56px,4.17vw,80px)] place-items-center rounded-[calc(20*var(--fx))] bg-[#ecfffc] text-[#28a291]">
                  <Icon className="size-[calc(32*var(--fx))]" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] font-extrabold tracking-normal text-[#1d2826]">{title}</h3>
                  <p className="text-base font-medium leading-8">{description}</p>
                </div>
              </div>
              <p className="text-base font-extrabold leading-8 text-[#087c56]">{highlight}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AudienceSection() {
  return (
    <section className={`${GUTTER} ${PAD} bg-[#1d2826] text-white`} aria-labelledby="nri-audience-heading" data-testid="section-who-we-serve">
      <div className={`${COLUMN} flex flex-col items-center gap-[clamp(40px,4.17vw,80px)]`}>
        <SectionIntro id="nri-audience-heading" titleClassName="text-white" title={<>Built for <span className="text-[#02bda5]">NRIs like you.</span></>}>
          <p>We work with Indian professionals across every visa type and life stage.</p>
        </SectionIntro>
        <div className="nris-audience">
          <svg className="nris-audience-lines" viewBox="0 0 1000 490" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M500 266V34M500 266L785 120M500 266L872 266M500 266L744 452M500 266L256 452M500 266H128M500 266L215 120" stroke="#506764" strokeWidth="3" strokeDasharray="7 7" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="nris-audience-logo">
            <img src={`${IMG}/lesser-logo-white.webp`} alt="Lesser Tax" width={88} height={25} />
          </div>
          <ul className="nris-audience-list">
            {audiences.map((label) => (
              <li key={label} className="nris-audience-item">
                <span className="grid size-[clamp(32px,2.71vw,52px)] shrink-0 place-items-center rounded-full bg-[#07695c]">
                  <Users className="size-[clamp(16px,1.25vw,24px)]" aria-hidden="true" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function StepsSection() {
  return (
    <section className={`${GUTTER} pt-[clamp(60px,6.25vw,120px)] pb-[calc(60*var(--fx))]`} aria-labelledby="nri-steps-heading" data-testid="section-how-it-works">
      <div className={`${COLUMN} flex flex-col gap-[clamp(32px,3.125vw,60px)]`}>
        <SectionIntro id="nri-steps-heading" title={<>Clear guidance. <span className={ACCENT}>No surprises.</span></>}>
          <p>From document upload to year-round compliance, we handle every step.</p>
        </SectionIntro>
        <ol className="flex flex-col gap-[clamp(44px,3.125vw,60px)]">
          {howItWorksSteps.map(({ title, desc, imageAlt }, index) => (
            <li key={title} className={`grid items-center gap-[clamp(22px,6.25vw,120px)] ${index % 2 === 0 ? "lg:grid-cols-[minmax(0,9fr)_minmax(0,17fr)]" : "lg:grid-cols-[minmax(0,17fr)_minmax(0,9fr)]"}`}>
              <div className={`flex flex-col items-start gap-[calc(20*var(--fx))] ${index % 2 === 1 ? "lg:col-start-2 lg:row-start-1" : ""}`}>
                <span aria-hidden="true" className="grid size-[clamp(42px,3.125vw,60px)] place-items-center rounded-full bg-[#f6f6f6] text-sm font-bold text-[#727c79]">{index + 1}</span>
                <div className="flex flex-col gap-2">
                  <h3 className={`${TITLE} text-[clamp(32px,2.5vw,48px)] leading-[1.55]`}>{title}</h3>
                  <p className={BODY}>{desc}</p>
                </div>
              </div>
              <div className={`nris-step-art ${index % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : ""}`}>
                <img src={`${ASSETS}/step-${index + 1}.webp`} alt={imageAlt} width={1100} height={704} loading="lazy" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section id="pricing" className={`${GUTTER} ${PAD} scroll-mt-[max(68px,calc(96*var(--fx)))]`} aria-labelledby="nri-pricing-heading" data-testid="section-nri-pricing">
      <div className={`${COLUMN} flex flex-col items-center gap-[clamp(36px,3.125vw,60px)]`}>
        <SectionIntro id="nri-pricing-heading" title={<>Everything included. <span className={ACCENT}>One flat fee.</span></>}>
          <p>Annual tax preparation and filing, year-round planning, and equity advisory, all included in your personalized plan. No hourly billing. No surprise charges.</p>
        </SectionIntro>
        <div className="grid w-full items-start gap-[calc(32*var(--fx))] lg:grid-cols-3 xl:gap-[calc(40*var(--fx))]">
          {plans.map(({ id, name, price, period, subtitle, featured, features }) => (
            <article key={id} data-testid={`card-plan-${id}`} className={`flex flex-col gap-[calc(24*var(--fx))] rounded-[calc(20*var(--fx))] border p-[clamp(24px,1.67vw,32px)] ${featured ? "border-transparent bg-[#07695c] text-white shadow-[4px_4px_30px_rgba(0,0,0,0.2)]" : `border-[#eeeeee] bg-white lg:mt-[calc(60*var(--fx))] ${CARD_SHADOW}`}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={`${DISPLAY} text-[length:max(19px,calc(32*var(--fx)))] leading-tight ${featured ? "text-white" : "text-[#1d2826]"}`}>{id === "private" ? name : `${name} package`}</h3>
                {featured && <span className="rounded-full bg-[#ffd979] px-4 py-1 text-sm font-extrabold text-[#1d2826]">Most popular</span>}
              </div>
              <p className={`text-base font-semibold leading-8 ${featured ? "text-white" : "text-[#53605f]"}`}>{subtitle}</p>
              <p className="flex items-center gap-2">
                <span className={PRICE_60} data-testid={`text-plan-price-${id}`}>${price}</span>
                <span className="text-xl lg:text-[length:max(16px,calc(20*var(--fx)))] font-semibold">{period}</span>
              </p>
              <ul className="flex flex-col gap-[calc(20*var(--fx))] text-base font-semibold leading-8">
                {(id === "essential" ? features : [id === "premium" ? "Everything in essential" : "Everything in premium", ...features]).map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <img src={`${IMG}/${featured ? "check-circle-on-teal" : "check-circle-green"}.svg`} alt="" width={24} height={24} className="mt-1 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a href={SIGNUP_URL} data-testid={`button-plan-${id}`} className={`flex min-h-[calc(48*var(--fx))] items-center justify-center rounded-full border px-[calc(20*var(--fx))] text-sm font-extrabold transition-colors ${featured ? "border-white bg-white text-[#07695c] hover:bg-[#e7fff7]" : "border-[#07695c] text-[#07695c] hover:bg-[#ecfffc]"}`}>
                Get Started <span className="sr-only">with {name}</span>
              </a>
            </article>
          ))}
        </div>
        <TalkToExpertButton testId="button-pricing-consultation" />
      </div>
    </section>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className={`${GUTTER} py-[clamp(56px,5vw,96px)]`} aria-labelledby="nri-faq-heading" data-testid="section-nri-faq">
      <div className="mx-auto flex max-w-4xl flex-col gap-[calc(40*var(--fx))]">
        <SectionIntro id="nri-faq-heading" title="Frequently Asked Questions">
          <p>Have more questions? Write us at <a href="mailto:use@lesser.tax" className="font-bold text-[#07695c] hover:underline">use@lesser.tax</a>.</p>
        </SectionIntro>
        <div className="space-y-3">
          {faqs.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;
            const panelId = `nri-faq-answer-${index}`;
            return (
              <div key={question} className="overflow-hidden rounded-[calc(20*var(--fx))] border border-[#eeeeee] bg-white" data-testid={`card-faq-${index}`}>
                <h3 className="tracking-normal">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-4 px-[calc(20*var(--fx))] py-[calc(20*var(--fx))] text-left text-base font-bold text-[#1d2826] hover:bg-[#f6f6f6] focus-visible:outline-offset-[-4px] sm:px-[calc(28*var(--fx))]"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    data-testid={`button-faq-${index}`}
                  >
                    {question}
                    <ChevronDown className={`size-5 shrink-0 text-[#07695c] ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                </h3>
                <div id={panelId} hidden={!isOpen} className="px-[calc(20*var(--fx))] pb-[calc(20*var(--fx))] text-base font-medium leading-8 sm:px-[calc(28*var(--fx))]">
                  <p data-testid={`text-faq-answer-${index}`}>{answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function NrisPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="nris-page min-h-screen bg-white font-sans text-[#1d2826]">
      <SharedNavbar
        variant="individual"
        sourcePage="/nris"
        appearance="figma"
        cta={{ label: "Get started", href: SIGNUP_URL }}
        containerClassName={`mx-auto w-full ${GUTTER}`}
        mobilePanelClassName="mx-[calc(20*var(--fx))] sm:mx-[calc(32*var(--fx))]"
      />
      <main>
        <HeroSection />
        <TaxFilingSection />
        <BridgeSection />
        <CoverageSection />
        <TaxTeamSection headingId="nri-team-heading" testId="section-nri-team" padding={COVERAGE_PAD} />
        <AudienceSection />
        <StepsSection />
        <PricingSection />
        <ReviewsSection />
        <FAQSection />
        <FaqJsonLd items={faqs} />
        <RelatedGuides heading="NRI tax guides" guides={GUIDES.nri} />
      </main>
      <HomeFooter stackOnMobile />
    </div>
  );
}
