export type MeetingSide = "work" | "hire";
/**
 * What a thread asks of the viewer. Present only while one of the two fields
 * is set, and only while the meeting or interview is open.
 */
export type MeetingSummary = {
  /** The latest proposal or confirmed time that is still ahead. */
  time: { state: "respond" | "waiting" | "confirmed"; startsAt: string } | null;
  /**
   * When the other side wrote last with a message or a cancellation, the time
   * they wrote. A proposal from the other side is `time.state` "respond" instead.
   */
  replyAt: string | null;
  /** What the other side wrote last, present while `replyAt` is set. */
  replyKind?: "message" | "cancel";
};
export type MeetingAction =
  | { kind: "message"; message: string }
  | { kind: "propose"; startsAt: string }
  | { kind: "confirm" | "cancel" };
export type MeetingFeedback = { recommendation: "advance" | "discuss" | "pass"; evidence: string; followUp: string };
export type MeetingEvent = {
  revision: number;
  side: MeetingSide;
  kind: MeetingAction["kind"];
  message: string | null;
  startsAt: string | null;
  createdAt: string;
};
export type MeetingHistory = {
  events: MeetingEvent[];
  feedback: (MeetingFeedback & { mine: boolean })[] | null;
};
