/**
 * Wire types for the card behind a short link in a Dream text
 * (`/t/<token>`). The link is public to whoever holds it, so the card names
 * only the company, its logo, the role, and the event: never the person, a
 * phone number, or message text.
 */

/** What happened. Each kind has one piece of card art and one line of copy. */
export type SmsLinkCardKind =
  | "interview_invite"
  | "recruiter_replied"
  | "document_to_sign"
  | "not_selected"
  | "needs_answers"
  | "application_sent"
  | "applications_sent"
  | "new_match";

/** A company on the card. With no domain the card draws a monogram. */
export type SmsLinkCardBrand = {
  name: string;
  domain: string | null;
  logoUrl: string | null;
};

export type PublicSmsLinkCard = {
  kind: SmsLinkCardKind;
  /** The first company, the same name as `brands[0].name`. */
  company: string;
  /** The job title. Null on a card that covers several applications. */
  role: string | null;
  /** One to four companies, the primary one first. */
  brands: SmsLinkCardBrand[];
  /** How many applications a burst card covers. Null on a single event. */
  count: number | null;
  /** Match score from 0 to 100, on `new_match` only. */
  matchPercent: number | null;
  /** Where the link sends the person: a path on the web origin, with its query. */
  targetPath: string;
};

export type PublicSmsLinkCardResponse = { card: PublicSmsLinkCard };
