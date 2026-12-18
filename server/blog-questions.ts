import type { Express, Request, Response } from "express";
import { z } from "zod";
import { BLOG_QUESTION_MAX, BLOG_QUESTION_PATH } from "@shared/blog-questions";
import { PortalError, portalConfigured, recordBlogQuestion } from "./portal";

/**
 * Blog ask-box questions: saved in the portal database (blog_questions, shown in
 * admin Leads > Blog questions, and emailed to the team). This is separate from
 * the Intercom chat, so a question is kept even when Intercom is blocked.
 *
 *   POST /api/newsletters/question   { question, email?, name?, pagePath?, lsr_trap? }
 *
 * This never subscribes anyone to Lesser Weekly.
 */

// Built with RegExp(): this project's TypeScript target rejects the `u` flag on a literal.
const NAME_OK = new RegExp("[^\\p{L}\\p{M} .'’-]", "gu");
const PATH_OK = /^\/[A-Za-z0-9/_-]{0,199}$/;

const schema = z.object({
  question: z.string().trim().min(1).max(BLOG_QUESTION_MAX),
  email: z.string().trim().toLowerCase().email().max(254).optional(),
  name: z.string().max(200).optional(),
  pagePath: z.string().max(300).optional(),
  lsr_trap: z.string().max(200).optional(),
});

// Every accepted question also emails the team, so these stay low.
const PER_IP_LIMIT = 10;
const GLOBAL_HOURLY_LIMIT = 200;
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

export function registerBlogQuestionRoutes(app: Express): void {
  app.post(BLOG_QUESTION_PATH, async (req: Request, res: Response) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a question and a valid email address." });
    const { question, email, lsr_trap } = parsed.data;
    // Bots that fill the hidden field get the same answer as everyone else.
    if (lsr_trap) return res.json({ ok: true });
    if (overLimit(`ip:${req.ip}`, PER_IP_LIMIT) || overLimit("global", GLOBAL_HOURLY_LIMIT)) {
      return res.status(429).json({ error: "Too many tries. Please try again later." });
    }
    if (!portalConfigured()) return res.status(503).json({ error: "Not available right now." });

    const name = parsed.data.name?.replace(NAME_OK, "").trim().slice(0, 80) || undefined;
    const pagePath = parsed.data.pagePath && PATH_OK.test(parsed.data.pagePath) ? parsed.data.pagePath : undefined;

    try {
      await recordBlogQuestion({ question, email, name, pagePath });
      res.json({ ok: true });
    } catch (err) {
      // Neither the address nor the question is written to the log.
      console.error("[Portal] saving a blog question failed:", (err as PortalError).message);
      res.status(502).json({ error: "We could not save that just now." });
    }
  });
}
