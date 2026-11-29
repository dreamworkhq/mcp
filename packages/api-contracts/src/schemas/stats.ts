import { z } from "zod";
import { responseComponent } from "../registry.js";

/**
 * `GET /stats` aggregates. `jobs`, `applications` and `outreach` are each a
 * single-row SQL aggregate and `escalations` is a constant, so the blocks are
 * always present.
 */

export const statsJobsSchema = responseComponent(
  z.object({
    total: z.int(),
    queued: z.int(),
    applied: z.int(),
    failed: z.int(),
    skipped: z.int(),
  }),
  {
    id: "StatsJobs",
    description: "Job counts for the user, total and by worker status.",
  },
);

export const statsApplicationsSchema = responseComponent(
  z.object({
    total: z.int(),
    applied: z.int(),
    conversing: z
      .int()
      .describe(
        "Submitted applications that received an employer reply (reply_received).",
      ),
    interview: z
      .int()
      .describe("Applications with an active (non-cancelled) interview record."),
    escalated: z
      .int()
      .describe(
        "Applications waiting on the user (waiting_for_user_input or failed needing user action).",
      ),
    failed: z.int(),
    avgFitScore: z
      .union([z.number(), z.string()])
      .nullable()
      .describe(
        "Average fit score rounded to 2 decimals. Postgres numeric may serialize as a string; null when the user has no applications.",
      ),
    successRate: z
      .int()
      .describe(
        "Submitted applications (applied + reply_received) divided by total jobs as a rounded percentage, capped at 100.",
      ),
  }),
  {
    id: "StatsApplications",
    description: "Application counts by status plus derived quality metrics.",
  },
);

export const statsEscalationsSchema = responseComponent(
  z.object({
    total: z.int(),
    pending: z.int(),
    resolved: z.int(),
  }),
  {
    id: "StatsEscalations",
    description:
      "Always zero. The key stays because released MCP clients require it.",
  },
);

export const statsOutreachSchema = responseComponent(
  z.object({
    total: z.int(),
    sent: z.int(),
    replied: z.int(),
    draft: z.int(),
  }),
  {
    id: "StatsOutreach",
    description: "Outreach counts for the user, total and by status.",
  },
);

/** `GET /stats` 200 body. */
export const statsResponseSchema = responseComponent(
  z.object({
    jobs: statsJobsSchema,
    applications: statsApplicationsSchema,
    escalations: statsEscalationsSchema,
    outreach: statsOutreachSchema,
  }),
  {
    id: "StatsResponse",
    description:
      "Aggregate pipeline stats across jobs, applications, and outreach. The escalations block is always zero.",
  },
);
