import { z } from "zod";

/**
 * `GET /admin/proxy-egress` and `DELETE /admin/proxy-egress/sticky/:host`:
 * wire contracts for the `/admin/proxy` egress & sticky-proxy dashboard.
 */

export const proxyEscalationReasonSchema = z.enum([
  "challenge",
  "block",
  "load_error",
  "timeout",
  "thin_page",
  "empty_crawl",
]);

export const proxyEgressRouteSchema = z.enum([
  "direct",
  "residential_always",
  "residential_sticky",
  "residential_escalated",
  "residential_probe",
]);

export const proxyEgressLaneSchema = z.enum([
  "render",
  "crawl-servo",
  "form-harvest",
  "other",
]);

export const proxyEgressWindowHoursSchema = z.union([
  z.literal(24),
  z.literal(168),
  z.literal(720),
]);

export const proxyEgressBucketHoursSchema = z.union([
  z.literal(1),
  z.literal(6),
  z.literal(24),
]);

export const proxyEgressSummarySchema = z.object({
  totalRequests: z.number().int().nonnegative(),
  directRequests: z.number().int().nonnegative(),
  residentialRequests: z.number().int().nonnegative(),
  residentialAlwaysRequests: z.number().int().nonnegative(),
  residentialStickyRequests: z.number().int().nonnegative(),
  residentialEscalatedRequests: z.number().int().nonnegative(),
  residentialProbeRequests: z.number().int().nonnegative(),
  blockedRequests: z.number().int().nonnegative(),
  errorCount: z.number().int().nonnegative(),
  directSharePct: z.number().nullable(),
  activeStickyHostCount: z.number().int().nonnegative(),
});

export const proxyEgressTimeBucketSchema = z.object({
  bucketStart: z.string(),
  direct: z.number().int().nonnegative(),
  residentialAlways: z.number().int().nonnegative(),
  residentialSticky: z.number().int().nonnegative(),
  residentialEscalated: z.number().int().nonnegative(),
  residentialProbe: z.number().int().nonnegative(),
  errorCount: z.number().int().nonnegative(),
});

export const proxyEgressLaneRowSchema = z.object({
  lane: proxyEgressLaneSchema,
  totalRequests: z.number().int().nonnegative(),
  directRequests: z.number().int().nonnegative(),
  residentialRequests: z.number().int().nonnegative(),
  escalatedRequests: z.number().int().nonnegative(),
  errorCount: z.number().int().nonnegative(),
  directSharePct: z.number().nullable(),
});

export const proxyEgressTopBurnerHostSchema = z.object({
  host: z.string(),
  residentialRequests: z.number().int().nonnegative(),
  residentialAlways: z.number().int().nonnegative(),
  residentialSticky: z.number().int().nonnegative(),
  residentialEscalated: z.number().int().nonnegative(),
  residentialProbe: z.number().int().nonnegative(),
  directRequests: z.number().int().nonnegative(),
  errorCount: z.number().int().nonnegative(),
  lanes: z.array(proxyEgressLaneSchema),
});

export const proxyEgressEscalatedHostSchema = z.object({
  host: z.string(),
  blockedRequests: z.number().int().nonnegative(),
  escalatedRequests: z.number().int().nonnegative(),
  stickyRequests: z.number().int().nonnegative(),
  primaryReason: proxyEscalationReasonSchema,
  directRequests: z.number().int().nonnegative(),
  errorCount: z.number().int().nonnegative(),
  isSticky: z.boolean(),
  stickyExpiresAt: z.string().nullable(),
});

export const proxyEgressStickyHostSchema = z.object({
  host: z.string(),
  lane: proxyEgressLaneSchema,
  reason: proxyEscalationReasonSchema,
  escalationCount: z.number().int().nonnegative(),
  stickyRequests: z.number().int().nonnegative(),
  escalatedAt: z.string(),
  lastActivityAt: z.string(),
  expiresAt: z.string(),
});

export const adminProxyEgressResponseSchema = z.object({
  generatedAt: z.string(),
  windowHours: proxyEgressWindowHoursSchema,
  bucketHours: proxyEgressBucketHoursSchema,
  summary: proxyEgressSummarySchema,
  timeseries: z.array(proxyEgressTimeBucketSchema),
  lanes: z.array(proxyEgressLaneRowSchema),
  topBurners: z.array(proxyEgressTopBurnerHostSchema),
  topEscalated: z.array(proxyEgressEscalatedHostSchema),
  activeStickyHosts: z.array(proxyEgressStickyHostSchema),
});

export const adminClearStickyProxyHostResponseSchema = z.object({
  host: z.string(),
  cleared: z.boolean(),
});

export type ProxyEscalationReasonContract = z.infer<typeof proxyEscalationReasonSchema>;
export type ProxyEgressRouteContract = z.infer<typeof proxyEgressRouteSchema>;
export type ProxyEgressLaneContract = z.infer<typeof proxyEgressLaneSchema>;
export type ProxyEgressWindowHoursContract = z.infer<typeof proxyEgressWindowHoursSchema>;
export type ProxyEgressSummary = z.infer<typeof proxyEgressSummarySchema>;
export type ProxyEgressTimeBucket = z.infer<typeof proxyEgressTimeBucketSchema>;
export type ProxyEgressLaneRow = z.infer<typeof proxyEgressLaneRowSchema>;
export type ProxyEgressTopBurnerHost = z.infer<typeof proxyEgressTopBurnerHostSchema>;
export type ProxyEgressEscalatedHost = z.infer<typeof proxyEgressEscalatedHostSchema>;
export type ProxyEgressStickyHost = z.infer<typeof proxyEgressStickyHostSchema>;
export type AdminProxyEgressResponse = z.infer<typeof adminProxyEgressResponseSchema>;
export type AdminClearStickyProxyHostResponse = z.infer<
  typeof adminClearStickyProxyHostResponseSchema
>;
