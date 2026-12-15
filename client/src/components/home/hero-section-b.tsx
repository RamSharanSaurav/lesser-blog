import { HeroBackground } from "./hero-background";
import { COLUMN, GUTTER, H1, IMG, TalkToExpertButton } from "./home-ui";

/**
 * The second home hero, from the Figma "Desktop - 19" frame (445:131040):
 * centred headline, subtitle and button over the stripes, then the client
 * portal screenshot rising from the bottom of the hero (300px of overlap at
 * 1920px) and fading to white. Everything below it is the same page.
 * Spacing is in percent of the page width (the Figma frame is 1920 wide):
 * 12.5% above the title, and 21.04% below the button (300px of overlap plus
 * 104px of air), so at 1920px the hero is exactly 1080px tall and, on narrower
 * screens where the text wraps more, the screenshot never covers the button.
 *
 * Shown to the visitors the home page assigns to variant "b" (see the script
 * in client/index.html). It repeats the copy of the current hero, so crawlers
 * and visitors in variant "a" lose nothing; its title is a role="heading"
 * paragraph so the page's HTML keeps exactly one h1.
 */
export function HeroSectionB() {
  return (
    <>
      <section
        className={`relative overflow-hidden bg-white pb-[calc(48*var(--fx))] pt-[calc(120*var(--fx))] lg:pb-[21.04%] lg:pt-[12.5%] ${GUTTER}`}
        data-testid="section-hero-b"
      >
        <HeroBackground />
        <div className="relative mx-auto flex w-full flex-col items-center gap-[clamp(20px,1.67vw,32px)] text-center">
          <p
            role="heading"
            aria-level={1}
            className={`hero-fade-up ${H1} max-w-[calc(1260*var(--fx))] text-[#1d2826]`}
            data-testid="text-hero-heading-b"
          >
            Tax Filing and Planning for <span className="text-[#28a291] sm:block">NRIs in the U.S.</span>
          </p>
          <p
            className="hero-fade-up text-[16px] font-bold leading-8 text-[#1d2826]"
            data-testid="text-hero-subheading-b"
          >
            Individual returns from CPAs who know U.S. and Indian tax rules. Modern software.
            Audit Guarantee. Faster Response.
          </p>
        </div>
        <div className="relative mt-[clamp(32px,3.1vw,60px)] flex justify-center">
          <TalkToExpertButton className="hero-fade-up" testId="button-hero-cta-b" />
        </div>
      </section>

      {/* Figma "Frame 140" (445:131092): 1680 x 768 screenshot in a 10px translucent frame, bottom faded by "Layer Blur". */}
      <div className={`relative z-10 overflow-hidden lg:-mt-[15.625%] ${GUTTER}`} data-testid="hero-dashboard">
        <div className={`${COLUMN} relative`}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[calc(12*var(--fx))] border-4 border-black/10 sm:aspect-[1680/768] sm:rounded-[calc(20*var(--fx))] sm:border-[10px]">
            <img
              src={`${IMG}/hero-dashboard.webp`}
              alt="The Lesser client portal home screen: a CPA match in progress, a three-step checklist and four tax services"
              width={2400}
              height={1863}
              loading="lazy"
              decoding="async"
              className="absolute left-0 top-0 h-auto w-[210%] max-w-none sm:h-[169.78%] sm:w-full sm:object-cover sm:object-top"
            />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[89.3%] h-[clamp(120px,20.5vw,394px)] bg-white blur-[clamp(30px,4.7vw,90px)]"
        />
      </div>
    </>
  );
}
