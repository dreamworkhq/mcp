import { z } from "zod";
import { defineAction } from "../action.js";
import { ASSISTANT_EVENTS } from "../events.js";
import { receiptSchema } from "../receipt.js";

/** Board columns as the person sees them, matching `ProductPipelineStatus`. */
export const pipelineStatusSchema = z.enum([
  "SAVED",
  "APPLIED",
  "CONFIRMED",
  "INTERVIEWING",
  "OFFER_RECEIVED",
  "ACCEPTED",
  "REJECTED",
  "NO_RESPONSE",
  "WITHDRAWN",
]);

const pipelineCard = z.object({
  matchId: z.string(),
  applicationId: z.string().nullable(),
  listingId: z.string().nullable(),
  title: z.string(),
  company: z.string(),
  /**
   * The match percent the person sees for the role, 1–100, the same number
   * `get_job` reports. Null when nothing scored it; never 0.
   */
  matchPercent: z.int().min(1).max(100).nullable(),
  /**
   * The pay as one line, e.g. "USD 150,000 – 180,000 per year", marked
   * "(estimated)" when it is Dreamwork's estimate. Null when no pay could be
   * checked.
   */
  salary: z.string().nullable(),
  status: pipelineStatusSchema,
  appliedAt: z.string().nullable(),
  /**
   * Autopilot sent this application, not the person. With `appliedAt` it
   * answers "what did Autopilot send today". Optional for older API
   * compatibility.
   */
  sentByAutopilot: z.boolean().optional(),
  updatedAt: z.string(),
  /**
   * The application is held for answers only the person can give; read them
   * with get_application_questions.
   */
  awaitingYourAnswers: z.boolean(),
  /**
   * Application send state: `not_started` when saved without an apply request,
   * `queued` or `applying` while still sending, `waiting_for_user_input` when
   * held for answers, `applied`/`reply_received` once sent, `failed`, or
   * `canceled`. Optional for older API compatibility.
   */
  submissionStatus: z.string().nullable().optional(),
  /**
   * The employer's posting closed or expired: nothing can be sent to it, so
   * say it closed and offer an open match instead.
   */
  roleClosed: z.boolean(),
  /**
   * Background import state for a URL- or text-imported role: `pending` while
   * Dreamwork is still reading the posting, `ready` once extracted, `failed`
   * when extraction failed (terminal; do not prepare materials or apply), or
   * null for catalog listings. Optional for older API compatibility.
   */
  importStatus: z.enum(["pending", "ready", "failed"]).nullable().optional(),
  /**
   * Machine-readable reason when `importStatus` is `failed` (for example
   * `not_a_job_posting` or `scrape_failed`), or null otherwise. Optional for
   * older API compatibility.
   */
  importFailureReason: z.string().nullable().optional(),
});

const PIPELINE_LIMIT_DEFAULT = 50;
const PIPELINE_LIMIT_MAX = 100;

export const pipelineActions = [
  defineAction({
    id: "get_pipeline",
    kind: "data",
    risk: "read",
    title: "Read the pipeline",
    description:
      "Read saved and applied roles as board cards along with precomputed `counts` and `summary` stats (`total` and `summary.uniqueCompanies` honor `status`; `counts`, `summary.appliedTotal`, `summary.appliedUniqueCompanies`, `summary.appliedLast7Days`, `summary.appliedUniqueCompaniesLast7Days`, `summary.appliedLast30Days`, `summary.appliedUniqueCompaniesLast30Days`, and `summary.awaitingYourAnswers` cover the loaded board window across all columns including REJECTED and WITHDRAWN, bounded upstream by a 1,000-row pre-deduplication job fetch cap and a 500-card window ceiling). Each card carries its column, `submissionStatus` (`not_started`, `queued`/`applying`, `waiting_for_user_input`, `awaiting_confirmation`, `applied`, `failed`, or `canceled`), `importStatus` (`pending`, `ready`, `failed`, or null for catalog listings) and `importFailureReason` when an import failed, match percent, pay, application id when one exists, `appliedAt` (when it was sent), `sentByAutopilot` (Autopilot sent it, not the person), and last-updated time. A card with `importStatus` `failed` is a terminal import failure (not queued or importing) and cannot have materials prepared or an application submitted; tell the person why it failed using `importFailureReason`. Use it for \"what have I applied to\", \"what did Autopilot send today\" (cards with `sentByAutopilot` and an `appliedAt` from today), \"what is still sending\", board counts, and to find the application id another action needs. Report `total`, `counts`, and `summary` directly instead of manually counting `cards`, and never cross-compare `status`-filtered `cards` against board-wide `summary` totals; when `summary.windowTruncated` is true, an upstream limit (the 1,000-row pre-deduplication fetch cap or the 500-card ceiling) was hit, so `total`, `counts`, and `summary` can be lower bounds even when fewer than 500 cards were returned. For count or summary questions pass a small `limit` (e.g. 5); `complete` says whether `cards` itself holds every matching role. The column is display state — `get_application_status` is the only action that checks whether an employer received, read or replied to anything. A card with `submissionStatus` `failed` or `canceled` is not an applied role even when `status` is `APPLIED` (the person sees it under \"Didn't go through\" or \"Couldn't be confirmed\"): never call it applied or quote `APPLIED`, and call `get_application_status` before stating whether it definitely did not go through versus may already have reached the employer.",
    input: z.object({
      status: pipelineStatusSchema.optional(),
      limit: z
        .int()
        .min(1)
        .max(PIPELINE_LIMIT_MAX)
        .default(PIPELINE_LIMIT_DEFAULT),
    }),
    output: z.object({
      cards: z.array(pipelineCard),
      /**
       * Every column, including the empty ones: an enum-keyed record is
       * exhaustive in zod, and the zero is the point. "Nothing in
       * interviewing" is an answer; a missing key is indistinguishable from a
       * column the read failed to check.
       */
      counts: z.record(pipelineStatusSchema, z.int()),
      /**
       * Matching cards on the whole board, before `limit` cut the list.
       *
       * `cards.length` is a page and was the only number the result carried,
       * so "how many have I applied to" was answered with the page size the
       * moment a board outgrew it. This is the answer to that question and
       * `complete` says whether the two agree.
       */
      total: z.int(),
      /** Whether `cards` holds every matching card, or only the first `limit`. */
      complete: z.boolean(),
      /**
       * Precomputed counts over the entire loaded board window (before `limit`
       * slices `cards`) so company counts, recent application windows, and
       * needs-input counts answer directly without scanning or truncating cards.
       */
      summary: z
        .object({
          /** Distinct non-empty companies across all matching cards (honoring `status` when set) before `limit`. */
          uniqueCompanies: z.int(),
          /** Total confirmed or user-reported submitted applications in the loaded board window (regardless of `status` filter or later column changes such as REJECTED or WITHDRAWN). Optional on the wire for older API responses. */
          appliedTotal: z.int().optional(),
          /** Distinct non-empty companies across confirmed or user-reported submitted applications in the loaded board window (regardless of `status` filter or later column changes such as REJECTED). */
          appliedUniqueCompanies: z.int(),
          /** Roles in the loaded board window with a submission `appliedAt` in the past 7 days (up to now, plus noon-UTC date-only stamps up to tomorrow UTC; excluding other future timestamps). */
          appliedLast7Days: z.int(),
          /** Distinct non-empty companies across roles in the loaded board window with a submission `appliedAt` in the past 7 days (regardless of `status` filter or later column changes). Optional on the wire for older API responses. */
          appliedUniqueCompaniesLast7Days: z.int().optional(),
          /** Roles in the loaded board window with a submission `appliedAt` in the past 30 days (up to now, plus noon-UTC date-only stamps up to tomorrow UTC; excluding other future timestamps). */
          appliedLast30Days: z.int(),
          /** Distinct non-empty companies across roles in the loaded board window with a submission `appliedAt` in the past 30 days (regardless of `status` filter or later column changes). Optional on the wire for older API responses. */
          appliedUniqueCompaniesLast30Days: z.int().optional(),
          /** Roles in the loaded board window currently waiting on the person's answers. */
          awaitingYourAnswers: z.int(),
          /** True when the upstream board load hit either the 1,000-row pre-deduplication job fetch cap or the 500-card window ceiling, meaning `total`, `counts`, and `summary` can be lower bounds even when fewer than 500 cards were returned. */
          windowTruncated: z.boolean(),
        })
        .optional(),
    }),
    authorization: { mode: "none" },
    anchor: { route: "/dashboard", target: "pipeline.board" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "allow" },
    mcp: {
      expose: true,
      description:
        `Returns saved and applied roles as board cards plus precomputed counts and summary stats (total and summary.uniqueCompanies honor status; counts, summary.appliedTotal, summary.appliedUniqueCompanies, summary.appliedLast7Days, summary.appliedUniqueCompaniesLast7Days, summary.appliedLast30Days, summary.appliedUniqueCompaniesLast30Days, and summary.awaitingYourAnswers cover the loaded board window across all columns including REJECTED and WITHDRAWN, bounded upstream by a 1,000-row pre-deduplication job fetch cap and a 500-card window ceiling). Each card includes column, submissionStatus (not_started, queued, applying, waiting_for_user_input, awaiting_confirmation, applied, failed, canceled), importStatus (pending, ready, failed, or null) and importFailureReason for URL/text imports, match percent, salary, application id, appliedAt, sentByAutopilot (Autopilot sent it rather than the account holder) and last-updated time. summary.windowTruncated is true whenever either upstream limit was hit (so total, counts, and summary can be lower bounds even with fewer than 500 deduplicated cards), and complete identifies whether cards are truncated by limit or an upstream window cap. limit defaults to ${PIPELINE_LIMIT_DEFAULT} cards and accepts up to ${PIPELINE_LIMIT_MAX}; use a small limit when you only need totals or summary counts, and narrow with status when listing cards. Column values describe board state and do not establish employer receipt or response.`,
      readOnlyHint: true,
      openWorldHint: false,
    },
  }),

  defineAction({
    id: "move_pipeline",
    kind: "data",
    risk: "cheap",
    title: "Move a pipeline card",
    description:
      "Record where a role actually stands by moving its card to another column. This records the person's own knowledge; it contacts no employer and sends nothing. APPLIED records that an application happened somewhere and does not apply — `mark_applied_offsite` is the honest action when they applied on the employer's own site. Its receipt carries an undo only when the move is genuinely reversible: INTERVIEWING writes a durable interview record, and closing a role can drop its listing out of the feed for good. Taking a role off the board is this action with WITHDRAWN, which is what the board's own remove control writes; `dismiss_match` acts on the feed and leaves the card where it was. Do NOT move a card to INTERVIEWING or OFFER_RECEIVED on inference.",
    input: z.object({
      matchId: z.string().describe("Board card id from `get_pipeline`."),
      status: pipelineStatusSchema,
    }),
    output: receiptSchema,
    // A minute, and the longest window in the registry. The other cheap writes
    // are undone by a hand that is already on the screen; this one is undone
    // by a sentence, and a spoken round trip — hear the receipt, decide, say
    // "put that back", wait for the transcript — does not fit in eight
    // seconds. It is also the act whose reference disappears with the row:
    // once a card is off the board nothing on screen points at it, which is
    // what `recentActions` in the envelope exists to carry.
    authorization: { mode: "receipt", undoWindowMs: 60_000 },
    anchor: { route: "/dashboard", target: "pipeline.row:<id>" },
    invalidates: ["pipeline"],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "allow" },
    mcp: {
      expose: true,
      description:
        "Moves one role's board card to the requested column using the account holder's reported state. No employer is contacted. APPLIED records an application rather than submitting one; INTERVIEWING creates a durable interview record. WITHDRAWN removes the card from the active board. Closing a role can remove its listing from the feed. A receipt offers undo only when reversible.",
      readOnlyHint: false,
      openWorldHint: false,
      destructiveHint: true,
    },
  }),

  defineAction({
    id: "mark_applied_offsite",
    kind: "data",
    risk: "cheap",
    title: "Record an application made elsewhere",
    description:
      "Record that the person applied to a role themselves, outside Dreamwork, so the role stops coming back in their matches and Autopilot never applies to it again. Name the role with exactly one of `matchId` (a board card), `listingId` (any Dreamwork listing, saved or not, open or closed) or `url` (the posting, for a role Dreamwork does not list, whose details are then read in the background). A role not on the board is added to it in Applied; nothing is written for it and no allowance is spent. `appliedAt` is the date they say they applied; leave it out only when they applied today or did not say, and never invent one. Recording again with a different `appliedAt` corrects the date. Requires `attestation: true` — them stating they really did — because this writes 'applied' into a record the product later reports as truth and nothing else can verify it. There is no undo. An application Dreamwork is still sending is refused; one it already sent is left as it is. Do NOT use it for an application Dreamwork sent, and do NOT set the attestation yourself: if they have not said they applied, ask.",
    input: z
      .object({
        matchId: z
          .string()
          .optional()
          .describe("Board card id from `get_pipeline`."),
        listingId: z
          .string()
          .optional()
          .describe(
            "Dreamwork listing id, from `list_matches` or `get_job`. The role does not have to be saved.",
          ),
        url: z
          .url()
          .optional()
          .describe("The job posting's URL, for a role Dreamwork does not list."),
        appliedAt: z
          .union([z.iso.date(), z.iso.datetime({ offset: true })])
          .optional()
          .describe(
            "When they applied, as YYYY-MM-DD or an ISO 8601 timestamp. Not in the future. Omitted means now.",
          ),
        attestation: z
          .literal(true)
          .describe(
            "The person stated they applied to this role themselves. Never assumed.",
          ),
      })
      .refine(
        (input) =>
          [input.matchId, input.listingId, input.url].filter(
            (value) => value !== undefined,
          ).length === 1,
        { message: "Send exactly one of `matchId`, `listingId` or `url`." },
      ),
    output: receiptSchema,
    authorization: { mode: "receipt" },
    anchor: { route: "/dashboard", target: "pipeline.row:<id>" },
    invalidates: ["pipeline", "matches"],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "allow" },
    mcp: {
      expose: true,
      description:
        "Records an application the account holder submitted outside Dreamwork. Exactly one of matchId, listingId or url names the role; a role not yet in the pipeline is added in Applied without generating materials, and an unlisted URL is imported in the background. appliedAt (YYYY-MM-DD or ISO 8601, not in the future) is the reported application date and defaults to now; repeating the call with a new appliedAt corrects it. attestation:true is required and represents the person's confirmation that submission occurred. Recorded roles are excluded from matches and Autopilot. Applications Dreamwork is still sending are refused. There is no undo. This call does not send an application.",
      readOnlyHint: false,
      // An unlisted URL is fetched in the background to read the posting.
      openWorldHint: true,
      destructiveHint: true,
    },
  }),

  defineAction({
    id: "import_job",
    kind: "data",
    risk: "async",
    title: "Import a job from a URL",
    description:
      "Fetch a job posting the person found anywhere on the web and add it to their pipeline as a private role. The imported role appears on the board when extraction finishes; a URL Dreamwork already holds comes back `completed` because nothing had to be fetched. Use it when they paste or name a URL that is not already a Dreamwork listing — search `list_matches` first for a role that may be in the feed.",
    input: z.object({
      url: z.url().describe("Job posting URL, as the person gave it."),
    }),
    output: receiptSchema,
    authorization: { mode: "receipt" },
    anchor: { route: "/dashboard", target: "pipeline.row:<id>" },
    invalidates: ["pipeline"],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "allow" },
    mcp: {
      expose: true,
      description:
        "Fetches a public job-posting URL and imports it as a private role in the account's pipeline. Extraction runs asynchronously and the card appears when it finishes. A posting already held by Dreamwork returns completed without another fetch.",
      readOnlyHint: false,
      openWorldHint: true,
      destructiveHint: true,
    },
  }),

  defineAction({
    id: "cancel_apply",
    kind: "data",
    risk: "cheap",
    title: "Cancel an application that is still sending",
    description:
      "Stop an application that is queued or mid-submission. An application already submitted cannot be recalled, and the receipt says so instead of pretending, which is the point of the action. Use it for 'stop', 'cancel that', or 'not that one' about a specific role.",
    input: z.object({
      applicationId: z.string(),
    }),
    output: receiptSchema,
    authorization: { mode: "receipt" },
    anchor: { route: "/dashboard", target: "pipeline.row:<id>" },
    invalidates: ["pipeline"],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "allow" },
    mcp: {
      expose: true,
      description:
        "Stops a queued or in-progress application when submission can still be prevented. Already submitted applications cannot be recalled; the receipt reports that boundary.",
      readOnlyHint: false,
      openWorldHint: false,
      destructiveHint: true,
    },
  }),
] as const;
