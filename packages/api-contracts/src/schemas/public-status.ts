import { z } from "zod";
import { responseComponent, sharedComponent } from "../registry.js";
import { isoDateTime, uuidString } from "./common.js";

// Mirrors PUBLIC_STATUS_COMPONENTS in @jobless/shared/src/public-status.
export const publicStatusComponentKeySchema = sharedComponent(
  z.enum(["website", "api", "job-discovery", "auto-apply", "mcp"]),
  {
    id: "PublicStatusComponentKey",
    description:
      "Stable identifier for one customer-facing Dreamwork surface. Mirrors PUBLIC_STATUS_COMPONENTS in @jobless/shared.",
  },
);

export const publicProbeStatusSchema = sharedComponent(
  z.enum(["operational", "degraded", "outage"]),
  {
    id: "PublicProbeStatus",
    description: "Recorded health state from an automated probe or watchdog check.",
  },
);

export const publicComponentLiveStatusSchema = sharedComponent(
  z.enum(["operational", "degraded", "outage", "unknown"]),
  {
    id: "PublicComponentLiveStatus",
    description:
      "Current operational state of a monitored surface. unknown means recent automated telemetry is missing or stale and no confirmed incident is active.",
  },
);

export const publicComponentDayStatusSchema = sharedComponent(
  z.enum(["operational", "degraded", "outage", "no_data"]),
  {
    id: "PublicComponentDayStatus",
    description:
      "Daily rollup status for one UTC calendar day. no_data means no automated probes ran on that day.",
  },
);

export const publicIncidentSeveritySchema = sharedComponent(
  z.enum(["minor", "major", "maintenance"]),
  {
    id: "PublicIncidentSeverity",
    description: "Customer-facing impact level of a status notice.",
  },
);

export const publicIncidentStatusSchema = sharedComponent(
  z.enum(["investigating", "identified", "monitoring", "resolved"]),
  {
    id: "PublicIncidentStatus",
    description: "Lifecycle stage of a public status incident.",
  },
);

export const publicStatusDaySchema = responseComponent(
  z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    status: publicComponentDayStatusSchema,
    uptimePct: z.number().min(0).max(100).nullable(),
    totalChecks: z.int().nonnegative(),
    degradedChecks: z.int().nonnegative(),
    outageChecks: z.int().nonnegative(),
    avgLatencyMs: z.int().nonnegative().nullable(),
  }),
  {
    id: "PublicStatusDay",
    description: "One UTC day in a component's 90-day uptime history.",
  },
);

export const publicStatusLatencyPointSchema = responseComponent(
  z.object({
    at: isoDateTime,
    latencyMs: z.int().nonnegative(),
    status: publicProbeStatusSchema,
  }),
  {
    id: "PublicStatusLatencyPoint",
    description: "One recent probe latency sample from the trailing 24 hours.",
  },
);

export const publicStatusComponentSchema = responseComponent(
  z.object({
    key: publicStatusComponentKeySchema,
    name: z.string(),
    description: z.string(),
    status: publicComponentLiveStatusSchema,
    uptimePct: z.number().min(0).max(100).nullable(),
    observedDays: z.int().nonnegative(),
    latencyMs: z.int().nonnegative().nullable(),
    days: z.array(publicStatusDaySchema),
    latencySeries: z.array(publicStatusLatencyPointSchema),
  }),
  {
    id: "PublicStatusComponent",
    description:
      "Live status, 90-day daily rollup ticks, and recent latency samples for one surface.",
  },
);

export const publicStatusIncidentUpdateSchema = responseComponent(
  z.object({
    id: uuidString,
    status: publicIncidentStatusSchema,
    body: z.string(),
    createdAt: isoDateTime,
  }),
  {
    id: "PublicStatusIncidentUpdate",
    description: "One timestamped status update on a public incident.",
  },
);

export const publicStatusIncidentSchema = responseComponent(
  z.object({
    id: uuidString,
    title: z.string(),
    status: publicIncidentStatusSchema,
    severity: publicIncidentSeveritySchema,
    components: z.array(publicStatusComponentKeySchema),
    startedAt: isoDateTime,
    resolvedAt: isoDateTime.nullable(),
    updatedAt: isoDateTime,
    updates: z.array(publicStatusIncidentUpdateSchema),
  }),
  {
    id: "PublicStatusIncident",
    description: "One curated public status incident or maintenance notice.",
  },
);

export const publicStatusResponseSchema = responseComponent(
  z.object({
    overall: publicComponentLiveStatusSchema,
    checkedAt: isoDateTime,
    windowDays: z.int().positive(),
    components: z.array(publicStatusComponentSchema),
    incidents: z.array(publicStatusIncidentSchema),
  }),
  {
    id: "PublicStatusResponse",
    description:
      "Public service status snapshot covering all customer-facing Dreamwork surfaces, 90-day uptime history, trailing 24h latency, and recent public incidents.",
  },
);

export type PublicStatusComponentKey = z.infer<
  typeof publicStatusComponentKeySchema
>;
export type PublicProbeStatus = z.infer<typeof publicProbeStatusSchema>;
export type PublicComponentLiveStatus = z.infer<
  typeof publicComponentLiveStatusSchema
>;
export type PublicComponentDayStatus = z.infer<
  typeof publicComponentDayStatusSchema
>;
export type PublicIncidentSeverity = z.infer<
  typeof publicIncidentSeveritySchema
>;
export type PublicIncidentStatus = z.infer<typeof publicIncidentStatusSchema>;
export type PublicStatusDay = z.infer<typeof publicStatusDaySchema>;
export type PublicStatusLatencyPoint = z.infer<
  typeof publicStatusLatencyPointSchema
>;
export type PublicStatusComponent = z.infer<typeof publicStatusComponentSchema>;
export type PublicStatusIncidentUpdate = z.infer<
  typeof publicStatusIncidentUpdateSchema
>;
export type PublicStatusIncident = z.infer<typeof publicStatusIncidentSchema>;
export type PublicStatusResponse = z.infer<typeof publicStatusResponseSchema>;
