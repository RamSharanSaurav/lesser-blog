import { ArrowRight, ChevronDown, Menu } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { useState, useEffect, useRef } from "react";
import lesserLogo from "@assets/lesser_logo_wordmark.png";
import { NAV_GROUPS } from "@shared/nav-links";

function createRipple(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "btn-ripple";
  ripple.style.left = `${e.clientX - rect.left}px`;
  ripple.style.top = `${e.clientY - rect.top}px`;
  el.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}

interface SharedNavbarProps {
  variant: "individual" | "business";
  sourcePage: string;
  /** Just the logo and one button: used by single-purpose landing pages (the webinar page). */
  minimal?: boolean;
  /** Replaces the "Get Started" button (label and where it goes). */
  cta?: {
    label: string;
    href: string;
    /** Opens in a new tab. */
    external?: boolean;
    /** The page's script adds the visitor's ad tags to this link (data-reg-link). */
    registerLink?: boolean;
  };
  /** Replaces the bar's width and side padding, so a page can line the logo and
   *  buttons up with its own content edges (the home page uses its gutters). */
  containerClassName?: string;
  /** Side margin of the phone menu panel, to match containerClassName. */
  mobilePanelClassName?: string;
  appearance?: "default" | "figma" | "figma-on-dark";
  /** Figma bar only: no white fill until the page scrolls, so a hero
   *  background shows behind it. On by default for every page, like the home
   *  page: transparent at the top, then the translucent blurred bar
   *  (.nav-glass) once the page scrolls. Pass false for a solid white bar. */
  transparentTop?: boolean;
}

export default function SharedNavbar({
  variant,
  sourcePage,
  minimal = false,
  cta,
  // The Figma bar, lined up with the Figma pages' gutters (home-ui GUTTER),
  // is the site's navbar; "default" is the older pill bar.
  containerClassName = "mx-auto w-full px-5 sm:px-8 lg:px-[calc(120*var(--fx))]",
  mobilePanelClassName = "mx-5 sm:mx-8",
  appearance = "figma",
  transparentTop = true,
}: SharedNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const dropdownTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const handleDropdownEnter = (label: string) => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setOpenDropdown(label);
  };

  const handleDropdownLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 150);
  };

  const figma = appearance !== "default";
  const ctaLabel = cta?.label ?? (figma ? "Get started" : variant === "business" ? "Start Your Return" : "Get Started");
  const ctaHref = cta?.href ?? "https://lesser.tax/app/auth/sign-up";
  // Returning clients go straight to the login screen, not sign-up.
  const loginHref = "https://lesser.tax/app/auth/login";
  const whatsappHref = "https://wa.me/12098842051";
  const darkHero = appearance === "figma-on-dark";
  const overDarkHero = darkHero && !scrolled;

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${scrolled ? "nav-glass py-0 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_12px_rgba(0,0,0,0.03)]" : figma ? (overDarkHero || transparentTop ? "bg-transparent" : "bg-white") : "bg-transparent py-1"}`}
        data-testid="nav-main"
      >
        <div
          className={`absolute inset-x-0 bottom-0 h-px transition-opacity duration-500 ${scrolled ? "opacity-100" : "opacity-0"}`}
          style={{ background: "linear-gradient(90deg, transparent 0%, rgba(3,79,70,0.08) 20%, rgba(3,79,70,0.12) 50%, rgba(3,79,70,0.08) 80%, transparent 100%)" }}
        />

        {/* Signature header treatment: a 3% green top-to-transparent wash
            over the blurred white bar. */}
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-[#034f46]/[0.03] to-transparent transition-opacity duration-500 ${scrolled && !figma ? "opacity-100" : "opacity-0"}`}
          aria-hidden="true"
        />

        <div className={`${containerClassName} flex items-center justify-between gap-4 ${figma ? "h-[84px] lg:h-[max(64px,calc(100*var(--fx)))]" : "h-16"} ${minimal || figma ? "" : "lg:grid lg:grid-cols-[1fr_auto_1fr]"}`}>
          <a href="/" className="flex-shrink-0 group lg:justify-self-start" data-testid="img-nav-logo">
            {figma ? (
              <img src={overDarkHero ? "/images/home-v2/lesser-logo-white.webp" : "/images/lesser-logo.webp"} alt="Lesser Tax" width={512} height={121} className={`h-auto w-[80px] lg:w-[max(96px,calc(120*var(--fx)))]`} />
            ) : (
              <img src={lesserLogo} alt="Lesser Tax" width={237} height={103} className="w-auto h-[52px]" />
            )}
          </a>

          {!minimal && (
          <div className="hidden lg:flex items-center">
            <div className={`flex items-center gap-1 ${figma ? "" : "bg-muted/40 rounded-full px-1.5 py-1 border border-border/50"}`}>
              {NAV_GROUPS.map((group) => (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => handleDropdownEnter(group.label)}
                  onMouseLeave={handleDropdownLeave}
                  onFocus={figma ? () => handleDropdownEnter(group.label) : undefined}
                  onBlur={figma ? (event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) handleDropdownLeave();
                  } : undefined}
                >
                  <button
                    aria-expanded={figma ? openDropdown === group.label : undefined}
                    className={`flex items-center gap-1 rounded-full text-sm transition-all duration-300 ${figma ? (overDarkHero ? "px-3 py-2 font-bold text-white hover:bg-white/15" : "px-3 py-2 font-bold text-black hover:bg-muted") : "px-4 py-1.5 font-semibold text-foreground hover:text-primary hover:bg-white dark:hover:bg-white/10 hover:shadow-sm"}`}
                    data-testid={`link-nav-${group.label.toLowerCase()}`}
                  >
                    {group.label}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openDropdown === group.label ? "rotate-180" : ""}`} />
                  </button>

                  <div
                    className={`absolute top-full left-1/2 -translate-x-1/2 pt-2 transition-all duration-200 ${openDropdown === group.label ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-1 pointer-events-none"}`}
                  >
                    <div className="bg-white rounded-xl border border-border/60 shadow-xl shadow-black/8 overflow-hidden min-w-[260px]">
                      <div className="p-1.5">
                        {group.items.map((item) => (
                          <a
                            key={item.href}
                            href={item.href}
                            className="flex flex-col gap-0.5 px-3.5 py-2.5 rounded-lg transition-all duration-200 hover:bg-primary/5 group/item"
                            data-testid={`link-nav-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            <span className="text-sm font-semibold text-foreground group-hover/item:text-primary transition-colors duration-200">
                              {item.name}
                            </span>
                            <span className="text-xs text-foreground/70 leading-snug">
                              {item.description}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}

          <div className="flex items-center gap-2.5 lg:justify-self-end">
            {!minimal && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden sm:inline-flex items-center justify-center w-9 h-9 hover:text-primary rounded-full transition-all duration-300 hover:bg-muted/50 ${figma ? "lg:hidden" : ""} ${overDarkHero ? "text-white" : "text-foreground"}`}
              data-testid="link-nav-whatsapp"
              aria-label="WhatsApp"
            >
              <SiWhatsapp className="w-4 h-4" />
            </a>
            )}

            {!minimal && (
            <a
              href={loginHref}
              className={`hidden sm:inline-flex items-center px-4 py-2 text-sm font-semibold rounded-full transition-all duration-300 hover:text-primary hover:bg-muted/50 ${figma ? "lg:hidden" : ""} ${overDarkHero ? "text-white" : "text-foreground"}`}
              data-testid="link-nav-login"
            >
              Login
            </a>
            )}

            <a
              href={ctaHref}
              {...(cta?.external ? { target: "_blank", rel: "noopener" } : {})}
              {...(cta?.registerLink ? { "data-reg-link": "" } : {})}
              onClick={(e) => { createRipple(e); }}
              className={`${minimal || figma ? "inline-flex" : "hidden sm:inline-flex"} items-center gap-2 text-sm rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.03] active:scale-[0.98] no-default-hover-elevate relative overflow-hidden ${figma ? "h-[52px] px-5 font-extrabold lg:h-[max(40px,calc(52*var(--fx)))] lg:px-[max(24px,calc(40*var(--fx)))]" : "bg-primary px-5 py-2 font-semibold"} ${overDarkHero ? "bg-white text-[#07695c] hover:bg-white/90" : figma ? "bg-black text-white hover:bg-[#25312f]" : "text-white"}`}
              data-testid="button-nav-cta"
            >
              <span className="btn-magnetic-text relative z-10 flex items-center gap-1.5">
                {ctaLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </a>

            {!minimal && (
            <button
              className={`lg:hidden relative w-9 h-9 flex items-center justify-center rounded-full transition-all duration-300 ${overDarkHero ? "text-white hover:bg-white/15" : figma ? "text-black hover:bg-muted/60" : "border border-border/50 bg-muted/30 text-foreground hover:bg-muted/60"}`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              data-testid="button-nav-hamburger"
            >
              <div className={`flex flex-col items-center justify-center gap-1 ${figma ? "w-[30px]" : "w-4"}`}>
                <span className={`block w-full bg-current rounded-full transition-all duration-300 origin-center ${figma ? `h-[3px] ${mobileOpen ? "rotate-45 translate-y-[7px]" : ""}` : `h-[1.5px] ${mobileOpen ? "rotate-45 translate-y-[2.75px]" : ""}`}`} />
                <span className={`block w-full bg-current rounded-full transition-all duration-300 ${figma ? "h-[3px]" : "h-[1.5px]"} ${mobileOpen ? "opacity-0 scale-x-0" : ""}`} />
                <span className={`block w-full bg-current rounded-full transition-all duration-300 origin-center ${figma ? `h-[3px] ${mobileOpen ? "-rotate-45 -translate-y-[7px]" : ""}` : `h-[1.5px] ${mobileOpen ? "-rotate-45 -translate-y-[2.75px]" : ""}`}`} />
              </div>
            </button>
            )}
          </div>
        </div>

        {!minimal && (
        <div
          className={`lg:hidden overflow-hidden transition-all duration-400 ease-out ${mobileOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"}`}
          data-testid="nav-mobile-menu"
        >
          <div className={`nav-glass ${mobilePanelClassName} mb-3 rounded-2xl border border-border/30 shadow-xl shadow-black/5 overflow-hidden`}>
            <div className="flex flex-col p-4 gap-0.5">
              {NAV_GROUPS.map((group) => {
                const isExpanded = mobileExpanded === group.label;
                return (
                  <div key={group.label}>
                    <button
                      className="flex items-center justify-between w-full px-4 py-3 text-sm font-semibold text-foreground rounded-xl transition-all duration-300 hover:text-primary hover:bg-primary/5"
                      onClick={() => setMobileExpanded(isExpanded ? null : group.label)}
                      data-testid={`link-nav-${group.label.toLowerCase()}-mobile`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-1 h-1 rounded-full bg-primary/40" />
                        {group.label}
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`} />
                    </button>
                    <div className={`overflow-hidden transition-all duration-300 ease-out ${isExpanded ? "max-h-[400px] opacity-100" : "max-h-0 opacity-0"}`}>
                      <div className="pl-8 pr-4 pb-2 flex flex-col gap-0.5">
                        {group.items.map((item) => (
                          <a
                            key={item.href}
                            href={item.href}
                            className="flex flex-col gap-0.5 px-3 py-2.5 rounded-lg transition-all duration-200 hover:bg-primary/5"
                            data-testid={`link-nav-${item.name.toLowerCase().replace(/\s+/g, "-")}-mobile`}
                            onClick={() => setMobileOpen(false)}
                          >
                            <span className="text-sm font-semibold text-foreground">{item.name}</span>
                            <span className="text-xs text-foreground/70 leading-snug">{item.description}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}


              <div className="h-px bg-border/50 my-2 mx-4" />

              <div className="flex flex-col gap-2 px-2 pt-1 pb-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-border/50 text-foreground transition-all duration-300 hover:bg-muted/50 sm:hidden"
                  data-testid="link-nav-whatsapp-mobile"
                >
                  <SiWhatsapp className="w-4 h-4" />
                  Connect on WhatsApp
                </a>
                <a
                  href={loginHref}
                  onClick={() => { setMobileOpen(false); }}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-primary/30 text-primary transition-all duration-300 hover:bg-primary/5 sm:hidden"
                  data-testid="link-nav-login-mobile"
                >
                  Login
                </a>
                {!figma && (
                <a
                  href="https://lesser.tax/app/auth/sign-up"
                  onClick={() => { setMobileOpen(false); }}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-primary text-white transition-all duration-300 hover:shadow-lg hover:shadow-primary/25 sm:hidden"
                  data-testid="button-nav-cta-mobile"
                >
                  {ctaLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                )}
              </div>
            </div>
          </div>
        </div>
        )}
      </nav>

    </>
  );
}
