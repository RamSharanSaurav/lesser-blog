/**
 * The site footer's content, shared by the marketing site and the blog
 * (shared/site-footer.tsx), so every page shows the same footer.
 *
 * The service and offer lists come from NAV_GROUPS (the navbar's menus), so a
 * page added to the navbar cannot be missing from the footer. Plain data only:
 * no JSX, no imports of browser APIs.
 */

import { NAV_GROUPS } from "./nav-links";

/** The one footer button: "Talk to an expert" goes to the sign-up screen. */
export const FOOTER_CTA = {
  label: "Talk to an expert",
  href: "https://lesser.tax/app/auth/sign-up",
} as const;

export const FOOTER_CONTACT = {
  company: "Lesser Inc.",
  /** The mailing address already published in the privacy policy and terms. */
  address: "353 King St, San Francisco, CA 94158, USA",
  email: "use@lesser.tax",
  whatsappHref: "https://wa.me/12098842051",
  tagline: "Flat-fee tax planning & filing for tech professionals.",
} as const;

export const FOOTER_SOCIALS = [
  { label: "X (Twitter)", href: "https://x.com/lesser_tax" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/lesser-tax/" },
  { label: "Instagram", href: "https://www.instagram.com/lessertax/" },
] as const;

export interface FooterLink {
  name: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

function navItems(label: string): FooterLink[] {
  const group = NAV_GROUPS.find((g) => g.label === label);
  return (group?.items ?? []).map(({ name, href }) => ({ name, href }));
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Tax Services",
    links: [
      ...navItems("Individual"),
      ...navItems("Business"),
      { name: "NRI Services", href: "/marketplace" },
    ],
  },
  {
    heading: "Free Tools & Resources",
    links: [
      { name: "Tax Tools", href: "/tools" },
      { name: "Tax Estimator", href: "/tools/tax-estimator" },
      { name: "RSU Calculator", href: "/tools/rsu-calculator" },
      { name: "401(k) Calculator", href: "/tools/401k-calculator" },
      { name: "Tax Glossary", href: "/tools/tax-glossary" },
      { name: "Stock Tax Ticker", href: "/tax-ticker" },
      { name: "Passport Forms", href: "/tools/indian-passport-forms" },
      { name: "Blog", href: "/blog" },
      { name: "Newsletter", href: "/newsletters" },
      { name: "Webinars", href: "/webinars" },
    ],
  },
  {
    heading: "Employer Offers",
    links: navItems("Offers"),
  },
  {
    heading: "Company",
    links: [
      { name: "Our Tax Experts", href: "/dashboard/tax-experts" },
      { name: "Contact Us", href: `mailto:${FOOTER_CONTACT.email}` },
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
    ],
  },
];
