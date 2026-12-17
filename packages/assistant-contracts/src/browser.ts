import type { Action } from "./registry.js";

function data<Risk extends Action["risk"], Title extends string>(
  risk: Risk,
  title: Title,
) {
  return { kind: "data", risk, title } as const;
}

function view<Title extends string>(title: Title) {
  return { kind: "view", risk: "cheap", title } as const;
}

export const ACTION_CATALOG = {
  analyze_fit: data("read", "Analyze fit for a role"),
  answer_application_questions: data("consequential", "Answer the questions an application is waiting on"),
  apply: data("consequential", "Apply to a job"),
  cancel_apply: data("cheap", "Cancel an application that is still sending"),
  cancel_reminder: data("cheap", "Cancel a reminder"),
  close_application: view("Close the open application"),
  confirm_hypothesis: data("cheap", "Confirm a guess"),
  dismiss_application_questions: data("cheap", "Stop an application that is waiting on the person"),
  dismiss_match: data("cheap", "Dismiss a match"),
  draft_reply: view("Draft a reply in the composer"),
  edit_answer: data("cheap", "Edit one application answer"),
  edit_cover_letter: data("cheap", "Edit the cover letter"),
  edit_resume: data("cheap", "Edit the tailored resume"),
  find_hiring_manager: data("async", "Find who to contact for a role"),
  forget_hypothesis: data("cheap", "Forget a guess"),
  format_resume: data("cheap", "Change how part of the resume looks"),
  generate_pack: data("async", "Generate application materials"),
  get_application_documents: data("read", "Get links to one application's documents"),
  get_application_materials: data("read", "Read what one application will send"),
  get_application_questions: data("read", "Read the questions an application is waiting on"),
  get_application_readiness: data("read", "Check what applying still needs"),
  get_application_status: data("read", "Read what happened to one application"),
  get_attention_items: data("read", "Read what needs the person"),
  get_autopilot_settings: data("read", "Read Autopilot settings"),
  get_autopilot_status: data("read", "Read Autopilot status"),
  get_career_record: data("read", "Read the career record"),
  get_communication_preferences: data("read", "Read communication preferences"),
  get_company_profile: data("read", "Read a company profile"),
  get_friend_referrals: data("read", "Read the person's friend invite link and shortlists"),
  get_inbox: data("read", "Read recruiter conversations"),
  get_job: data("read", "Read one role"),
  get_market_pulse: data("read", "Read the current hiring market pulse"),
  get_pack_status: data("read", "Check whether materials are ready"),
  get_pipeline: data("read", "Read the pipeline"),
  get_preferences: data("read", "Read job preferences"),
  get_profile_details: data("read", "Read profile details"),
  get_resume_download_link: data("read", "Get a link to the person's resume"),
  get_resume_rewrite: data("read", "Read the resume rewrite"),
  get_resume_work_history: data("read", "Read how the resume's experience was understood"),
  get_task: data("read", "Read one entry in the record of what ran"),
  get_top_hiring_companies: data("read", "List the top hiring companies right now"),
  get_unread_reminders: data("read", "Check for unread recruiter mail"),
  get_updates_since: data("read", "Read what changed since a moment"),
  get_usage: data("read", "Read what the plan still allows"),
  highlight: view("Highlight something on screen"),
  import_job: data("async", "Import a job from a URL"),
  list_dismissed_matches: data("read", "List dismissed matches"),
  list_matches: data("read", "List matches"),
  list_reminders: data("read", "List reminders"),
  list_tasks: data("read", "List what the assistant has done recently"),
  mark_applied_offsite: data("cheap", "Record an application made elsewhere"),
  mark_messages_read: data("cheap", "Mark recruiter messages read"),
  message_team: data("cheap", "Pass a message to the Dreamwork team"),
  move_pipeline: data("cheap", "Move a pipeline card"),
  open: view("Open a page"),
  open_application: view("Open an application on the board"),
  open_document: view("Open a document"),
  open_match: view("Open a match card"),
  open_thread: view("Open a recruiter thread"),
  parse_preferences_text: data("cheap", "Set several preferences from one sentence"),
  prepare_applications: data("async", "Prepare applications for several roles"),
  prepare_interview: data("read", "Prepare for an interview"),
  remember_hypothesis: data("cheap", "Remember a guess about the person"),
  reopen_application_materials: data("cheap", "Reopen a failed application's materials"),
  replace_application_document: data("cheap", "Use the person's own document for one application"),
  reply_to_recruiter: data("consequential", "Reply to a recruiter"),
  restore_match: data("cheap", "Restore a dismissed match"),
  restore_material: data("cheap", "Put a document back the way it was"),
  reveal_section: view("Reveal a group of the board"),
  reword_resume_line: view("Reword one line of the resume"),
  save_application_answers: data("cheap", "Save the person's application answers"),
  save_job: data("cheap", "Save a job"),
  scroll_to: view("Scroll to something"),
  search_jobs: data("read", "Search every job"),
  set_autopilot: data("consequential", "Turn Autopilot on or off"),
  set_filters: view("Set the match filters"),
  set_reminder: data("cheap", "Set a reminder"),
  set_timezone: data("cheap", "Set the account time zone"),
  start_checkout: data("consequential", "Start checkout"),
  start_friend_shortlist: data("async", "Start a job shortlist for a friend"),
  strengthen_application: data("async", "Strengthen a whole application"),
  undo_last: data("cheap", "Undo the last thing that can be undone"),
  update_application_materials: data("cheap", "Choose what one application sends"),
  update_autopilot_settings: data("consequential", "Change Autopilot settings"),
  update_communication_preferences: data("cheap", "Change email preferences"),
  update_preferences: data("cheap", "Update job preferences"),
  update_sms_preferences: data("cheap", "Change text message preferences"),
} as const satisfies {
  readonly [A in Action as A["id"]]: Pick<A, "kind" | "risk" | "title">;
};

export const OPEN_DESTINATION_NAMES = [
  "matches",
  "browse",
  "applications",
  "messages",
  "profile",
  "billing",
  "help",
  "feedback",
  "job",
  "resume_rewriter",
] as const;

export const DESTINATION_PATHS: Readonly<
  Record<(typeof OPEN_DESTINATION_NAMES)[number], string>
> = {
  matches: "/",
  browse: "/browse",
  applications: "/dashboard",
  messages: "/messages",
  profile: "/profile",
  billing: "/billing",
  help: "/help",
  feedback: "/feedback",
  job: "/job/:listingId",
  resume_rewriter: "/resume-editor",
};

export const ASSISTANT_TASK_STATUSES = [
  "running",
  "completed",
  "queued",
  "verifying",
  "failed",
  "cancelled",
  "handoff",
  "undone",
] as const;

export type AssistantTaskStatus = (typeof ASSISTANT_TASK_STATUSES)[number];

export const UNSETTLED_TASK_STATUSES = [
  "running",
  "queued",
  "verifying",
] as const satisfies readonly AssistantTaskStatus[];

// Chip labels travel as a comma-separated URL parameter.
export const JOB_FUNCTIONS = [
  "Engineering",
  "Product",
  "Design",
  "Marketing",
  "Data Science",
  "Sales",
  "Operations",
  "Finance",
  "Legal",
  "HR",
  "Customer Success",
  "DevRel",
  "Security",
  "Research",
  "Executive",
] as const;

export const MATCH_SENIORITIES = [
  "Junior",
  "Mid-Level",
  "Senior",
  "Staff+",
  "Director+",
] as const;

export type MatchSeniority = (typeof MATCH_SENIORITIES)[number];

// Internships have their own filter, separate from Junior.
const SENIORITY_LEVELS = {
  Junior: [
    "JUNIOR",
    "ASSOCIATE",
    "ENTRY",
    "ENTRY_LEVEL",
    "EARLY_CAREER",
    "TRAINEE",
  ],
  "Mid-Level": ["MID"],
  Senior: ["SENIOR"],
  "Staff+": ["STAFF", "PRINCIPAL", "DISTINGUISHED"],
  "Director+": ["DIRECTOR", "VP", "C_SUITE", "HEAD", "EXECUTIVE", "AVP"],
} as const satisfies Record<MatchSeniority, readonly string[]>;

export function isSeniorityChip(chip: string): chip is MatchSeniority {
  return Object.hasOwn(SENIORITY_LEVELS, chip);
}

export function levelsForSeniority(chip: string): readonly string[] | undefined {
  return isSeniorityChip(chip) ? SENIORITY_LEVELS[chip] : undefined;
}

export const LISTING_INDUSTRIES = [
  "Software & Technology",
  "Financial Services",
  "Insurance",
  "Healthcare & Hospitals",
  "Pharma & Biotech",
  "Consulting & Professional Services",
  "Retail & Consumer Goods",
  "Manufacturing & Industrial",
  "Media & Entertainment",
  "Education",
  "Government & Public Sector",
  "Nonprofit & NGO",
  "Energy & Utilities",
  "Telecommunications",
  "Transportation & Logistics",
  "Real Estate & Construction",
  "Aerospace & Defense",
  "Hospitality & Travel",
  "Agriculture & Food",
  "Legal",
  "Marketing & Advertising",
  "Other",
] as const;

export type ListingIndustry = (typeof LISTING_INDUSTRIES)[number];

export function industryKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[&/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const industryByKey = new Map(
  LISTING_INDUSTRIES.map((industry) => [industryKey(industry), industry]),
);

export function canonicalListingIndustry(
  value: string | null | undefined,
): ListingIndustry | null {
  return value ? industryByKey.get(industryKey(value)) ?? null : null;
}

export const CONTINUATION_NOTE_LIMIT = 200;

/**
 * PostHog event names for the assistant, shared by the API executor and the
 * web dock so one surface cannot invent a second spelling of the other's
 * event. The API's property contracts are documented on each constant; a web
 * event's properties are typed by `AnalyticsEventProperties` in
 * apps/web/src/lib/analytics/events.ts.
 */
export const ASSISTANT_EVENTS = {
  /**
   * API. A turn began. Props: {conversation_id, utterance_id, modality, brain,
   * view, panel}. The envelope's `route` is deliberately absent: it is a
   * resolved path and carries object ids.
   *
   * `utterance_id` is the join key a conversation id cannot be. One
   * conversation holds every turn of a session, so "what did this one request
   * do" was unanswerable off these events; the id is on every server event a
   * single request produces, and it is an id, never the words.
   */
  TURN_STARTED: "assistant_turn_started",
  /**
   * API. A turn finished. Props: {conversation_id, utterance_id, modality,
   * brain, brain_started, escalated, escalation_reason, tool_calls, steps, ms,
   * brain_ms, action_ms, tokens_in, tokens_out, tokens_cached, say_chars,
   * actions, source, outcome, settled, stage, error_code, in_flight_action_id,
   * in_flight_ms}.
   * `modality` is repeated from the start event on purpose: a conversation id
   * names a conversation rather than a turn, so the two events do not join,
   * and latency by modality is the question this event exists to answer.
   *
   * `say_chars` is the LENGTH of what the brain wrote for the person and
   * `actions` the comma-joined ids it called. A spoken turn whose answer never
   * reached the room looks identical to a turn that had nothing to say unless
   * the length is recorded; the text itself is never sent anywhere.
   *
   * `brain` is the model that ANSWERED and `brain_started` the one the turn
   * opened on. They differ when `escalated`, which `escalation_reason` names.
   * That pair is the whole reason the spend is lumpy: the planner costs ten
   * times the dispatcher per token and runs more steps, and labelling an
   * escalated turn with only its finishing brain made the ratio unaskable.
   *
   * `tokens_cached` is the part of `tokens_in` the provider served from its
   * prefix cache, and it is ABSENT rather than zero when no step reported one.
   * Fresh input is `tokens_in - tokens_cached`; the dollars for the same call
   * are in `llm_usage`, which carries the count per call in
   * `context->>'cachedTokens'` and the discount in `cost_micros`.
   */
  TURN_COMPLETED: "assistant_turn_completed",
  /**
   * API. A view action was handed to the attached browser. Props:
   * {action_id, source, conversation_id, utterance_id}.
   *
   * View actions write no ledger row — the ledger records acts against
   * records, and moving a page is not one — so before this event a turn that
   * asked the screen for something left no trace on this side at all: the
   * tokens were spent, the browser was addressed, and the only evidence was a
   * step count with nothing in it. It says the dispatch happened. Whether the
   * browser landed it is the browser's own event.
   */
  VIEW_DISPATCHED: "assistant_view_dispatched",
  /**
   * API. One action succeeded. Props: {action_id, kind, risk, ms,
   * utterance_id, source}.
   */
  ACTION_COMPLETED: "assistant_action_completed",
  /**
   * API. One action failed. Props: {action_id, code, ms, reason, error_name,
   * utterance_id, source}. Alerted on.
   */
  ACTION_FAILED: "assistant_action_failed",
  /**
   * API. One action handed the person the step instead of doing it. Props:
   * {action_id, reason, destination, preserved, utterance_id, source}. It is
   * NOT an alert: a handoff is a request ending correctly. It is worth
   * counting, because a reason that spikes is a place the product is asking
   * people to do something it could do for them.
   */
  ACTION_HANDOFF: "assistant_action_handoff",
  /**
   * API. The ladder withheld a consequential action. Props: {action_id,
   * missing, utterance_id}.
   */
  CONFIRMATION_REQUESTED: "assistant_confirmation_requested",
  /** API. The held action resumed or was dropped. Props: {action_id, accepted}. */
  CONFIRMATION_ANSWERED: "assistant_confirmation_answered",
  /**
   * API. A spoken session was created. Props: {conversation_id, modality,
   * source}, where `conversation_id` is the ledger row id the minutes will be
   * finalized against. No transcript, no utterance, no caption ever.
   */
  VOICE_SESSION_STARTED: "assistant_voice_session_started",
  /**
   * API. A spoken session ended. Props: {conversation_id, modality, source,
   * seconds, reported_seconds, cost_micros, reason}. `reason` is
   * `session.closed`'s own word for why.
   *
   * `seconds` is the SERVER's billable figure, not the tab's: wall clock on
   * the open ledger row, capped at the session limit. The tab's number rides
   * beside it as `reported_seconds` and decides nothing, which is also true in
   * the ledger. The two disagreed by 31% over the first month, because a tab
   * that never posts a close sends no event at all. `cost_micros` prices the
   * seconds at the per-minute rate in `llm/pricing.ts`.
   */
  VOICE_SESSION_CLOSED: "assistant_voice_session_closed",
  /**
   * Web. The first input transcript of a voice session arrived. It exists
   * because a session that connects and never hears anything is, from this
   * server, indistinguishable from one nobody spoke into: no error is logged
   * on either. No caption, no transcript, no utterance, ever.
   */
  VOICE_FIRST_TRANSCRIPT: "assistant_voice_first_transcript",
  /** Web. The paired negative of the event above: a door that opened onto silence. */
  VOICE_NO_TRANSCRIPT: "assistant_voice_no_transcript",
  /**
   * Web. A renderer that falls back is invisible from here, the character
   * simply stops moving, so this is the only place a production still frame
   * can be counted.
   */
  LUMEN_RENDERER: "assistant_lumen_renderer",

  OPENED: "assistant_opened",
  HANDOFF_SHOWN: "assistant_handoff_shown",
  TURN_SENT: "assistant_turn_sent",
  TURN_CLIENT: "assistant_turn_client",
  TURN_STALLED: "assistant_turn_stalled",
  VOICE_STARTED: "assistant_voice_started",
  VOICE_UNAIDED_REQUEST: "assistant_voice_unaided_request",
  VOICE_RESULT_SPOKEN: "assistant_voice_result_spoken",
  RECEIPT_SHOWN: "assistant_receipt_shown",
  VIEW_SETTLED: "assistant_view_settled",
  UNDO_CLICKED: "assistant_undo_clicked",
  CONFIRMATION_SHOWN: "assistant_confirmation_shown",
  CONFIRMATION_ACCEPTED: "assistant_confirmation_accepted",
  CONFIRMATION_DECLINED: "assistant_confirmation_declined",

  // Sent by the materials station (ApplicationReviewStation), not by the assistant.
  ASSET_GENERATED: "asset_generated",
  ASSET_REFINED: "asset_refined",
} as const;
