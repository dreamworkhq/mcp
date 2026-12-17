import { z } from "zod";
import { responseComponent, sharedComponent } from "../registry.js";
import { isoDateTime, uuidString } from "./common.js";
import {
  applicationSubmissionSummarySchema,
  submissionStatusSchema,
} from "./pipeline.js";

/**
 * The closed vocabulary of timeline facts. Each member names a row that
 * exists, not an interpretation of one: `submitted` comes from the application
 * status vocabulary, `employer_confirmed` from `employer_confirmed_at`, and
 * the three mail kinds from a user-facing `inbound_emails` classification.
 * Adding a member means naming the row it reads.
 */
export const applicationTimelineEventKindSchema = sharedComponent(
  z.enum([
    "apply_requested",
    "submitted",
    "manual_confirmed",
    "employer_confirmed",
    "ats_confirmation",
    "recruiter_reply",
    "rejection",
    "interview_detected",
    "interview_marked",
    "failed",
    "cancelled",
  ]),
  {
    id: "ApplicationTimelineEventKind",
    description:
      "What happened. Every member is backed by a stored row or column; none is inferred from another event.",
  },
);

/** Which table the event was read from, so a caller can audit the claim. */
export const applicationTimelineEventSourceSchema = sharedComponent(
  z.enum([
    "application",
    "inbound_email",
    "interview",
    "pipeline",
  ]),
  {
    id: "ApplicationTimelineEventSource",
    description:
      "The record that produced the event: the applications row, a user-facing inbound email, the interview row, or the pipeline projection.",
  },
);

export const applicationTimelineEventSchema = responseComponent(
  z.object({
    at: isoDateTime,
    kind: applicationTimelineEventKindSchema,
    source: applicationTimelineEventSourceSchema,
    /** One sentence of user-facing copy. Never quotes employer prose. */
    summary: z.string(),
    /**
     * Plain-text preview of an employer email, at most 200 characters. Never
     * HTML and never a full body; omitted entirely when there is nothing safe
     * to show.
     */
    detail: z.string().max(200).optional(),
  }),
  {
    id: "ApplicationTimelineEvent",
    description:
      "One dated fact about an application. Events are sorted by `at` ascending.",
  },
);

/**
 * What the read could see. A status answer that omits its coverage invites the
 * reader to treat silence as "nothing happened"; these two fields say how far
 * the inspection reached and which mailboxes it reached into.
 */
export const applicationTimelineCoverageSchema = responseComponent(
  z.object({
    /** The instant this answer was computed; relay mail is current to here. */
    relayInspectedThrough: isoDateTime,
    personalInboxConnected: z.boolean(),
    sources: z.array(z.enum(["relay", "personal_inbox"])),
  }),
  {
    id: "ApplicationTimelineCoverage",
    description:
      "How far the timeline read could see: the instant relay mail was inspected through, and whether a personal inbox is connected.",
  },
);

/**
 * The canonical recovery projection (`deriveApplicationRecoveryState`), the
 * same object `GET /pipeline` carries on each card.
 */
export const applicationRecoveryProjectionSchema = responseComponent(
  z.object({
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
    actions: z.array(z.string()),
    nonterminal: z.boolean(),
    label: z.string(),
  }),
  {
    id: "ApplicationRecoveryProjection",
    description:
      "PON-3609 recovery state, actions, terminality and label for one application.",
  },
);

/**
 * What the engine entered on the employer's form, for the attempt the
 * outcome ledger proved sent. Each item is one employer question and its
 * final displayed value; `omitted` is `restricted` when the value is
 * withheld by the restricted-data policy (the question is still listed).
 */
export const applicationSubmittedAnswerCaptureSchema = responseComponent(
  z.object({
    attemptId: z.string(),
    capturedAt: isoDateTime,
    coverLetterDelivered: z.boolean().nullable(),
    /** False when the form lacked any cover-letter control; null on captures that predate the key. */
    coverLetterFieldSeen: z.boolean().nullable(),
    items: z.array(
      z.object({
        // Stable field identity within the form — the same `id` the
        // ApplicationSubmittedAnswer record uses (the engine's field id).
        id: z.string(),
        order: z.int(),
        label: z.string(),
        kind: z.enum(["text", "choice", "multi_choice", "boolean", "file", "other"]),
        value: z.string().nullable(),
        values: z.array(z.string()).nullable(),
        omitted: z.enum(["restricted"]).nullable(),
        basis: z.enum(["stated", "resume", "derived", "estimate", "decline", "pack"]).nullable(),
        source: z.string().nullable(),
      }),
    ),
  }),
  {
    id: "ApplicationSubmittedAnswerCapture",
    description:
      "The screening answers the proven attempt sent: what Dreamwork entered on the employer's form.",
  },
);

/**
 * The earlier application a prior-submission stop matched. Present only when
 * the attempt was stopped because an application to the same role already
 * went in; nothing new was sent to the employer.
 */
const applicationPriorSubmissionSchema = responseComponent(
  z.object({
    /** The earlier application, when the stop recorded which one. */
    applicationId: uuidString.nullable(),
    /** When the earlier application was sent, when that is on record. Never estimated. */
    submittedAt: isoDateTime.nullable(),
  }),
  {
    id: "ApplicationPriorSubmission",
    description:
      "The earlier application to the same role that stopped this attempt as a duplicate.",
  },
);

export const applicationTimelineResponseSchema = responseComponent(
  z.object({
    applicationId: uuidString,
    jobId: uuidString,
    title: z.string(),
    company: z.string(),
    /**
     * Display status, not the raw column: a `failed` row carrying a
     * user-cancellation marker reads `canceled`, the same remap
     * `deriveDisplaySubmissionStatus` applies on the pipeline board. Reusing
     * `SubmissionStatus` is what keeps the two surfaces from drifting into two
     * spellings of the same state.
     */
    status: submissionStatusSchema,
    /** True only for a status in POST_SUBMISSION_STATUSES. Never inferred from mail. */
    submitted: z.boolean(),
    /** True only when `employer_confirmed_at` is set. Never inferred from status. */
    received: z.boolean(),
    events: z.array(applicationTimelineEventSchema),
    coverage: applicationTimelineCoverageSchema,
    recoveryState: applicationRecoveryProjectionSchema.nullable(),
    /**
     * What the proven attempt entered on the employer's form, so a person
     * can see why a screening decision went the way it did. Null when the
     * application was not submitted, the attempt is unproven, or no
     * capture exists — all honest states, never errors.
     */
    submittedAnswers: applicationSubmittedAnswerCaptureSchema.nullable(),
    /**
     * The same submission summary `GET /pipeline` carries on the card. Its
     * `unknown` and `unconfirmed` dispositions mean the employer may already
     * have the application, whatever `status` reads. Null for a row nothing
     * has tried to send.
     */
    submission: applicationSubmissionSummarySchema.nullable(),
    /** Set when this attempt was stopped because an earlier application to the role already went in. */
    priorSubmission: applicationPriorSubmissionSchema.nullable(),
    /** Background import state of the underlying job row (`pending` | `ready` | `failed` | null). */
    importStatus: z.enum(["pending", "ready", "failed"]).nullable(),
    /** Machine-readable reason when `importStatus` is `failed`, or null otherwise. */
    importFailureReason: z.string().nullable(),
  }),
  {
    id: "ApplicationTimelineResponse",
    description:
      "`GET /applications/:id/timeline` 200 body: one truthful status read for a single application, with its coverage.",
  },
);
