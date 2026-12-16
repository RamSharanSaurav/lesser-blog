// What the blog's ask box sends so the visitor's name and email land on their
// Intercom contact (see server/intercom-contact.ts).

/** Under /api/newsletters/ because nginx routes only that prefix to this server. */
export const INTERCOM_CONTACT_PATH = "/api/newsletters/intercom-contact";

export interface IntercomContactUpdate {
  /** Intercom('getVisitorId') in the browser: the contact's external_id once they have chatted. */
  visitorId: string;
  email: string;
  name?: string;
  /** Honeypot: hidden from people, filled in by form bots. */
  lsr_trap?: string;
}
