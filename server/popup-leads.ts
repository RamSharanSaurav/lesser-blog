import type { Express, Request, Response } from "express";
import { z } from "zod";
import { POPUP_LEAD_CHOICES, POPUP_LEAD_IDS, POPUP_LEAD_PATH } from "@shared/popup-leads";
import { FILLED_COOKIE_MAX_AGE, FILLED_COOKIE_PREFIX } from "@shared/popup-rules";
import { PortalError, portalConfigured, recordPopupLead } from "./portal";

/**
 * Website pop-up leads: the Home, Marketplace, Business, Employer offer and NRI
 * checklist pop-ups send what the visitor typed here, and it is saved in the
 * portal database (popup_leads, shown in admin Leads > Website pop-ups).
 *
 *   POST /api/newsletters/popup-lead   { email, popup, firstName?, choice?, pagePath?, lsr_trap? }
 *
 * The path sits under /api/newsletters/ on purpose: in production nginx sends only
 * that prefix (plus /api/signups and /api/business-signups) to this server; every
 * other /api path goes to the Lesser app.
 *
 * A lead is only worth having whole, so an odd first name, page or choice is
 * dropped from it instead of failing the whole request. The portal checks the
 * result again. This never subscribes anyone to Lesser Weekly.
 */

// Built with RegExp(): this project's TypeScript target rejects the `u` flag on a literal.
const NAME_OK = new RegExp("[^\\p{L}\\p{M} .'’-]", "gu");
const PATH_OK = /^\/[A-Za-z0-9/_-]{0,119}$/;

const leadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  popup: z.enum(POPUP_LEAD_IDS),
  firstName: z.string().max(200).optional(),
  choice: z.string().max(200).optional(),
  pagePath: z.string().max(300).optional(),
  // Not named like a real field, so browser autofill leaves it empty.
  lsr_trap: z.string().max(200).optional(),
});

const PER_IP_LIMIT = 20;
const GLOBAL_HOURLY_LIMIT = 1000;
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, { count: number; resetAt: number }>();

function overLimit(key: string, limit: number): boolean {
  const now = Date.now();
  if (hits.size > 10_000) {
    hits.forEach((entry, entryKey) => {
      if (entry.resetAt <= now) hits.delete(entryKey);
    });
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

export function registerPopupLeadRoutes(app: Express): void {
  app.post(POPUP_LEAD_PATH, async (req: Request, res: Response) => {
    const parsed = leadSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a valid email address." });
    const { email, popup, lsr_trap } = parsed.data;
    // Bots that fill the hidden field get the same answer as everyone else.
    if (lsr_trap) return res.json({ ok: true });
    if (overLimit(`ip:${req.ip}`, PER_IP_LIMIT) || overLimit("global", GLOBAL_HOURLY_LIMIT)) {
      return res.status(429).json({ error: "Too many tries. Please try again later." });
    }
    if (!portalConfigured()) return res.status(503).json({ error: "Not available right now." });

    const firstName = parsed.data.firstName?.replace(NAME_OK, "").trim().slice(0, 80) || undefined;
    const pagePath = parsed.data.pagePath && PATH_OK.test(parsed.data.pagePath) ? parsed.data.pagePath : undefined;
    const rawChoice = parsed.data.choice?.trim();
    const choice =
      rawChoice && (popup === "offers" ? /^[a-z]{1,30}$/.test(rawChoice) : (POPUP_LEAD_CHOICES[popup] ?? []).includes(rawChoice))
        ? rawChoice
        : undefined;

    try {
      await recordPopupLead({ email, popup, firstName, choice, pagePath });
      // "Filled in" is remembered for 5 years (shared/popup-rules.ts). The cookie is set here
      // as well as in the browser: Safari clears script storage and script-written cookies
      // after 7 days, but keeps a cookie the server sets (up to 400 days).
      // The NRI pop-up is left out: it counts as filled only once the newsletter sign-up works.
      if (popup !== "nris") {
        const secure = req.secure || req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
        res.append("Set-Cookie", `${FILLED_COOKIE_PREFIX}${popup}=1; Path=/; Max-Age=${FILLED_COOKIE_MAX_AGE}; SameSite=Lax${secure}`);
      }
      res.json({ ok: true });
    } catch (err) {
      // The address is never written to the log.
      console.error("[Portal] saving a pop-up lead failed:", (err as PortalError).message);
      res.status(502).json({ error: "We could not save that just now." });
    }
  });
}
