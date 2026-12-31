import type { WarehouseUnavailable } from "./admin-warehouse.js";

/**
 * `GET /admin/mcp-usage`: who calls Dreamwork through MCP, and how often a
 * call is refused or fails. Days are UTC. Staff read it, so it carries counts
 * and no ids. A client names itself.
 */

export type McpUsagePeriodDays = 7 | 30 | 90;

type RequestCounts = {
  requests: number;
  /** Requests that sent a sign-in. Public routes do not check it. */
  signInRequests: number;
  /** Requests answered with HTTP 400 to 499, such as a used-up allowance. */
  refused: number;
  /** Requests answered with HTTP 500 or higher. */
  serverErrors: number;
};

type CallerCounts = RequestCounts & {
  /** Signed-in people and local installs. */
  callers: number;
  /** Callers of the hosted server that sent no sign-in. A minimum: guests at one address count as one. */
  hostedGuests: number;
};

export type McpUsageDay = CallerCounts & {
  day: string;
  /** Installs that sent no sign-in. One install keeps its id across days. */
  localGuests: number;
};

export type McpUsageRank = Omit<CallerCounts, "signInRequests"> & {
  /** Null for requests that sent none. */
  name: string | null;
};

export type AdminMcpUsageData = {
  readAt: string;
  since: string;
  /** Null when the period has no request. After `since`, the store began partway through it. */
  firstDay: string | null;
  totals: CallerCounts;
  /** Requests in no caller count: a hosted call to a public route sends a sign-in nobody checks, or no id. */
  unidentifiedRequests: number;
  /** Oldest first. A day the store holds no request for is absent, never zero. */
  days: McpUsageDay[];
  /** Most requests first. Names past the first 200 count in `totals` only. */
  clients: McpUsageRank[];
  routes: McpUsageRank[];
};

export type AdminMcpUsage = { status: "ready"; data: AdminMcpUsageData } | WarehouseUnavailable;
