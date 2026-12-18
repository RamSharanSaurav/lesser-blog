import type { Express, Request, Response } from "express";
import { z } from "zod";
import { INTERCOM_CONTACT_PATH } from "@shared/intercom-contact";

/**
 * Saves the name and email a blog reader typed in the ask box on their Intercom
 * lead, so the team's reply in Intercom also reaches them by email.
 *
 *   POST /api/newsletters/intercom-contact   { visitorId, email, name?, lsr_trap? }
 *
 * Intercom can take a few minutes to make a new contact searchable, so the route
 * answers 202 straight away and keeps looking in the background. Only a lead is
 * ever updated, never a signed-up user's contact. If every try fails (or the
 * server restarts) the email is still in our database (server/blog-questions.ts).
 *
 * Needs INTERCOM_ACCESS_TOKEN (Intercom > Settings > Developer Hub, an app with
 * read and write contacts). Without it the route answers 503 and the chat still works.
 */

const API = "https://api.intercom.io";
const NAME_OK = new RegExp("[^\\p{L}\\p{M} .'’-]", "gu");
/** Waits before each search: about 10 minutes in all. */
const RETRY_DELAYS_MS = [5_000, 30_000, 90_000, 180_000, 300_000];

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

async function saveOnLead(token: string, visitorId: string, email: string, name?: string): Promise<void> {
  let last = "the contact never appeared in search";
  for (const delay of RETRY_DELAYS_MS) {
    await new Promise((resolve) => setTimeout(resolve, delay).unref());
    try {
      // Once the reader has sent a message they are a lead whose external_id is
      // the Messenger's visitor id.
      const found = await intercom(token, "POST", "/contacts/search", {
        query: { field: "external_id", operator: "=", value: visitorId },
      });
      if (!found.ok) {
        last = `search answered ${found.status}`;
        continue;
      }
      const contact = (found.data.data as { id: string; role?: string }[] | undefined)?.[0];
      if (!contact) continue;
      if (contact.role !== "lead") return;
      const saved = await intercom(token, "PUT", `/contacts/${contact.id}`, { email, ...(name ? { name } : {}) });
      if (saved.ok) return;
      last = `update answered ${saved.status}`;
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
  }
  console.error("[intercom-contact] email not saved on the contact:", last);
}

export function registerIntercomContactRoutes(app: Express): void {
  app.post(INTERCOM_CONTACT_PATH, (req: Request, res: Response) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a valid email address." });
    const { visitorId, email, lsr_trap } = parsed.data;
    if (lsr_trap) return res.status(202).json({ ok: true });
    if (overLimit(req.ip ?? "unknown")) return res.status(429).json({ error: "Too many tries." });
    const token = process.env.INTERCOM_ACCESS_TOKEN;
    if (!token) return res.status(503).json({ error: "Not available right now." });
    const name = parsed.data.name?.replace(NAME_OK, "").trim().slice(0, 80) || undefined;
    void saveOnLead(token, visitorId, email, name);
    return res.status(202).json({ ok: true });
  });
}
