/**
 * Wire types for the card behind a short link in a Dream text
 * (`/t/<token>`). The link is public to whoever holds it, so a card about a
 * job names only the company, its logo, the role, and the event. The two
 * cards about the person (`profile`, `resume_review`) carry their name, their
 * sign-in photo and one line about their background, and nothing else: never
 * a phone number, an email address, resume text, or message text.
 */

/** What happened. Each kind has one piece of card art and one line of copy. */
export type SmsLinkCardKind =
  | "interview_invite"
  | "interview_cancelled"
  | "recruiter_replied"
  | "assessment"
  | "candidate_task"
  | "document_to_sign"
  | "not_selected"
  | "needs_answers"
  | "application_sent"
  | "applications_sent"
  /**
   * Autopilot's day: how many applications it sent, with the Autopilot mark
   * where a company logo goes. Its one brand is Autopilot, not a company.
   */
  | "autopilot_day"
  /** A role from the person's matches they have not acted on yet. */
  | "new_match"
  /** Tailored materials written for a role the person already has. */
  | "materials"
  /** A role the person brought in from a job link. */
  | "imported_role"
  /** Hiring contacts found for a role the person already has. */
  | "hiring_contacts"
  /** Several events of different kinds in one text, such as the morning roundup. */
  | "updates"
  /** The person's own profile, sent with the welcome text. */
  | "profile"
  /** Their resume in the editor, with the suggested edits waiting. */
  | "resume_review"
  /** The plans and billing page. The same card for everyone: it names no plan. */
  | "billing";

/**
 * A company on the card. With no domain the card draws a monogram. On a
 * `profile` or `resume_review` card the one brand is the person: their name,
 * and their sign-in photo as `logoUrl` when they have one.
 */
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
  /**
   * How many applications a burst or `autopilot_day` card covers, or how
   * many events an `updates` card covers. Null on a single event.
   */
  count: number | null;
  /**
   * Match score from 0 to 100, on a card about one role (`new_match`,
   * `materials`, `imported_role`, `hiring_contacts`) when the score is known.
   */
  matchPercent: number | null;
  /**
   * One short line the card's art does not draw, shown as the caption under
   * the image: a role's place and pay on `new_match`, the person's background
   * on `profile`. Null when there is nothing to add.
   */
  detail: string | null;
  /** Where the link sends the person: a path on the web origin, with its query. */
  targetPath: string;
  /**
   * The stored card image, a 1200x630 PNG. Null until it is drawn, and on a
   * card made before images were stored.
   */
  imageUrl: string | null;
  /** The stored video loop, a 1200x630 MP4, when one was made. */
  videoUrl: string | null;
};

export type PublicSmsLinkCardResponse = { card: PublicSmsLinkCard };

/**
 * The numbers a compositor needs to turn a card's three pictures into its
 * video loop. The sprite drifts up and down by `floatY` pixels and turns by
 * `floatRot` degrees about `pivot`, both as one sine wave over `frames`
 * frames, so frame 0 is the still and the last frame steps back into it.
 * `box` is the part of the frame the sprite stays inside. The web app writes
 * the plan and the API checks and uses it, so both sides are typed by this.
 */
export type SmsLinkCardVideoPlan = {
  width: number;
  height: number;
  framesPerSecond: number;
  /** One whole loop. */
  frames: number;
  pivot: { x: number; y: number };
  floatY: number;
  floatRot: number;
  box: { x: number; y: number; w: number; h: number };
};

/** What the web app's private `/t/<token>/render/video-parts` route returns. */
export type SmsLinkCardVideoParts = {
  /** Base64 PNG of the sky and everything behind the object. Opaque. */
  backdropPng: string;
  /** Base64 PNG of the object with its logos and labels, on a transparent frame. */
  spritePng: string;
  /** Base64 PNG of the front clouds and the text, on a transparent frame. */
  foregroundPng: string;
  plan: SmsLinkCardVideoPlan;
  /** False when a logo fetch was late and a letter was drawn in its place. */
  logosComplete: boolean;
};
