import { z } from "zod";
import { requestComponent, responseComponent, sharedComponent } from "../registry.js";
import { isoDateTime, jobStatusSchema, uuidString } from "./common.js";
import { packAssetsSchema } from "./pack.js";

/** User-facing pipeline (kanban) status derived for each card. */
export const productPipelineStatusSchema = responseComponent(
  z.enum([
    "SAVED",
    "APPLIED",
    "CONFIRMED",
    "INTERVIEWING",
    "OFFER_RECEIVED",
    "ACCEPTED",
    "REJECTED",
    "NO_RESPONSE",
    "WITHDRAWN",
  ]),
  {
    id: "ProductPipelineStatus",
    description:
      "Product pipeline board status derived from job, application, and user-set metadata state.",
  },
);

export const pipelineBenefitsSchema = responseComponent(
  z.object({
    equity: z.boolean().nullable(),
    bonus: z.boolean().nullable(),
    healthcare: z.boolean().nullable(),
  }),
  {
    id: "PipelineBenefits",
    description:
      "Tri-state benefit signals: true/false when known, null when the listing did not say.",
  },
);

/**
 * Display submission status: the worker status enum plus the derived
 * "canceled" (a failed application carrying a user-cancellation marker) and
 * "awaiting_confirmation" (a parked wait carrying unconfirmed submission
 * evidence) values.
 */
export const submissionStatusSchema = responseComponent(
  z.union([
    jobStatusSchema,
    z.literal("canceled"),
    z.literal("awaiting_confirmation"),
  ]),
  {
    id: "SubmissionStatus",
    description:
      'Worker status for display, "canceled" when a failed application was user-canceled, or "awaiting_confirmation" when a parked application has unconfirmed submission evidence.',
  },
);

export const applicationRecoveryActionSchema = sharedComponent(
  z.enum([
    "retry",
    "finish_externally",
    "mark_applied",
    "get_help",
    "cancel",
    "view_details",
  ]),
  {
    id: "ApplicationRecoveryAction",
    description:
      "An action the recovery projection permits. Clients render only these; mutations recheck them against current state.",
  },
);

export const pipelineRecoverySchema = z.object({
  state: z.enum([
    "waiting",
    "applying",
    "needs_input",
    "review_required",
    "retry_available",
    "finish_externally",
    "manually_completed",
    "automatically_submitted",
    "terminal_failure",
    "canceled",
    "fallback_in_progress",
  ]),
  actions: z.array(applicationRecoveryActionSchema),
  nonterminal: z.boolean(),
  label: z.string(),
});

/**
 * PON-3868: what became of the submission, as one server-derived fact set.
 * Worker lifecycle (`submissionStatus`), employer outcome (`status`) and
 * archive visibility stay separate; this says only whether the application
 * reached the employer, how that is known, and when.
 */
export const applicationSubmissionDispositionSchema = sharedComponent(
  z.enum([
    "in_progress",
    "submitted",
    "user_reported",
    "unknown",
    "unconfirmed",
    "not_submitted",
    "canceled",
  ]),
  {
    id: "ApplicationSubmissionDisposition",
    description:
      "in_progress: queued or running. submitted: canonical proof-backed submission. user_reported: the user marked it applied. unknown: an attempt ran and its result is not yet known; a receipt may still arrive. unconfirmed: the receipt window closed with no confirmation either way; the employer may still have it, so never an automatic resubmit. not_submitted: proven not to have reached the employer. canceled: the user stopped it.",
  },
);

export const applicationApplyStageSchema = sharedComponent(
  z.enum([
    "preparing",
    "queued",
    "opening_form",
    "filling_form",
    "reviewing",
    "submitting",
  ]),
  {
    id: "ApplicationApplyStage",
    description:
      "Customer-facing live progress stage while an application is in_progress. Null when not in_progress or when no granular stage is reported.",
  },
);

export const applicationSubmissionSummarySchema = responseComponent(
  z.object({
    disposition: applicationSubmissionDispositionSchema,
    /** Current live apply stage while disposition is in_progress; null otherwise or when unavailable. */
    stage: applicationApplyStageSchema.nullable(),
    /** How a submitted disposition is known. Null unless submitted. */
    proof: z
      .enum([
        "browser",
        "employer_email",
        "ats_receipt",
        "vendor_receipt",
        "portal",
        "operator",
        "legacy",
      ])
      .nullable(),
    /** The canonical submission instant, when one is recorded. */
    submittedAt: isoDateTime.nullable(),
    /**
     * What `submittedAt` measures: the evidence-backed send, the employer
     * receipt that confirmed it, or the user's own report. Null when unknown,
     * in which case no elapsed-time claim may be made.
     */
    submittedAtBasis: z.enum(["evidence", "receipt", "user_reported"]).nullable(),
    /** When a post-submission employer email was matched; an arrival fact, not an outcome. */
    receiptAt: isoDateTime.nullable(),
    /** One grounded reason for unconfirmed, not_submitted or canceled; null for the generic case. */
    reason: z
      .enum([
        "missing_information",
        "employer_form_incomplete",
        "role_unavailable",
        "manual_only",
        "not_completed",
        "no_receipt",
        "canceled_before_submit",
        "canceled_while_submitting",
      ])
      .nullable(),
    /** A real action the user can take, or null. Never a generic review. */
    attention: z.enum(["reconnect_email"]).nullable(),
    /** When the last attempt ended, for unknown results; null when not recorded. */
    attemptEndedAt: isoDateTime.nullable(),
  }),
  {
    id: "ApplicationSubmissionSummary",
    description:
      "Server-derived submission disposition, provenance, timing and the one real customer action, if any. Same interpretation on the list and on the detail read.",
  },
);

/**
 * The application as every client shows it: words, place on the board and
 * permitted actions, decided once in `packages/shared/src/application-view.ts`.
 * Closed enums here type the producer. A client must accept codes it does not
 * know, so each description names its fallback.
 */
export const applicationViewToneSchema = responseComponent(
  z.enum(["neutral", "working", "good", "attention", "bad"]),
  {
    id: "ApplicationViewTone",
    description:
      "How the label reads. working: something is running. attention: the person has to act. Treat an unknown tone as neutral.",
  },
);

export const applicationViewSectionSchema = responseComponent(
  z.enum(["live", "sent", "unsent", "closed", "archived", "unlisted"]),
  {
    id: "ApplicationViewSection",
    description:
      "Where the row sits, in display order. live: can still be sent, or is being sent. sent: has gone. unsent: provably did not go through. closed: saved, and the role closed before it was sent. archived: ended by the person or by an outcome. unlisted: leave it off the board. The web board puts live and sent in one list under `Live applications`, folds closed into one line below it, and puts unsent above archived in one fold under `Archived`. Treat an unknown section as live.",
  },
);

const applicationViewEffect = {
  status: productPipelineStatusSchema
    .optional()
    .describe("When present, carry this out by moving the job to this pipeline status (`PATCH /pipeline/:jobId/status`). To restore a closed row, also send its current status as `expectedCurrentStatus` and its `pipelineStatusVersion` as `expectedPipelineStatusVersion`: a row that changed since then answers 409 and keeps its newer status."),
  reopens: z
    .literal(true)
    .optional()
    .describe(
      "When present, reopen the application's materials (`POST /applications/:id/materials/reopen`), after the status move if there is one and only if that move answered SAVED.",
    ),
};

export const applicationViewControlSchema = responseComponent(
  z.object({
    code: z.enum([
      "prepare",
      "preparing",
      "needs_attention",
      "send",
      "apply_on_site",
      "applying",
      "applied",
      "ended",
      "checking",
      "reply",
      "reconnect",
      "answer",
      "role_closed",
      "importing",
      "import_failed",
      "restore",
    ]),
    label: z.string(),
    /** Shown in place of `label` when present, as a day in the reader's zone. */
    date: isoDateTime.nullable(),
    /** Only on reply: the conversation to open; null opens the inbox. */
    threadId: uuidString.nullable().optional(),
    ...applicationViewEffect,
  }),
  {
    id: "ApplicationViewControl",
    description:
      "The one thing at the right edge of the row. prepare, needs_attention, send, apply_on_site, reply, reconnect, answer and restore are pressed; the rest report a state. Show the label of an unknown code as plain text; it can be pressed only when `status` is present.",
  },
);

export const applicationViewActionSchema = responseComponent(
  z.object({
    code: z.enum([
      "set_status",
      "mark_applied",
      "undo_applied",
      "cancel",
      "reconnect",
      "help",
      "open_employer",
      "archive",
      "restore",
      "retry_import",
    ]),
    label: z.string(),
    ...applicationViewEffect,
    /** Only on set_status: the statuses the person may pick, in order. `label` names the current one. */
    options: z
      .array(z.object({ status: productPipelineStatusSchema, label: z.string() }))
      .optional(),
    /** An absolute URL that carries the action out when opened. */
    href: z.string().optional(),
  }),
  {
    id: "ApplicationViewAction",
    description:
      "One permitted action, in display order. An action that is not listed is not permitted. The list does not depend on the session: a guest without a verified email gets the same one, as on web, and has to sign in before sending or recording an application, which the API otherwise refuses with 403. cancel stops the application (`POST /jobs/:id/cancel-application`). mark_applied without `status` records it (`POST /pipeline/:jobId/mark-applied`). A job can have several applications, so send the row's `applicationId` in the body of both; when it is null, leave it out. A client that does not know the code can still offer it when `status` or `href` is present, and leaves it out otherwise.",
  },
);

export const applicationViewSchema = responseComponent(
  z.object({
    kind: z
      .enum([
        "saved",
        "needs_info",
        "applying",
        "submitted",
        "you_applied",
        "checking",
        "unconfirmed",
        "not_submitted",
        "canceled",
        "outcome",
      ])
      .describe("What the words describe. For an unknown kind, show `label` with `tone`."),
    label: z.string().describe("The short status."),
    tone: applicationViewToneSchema,
    date: isoDateTime.nullable().describe("The day beside the label."),
    lead: z
      .string()
      .nullable()
      .describe(
        "One sentence on what happened; null for a saved job nothing has tried to send. It holds at most one `{date}`, to replace with `leadDate` as a day in the reader's own zone.",
      ),
    leadDate: isoDateTime.nullable().describe("Set exactly when `lead` holds `{date}`."),
    next: z.string().nullable().describe("The next step, when there is one to name."),
    waitingSince: isoDateTime
      .nullable()
      .describe(
        "When a reliable submission left. The client counts whole 24-hour days from it and shows nothing below one.",
      ),
    section: applicationViewSectionSchema,
    rank: z
      .int()
      .nonnegative()
      .describe(
        "Order inside the section: rank ascending, then sortAt newest first, then (in live) addedAt newest first, then the order of the response.",
      ),
    sortAt: isoDateTime,
    control: applicationViewControlSchema,
    actions: z.array(applicationViewActionSchema),
  }),
  {
    id: "ApplicationView",
    description:
      "How to show one application: status words, dates as instants, place on the board, the row's control and the permitted actions. The server never names a day, so a client formats every date in its own zone.",
  },
);

/**
 * A listing's pay after the public salary verifier
 * (`apps/api/src/engine/public-salary-policy.ts`): the posting's own pay or an
 * accepted Dreamwork estimate, in the unit `currency` and `period` name.
 */
export const publicSalarySchema = responseComponent(
  z.object({
    min: z.number(),
    max: z.number(),
    currency: z.string(),
    period: z.string(),
    isOte: z.boolean(),
    disclosure: z.enum(["source_provided", "estimate"]),
  }),
  {
    id: "PublicSalary",
    description:
      "Verified listing pay in its own currency and period; `disclosure` says whether the posting stated it or Dreamwork estimated it.",
  },
);

/**
 * One deduplicated pipeline card from `GET /pipeline`. `listingId` and
 * `sourceUrl` are omitted (not null) when unknown — the handler assigns
 * `undefined`, which JSON serialization drops.
 */
export const pipelineItemSchema = responseComponent(
  z.object({
    matchId: uuidString,
    applicationId: uuidString.nullable(),
    listingId: z.string().optional(),
    /**
     * Listing IDs absorbed into this card during board deduplication when a
     * private import outranks its listing-backed duplicate. Kept separate from
     * `listingId` so pack links open the winning private job while lookups by
     * listing ID still find this card.
     */
    mergedListingIds: z.array(z.string()).optional(),
    /**
     * The recruiter Messages thread attached to this application, when one
     * exists. The pipeline row CTA ("Reply to employer") deep-links to
     * `/messages?thread=<id>` with it; null on a card with no conversation
     * (never applied, or no recruiter mail ever matched).
     */
    threadId: uuidString.nullable(),
    title: z.string(),
    company: z.string(),
    /** Canonical `companies.id` when backed by a registered company row. */
    companyId: uuidString.nullable().optional(),
    /**
     * True when `company` came from a verified/identified donor (such as a
     * merged Dreamwork listing or completed import) even if the winning card's
     * own `importStatus` is still `pending` or `failed`.
     */
    companyIdentified: z.boolean().optional(),
    companyDomain: z.string().nullable(),
    companyLogoUrl: z.string().nullable(),
    companyDescription: z.string().nullable(),
    matchScore: z.number(),
    sourceUrl: z.string().optional(),
    salary: z.string().nullable(),
    salaryMin: z.number().nullable(),
    salaryMax: z.number().nullable(),
    salaryCurrency: z.string().nullable(),
    salaryPeriod: z.string().nullable(),
    salaryLocalMin: z.number().nullable(),
    salaryLocalMax: z.number().nullable(),
    /** The backing listing's verified pay; null for a private import or unverified pay. */
    publicSalary: publicSalarySchema.nullable(),
    /**
     * Only with `include=matchPercent`: the match percent the person sees,
     * 1–100, from the feed's score for the listing or the role's stored
     * scores. Null when nothing scored it.
     */
    matchPercent: z.int().min(1).max(100).nullable().optional(),
    location: z.string().nullable(),
    locationType: z.string().nullable(),
    benefits: pipelineBenefitsSchema,
    status: productPipelineStatusSchema,
    addedAt: isoDateTime,
    pipelineUpdatedAt: isoDateTime,
    /** When submission was requested (never bumped by later worker stage updates). */
    applyRequestedAt: isoDateTime.nullable().optional(),
    employerConfirmedAt: isoDateTime.nullable(),
    /**
     * True when the card is Not selected because an employer's rejection
     * email moved it there, not the person. Any later board move clears it.
     */
    closedByRejectionEmail: z.boolean(),
    /**
     * Engine that actually submitted, and only once the row is applied: an
     * in-flight fallback stays null so no client can render a premature
     * "submitted by" claim. Other strategies and legacy rows are null rather
     * than guessed. The raw enum is admin vocabulary: never show it to a user.
     */
    submittedVia: z.enum(["dreambreaker", "simpleapply"]).nullable(),
    interviewCount: z.int(),
    submissionStatus: submissionStatusSchema,
    autoApply: z.enum(["none", "applying", "applied", "failed"]),
    roleExpired: z.boolean(),
    hasPack: z.boolean(),
    packStatus: z
      .enum(["queued", "generating", "ready", "partial", "failed"])
      .nullable(),
    packRequestedAt: z.string().nullable(),
    packStartedAt: z.string().nullable(),
    packCompletedAt: z.string().nullable(),
    /**
     * Per-asset state for a pack generated one asset at a time. `packStatus`
     * stays the submit-ready verdict; a card that labels the resume and the
     * letter separately reads this instead.
     */
    packAssets: packAssetsSchema.nullable(),
    importStatus: z.enum(["pending", "ready", "failed"]).nullable(),
    importFailureReason: z.string().nullable(),
    importedManually: z.boolean(),
    manualApplyOnly: z.boolean(),
    manualApplyReason: z
      .enum([
        "company_blocked",
        "platform_blocked",
        "import",
        "needs_user_action",
      ])
      .nullable(),
    /**
     * PON-3684: allowlisted, user-actionable failure reason for a failed
     * application. A closed enum on purpose — the internal errorCode taxonomy
     * names engines and vendors and must never reach the browser. Extend it
     * together with USER_ACTIONABLE_FAILURE_CODES in
     * apps/api/src/api-lib/pipeline-failure-code.ts.
     */
    failureCode: z.enum(["personal_email_reconnect_required"]).nullable(),
    recoveryState: pipelineRecoverySchema.nullable(),
    /**
     * Present on `waiting_for_user_input` cards: true when at least one open
     * `application_input_requests` row exists, false when all answers are saved
     * and nothing remains to ask.
     */
    hasOpenInputRequests: z.boolean().optional(),
    /**
     * PON-3868: null until an apply has been requested for the row (a saved
     * job with only a prepared pack has no submission to describe).
     */
    submission: applicationSubmissionSummarySchema.nullable(),
    /**
     * When a single job has an earlier confirmed (`submitted` or
     * `user_reported`) application row while a newer active attempt won the
     * visible card, carries the confirmed submission facts so summary totals
     * still count the role.
     */
    priorSubmission: z
      .object({
        disposition: z.enum(["submitted", "user_reported"]),
        submittedAt: isoDateTime.nullable(),
      })
      .optional(),
    /** Only a manually recorded job with no submission attempt can be reset. */
    canUndoApplied: z.boolean(),
    /**
     * Present when no status move or restore can change this row: an old
     * migration fixed its status, or the job is waiting for the person's answers.
     */
    statusLocked: z.literal(true).optional(),
    /** Monotonic per-job pipeline status revision for optimistic concurrency fencing. */
    pipelineStatusVersion: z.int().nonnegative().optional(),
    /**
     * An application was asked for: an apply was requested or is running, an
     * apply is waiting on the pack, Apply was pressed
     * (`generated_materials.applyIntent`), or Autopilot paused it before it
     * sent. A row with none of these is a plain save.
     */
    applyTriggered: z.boolean(),
    /** Apply was pressed with review on and nothing has been sent yet. */
    awaitingReview: z.boolean(),
    /** A job row Autopilot inserted (warm-up or pick) that nothing has triggered. */
    autopilotShell: z.boolean(),
    /** An Autopilot pick Review first holds for the person to send; Send all sends these. */
    heldForReview: z.boolean(),
    /** Autopilot, not the person, sent this application. */
    sentByAutopilot: z.boolean(),
    /**
     * A draft restored from a failed or canceled attempt: the card reads as an
     * unsent saved job, and an application row with an attempt is behind it.
     */
    restoredAttempt: z.boolean(),
    /** Only with `include=view`: what to show for this application, and what it permits. */
    view: applicationViewSchema.optional(),
  }),
  {
    id: "PipelineItem",
    description:
      "One pipeline board card: job + latest application + listing hydration, deduplicated per listing/URL/job.",
  },
);

/** `GET /pipeline` 200 body. */
export const pipelineResponseSchema = responseComponent(
  z.object({
    jobs: z.array(pipelineItemSchema),
    count: z.int(),
    total: z.int(),
    activeTotal: z.int(),
    closedTotal: z.int(),
    hasMore: z.boolean(),
  }),
  {
    id: "PipelineResponse",
    description:
      "Deduplicated pipeline cards capped at `limit`: active cards first, then closed ones (REJECTED, WITHDRAWN, NO_RESPONSE, ACCEPTED), each group by pipelineUpdatedAt descending, with a tenth of `limit` held for the most recently closed cards. `activeTotal` and `closedTotal` count every card, shown or not.",
  },
);

/**
 * `GET /pipeline` 500 fallback: the handler catches query failures and returns
 * an empty-but-shaped payload alongside the error message.
 */
export const pipelineErrorResponseSchema = responseComponent(
  z.object({
    error: z.string(),
    jobs: z.array(pipelineItemSchema),
    count: z.int(),
    total: z.int(),
    activeTotal: z.int(),
    closedTotal: z.int(),
    hasMore: z.boolean(),
  }),
  {
    id: "PipelineErrorResponse",
    description:
      "Pipeline query-failure fallback: error message plus an empty, correctly shaped board payload.",
  },
);

/** `GET /pipeline` query parameters (post-coercion domain). */
export const pipelineQuery = {
  limit: z
    .int()
    .min(1)
    .max(500)
    .default(200)
    .describe("Maximum cards returned (coerced from the query string)."),
  include: z
    .enum(["matchPercent", "view", "matchPercent,view", "view,matchPercent"])
    .optional()
    .describe(
      "`matchPercent` adds each card's match percent, scored against the feed. `view` adds what to show for the application and what it permits.",
    ),
  listingIds: z
    .string()
    .min(1)
    .optional()
    .describe(
      "Comma-separated corpus listing UUIDs (1-100) to scope the board lookup to matching listing-backed rows.",
    ),
};

/** Why Send all stopped before every held pick was sent, with what the single Send's next step needs. */
export const sendHeldApplicationsStopSchema = responseComponent(
  z.discriminatedUnion("reason", [
    z.object({
      reason: z.literal("monthly_limit"),
      message: z.string(),
      limit: z.int().positive(),
      resetsAt: isoDateTime,
      upgradeTier: z.literal("dreamer").nullable(),
      startProNow: z.boolean(),
    }),
    z.object({
      reason: z.enum(["onboarding_incomplete", "auto_apply_profile_incomplete"]),
      code: z.enum(["missing_onboarding_fields", "missing_profile_fields"]),
      message: z.string(),
      missingFields: z.array(z.object({ field: z.string(), label: z.string(), profilePath: z.string() })),
    }),
    z.object({
      reason: z.enum(["daily_limit", "plan_required", "applies_paused"]),
      message: z.string(),
    }),
    z.object({ reason: z.literal("try_again") }),
  ]),
  {
    id: "SendHeldApplicationsStop",
    description:
      "The refusal that stopped Send all for every pick: an application limit, a plan that does not send applications, missing profile or onboarding answers, or applications being paused, each with the single Send's message. `try_again` is a short-lived refusal such as the per-minute rate limit.",
  },
);

export const sendHeldApplicationsRequestSchema = requestComponent(
  z.strictObject({
    tryLast: z.array(uuidString).max(1000).optional()
      .describe("Application ids an earlier call refused. They are tried after every other held pick, so they cannot use up the per-call cap ahead of picks never tried."),
  }),
  { id: "SendHeldApplicationsRequest", description: "Optional ordering for Send all." },
);

/** `POST /turbo-apply/review-holds/send` 200 body. Each held pick counts in at most one field. */
export const sendHeldApplicationsResponseSchema = responseComponent(
  z.strictObject({
    sent: z.int().min(0),
    /** Held picks whose role closed; they are not sent. */
    unavailable: z.int().min(0),
    /** Held picks the send refused for a reason of their own; they stay held. */
    refusedApplicationIds: z.array(uuidString),
    /** Held picks on an application site Dreamwork can't send to; the person applies on the job page. */
    platformBlockedApplicationIds: z.array(uuidString),
    /** Other held picks still waiting: after a stop, or past the per-call cap. */
    remaining: z.int().min(0),
    stopped: sendHeldApplicationsStopSchema.nullable(),
  }),
  {
    id: "SendHeldApplicationsResponse",
    description:
      "What Send all did: each held pick went through the same send as its own Send, oldest first. A refusal of one pick is counted and passed over; a refusal that applies to every pick stops the run.",
  },
);
