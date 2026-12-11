import { z } from "zod";
import { responseComponent } from "../registry.js";
import { isoDateTime, uuidString } from "./common.js";

/**
 * Everything that needs the person, most urgent first. The rank is fixed per
 * kind; the response lists the items that apply, sorted by it.
 */
export const ATTENTION_ITEM_KINDS = [
  "payment_failed",
  "autopilot_setup_required",
  "answers_waiting",
  "inbox_disconnected",
  "plan_ended",
] as const;

export const answersWaitingFirstSchema = z.object({
  /** The job id the dashboard's `?app=` parameter opens. */
  jobId: uuidString,
  /** The exact waiting application id for `?appId=` when a job has sibling waits. */
  applicationId: uuidString,
  company: z.string(),
  title: z.string(),
  /** How many of its questions are still open. */
  questions: z.number().int().positive(),
});

export const attentionItemSchema = responseComponent(
  z.discriminatedUnion("kind", [
    z.object({
      kind: z.literal("payment_failed"),
      rank: z.literal(1),
      action: z.literal("billing_portal"),
    }),
    z.object({
      kind: z.literal("autopilot_setup_required"),
      rank: z.literal(2),
      action: z.literal("onboarding"),
    }),
    z.object({
      kind: z.literal("answers_waiting"),
      rank: z.literal(3),
      action: z.literal("answer_questions"),
      /** How many applications wait on the person's answers. */
      count: z.number().int().positive(),
      /** The wait that expires soonest. */
      first: answersWaitingFirstSchema,
      /** Up to three company names, soonest expiry first. */
      companies: z.array(z.string()).min(1).max(3),
      /** When the newest open question was asked; a new park moves it. */
      since: isoDateTime,
    }),
    z.object({
      kind: z.literal("inbox_disconnected"),
      rank: z.literal(4),
      href: z.literal("/profile#personal-email"),
      /** When sending moved back to the Dreamwork inbox. */
      since: isoDateTime,
    }),
    z.object({
      kind: z.literal("plan_ended"),
      rank: z.literal(5),
      href: z.literal("/billing"),
      /** When the ended plan's access ran out, null when unknown. */
      paidThrough: isoDateTime.nullable(),
    }),
  ]),
  {
    id: "AttentionItem",
    description:
      "One thing that needs the person. `payment_failed`: a linked subscription's payment failed and Autopilot has paused. `autopilot_setup_required`: Autopilot is on but the profile is missing details a send needs. `answers_waiting`: applications held for answers only the person can give. `inbox_disconnected`: the connected personal email stopped working, so applications now send from the Dreamwork inbox. `plan_ended`: a paid plan ended. Acting on it: `billing_portal` opens the Stripe billing portal, `onboarding` opens the profile setup wizard, `answer_questions` opens the waiting application's questions, and `href` is the product page that fixes it.",
  },
);

export const attentionResponseSchema = responseComponent(
  z.object({
    /** At most one item per kind, sorted by `rank`. */
    items: z.array(attentionItemSchema).max(ATTENTION_ITEM_KINDS.length),
  }),
  {
    id: "AttentionResponse",
    description:
      "Action items for header notifications, most urgent first. The list is empty when nothing needs attention.",
  },
);
