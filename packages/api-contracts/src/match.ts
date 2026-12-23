/**
 * Wire types for Match, the internal two-sided hiring product built on the
 * /recruit search (`docs/MATCH.md`). A company posts a job, sees anonymous
 * people who fit, and asks them; a person who says yes is named to that
 * company only. Before a yes a candidate is as anonymous as on /recruit.
 */

import type { MeetingSummary } from "./meeting.js";
import type { RecruitCandidate, RecruitJobCard, RecruitSearchStage, RecruitSearchStatus } from "./recruit.js";

/** One kind in V1. The column exists so other kinds of work arrive as values, not tables. */
export type MatchWorkKind = "full_time";

export type MatchWorkSetting = "remote" | "hybrid" | "onsite";

export type MatchJobStatus = "draft" | "live" | "closed";

/**
 * Where a person stands with the company after it chose to meet them. The
 * company moves an ask among these (`docs/MATCH.md`).
 */
export type MatchOutcomeStage = "meeting" | "interviewing" | "offer" | "hired" | "declined";

/**
 * The person's own answer to an offer. `accepted` holds while the offer stands
 * and through `hired`; `declined` closes the ask as `declined`. A new amount,
 * or any move the company makes other than to `hired`, clears it.
 */
export type MatchOfferAnswer = "accepted" | "declined";

/**
 * Where one ask stands. `asked` waits on the person; `yes` and `no` are their
 * answer; `expired` is no answer by the deadline. After a yes the company
 * moves it to `meeting` or `passed`, and from `meeting` through the outcome
 * stages. `interested` is a person's own move on a role nobody invited them
 * to: it waits on the company, which sees everything a yes shows (name,
 * contact details, resume, shared video).
 */
export type MatchAskStatus = "asked" | "interested" | "yes" | "no" | "expired" | "passed" | MatchOutcomeStage;

/** A company's question, asked only after a yes. At most three per job. */
export type MatchQuestion = { key: string; text: string };

export type MatchCompany = {
  id: string;
  name: string;
  domain: string;
  logoUrl: string | null;
};

export type MatchHirerSession = {
  email: string;
  company: MatchCompany | null;
  /** The caller is acting as `company` for a demo: its new jobs never reach anyone. */
  demo: boolean;
  /** Staff and admins may demo as any company. */
  canDemo: boolean;
};

/** A company's domain, such as `acme.com`, for a staff demo. */
export type MatchDemoRequest = { domain: string };

export type MatchSearchProgress = {
  status: RecruitSearchStatus;
  stage: RecruitSearchStage;
  scored: number;
  poolSize: number;
  corpusSize: number | null;
};

/**
 * The ten Intro signals (`docs/MATCH.md`), in the order every
 * surface lists them. A company picks three per job; a person records one
 * five-minute situation per signal.
 */
export type MatchSignal =
  | "problem_framing"
  | "tradeoff_judgment"
  | "checking_ai_output"
  | "delegating_to_ai"
  | "calibrated_confidence"
  | "care_follow_through"
  | "learning_fast"
  | "ownership_candor"
  | "composure"
  | "collaboration";

/** One signal as both sides name it. The API holds the catalog; the web renders it from here. */
export type MatchSignalInfo = { id: MatchSignal; name: string; definition: string };

/** The published rubric for one signal: what a 1, a 3 and a 5 look like. */
export type MatchSignalRubric = MatchSignalInfo & {
  rubricVersion: string;
  anchors: { 1: string; 3: string; 5: string };
};

/** A scored signal's band. Never a number on any wire type. */
export type MatchIntroBand = "strong" | "solid" | "developing";

/** Where one recorded situation stands. `deleted` keeps only audit fields. */
export type MatchIntroStatus = "recording" | "processing" | "ready" | "failed" | "deleted";

/**
 * The five GPT-Live `session.closed` reasons. The server adds `cap` and
 * `abandoned` itself.
 */
export type MatchIntroCloseReason = "close_requested" | "expired" | "content" | "remote_hangup" | "connection_lost";

/** One quoted moment of the person's own words, with its place in the recording. */
export type MatchIntroMoment = {
  /** Stable index within the situation's current score; what `pickedMoment` names. */
  index: number;
  quote: string;
  startMs: number;
  endMs: number;
};

/** A single conversation can support several independent rubrics. */
export type MatchIntroDimension = {
  signal: MatchSignal;
  result: "scored" | "insufficient_evidence";
  band: MatchIntroBand | null;
  moments: MatchIntroMoment[];
  score: number | null;
  note: string | null;
};

/** The person's latest attempt at one signal, exactly as a company would read it plus their own controls. */
export type MatchIntroAttempt = {
  dimensions?: MatchIntroDimension[];
  situationId: string;
  attempt: number;
  status: Exclude<MatchIntroStatus, "deleted">;
  /** `insufficient_evidence` is never a band. Null until scored. */
  result: "scored" | "insufficient_evidence" | null;
  band: MatchIntroBand | null;
  /** The pulled quote a company sees, scrubbed of names, employers and contacts. */
  quote: string | null;
  pickedMoment: number | null;
  /** The supporting moments the person may pick the pulled quote from. */
  moments: MatchIntroMoment[];
  /**
   * Companies the person has said yes to may watch this whole recording and read
   * the associated evidence. Off until the person turns it on; nothing else exposes a recording.
   */
  shared: boolean;
  recordedAt: string;
  expiresAt: string;
  /** A video object exists for this situation. */
  hasVideo: boolean;
  /** Distinct companies that have played this recording. */
  companiesWatched: number;
};

export type MatchIntroSignalState = MatchSignalRubric & {
  /** Offered to a new person as their first conversation. */
  isDefault: boolean;
  /** The latest take that did not fail, else the latest failed one. Null when never recorded, or every attempt was deleted. */
  latest: MatchIntroAttempt | null;
  /** Attempts counted against the limit in the current window. */
  attemptsUsed: number;
  /** A new take can start now: attempts remain and the video host is set up. */
  canRecord: boolean;
  /** When the next attempt opens, while `canRecord` is false for the limit. */
  nextAttemptAt: string | null;
};

/** `GET /match/me/intro`: the ten signals, the defaults, and the hard cap on one situation. */
export type MatchIntro = {
  conversationSignals?: MatchSignal[];
  signals: MatchIntroSignalState[];
  defaults: MatchSignal[];
  capSeconds: number;
  /** Attempts allowed per signal in any `attemptWindowDays`. */
  attemptLimit: number;
  attemptWindowDays: number;
};

/** `POST /match/me/intro/situations`. `sdpOffer` is the browser's WebRTC offer, relayed unread. */
export type MatchIntroStartRequest = { signal: MatchSignal; sdpOffer: string };

/**
 * Bunny Stream TUS fields for a browser-direct resumable upload. The library
 * API key never leaves the API; `signature` is computed from it server-side.
 */
export type MatchIntroVideoUpload = {
  endpoint: string;
  libraryId: string;
  videoId: string;
  /** Unix seconds. */
  expiresAt: number;
  signature: string;
};

export type MatchIntroStarted = {
  situationId: string;
  sdpAnswer: string;
  capSeconds: number;
  /** Text shown on screen while the interviewer reads it, such as the AI output to check. */
  artifact: string | null;
  video: MatchIntroVideoUpload;
};

/**
 * What a browser can truthfully report: the person ended it, or the call
 * dropped on their side. The provider's other reasons reach the server over
 * the sideband.
 */
export type MatchIntroClientCloseReason = "close_requested" | "connection_lost";

export type MatchIntroCloseRequest = { reason: MatchIntroClientCloseReason };

/** `PUT /match/me/intro/situations/:id`. */
export type MatchIntroUpdateRequest = { shared?: boolean; pickedMoment?: number };

/** A short-lived signed player URL. `clip` is the pulled moment's range when one is set. */
export type MatchIntroPlayback = {
  url: string;
  expiresAt: string;
  clip: { startMs: number; endMs: number } | null;
};

/**
 * `GET /match/hire/jobs/:id/candidates/:candidateId/resume`: a ten-minute
 * signed link to the resume file of a person who said yes to this job.
 */
export type MatchResumeLink = { url: string };

/** A short-lived signed image URL. */
export type MatchIntroPoster = { url: string; expiresAt: string };

/**
 * A few silent seconds of the person at rest, cut out from their recording,
 * that the company's pages loop as a living portrait. `url` is one MP4 with
 * the colour frame stacked above its matte. `foot` is how far down the frame
 * the cutout reaches, from 0 to 1.
 */
export type MatchIntroPortrait = { url: string; foot: number };

/**
 * What a recorded, shared, current situation gives a company, before or
 * after a yes. A person who shared a situation agreed that companies matched
 * to them can watch it, so the recording plays before a yes; the person's
 * name, contacts and employers still wait for one, and before a yes every
 * quote is scrubbed of them. Playback itself is a separate, logged call.
 */
type MatchIntroRecorded = {
  /** Multiple rubric results can refer to the same shared conversation. */
  sourceSignal?: MatchSignal;
  signal: MatchSignal;
  attempt: number;
  /** Supporting moments, each a quote with its range in the full recording. */
  moments: MatchIntroMoment[];
  /** Length of the recording in seconds, from the server's clock. */
  durationSeconds: number | null;
  /** Null when the video host's image delivery is not configured or no video arrived. */
  poster: MatchIntroPoster | null;
  /** Null until a loop has been cut from the recording. It follows the poster: never sent where the poster is not. */
  portrait: MatchIntroPortrait | null;
  /** A video object exists for this situation. */
  hasVideo: boolean;
};

/**
 * One of a job's three signals for one person. `shown` and `insufficient`
 * come from the person's latest shared, unexpired, ready situation for that
 * signal; `not_recorded` means there is none. On a staff demo job a signal
 * with no shared situation may carry a sample instead, with `hasVideo` false
 * (docs/MATCH.md).
 */
export type MatchIntroFit =
  | (MatchIntroRecorded & {
      state: "shown";
      band: MatchIntroBand;
      /**
       * 0 to 10 with one decimal: the mean of the three 1-to-5 ratings,
       * mapped as `(mean - 1) * 2.5`. Null when the score has no ratings.
       */
      score: number | null;
      /**
       * The first sentence of the scorer's rationale. Before a yes it passes
       * the same check as the quote, and is null when it does not.
       */
      note: string | null;
      /** The pulled quote; null when no moment survives the before-a-yes scrub. */
      quote: string | null;
      /** The pulled moment's range in the full recording. */
      pulled: { startMs: number; endMs: number } | null;
    })
  | (MatchIntroRecorded & { state: "insufficient" })
  | { signal: MatchSignal; state: "not_recorded" };

/** The job's Intro signals and the catalog the picker renders. Null on `MatchJob` while Intro is off. */
export type MatchJobIntro = {
  /** Exactly three: the company's pick, or the default three until it changes them. */
  chosen: MatchSignal[] | null;
  catalog: MatchSignalInfo[];
};

export type MatchCandidate = RecruitCandidate & {
  /** This job's ask to the person, if one was sent. */
  ask: MatchAskStatus | null;
  /** The person used Dreamwork in the last 30 days, read when the page loads. Unknown reads as false. */
  activeThisMonth: boolean;
  /**
   * One or two lines from the person's own profile note (what they want,
   * work their resume does not list), scrubbed like the rest of the card.
   * Absent when they have none to show.
   */
  inTheirWords?: string[];
  /** One entry per signal the job chose, in the job's order. Absent while Intro is off or the job chose none. */
  introFits?: MatchIntroFit[];
  /** The person said yes to this job's ask or registered interest in the job, at any later stage too. */
  saidYes: boolean;
  /**
   * First name and last initial ("Maya R."), present when the person turned
   * on `showName` or said yes to this job. Absent otherwise; the card stays
   * anonymous.
   */
  displayName?: string;
  /** The company moved this person to its Shortlist (`docs/MATCH.md`). */
  shortlisted: boolean;
  /** The company asked this person, after their yes, to record the job's missing signals. */
  videoRequested: boolean;
  /** While `ask` is `interested`: the day the company owes this person an answer. */
  interestReplyBy?: string;
};

/**
 * The company's answer to a person who registered interest. `meet` moves them
 * to `meeting`; `pass` tells them no.
 */
export type MatchInterestDecisionRequest = { decision: "meet" | "pass" };

/**
 * Moves a person to the Shortlist. `invite` also chooses Meet on a yes, which
 * sends them the booking link; a person not asked yet is invited with an ask,
 * which the page sends separately. Without it nothing reaches the person.
 */
export type MatchShortlistRequest = { invite?: true };

/** Where the person stands after the move. */
export type MatchShortlistResponse = { shortlisted: boolean; ask: MatchAskStatus | null };

/** After a request for video, or a repeat of one. */
export type MatchVideoRequestResponse = { videoRequested: true };

/**
 * `yes` counts the people waiting on the company's Meet or Pass; `meeting`
 * those it chose to meet, at any outcome stage since.
 */
export type MatchJobCounts = {
  asked: number;
  yes: number;
  /** People who registered interest before any invitation and still wait on the company. Absent until the API rollout completes. */
  interested?: number;
  meeting: number;
  newFits: number;
  /** Everyone the job page lists from its current run. Absent while that run is still searching, and until the API rollout completes. */
  matches?: number;
};

/**
 * A job's autopilot rules: ask anyone new on the daily run scoring at least
 * `minScore` (70 to 95, a card's score times ten) who meets the job's terms,
 * at most `weeklyLimit` (1 to 10) people in any seven days.
 */
export type MatchAutopilotRules = { enabled: boolean; minScore: number; weeklyLimit: number };

/**
 * Why an enabled autopilot sends nothing today. `switched_off` is our kill
 * switch; `job_closed` a closed job; `needs_hand_asks` fewer than three asks
 * sent by hand, or a yes to one of them still waiting on Meet or Pass;
 * `yes_overdue` a yes past the company's answer-by date.
 */
export type MatchAutopilotPause = "switched_off" | "job_closed" | "needs_hand_asks" | "yes_overdue";

/** Who started an ask: the company by hand, its autopilot rules, or the person on a role they fit. */
export type MatchAskSender = "company" | "autopilot" | "candidate";

/** One ask the autopilot sent, with the score and reason the card showed. */
export type MatchAutopilotSend = {
  askId: string;
  candidateId: string;
  title: string;
  /** The card's score, out of 10. */
  score: number;
  reason: string;
  status: MatchAskStatus;
  askedAt: string;
};

export type MatchAutopilot = {
  rules: MatchAutopilotRules | null;
  /** Set only while the rules are enabled and nothing can be sent. */
  paused: MatchAutopilotPause | null;
  sent: MatchAutopilotSend[];
};

export type MatchJob = {
  id: string;
  kind: MatchWorkKind;
  status: MatchJobStatus;
  job: RecruitJobCard | null;
  jobText: string;
  /** Yearly base pay in USD; null until read from the posting or set. */
  payMin: number | null;
  payMax: number | null;
  workSetting: MatchWorkSetting | null;
  requiresUsWorkAuthorization: boolean;
  questions: MatchQuestion[];
  bookingUrl: string | null;
  notifyNewFits: boolean;
  /** Business days the company commits to answer a yes within. */
  answerByDays: number;
  /** True once the first asks went out; in V1 nothing is charged (`docs/MATCH.md`). */
  paid: boolean;
  /** True once a hirer confirmed the role is approved and budgeted (`docs/MATCH.md`). */
  budgetApproved: boolean;
  createdAt: string;
  search: MatchSearchProgress | null;
  candidates: MatchCandidate[];
  counts: MatchJobCounts;
  /** Current stage for each still reachable recipient, independent of the current search page. */
  outcomes?: {
    asOf: string;
    byStage: Record<MatchAskStatus, number>;
    expiredAfterYes?: number;
    /** Subsets of "no" who first accepted, and of those, who reached Meet. */
    withdrawn?: number;
    withdrawnAfterMeet?: number;
    medianReplyHours: number | null;
    medianDecisionHours: number | null;
  };
  /**
   * Questions asked of each candidate's agent on this job, by candidate id.
   * Null while the candidate agent is switched off.
   */
  agentQuestions: Record<string, MatchAgentExchange[]> | null;
  autopilot: MatchAutopilot;
  /** Null while Intro is switched off (`MATCH_INTERVIEW_ENABLED`). */
  introSignals: MatchJobIntro | null;
};

export type MatchJobSummary = {
  id: string;
  status: MatchJobStatus;
  job: RecruitJobCard | null;
  createdAt: string;
  counts: MatchJobCounts;
  /** Same disclosure gate as the pipeline. Absent until the API rollout completes. */
  relationships?: Array<Pick<MatchPerson, "askId" | "status" | "name" | "answeredAt"> & {
    replyBy: string | null;
    meeting?: MeetingSummary;
  }>;
};

export type MatchJobsResponse = { jobs: MatchJobSummary[] };

/** A job's text, or a public preview whose posting becomes the job (`docs/MATCH.md`). */
export type MatchCreateJobRequest = { jobText: string } | { previewId: string };

export type MatchUpdateJobRequest = {
  payMin?: number | null;
  payMax?: number | null;
  workSetting?: MatchWorkSetting | null;
  requiresUsWorkAuthorization?: boolean;
  questions?: MatchQuestion[];
  bookingUrl?: string | null;
  notifyNewFits?: boolean;
  answerByDays?: number;
  /**
   * `closed` stops new asks and new-fit runs; `live` reopens a job that was
   * closed after its first asks went out. A draft goes live only by sending asks.
   */
  status?: Exclude<MatchJobStatus, "draft">;
  /** Null clears the rules. */
  autopilot?: MatchAutopilotRules | null;
  /** Exactly three distinct signals, or null to clear. 404 while Intro is off. */
  interviewSignals?: MatchSignal[] | null;
};

/**
 * `approvedBudget` confirms the role is approved and budgeted. A job with no
 * confirmation on record refuses a send without it: 422 `budget_not_approved`.
 */
export type MatchSendAsksRequest = { candidateIds: string[]; approvedBudget?: true };

/** A person who said yes, named to this company only. */
export type MatchPerson = {
  askId: string;
  status: MatchAskStatus;
  name: string;
  email: string;
  title: string | null;
  yearsExperience: number | null;
  metro: string | null;
  reason: string;
  linkedinUrl: string | null;
  /** A signed link to the resume, valid for a short time. */
  resumeUrl: string | null;
  idChecked: boolean;
  /** The person registered interest in this job before the company invited them. */
  cameToYou: boolean;
  answers: Array<{ question: string; answer: string }>;
  answeredAt: string;
  /** Yearly base pay in USD the company offered; set at `offer` and kept through `hired` or `declined`. */
  offerBase: number | null;
  /** The person's answer to that offer, or null while they have not answered it. */
  offerAnswer: MatchOfferAnswer | null;
  /** The outcome stages the company may move this person to now; empty before Meet. */
  moves: MatchOutcomeStage[];
  /** One entry per signal the job chose. Absent while Intro is off or the job chose none. */
  introFits?: MatchIntroFit[];
  /** The id `POST /match/hire/jobs/:id/video-requests/:candidateId` takes. */
  candidateId?: string;
  /** The company already asked this person for video on this job. */
  videoRequested?: boolean;
};

export type MatchPeopleResponse = { people: MatchPerson[] };

/**
 * A count of people on the pay curve. Any count under ten is
 * `fewer_than_10`, never a number; counts of ten or more are rounded down to
 * multiples of ten, and curve steps advance only when at least ten more
 * people are reached, so neither a total nor a step difference points at a
 * small group.
 */
export type MatchCurveCount = { kind: "count"; people: number } | { kind: "fewer_than_10" };

/** Strong fits whose pay floor is at or under `pay`, at the job's other terms. */
export type MatchPayStep = { pay: number; people: MatchCurveCount };

/**
 * How many strong fits the job reaches at each pay level, from the current
 * run's scores (`docs/MATCH.md`). Counts only: no floor or
 * person is ever named.
 */
export type MatchPayCurve = {
  /** Yearly USD, $10k apart, lowest first. */
  steps: MatchPayStep[];
  /** The pay the job is held to (its top, or its lowest when that is all it states). */
  pay: number;
  /** Strong fits at the job's terms as they stand. */
  reached: MatchCurveCount;
  /**
   * The strong fits dropping each term would add at the job's pay; null when
   * the job does not set that term.
   */
  loosen: { workSetting: MatchCurveCount | null; usWorkAuthorization: MatchCurveCount | null };
};

/** `curve` is null until the job states pay and its current run finished as a pay-curve run. */
export type MatchPayCurveResponse = { curve: MatchPayCurve | null };

export type MatchPersonDecisionRequest = { decision: "meet" | "pass" };

/**
 * Moves a person the company met to another outcome stage. `from` is the
 * stage the page showed; the move lands only if the ask is still there.
 * `offer` carries the yearly base pay in USD; correcting an existing offer
 * (`from: "offer"`) also carries `expectedOfferBase`, the amount the page
 * showed, so a stale tab cannot overwrite a newer amount.
 */
export type MatchMoveStageRequest =
  | { from: MatchOutcomeStage; to: Exclude<MatchOutcomeStage, "offer"> }
  | { from: Exclude<MatchOutcomeStage, "offer">; to: "offer"; offerBase: number }
  | { from: "offer"; to: "offer"; offerBase: number; expectedOfferBase: number | null };

/** The terms a person sets once. The pay floor is never shown to a company. */
export type MatchTerms = {
  /** Private role preferences for Match retrieval. Empty keeps all relevant roles in scope. */
  targetRoles?: string[];
  workSettings: MatchWorkSetting[];
  usWorkAuthorized: boolean | null;
  /** Yearly base pay in USD. */
  payFloor: number | null;
  /** Company names as the person typed them; the API resolves them to companies. */
  blockedCompanies: string[];
  findable: boolean;
  /** Show first name and last initial to matched companies before a yes. Off by default. */
  showName: boolean;
};

/** What we read from the resume, shown back once for the person to confirm. */
export type MatchReadOut = {
  /** Suggestions from the person's search preferences and resume, not confirmed intent. */
  suggestedRoles?: string[];
  title: string | null;
  yearsExperience: number | null;
  lastEmployer: string | null;
  skills: string[];
  metro: string | null;
};

/** What companies see: the outline a card shows, with no name. */
export type MatchOutline = {
  title: string | null;
  summary: string | null;
  skills: string[];
};

/**
 * What one line of a profile note says: what the person wants next, why they
 * would move, what they will not do, or work their resume cannot list.
 */
export type MatchNoteKind = "want" | "reason" | "limit" | "work";

/** One approved line, in the third person, at most 160 characters. */
export type MatchNoteLine = { kind: MatchNoteKind; text: string };

/** The lines a person saved (at most six), and when. */
export type MatchProfileNote = { lines: MatchNoteLine[]; updatedAt: string };

/** The note as the person sees it in Match. */
export type MatchMeNote = MatchProfileNote & {
  /** Exactly what a company's card shows under "In their words"; empty when nothing would show. */
  onCard: string[];
  /** The note is old enough that the person is asked whether it is still true. */
  confirmDue: boolean;
};

/**
 * The things a person can tap as "won't do" in setup. The API holds each
 * one's chip label and note line (`engine/match/profile-note.ts`) and sends
 * them with the suggestions, so this union is the one list.
 */
export type MatchWontDoKey =
  | "relocation"
  | "on_call"
  | "agencies"
  | "crypto"
  | "travel"
  | "contract"
  | "early_stage"
  | "big_company";

/**
 * A guess read from the resume, for the person to confirm with one tap.
 * `role` becomes a `want` line; `setting` sets the work-setting term and a
 * `want` line; `pay` sets only the private pay floor, never a line.
 */
export type MatchNoteGuess =
  | { key: "role"; title: string }
  | { key: "setting"; setting: MatchWorkSetting }
  | { key: "pay"; payFloor: number };

/** `GET /match/me/note/suggestions`: guesses for what is not answered yet, and the won't-do chips. */
export type MatchNoteSuggestions = {
  guesses: MatchNoteGuess[];
  wontDo: Array<{ key: MatchWontDoKey; label: string; line: MatchNoteLine }>;
  /** The resume identity version these guesses came from, passed back on `PUT /match/me/note`. */
  profileIdentityVersion?: number;
};

/** `POST /match/me/note/distill`: the one free-text line, read into note lines. */
export type MatchDistillNoteRequest = { text: string };

/** Lines as they would be saved, and exactly what a company's card would show from them. */
export type MatchNoteDraft = { lines: MatchNoteLine[]; onCard: string[] };

/** `PUT /match/me/note` and `POST /match/me/note/preview`. */
export type MatchSaveNoteRequest = {
  lines: MatchNoteLine[];
  /**
   * Optional profile identity version from `MatchMe` or `MatchNoteSuggestions`.
   * When set, `PUT /match/me/note` and `POST /match/me/note/preview` reject
   * with 409 if the account has moved to a different resume identity.
   */
  expectedProfileIdentityVersion?: number;
};

export type MatchMe = {
  /** Eligibility before applying this person's Match preferences. */
  retrievalStatus?: "eligible" | "staff" | "disabled" | "unavailable";
  matchingActivity?: { count: number; checkedAt: string } | null;
  email: string;
  /** The person's full name, shown only to them here. Null until a resume or sign-in gives one. */
  name: string | null;
  /** The resume is read and the person can be matched. */
  resumeReady: boolean;
  /** Positive version of the current resume identity, or null when no profile exists or a reset is in progress. */
  profileIdentityVersion: number | null;
  readOut: MatchReadOut | null;
  terms: MatchTerms;
  setupCompletedAt: string | null;
  idChecked: boolean;
  outline: MatchOutline | null;
  /** The candidate agent is on (`MATCH_CANDIDATE_AGENT_ENABLED`). */
  agentEnabled: boolean;
  /** The profile note is on (`MATCH_PROFILE_CHAT_ENABLED`). */
  noteEnabled: boolean;
  /** Null when the note is off or none is saved. */
  note: MatchMeNote | null;
  /** Intro is on (`MATCH_INTERVIEW_ENABLED`). */
  introEnabled: boolean;
};

export type MatchUpdateTermsRequest = Partial<MatchTerms> & {
  /** Finish setup in the same write as consent and exclusions. */
  completeSetup?: true;
  expectedProfileIdentityVersion?: number;
};

export type MatchAsk = {
  meeting?: MeetingSummary;
  id: string;
  /** A role closure ended this invitation. A timeout carries no closure date. */
  closedAt?: string | null;
  /** A candidate reversed prior interest, distinct from an initial pass. */
  withdrawnAt?: string | null;
  status: MatchAskStatus;
  company: MatchCompany;
  job: RecruitJobCard | null;
  payMin: number | null;
  payMax: number | null;
  workSetting: MatchWorkSetting | null;
  /**
   * After a yes, the company holds this pay until this time, 60 days from
   * the yes. Null before a yes, after a pass, once the time has passed, or
   * when the ask holds no pay.
   */
  payLockedUntil: string | null;
  /**
   * Why the company asked, as one positive line to the person, written once
   * when the ask was sent. Null when it could not be written.
   */
  reason: string | null;
  /** Every question the job asks with a yes. */
  questions: MatchQuestion[];
  /**
   * The person's earlier answers to questions with the same text, keyed by
   * `MatchQuestion.key`. Shown pre-filled and editable; never sent unseen.
   */
  savedAnswers: Record<string, string>;
  answerByDays: number;
  askedAt: string;
  /** The person must answer by this time. */
  deadlineAt: string;
  /** The company must reply to a yes, or to the person's own interest, by this time. */
  companyReplyBy: string | null;
  /** Set once the company chose to meet. */
  bookingUrl: string | null;
  /** Yearly base pay in USD the company offered, once it recorded an offer. */
  offerBase: number | null;
  /** The person's answer to that offer, or null while they have not answered it. */
  offerAnswer: MatchOfferAnswer | null;
  /**
   * The job's Intro signals the person has no shared, current situation for,
   * which the ask invites them to record. Null while Intro is off.
   */
  introMissing: MatchSignal[] | null;
  /** After the yes, the company asked for a recording of `introMissing`. */
  videoRequested: boolean;
  /** The person started this themselves, by answering a role nobody invited them to. */
  startedByYou?: boolean;
};

/**
 * A live role the person fits and holds no invitation for, by the job's id.
 * Nothing is stored until they answer it.
 */
export type MatchRole = Pick<MatchAsk, "company" | "job" | "payMin" | "payMax" | "workSetting"> & {
  id: string;
  /** The posting as the company wrote it, as plain text. Null when it has none. */
  listing: string | null;
  /** The person's place among everyone the job's current run matched, and how many that is. Absent until the API rollout completes. */
  rank?: number;
  matched?: number;
  /** Up to three short points on why they fit, strongest first. Empty when the run scored none. */
  fit?: string[];
};

/** `roles` is absent until the API rollout completes. */
export type MatchAsksResponse = { asks: MatchAsk[]; roles?: MatchRole[] };

/**
 * `POST /match/me/roles/:id/answer`. `interested` shows the company the
 * person's card, name, contact details, resume and any video they share.
 * `no` hides the role from them and tells the company nothing more.
 */
export type MatchRoleAnswerRequest = { answer: "interested" | "no" };

export type MatchAnswerRequest = {
  answer: "withdraw";
  from: "interested" | "yes" | "meeting" | "interviewing" | "offer";
} | {
  answer: "accept_offer" | "decline_offer";
  /** The amount the person was shown. An offer changed since then is refused with 409 `ask_changed`. */
  offerBase: number | null;
} | {
  answer: "yes" | "no";
  /** Keyed by `MatchQuestion.key`. */
  questionAnswers?: Record<string, string>;
};

export type MatchIdCheckResponse =
  | { status: "verified" }
  | { status: "not_required" }
  | { status: "started"; url: string };

/** Where a public preview stands: `reading` fetches the posting, then the run's own stages. */
export type MatchPreviewStage = "reading" | RecruitSearchStage;

/** The anonymous card a signed-in company sees before a yes, with no vote or intro. */
export type MatchPreviewCard = Omit<RecruitCandidate, "vote" | "intro" | "home">;

export type MatchPreviewStartRequest = { url: string };

export type MatchPreviewStarted = { id: string };

/** A signed-out visitor's look at who fits a pasted job link. */
export type MatchPreview = {
  id: string;
  status: RecruitSearchStatus;
  stage: MatchPreviewStage;
  scored: number;
  poolSize: number;
  corpusSize: number | null;
  job: RecruitJobCard | null;
  /** People scored a strong fit; null until the preview completes. */
  strongCount: number | null;
  /** The best few strong fits, at most five. */
  candidates: MatchPreviewCard[];
  error: string | null;
};

/** A question the company asks of every card on a job's page, answered from each resume. */
export type MatchPoolQuestionRequest = { question: string };

/**
 * One card's answer. `line` restates only what the resume says, scrubbed like
 * the card, or is exactly "Not in their profile" with relevance 0.
 */
export type MatchPoolAnswer = { candidateId: string; relevance: number; line: string };

/** The page's cards in the order the question ranks them, most relevant first. */
export type MatchPoolQuestionResponse = { question: string; answers: MatchPoolAnswer[] };

/**
 * Where a question asked of a person's agent stands. `agent` was answered
 * from the profile. `pending` was not, and waits on the person, who answers
 * it (`answered`) or dismisses it (`dismissed`).
 */
export type MatchAgentQuestionStatus = "agent" | "pending" | "answered" | "dismissed";

/** A company's question to one anonymous candidate's agent, as the company sees it. */
export type MatchAgentExchange = {
  id: string;
  question: string;
  /**
   * The agent's answer, or "Not in their profile". Once the person answers a
   * pending question, an anonymous third-person summary of their reply,
   * scrubbed like the card.
   */
  answer: string;
  byPerson: boolean;
  askedAt: string;
};

export type MatchAgentAskRequest = { question: string };

/** A question asked of the person's agent, as the person sees it. */
export type MatchAgentQuestion = {
  id: string;
  status: MatchAgentQuestionStatus;
  company: MatchCompany;
  jobTitle: string | null;
  question: string;
  /** What the agent told the company. */
  agentAnswer: string;
  /** Anonymized summary of the person's own answer to a pending question. */
  answer: string | null;
  askedAt: string;
};

export type MatchAgentQuestionsResponse = { questions: MatchAgentQuestion[] };

export type MatchAgentAnswerRequest = { answer: string };
