import type { AssistantSource } from "./receipt.js";

/**
 * A channel's name for storage and telemetry. Comparing it with a string does
 * not compile, and turning it into a string throws.
 */
export class SourceLabel {
  readonly #source: AssistantSource;

  constructor(source: AssistantSource) {
    this.#source = source;
  }

  static sourceOf(label: SourceLabel): AssistantSource {
    return label.#source;
  }

  /** A request body and a log line store the name. */
  toJSON(): unknown {
    return this.#source;
  }

  [Symbol.toPrimitive](): never {
    throw new TypeError("A channel label is not text. Read a fact from ctx.channel, or add one to CHANNELS.");
  }
}

/**
 * What differs between the places a person reaches Dreamwork's actions from.
 * Action handlers read these facts and never the channel's name.
 */
export interface ChannelFacts {
  label: SourceLabel;
  /**
   * The request is the person's own words. When false an agent wrote them, so
   * they never prove what the person asked for or answered.
   */
  personSpeaks: boolean;
  /**
   * A Dreamwork page is open beside the conversation. It shows the role, the
   * change and the approval, and it can be moved. Without one, the words and
   * links in the answer have to carry all of that, and a request never runs an
   * act that sends or turns something on without a question first.
   */
  pageOpen: boolean;
  /** Answers go out as short chat messages, so a read keeps only what a retelling needs. */
  shortMessages: boolean;
  /** The longest approval one message can carry whole, or null when length does not matter. */
  approvalMaxChars: number | null;
  /** How long one action may keep the person waiting for work that is still running. */
  replyWaitMs: number;
  /**
   * How a result that is ready after the answer reaches the person: only when
   * somebody asks again, in a text the action arranges, or in a message sent
   * by the watcher of the recorded task.
   */
  lateResults: "on_request" | "text" | "watched_task";
  /** Reads can start together. Elsewhere each one counts against the caller's rate limit. */
  readsTogether: boolean;
  /** Where the plan prices for this account come from. Some app stores allow none, so agents get none. */
  planPrices: "usage_read" | "prompt" | "never";
  /** A free account's lifetime applications can be spent here. */
  freeApplications: boolean;
  /** The chat whose delivery settings the settings and usage reads report. */
  settingsChat: "sms" | "telegram";
  /** Where a reminder set here arrives: as a text to their number, or in this chat, which has to stay linked. */
  remindersGoTo: "text" | "this_chat";
  /** How an answer says "here" when something cannot be done in this conversation. */
  inThisChannel: string;
  /** The person can withdraw consent while a request runs, and no credential stops with it. */
  consentCanLapse: boolean;
  /** The line under a message to the Dreamwork team that says how it arrived. */
  sentBy: string;
}

/** Voice is `site`: the same account, page and rules, with speech in place of typing. */
export const CHANNELS: Record<AssistantSource, ChannelFacts> = {
  site: {
    label: new SourceLabel("site"),
    personSpeaks: true,
    pageOpen: true,
    shortMessages: false,
    approvalMaxChars: null,
    replyWaitMs: 45_000,
    lateResults: "on_request",
    readsTogether: false,
    planPrices: "usage_read",
    freeApplications: true,
    settingsChat: "sms",
    remindersGoTo: "text",
    inThisChannel: "here",
    consentCanLapse: false,
    sentBy: "Sent through Dream on the web.",
  },
  mcp: {
    label: new SourceLabel("mcp"),
    personSpeaks: false,
    pageOpen: false,
    shortMessages: false,
    approvalMaxChars: null,
    replyWaitMs: 45_000,
    lateResults: "on_request",
    readsTogether: false,
    planPrices: "never",
    freeApplications: true,
    settingsChat: "sms",
    remindersGoTo: "text",
    inThisChannel: "here",
    consentCanLapse: false,
    sentBy: "Sent by an agent acting for them, over MCP. The words may be the agent's.",
  },
  sms: {
    label: new SourceLabel("sms"),
    personSpeaks: true,
    pageOpen: false,
    shortMessages: true,
    approvalMaxChars: 1_200,
    replyWaitMs: 20_000,
    lateResults: "text",
    readsTogether: true,
    planPrices: "prompt",
    freeApplications: false,
    settingsChat: "sms",
    remindersGoTo: "text",
    inThisChannel: "over text",
    consentCanLapse: true,
    sentBy: "Sent by text to Dream.",
  },
  telegram: {
    label: new SourceLabel("telegram"),
    personSpeaks: true,
    pageOpen: false,
    shortMessages: true,
    approvalMaxChars: null,
    replyWaitMs: 20_000,
    lateResults: "watched_task",
    readsTogether: true,
    planPrices: "prompt",
    freeApplications: false,
    settingsChat: "telegram",
    remindersGoTo: "this_chat",
    inThisChannel: "in this chat",
    consentCanLapse: false,
    sentBy: "Sent to Dream in Telegram.",
  },
};

/** What every channel answers when a person asks about a role its employer closed. */
export const POSTING_CLOSED_MESSAGE = "That posting has closed.";

/** For storage and telemetry. An action handler never calls it (`pnpm check:import-boundaries`). */
export function sourceOf(label: SourceLabel | AssistantSource): AssistantSource {
  return typeof label === "string" ? label : SourceLabel.sourceOf(label);
}
