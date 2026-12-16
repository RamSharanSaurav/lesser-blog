// What a website pop-up sends to be saved as a lead (see server/popup-leads.ts).
// The portal keeps the same lists in lib/newsletter/popup-leads.ts and checks them
// again, so a change here needs the same change there.

export const POPUP_LEAD_IDS = ["home", "marketplace", "business", "offers", "nris"] as const;
export type PopupLeadId = (typeof POPUP_LEAD_IDS)[number];

/** The choices a pop-up offers. Employer offers send the employer's page slug instead. */
export const POPUP_LEAD_CHOICES: Partial<Record<PopupLeadId, readonly string[]>> = {
  marketplace: ["US tax filing", "India tax filing", "Business taxes"],
  business: ["Form 1120", "Form 1120-S", "Form 1065"],
};

/** Where the browser sends it. Under /api/newsletters/ because nginx routes only that prefix to this server. */
export const POPUP_LEAD_PATH = "/api/newsletters/popup-lead";

export interface PopupLead {
  email: string;
  popup: PopupLeadId;
  firstName?: string;
  choice?: string;
  pagePath?: string;
  /** Honeypot: hidden from people, filled in by form bots. */
  lsr_trap?: string;
}
