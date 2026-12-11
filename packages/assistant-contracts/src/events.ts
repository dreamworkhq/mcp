import { ASSISTANT_EVENTS } from "./browser.js";

export { ASSISTANT_EVENTS };

export type AssistantEventName =
  (typeof ASSISTANT_EVENTS)[keyof typeof ASSISTANT_EVENTS];

export type AssistantTurnOutcome =
  | "ok"
  | "turn_timeout"
  | "step_limit"
  | "brain_error"
  | "client_aborted"
  | "internal_error"
  | "empty_reply";

export type AssistantTurnStage = "prefetch" | "brain" | "action" | "post_turn";
