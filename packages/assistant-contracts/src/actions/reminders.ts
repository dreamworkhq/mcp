import { z } from "zod";
import { defineAction } from "../action.js";
import { ASSISTANT_EVENTS } from "../events.js";
import { receiptSchema } from "../receipt.js";

/** How long the receipt of a new reminder offers to take it back. */
export const REMINDER_UNDO_WINDOW_MS = 60_000;

const reminderSchema = z.object({
  id: z.string(),
  text: z.string(),
  dueAt: z.string().describe("The instant it is due, ISO-8601 UTC."),
  localDueAt: z
    .string()
    .describe('When it is due in the person\'s time zone, e.g. "Friday, Dec 11, 9:00 AM". Say this one.'),
  status: z
    .enum(["pending", "sending", "sent", "undelivered", "canceled"])
    .describe(
      "`pending` until it is due; `sending` once handed to the text channel; `sent` only after the carrier accepted the text; `undelivered` if it could not be texted after it came due; `canceled` when it will not go out.",
    ),
  condition: z.enum(["always", "unless_employer_replied"]),
  applicationId: z.string().nullable(),
  listingId: z.string().nullable(),
  createdFrom: z.enum(["sms", "site", "mcp", "telegram"]),
  canceledReason: z
    .enum(["person", "employer_replied", "text_channel_off", "missed"])
    .nullable()
    .describe(
      "Why a canceled reminder did not go out: the person canceled it, the employer replied first, texts were off when it came due, or it could not be texted within a day of its time.",
    ),
  firedAt: z.string().nullable(),
  createdAt: z.string(),
});

export const reminderActions = [
  defineAction({
    id: "set_reminder",
    kind: "data",
    sms: { mode: "allow" },
    risk: "cheap",
    title: "Set a reminder",
    description:
      "Set a reminder Dream texts the person at a time they choose: \"remind me Friday morning to follow up with G2i\", \"nudge me in 5 days if they haven't replied\", \"remind me an hour before my interview Tuesday at 2\". Work out the time yourself and pass it as `localDueAt`, a wall-clock time in THEIR time zone, `YYYY-MM-DDTHH:mm`. Resolve relative words from their local time now: on a text turn it is in your instructions; otherwise call `list_reminders` first, which returns `localNow`. \"Morning\" with no hour is 9:00, \"afternoon\" 2:00 PM, \"evening\" 6:00 PM, and \"an hour before\" a time is that time minus an hour. Confirm the time from the receipt's summary (\"Set for Friday, Dec 11, 9:00 AM\"), never from your own arithmetic. Reminders arrive in Telegram when requested there, otherwise by text, between 7 AM and 10 PM their time (one due overnight arrives at 7 AM), so it needs a connected text channel and a saved time zone; if it fails for the zone, ask which city they are in and save it with `update_sms_preferences`. For \"if they haven't replied\", pass the application's `applicationId` from `get_pipeline` and `condition: \"unless_employer_replied\"`: the reminder is skipped if the employer writes on that application first. Do NOT use it for unread recruiter mail, which is `get_unread_reminders`, and do NOT set one the person did not ask for.",
    input: z.object({
      text: z
        .string()
        .min(1)
        .max(500)
        .describe('What to remind them of, written as the text they will receive after "Reminder: ", e.g. "follow up with G2i about the platform role". Plain words only: a web address other than a dreamworkhq.com link is refused.'),
      localDueAt: z
        .string()
        .max(16)
        .describe("When, as wall-clock time in the person's own time zone: YYYY-MM-DDTHH:mm, e.g. 2026-12-11T09:00."),
      applicationId: z
        .string()
        .optional()
        .describe("The application it is about, from `get_pipeline`. Required for `unless_employer_replied`."),
      listingId: z
        .string()
        .optional()
        .describe("The role it is about, when there is no application yet."),
      condition: z
        .enum(["always", "unless_employer_replied"])
        .optional()
        .describe("`unless_employer_replied` skips the reminder if the employer writes on the application first. Defaults to `always`."),
    }),
    output: receiptSchema,
    authorization: { mode: "receipt", undoWindowMs: REMINDER_UNDO_WINDOW_MS },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: true,
      description:
        "Schedules a reminder text to the account's connected Dream text channel at a wall-clock time in the account's saved time zone (localDueAt, YYYY-MM-DDTHH:mm). Texts arrive between 7 AM and 10 PM local. Optionally linked to an application or listing; condition unless_employer_replied skips it when the employer writes on the linked application first. Requires a connected text channel and a saved time zone; at most 25 may be pending. The receipt states the resolved local time and offers undo for one minute; cancel_reminder cancels it later.",
      readOnlyHint: false,
      openWorldHint: false,
      destructiveHint: false,
    },
  }),

  defineAction({
    id: "list_reminders",
    kind: "data",
    sms: { mode: "allow" },
    risk: "read",
    title: "List reminders",
    description:
      "List the reminders the person has set with Dream, soonest first, each with its id, text, `localDueAt` in their time zone and status. `include: \"all\"` adds reminders already sent or canceled, newest first. It also returns their time zone and `localNow`, their wall-clock time now in the form `set_reminder` takes, so call it before setting a reminder when you do not know their local time. Use it for \"what reminders do I have\" and to find the id `cancel_reminder` takes. It is not recruiter mail: unread mail is `get_unread_reminders`.",
    input: z.object({
      include: z
        .enum(["pending", "all"])
        .optional()
        .describe("`pending` (default) for reminders still to come; `all` adds sent and canceled ones."),
    }),
    output: z.object({
      timeZone: z.string().nullable().describe("Their saved IANA time zone; null when none is saved."),
      localNow: z.string().nullable().describe("Their local time now, YYYY-MM-DDTHH:mm; null without a time zone."),
      reminders: z.array(reminderSchema),
    }),
    authorization: { mode: "none" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: true,
      description:
        "Returns the account's reminders (pending by default, or all including sent and canceled) with id, text, due instant, due time in the account's time zone, status, condition, linked application or listing and cancel reason, plus the saved time zone and the current local time.",
      readOnlyHint: true,
      openWorldHint: false,
    },
  }),

  defineAction({
    id: "cancel_reminder",
    kind: "data",
    sms: { mode: "allow" },
    risk: "cheap",
    title: "Cancel a reminder",
    description:
      "Cancel one reminder that has not gone out yet, by the id `list_reminders` or the `set_reminder` receipt gives. A reminder already sent or canceled is a no-op receipt that says so. To change a reminder's time or words, cancel it and set a new one.",
    input: z.object({
      reminderId: z.string().describe("Reminder id from `list_reminders` or a `set_reminder` receipt."),
    }),
    output: receiptSchema,
    authorization: { mode: "receipt" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: true,
      description:
        "Cancels one pending reminder by id so it is not texted. A reminder already sent or canceled returns a no-op receipt.",
      readOnlyHint: false,
      openWorldHint: false,
      destructiveHint: true,
    },
  }),
] as const;
