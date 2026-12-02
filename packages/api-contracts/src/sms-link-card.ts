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
  /**
   * The stored card image, a 1200x630 PNG. Null until it is drawn, and on a
   * card made before images were stored.
   */
  imageUrl: string | null;
  /** The stored intro video, a 1200x630 MP4, when one was made. */
  videoUrl: string | null;
};

export type PublicSmsLinkCardResponse = { card: PublicSmsLinkCard };

/**
 * One filled slot on a card's intro video: the box its contents cover on the
 * slot overlay, and when they arrive. Seconds for `at` and `dur`.
 */
export type SmsLinkCardVideoSlot = {
  x: number;
  y: number;
  w: number;
  h: number;
  type: "pop" | "fade";
  at: number;
  dur: number;
};

/**
 * The numbers a compositor needs to lay a card's overlays over its base
 * video. The web app writes the plan and the API checks and uses it, so both
 * sides are typed by this.
 */
export type SmsLinkCardVideoPlan = {
  width: number;
  height: number;
  seconds: number;
  framesPerSecond: number;
  slots: SmsLinkCardVideoSlot[];
};

/** What the web app's private `/t/<token>/render/video-parts` route returns. */
export type SmsLinkCardVideoParts = {
  /** Base64 PNG with only the slot contents, on a transparent frame. */
  slotsPng: string;
  /** Base64 PNG with only the headline, subline and wordmark. */
  textPng: string;
  /** The base video, as a path on the web app whose name carries a version. */
  baseVideoPath: string;
  plan: SmsLinkCardVideoPlan;
  /** False when a logo fetch was late and a letter was drawn in its place. */
  logosComplete: boolean;
};
