import { z } from "zod";
import { defineAction } from "../action.js";
import { ASSISTANT_EVENTS } from "../events.js";
import { receiptSchema } from "../receipt.js";

/**
 * `on` is sending. `off` is not sending, however it got there, with the
 * person's settings kept: the two positions of the switch on the Dashboard
 * page. `unavailable` is the plan or the rollout refusing Autopilot, which the
 * switch cannot change.
 */
export const autopilotStateSchema = z.enum(["off", "on", "unavailable"]);

export const autopilotActions = [
  defineAction({
    id: "get_autopilot_settings",
    kind: "data",
    risk: "read",
    title: "Read Autopilot settings",
    description:
      "Read the saved minimum Matches score, whether Autopilot sends the default or tailored resume, and whether it skips roles whose posted pay tops out below the person's minimum salary (`requireSalaryMinimum`, with that minimum as `salaryMinimum`, null when none is saved). When `state` is `unavailable` the account cannot use Autopilot now: give `unavailableReason`, and say any settings here are kept but not in use. This does not start applications. Cover-letter settings and the minimum salary itself are available through profile preferences.",
    input: z.object({}),
    output: z.object({
      state: autopilotStateSchema.optional(),
      unavailableReason: z.string().nullable().optional(),
      scoreFloor: z.number().nullable(),
      scoreFloorDefault: z.number(),
      resumeVariant: z.enum(["default", "tailored"]),
      requireSalaryMinimum: z.boolean(),
      salaryMinimum: z
        .object({ amount: z.number(), currency: z.string(), period: z.string() })
        .nullable(),
    }),
    authorization: { mode: "none" },
    carriesThirdPartyText: "none",
    anchor: { route: "/dashboard", target: "pipeline.section:autopilot" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "allow" },
    mcp: {
      expose: true,
      description:
        "Returns the saved minimum Matches score, the default-versus-tailored resume choice, and whether Autopilot skips roles whose posted pay tops out below the person's minimum salary, with that minimum. state is unavailable, with unavailableReason, when this account cannot use Autopilot now; the saved settings are still returned. Reading settings starts no applications.",
      readOnlyHint: true,
      openWorldHint: false,
    },
  }),
  defineAction({
    id: "update_autopilot_settings",
    kind: "data",
    risk: "consequential",
    title: "Change Autopilot settings",
    description:
      "Change the hard minimum score shown in Matches (50–97, null restores 70), use the person's default resume instead of tailoring, or turn on or off `requireSalaryMinimum`, which skips roles whose posted pay tops out below the minimum salary in profile preferences (roles with no posted pay still go). Requires an explicit instruction. Applies to waiting applications and is rechecked before submission. Does not enable, resume or start Autopilot. Applications already sent cannot be recalled; stopped applications are not automatically retried.",
    input: z
      .object({
        scoreFloor: z.number().int().min(50).max(97).nullable().optional(),
        resumeVariant: z.enum(["default", "tailored"]).optional(),
        requireSalaryMinimum: z.boolean().optional(),
      })
      .refine(
        (input) =>
          input.scoreFloor !== undefined ||
          input.resumeVariant !== undefined ||
          input.requireSalaryMinimum !== undefined,
        "Specify a setting to change",
      ),
    output: receiptSchema,
    authorization: { mode: "command", requires: ["explicit_verb"], approves: "arguments" },
    anchor: { route: "/dashboard", target: "pipeline.section:autopilot" },
    invalidates: ["autopilot"],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "confirm" },
    mcp: {
      expose: true,
      description:
        "Changes the minimum Matches score from 50 to 97, with null restoring 70, the default-versus-tailored resume choice, or whether roles whose posted pay tops out below the profile's minimum salary are skipped. Explicit consent is required. Changes apply to waiting applications and are rechecked before submission. This does not enable or resume Autopilot, recall sent applications or retry stopped applications.",
      readOnlyHint: false,
      openWorldHint: false,
      destructiveHint: true,
    },
  }),
  defineAction({
    id: "get_autopilot_status",
    kind: "data",
    risk: "read",
    title: "Read Autopilot status",
    description:
      "Read whether Dreamwork is applying on the person's behalf: the state (`on` is sending; `off` is not sending, with every setting kept; these are the two positions of the switch on the Dashboard), applications sent today and this month against those limits, the match-score floor it applies at, how many roles clear it, how many submissions are still sending, and when the next batch goes out. `dailyLimit` is today's allowance and `usualDailyLimit` is the plan's usual daily limit. On the first day Autopilot sends in a monthly window, today's allowance is a larger first-day allowance; after that day the usual daily limit applies. When the two differ, say that today is the first-day allowance and name the usual limit for the days that follow. That first day is the first day it sends in the window, not the first day of the calendar month. `unavailable` means the plan does not allow it and `unavailableReason` answers \"why isn't it working\". Read it before saying anything about what Autopilot has done and before turning it on or off. There is no last-run timestamp — narrate cadence from `nextRunAt`, which is null unless the state is `on`. `sentToday` is a count, not a list: which roles Autopilot sent, and when, are the `get_pipeline` cards with `sentByAutopilot` and their `appliedAt`. When the two disagree, name the roles the cards show rather than saying it sent nothing. Nothing here says why Autopilot passed over one role: when they ask, answer from that role's match percent against the floor, whether today's allowance is used up, `nextRunAt`, and whether the role `appliesOnEmployerSite`, and never promise Autopilot will send that role on a later run; offer to apply to it now instead.",
    input: z.object({}),
    output: z.object({
      state: autopilotStateSchema,
      sentToday: z.int(),
      /** Today's allowance: larger than `usualDailyLimit` on the first day
       *  Autopilot sends in a monthly window, equal to it after. */
      dailyLimit: z.int().nullable(),
      /** The plan's steady daily limit, whichever allowance applies today. */
      usualDailyLimit: z.int().nullable(),
      /** This month's use of the plan's monthly allowance, which Autopilot
       *  shares with one-tap Apply: both paths' sends, in-flight included.
       *  Sends from before the account's first charge that month are left out. */
      sentThisMonth: z.int(),
      monthlyLimit: z.int().nullable(),
      /** Display-percentage match floor a role must clear to be picked up. */
      scoreFloor: z.int().nullable(),
      /** Roles in the person's pool at or above that floor right now. */
      eligibleCount: z.int().nullable(),
      /** Submissions Autopilot is actively working on (queued/evaluating/applying; excludes applications parked waiting for user answers). */
      inFlightCount: z.int().nullable(),
      /** When the next batch goes out, or the monthly reset when spent.
       *  Null unless `state` is `on`: nothing runs while it is off. */
      nextRunAt: z.string().nullable(),
      unavailableReason: z.string().nullable(),
    }),
    authorization: { mode: "none" },
    carriesThirdPartyText: "none",
    anchor: { route: "/dashboard", target: "pipeline.section:autopilot" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: { mode: "allow" },
    mcp: {
      expose: true,
      description:
        "Returns Autopilot state (on or off, matching the product switch, or unavailable when the plan does not include it), daily and monthly sent counts and plan limits, match-score floor, eligible and in-flight counts and nextRunAt, which is null unless the state is on. dailyLimit is today's allowance and usualDailyLimit is the plan's usual daily limit. On the first day Autopilot sends in a monthly window, dailyLimit is a larger first-day allowance; after that day it equals usualDailyLimit. That first day is the first day it sends in the window, not the first day of the calendar month. unavailableReason explains plan restrictions. No last-run timestamp is provided.",
      readOnlyHint: true,
      openWorldHint: false,
    },
  }),

  defineAction({
    id: "set_autopilot",
    kind: "data",
    risk: "consequential",
    title: "Turn Autopilot on or off",
    description:
      'Turn Autopilot on or off. On means real applications go to real employers under the person\'s name without asking each time (unless their Apply setting is Review first, when Autopilot prepares each one and holds it for them to send; the confirmation and the receipt say which applies when the switch moves and the setting can be read), so it runs only on an explicit instruction — "turn on autopilot", "pause it", "stop applying for me" — and never as an inference from a complaint about volume. Off stops sending, except an application whose own questions the person answers afterwards, and keeps every setting (minimum match, resume choice, queue), so turning it back on needs no setup; "pause" and "stop" mean off. The state is the only thing it changes: how many go out a day is fixed by their plan and nothing in Dreamwork can move it, so answer "only send three a day" by naming the limit `get_autopilot_status` reports rather than calling this.',
    input: z.object({
      /** `paused` means `off`. It stays accepted because clients built when
       *  the two were separate states still send it. */
      state: z.enum(["on", "off", "paused"]),
    }),
    output: receiptSchema,
    authorization: { mode: "command", requires: ["explicit_verb"], approves: "sentence" },
    anchor: { route: "/dashboard", target: "pipeline.section:autopilot" },
    invalidates: ["autopilot"],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    messaging: {
      mode: "confirm",
      commandRunsWhen: { arg: "state", values: ["off", "paused"] },
    },
    mcp: {
      expose: true,
      description:
        "Sets Autopilot on or off after explicit consent. On authorizes recurring real employer submissions under the account holder's name without per-application approval, unless Review first is on in Settings, which holds each pick for the person to send. Off stops sending, except an application whose own questions the person answers afterwards, and keeps the minimum match, resume choice and queue; paused is accepted and means off. Daily and monthly limits remain determined by the plan.",
      readOnlyHint: false,
      openWorldHint: true,
      destructiveHint: true,
    },
  }),
] as const;
