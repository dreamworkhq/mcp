import type { WarehouseUnavailable } from "./admin-warehouse.js";

/**
 * `POST /admin/logs/search`: search over every log our API and workers kept.
 * A row can hold more than ids, such as raw apply output with an applicant's
 * text, so only an admin may read it. The filters travel in the body, because a
 * request's URL is itself logged.
 */

export type LogSeverity = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

/** Times are ISO 8601 in UTC. Every filter is optional, and a row must pass each one sent. */
export type AdminLogSearchQuery = {
  from: string;
  /** Exclusive. */
  to: string;
  /** This severity and every higher one. */
  minSeverity?: LogSeverity;
  /** The start of the event name. */
  event?: string;
  /** Any part of the route. */
  route?: string;
  /** Any part of the message or of the attributes, in any letter case. */
  text?: string;
  /** A whole user id or profile id. */
  id?: string;
  /** `nextCursor` of the page before, sent with the same filters. */
  cursor?: string;
};

export type AdminLogRow = {
  id: string;
  timestamp: string;
  severity: string;
  body: string;
  event: string | null;
  service: string | null;
  route: string | null;
  userId: string | null;
  profileId: string | null;
  attributes: Record<string, unknown>;
};

export type AdminLogPage = {
  /** Newest first. */
  rows: AdminLogRow[];
  /** Null when no older row matches. */
  nextCursor: string | null;
};

export type AdminLogSearch = { status: "ready"; data: AdminLogPage } | WarehouseUnavailable;
