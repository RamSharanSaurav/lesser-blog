import type { Preferences } from "@shared/newsletters";
import type { PopupLead } from "@shared/popup-leads";
import type { BlogQuestion } from "@shared/blog-questions";

/**
 * Client for the Lesser portal's newsletter-subscriber API, where subscriber
 * details live (the portal owns the database).
 *
 *   PUT  {PORTAL_API_URL}/newsletter/subscribers         record a signup ({email, source}) or upsert its details
 *   POST {PORTAL_API_URL}/newsletter/subscribers/lookup  read one subscriber's details
 *   PUT  {PORTAL_API_URL}/newsletter/popup-leads         record what a visitor entered in a website pop-up
 *   PUT  {PORTAL_API_URL}/newsletter/blog-questions      record a question from the blog ask box
 *
 * Needs on the server:
 *   PORTAL_API_URL      e.g. https://lesser.tax/app/api (staging: https://staging.lesser.tax/app/api)
 *   NEWSLETTER_API_KEY  shared secret, sent as a Bearer token; the portal holds the same value
 *
 * The portal's contract is in the spec for the newsletter details API. Emails
 * are sent in the request body, never in a URL, so they stay out of access logs.
 */

export const portalConfigured = (): boolean => Boolean(process.env.PORTAL_API_URL && process.env.NEWSLETTER_API_KEY);

export class PortalError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

async function portal<T>(method: "PUT" | "POST", path: string, body: unknown): Promise<T> {
  const base = process.env.PORTAL_API_URL;
  const key = process.env.NEWSLETTER_API_KEY;
  if (!base || !key) throw new PortalError("Portal API is not configured");
  let res: Response;
  try {
    res = await fetch(`${base.replace(/\/$/, "")}${path}`, {
      method,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    throw new PortalError(`Portal unreachable: ${(err as Error).message}`);
  }
  if (!res.ok) throw new PortalError(`Portal ${method} ${path} -> ${res.status}`, res.status);
  return (await res.json()) as T;
}

/** Saves (creates or replaces) a subscriber's details in the portal database. */
export async function saveDetails(email: string, prefs: Preferences, source?: string): Promise<void> {
  await portal("PUT", "/newsletter/subscribers", { email, ...(source ? { source } : {}), ...prefs });
}

/**
 * Records a signup that has no details yet, so every subscriber appears in the
 * admin portal's Leads list. Creates the row if missing and never touches details
 * already saved.
 */
export async function recordSubscriber(email: string, source: string): Promise<void> {
  await portal("PUT", "/newsletter/subscribers", { email, source });
}

/** A subscriber's saved details, or null when they have none yet. */
export async function lookupDetails(email: string): Promise<Preferences | null> {
  const res = await portal<{ details: Preferences | null }>("POST", "/newsletter/subscribers/lookup", { email });
  return res.details;
}

/** Saves what a visitor entered in a website pop-up (admin Leads > Website pop-ups). Does not subscribe anyone. */
export async function recordPopupLead(lead: Omit<PopupLead, "lsr_trap">): Promise<void> {
  await portal("PUT", "/newsletter/popup-leads", lead);
}

/** Saves a question from the blog ask box (admin Leads > Blog questions). Does not subscribe anyone. */
export async function recordBlogQuestion(question: Omit<BlogQuestion, "lsr_trap">): Promise<void> {
  await portal("PUT", "/newsletter/blog-questions", question);
}
