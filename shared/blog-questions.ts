// What the blog's ask box sends to be saved in our database (see
// server/blog-questions.ts). The portal keeps the same limits in
// lib/newsletter/blog-questions.ts and checks them again.

/** Under /api/newsletters/ because nginx routes only that prefix to this server. */
export const BLOG_QUESTION_PATH = "/api/newsletters/question";

export const BLOG_QUESTION_MAX = 2000;

export interface BlogQuestion {
  question: string;
  email?: string;
  name?: string;
  pagePath?: string;
  /** Honeypot: hidden from people, filled in by form bots. */
  lsr_trap?: string;
}
