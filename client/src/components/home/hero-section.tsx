import { HeroBackground } from "./hero-background";
import { GUTTER, H1, IMG, TalkToExpertButton } from "./home-ui";

/**
 * Figma "Frame 159" (247:497597): headline, subtitle and button left, family
 * photo right.
 *
 * From 1024px the photo is the cut-out "image 15" (920 x 842 at x=1000, flush
 * with the bottom-right corner of the 1920 x 1080 hero) and the white "Layer
 * Blur" fades its bottom edge into the page. The headline is two fixed lines
 * and runs over the left edge of that box, as in the design. Below 1024px the
 * phone and tablet layout is unchanged: copy, button, then the sofa photo.
 *
 * On a wide but short window the box (sized by width) would be taller than the
 * hero and its top, with the heads, would be cut off and run under the navbar.
 * max-h keeps it inside the hero and below the navbar bar; the photo stays flush
 * with the bottom-right corner (object-right-bottom) and only shrinks.
 */
export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden bg-white pt-[calc(104*var(--fx))] lg:flex lg:min-h-[min(max(1080px,calc(1080*var(--fx))),100svh)] lg:pt-0"
      data-testid="section-hero"
    >
      <HeroBackground />

      <div
        className={`relative mx-auto flex w-full flex-col items-center gap-[calc(40*var(--fx))] ${GUTTER} lg:flex-row lg:items-center lg:pt-[calc(80*var(--fx))]`}
      >
        <div className="relative z-10 flex w-full flex-col items-center gap-[clamp(32px,3.1vw,60px)] text-center lg:w-auto lg:items-start lg:text-left">
          <div className="flex flex-col gap-[calc(20*var(--fx))] lg:gap-[calc(32*var(--fx))]">
            <h1
              className={`hero-fade-up ${H1} text-[#1d2826] lg:whitespace-nowrap`}
              data-testid="text-hero-heading"
            >
              Tax Filing and Planning <br className="hidden lg:block" />
              for <span className="text-[#28a291] sm:whitespace-nowrap">business owners</span>
            </h1>
            <p
              className="hero-fade-up text-[16px] font-medium leading-[max(20px,calc(30*var(--fx)))] text-[#1d2826] sm:text-[length:max(16px,calc(18*var(--fx)))] sm:leading-[max(23px,calc(36*var(--fx)))] lg:max-w-[calc(734*var(--fx))]"
              data-testid="text-hero-subheading"
            >
              File your taxes and explore strategies to take control of your financial future.
              <br className="hidden sm:block" /> Expert CPAs. Modern software. Audit Guarantee. Faster
              Response.
            </p>
          </div>
          <TalkToExpertButton className="hero-fade-up" testId="button-hero-cta" />
        </div>

        <div className="relative -mx-[calc(20*var(--fx))] h-[calc(283*var(--fx))] w-[calc(100%+40px)] overflow-hidden sm:mx-0 sm:h-[calc(420*var(--fx))] sm:w-full sm:rounded-[calc(20*var(--fx))] lg:pointer-events-none lg:absolute lg:bottom-0 lg:right-0 lg:mx-0 lg:aspect-[920/842] lg:h-auto lg:max-h-[calc(100%-max(64px,calc(100*var(--fx))))] lg:w-[47.917%] lg:overflow-visible lg:rounded-none">
          <picture>
            <source
              media="(min-width: 1024px)"
              srcSet={`${IMG}/hero-people.webp`}
              width={1311}
              height={1200}
              type="image/webp"
            />
            <img
              src={`${IMG}/hero-family.webp`}
              alt="A smiling family of parents and young children together"
              width={2400}
              height={907}
              {...{ fetchpriority: "high" }}
              decoding="async"
              className="absolute inset-0 size-full object-cover lg:object-contain lg:object-[right_bottom]"
            />
          </picture>
          {/* Figma "Layer Blur": a white band that fades the photo into the page at the bottom. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-[-8%] top-[90%] hidden h-full bg-white blur-[calc(45*var(--fx))] lg:block"
          />
        </div>
      </div>
    </section>
  );
}
