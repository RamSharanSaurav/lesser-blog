import { useState } from "react";
import { FaqJsonLd } from "@/components/json-ld";
import { COLUMN, GUTTER, H2, IMG } from "./home-ui";

/** The design's five questions, with today's answers. FaqJsonLd mirrors this list. */
export const HOME_FAQS = [
  {
    question: "How does pricing work and what's included?",
    answer:
      "We charge a flat annual fee based on your situation's complexity. Your personalized quote includes everything: federal and state filing, year-round advisory with your CPA, platform access to message us anytime, guidance for estimated quarterly payments, and equity compensation planning. No hourly billing, no surprise charges.",
  },
  {
    question: "How do you help with equity compensation and quarterly taxes?",
    answer:
      "Our team specializes in equity decisions: ISO/NSO exercise timing, AMT calculations, tender offer analysis, and liquidity event planning. We also determine whether you need to make estimated quarterly tax payments and notify you before deadlines to avoid penalties and surprises.",
  },
  {
    question: "Is my financial data secure?",
    answer:
      "Yes. We use bank-level encryption, are SOC 2 compliant, and are an Authorized IRS e-file Provider. Your data is never sold or shared.",
  },
  {
    question: "My income isn't complex. Can you help me reduce my taxes?",
    answer:
      "If your income is primarily W-2 and you're already maxing your 401(k) and HSA, there's limited additional tax optimization available. But if you have equity compensation, side income, or investment gains, we can often find meaningful savings.",
  },
  {
    question: "Do I get to talk to a real person?",
    answer:
      "Yes! Every client is matched with a dedicated CPA who knows your situation. You'll have direct access via chat, video calls, and email throughout the year.",
  },
];

/**
 * Figma "Frame 40" (247:497868): title on the left, questions on the right.
 * Answers stay in the HTML when closed (collapsed by height), so crawlers
 * read them and FAQPage markup matches the page.
 */
export function FaqSection({
  items = HOME_FAQS,
  testId = "section-faq",
  titleClassName = "",
}: {
  items?: { question: string; answer: string }[];
  testId?: string;
  /** Extra classes for the "Frequently Asked Questions" title (a page can set its weight or stop it wrapping). */
  titleClassName?: string;
} = {}) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="faq" className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`} aria-labelledby="faq-heading" data-testid={testId}>
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))] lg:flex-row`}>
        <div className="flex flex-1 flex-col gap-[calc(20*var(--fx))] text-[#1d2826]">
          <h2 id="faq-heading" className={`${H2} ${titleClassName}`}>
            Frequently Asked Questions
          </h2>
          <p className="text-[16px] font-medium leading-[max(20px,calc(30*var(--fx)))] sm:text-[length:max(16px,calc(18*var(--fx)))] sm:leading-9">
            Have more questions? Write us at{" "}
            <a href="mailto:use@lesser.tax" className="hover:underline" data-testid="link-email">
              use@lesser.tax
            </a>
          </p>
        </div>
        <div className="w-full lg:w-[47%] lg:max-w-[calc(790*var(--fx))] lg:shrink-0">
          {items.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.question} className="border-b border-[#eee] py-[calc(20*var(--fx))]" data-testid={`card-faq-${i}`}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 text-left text-[16px] font-extrabold leading-8 text-[#1d2826]"
                    data-testid={`button-faq-${i}`}
                  >
                    {f.question}
                    <span className="flex size-[calc(36*var(--fx))] shrink-0 items-center justify-center rounded-[calc(99*var(--fx))] border border-[#eee]">
                      <img
                        src={`${IMG}/faq-close.svg`}
                        alt=""
                        width={16}
                        height={16}
                        className={`size-4 transition-transform duration-300 ${isOpen ? "rotate-0" : "-rotate-45"}`}
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-answer-${i}`}
                  className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <p className="overflow-hidden pr-[calc(48*var(--fx))] text-[16px] font-medium leading-8 text-[#1d2826]/80">
                    <span className="block pt-3">{f.answer}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <FaqJsonLd items={items} />
    </section>
  );
}
