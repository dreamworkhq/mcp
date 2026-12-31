/** Why a read of our own event and log store gave no answer. */
export type WarehouseFailure =
  | "not_configured"
  /** The dataset or a table does not exist yet. */
  | "not_created"
  | "permission_refused"
  | "timed_out"
  | "over_byte_limit"
  /** Too many reads at once, or the daily reading limit is used up. */
  | "busy"
  | "failed";

export type WarehouseUnavailable = { status: "unavailable"; reason: WarehouseFailure };
