import type { Express, Request, Response } from "express";
import { z } from "zod";
import { INTERCOM_CONTACT_PATH } from "@shared/intercom-contact";

/**
 * Saves the name and email a blog reader typed in the ask box on their Intercom
 * contact, so the team's reply also reaches them by email.
 *
 *   POST /api/newsletters/intercom-contact   { visitorId, email, name?, lsr_trap? }
 *
 * The browser can set a name itself, but Intercom may refuse an email set from
 * the page for an anonymous visitor, so the email goes through the REST API here.
 * Needs INTERCOM_ACCESS_TOKEN (Intercom > Settings > Developer Hub, an app with
 * read and write contacts). Without it the route answers 503 and the chat still works.
 */

const API = "https://api.intercom.io";
const NAME_OK = new RegExp("[^\\p{L}\\p{M} .'’-]", "gu");

const schema = z.object({
  visitorId: z.string().trim().min(8).max(100).regex(/^[A-Za-z0-9_-]+$/),
  email: z.string().trim().toLowerCase().email().max(254),
  name: z.string().max(200).optional(),
  lsr_trap: z.string().max(200).optional(),
});

const PER_IP_LIMIT = 10;
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, { count: number; resetAt: number }>();
function overLimit(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 10_000) hits.forEach((e, k) => e.resetAt <= now && hits.delete(k));
  const e = hits.get(ip);
  if (!e || e.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  return ++e.count > PER_IP_LIMIT;
}

async function intercom(token: string, method: string, path: string, body: unknown) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "Intercom-Version": "2.11",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, data };
}

export function registerIntercomContactRoutes(app: Express): void {
  app.post(INTERCOM_CONTACT_PATH, async (req: Request, res: Response) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a valid email address." });
    const { visitorId, email, lsr_trap } = parsed.data;
    if (lsr_trap) return res.json({ ok: true });
    if (overLimit(req.ip ?? "unknown")) return res.status(429).json({ error: "Too many tries." });
    const token = process.env.INTERCOM_ACCESS_TOKEN;
    if (!token) return res.status(503).json({ error: "Not available right now." });
    const name = parsed.data.name?.replace(NAME_OK, "").trim().slice(0, 80) || undefined;

    try {
      // Once the reader has sent a message they are a lead whose external_id is
      // the Messenger's visitor id.
      const found = await intercom(token, "POST", "/contacts/search", {
        query: { field: "external_id", operator: "=", value: visitorId },
      });
      const contact = (found.data.data as { id: string }[] | undefined)?.[0];
      const result = contact
        ? await intercom(token, "PUT", `/contacts/${contact.id}`, { email, ...(name ? { name } : {}) })
        : // Not a lead yet: turn the visitor into one with this email.
          await intercom(token, "POST", "/visitors/convert", {
            type: "lead",
            visitor: { user_id: visitorId },
            user: { email },
          });
      if (!result.ok) {
        console.error("[intercom-contact] Intercom answered", result.status);
        return res.status(502).json({ error: "Could not save right now." });
      }
      res.json({ ok: true });
    } catch (err) {
      console.error("[intercom-contact]", err instanceof Error ? err.message : err);
      res.status(502).json({ error: "Could not save right now." });
    }
  });
}
