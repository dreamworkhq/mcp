import type { z } from "zod";
import type { AssistantEventName } from "./events.js";
import type { AssistantSource, MessagingSource } from "./receipt.js";

/**
 * `data` actions change records and execute on the server through the same
 * engine functions and guards the HTTP routes use. `view` actions change what
 * the user sees and execute only in an attached browser session; MCP never
 * receives one.
 */
export type ActionKind = "data" | "view";

/**
 * How much an action can cost the user if the brain is wrong, weakest first.
 * The executor's authorization ladder reads this, not the action's name.
 *
 * - `read`          — returns facts, writes nothing.
 * - `cheap`         — a write the user can undo or repeat without cost.
 * - `async`         — a write that enqueues durable work and settles later.
 * - `consequential` — a write the user cannot take back: it sends something
 *                     on their behalf, spends an allowance, or takes money.
 */
export type ActionRisk = "read" | "cheap" | "async" | "consequential";

/**
 * What the executor requires before it runs the action.
 *
 * - `none`    — run it.
 * - `receipt` — run it and write a receipt row; `undoWindowMs` declares how
 *               long the inverse action stays offered.
 * - `command` — run it only when every named requirement holds; otherwise emit
 *               `needs_input` with a confirmation token and wait for the next
 *               turn to carry `pendingConfirmation.accepted`.
 */
export type ActionAuthorization =
  | { mode: "none" }
  | { mode: "receipt"; undoWindowMs?: number }
  | {
      mode: "command";
      requires: ReadonlyArray<
        "explicit_verb" | "unambiguous_target" | "reviewed_revision"
      >;
      /**
       * What a yes covers. `sentence` when the act also follows a stored setting
       * that the shown sentence states: if the sentence would now differ, the
       * person is asked again. `documents` adds the exact resume, file and letter
       * of `applicationId` when an agent asks, because the person may not have
       * them on screen. `arguments` when the arguments say it all.
       */
      approves: "arguments" | "sentence" | "documents";
    };

/**
 * Where the presence layer points while the action runs. `target` names a
 * `data-dw-anchor` attribute in the web app; the literal `<id>` inside one is
 * replaced with the resolved object id from the action's receipt. `route` is a
 * client route template whose `:params` the browser fills from the same
 * receipt.
 */
export interface Anchor {
  route?: string;
  target: string;
}

/**
 * How long a held confirmation waits for the person's yes. The API expires the
 * token by it, and the text a connected assistant reads states it.
 */
export const CONFIRMATION_TTL_MINUTES = 30;

/**
 * React Query key prefixes the browser invalidates after the action succeeds.
 * A closed set: an action cannot invalidate a cache the dock does not know how
 * to reach.
 */
export const INVALIDATION_KEYS = [
  "me",
  "matches",
  "shortlist",
  "pipeline",
  "autopilot",
  "application-materials",
  "pack-usage",
  "application-usage",
  "relay-threads",
  "analysis",
] as const;

export type InvalidationKey = (typeof INVALIDATION_KEYS)[number];

/**
 * Why a capability is withheld from MCP.
 *
 * An enum rather than free text, so the withheld set stays comparable: "which
 * capabilities are absent only because there is no screen" is then a question
 * the data answers. A bare `expose: false` records a decision without the
 * ground for it, which a year later is indistinguishable from an oversight.
 *
 * - `needs_attached_browser` — it only means something with a live page and a
 *   person looking at it. Nothing durable changes, so a caller with no screen
 *   would hold a tool that silently does nothing.
 * - `duplicate_of_mcp_tool` — a published tool already covers the capability.
 * - `internal_step` — it composes other actions and is not a capability a
 *   caller asks for by name.
 * - `unsafe_unattended` — it must not run without a person present to see it.
 *
 * Extend the list only through review: a new value is a new class of reason to
 * keep something out of other people's agents' hands.
 */
export const MCP_HIDDEN_REASONS = [
  "needs_attached_browser",
  "duplicate_of_mcp_tool",
  "internal_step",
  "unsafe_unattended",
] as const;

export type McpHiddenReason = (typeof MCP_HIDDEN_REASONS)[number];

/**
 * Why the OpenAI distribution (`/mcp/openai`, the ChatGPT plugin directory
 * listing) leaves out a tool the default MCP catalog offers.
 *
 * - `digital_commerce` — it starts, links to, or prices a purchase of a
 *   Dreamwork plan. OpenAI's directory allows commerce for physical goods only
 *   and bars plugins from showing plans, starting subscriptions or promoting
 *   upgrades.
 */
export const OPENAI_HIDDEN_REASONS = ["digital_commerce"] as const;

export type OpenAiHiddenReason = (typeof OPENAI_HIDDEN_REASONS)[number];

/**
 * Behaviour hints carried into every generated tool definition.
 *
 * `readOnlyHint` and `openWorldHint` are mandatory. A tool that writes also
 * states `destructiveHint`: true when the call deletes, overwrites, replaces,
 * hides, cancels, spends an allowance, sends, or cannot be undone; false only
 * for a purely additive write. An undo window does not make a write
 * non-destructive. This is the ChatGPT directory's rule, and its review
 * withholds a tool whose hint drops from true to false. A read-only tool is
 * not destructive, so it leaves the flag off rather than repeating itself.
 * Clients then see `destructiveHint: false` on the wire.
 */
interface ActionMcpExposedCommon {
  expose: true;
  /** The public result shape when the in-product assistant sees additional account context. */
  outputSchema?: z.ZodObject;
  /** Factual operation description for external MCP clients, without model instructions. */
  description: string;
  openWorldHint: boolean;
  /** Present only when the OpenAI distribution leaves the tool out, with the ground for that. */
  openai?: { expose: false; reason: OpenAiHiddenReason; note?: string };
}

export type ActionMcpExposed =
  | (ActionMcpExposedCommon & {
      readOnlyHint: true;
      destructiveHint?: false;
    })
  | (ActionMcpExposedCommon & {
      readOnlyHint: false;
      destructiveHint: boolean;
    });

/**
 * A capability the MCP catalog does not offer, and the ground for that.
 *
 * The behaviour hints are absent by construction: no tool is generated, so
 * there is nothing for them to annotate. `note` carries the one line of
 * specifics the enum cannot, and `docs/CAPABILITY_MAP.md` renders both.
 */
export interface ActionMcpHidden {
  expose: false;
  reason: McpHiddenReason;
  note?: string;
}

/**
 * A discriminated union, so the compiler asks for the reason. `expose: false`
 * without one does not type-check, which is what keeps a withheld capability
 * from reaching `main` unexplained.
 */
export type ActionMcpExposure = ActionMcpExposed | ActionMcpHidden;

export const MESSAGING_CREDENTIALS = {
  sms: "session",
  telegram: "key",
} as const satisfies Record<MessagingSource, "session" | "key">;

/**
 * Private chats share one policy per action. A transport-specific control
 * declares `only` so a new channel cannot inherit another channel's writes.
 *
 * - `allow`        — runs in the chat.
 * - `session`      — a key cannot call the underlying routes, even with every scope.
 * - `confirm`      — Dream shows what will happen. It runs when the next reply says
 *                    yes and the arguments are the ones they were shown.
 *                    `commandRunsWhen` names the argument values that stop
 *                    something (pausing Autopilot) and so may run on a plain
 *                    command with `ASSISTANT_COMMAND_MODE` on; every other
 *                    call waits for the yes.
 * - `bound_target` — needs a role offered in this conversation or named
 *                    by the person and resolved in this turn.
 * - `undo_only`    — only the server can replay the inverse from a receipt.
 * - `deny`         — never offered in a chat. `reason` is the clause the
 *                    prompt and the capability map print, and `webPath` is the
 *                    dreamworkhq.com page that does it instead.
 */
export type ActionMessagingPolicy =
  | { mode: "allow"; only?: MessagingSource }
  | { mode: "session"; webPath: `/${string}` }
  | {
      mode: "confirm";
      commandRunsWhen?: { arg: string; values: readonly string[] };
    }
  | { mode: "bound_target" }
  | { mode: "undo_only" }
  | { mode: "deny"; reason: string; webPath: `/${string}` };

/** A different channel's controls must stay out of both tools and instructions. */
export function messagingPolicyFor(
  policy: ActionMessagingPolicy,
  source: MessagingSource,
): Exclude<ActionMessagingPolicy, { mode: "session" }> | null {
  if (policy.mode === "session") {
    return MESSAGING_CREDENTIALS[source] === "session"
      ? { mode: "allow" }
      : { mode: "deny", reason: "requires a signed-in session", webPath: policy.webPath };
  }
  return policy.mode === "allow" && policy.only && policy.only !== source ? null : policy;
}

/** A write that is not a command has no hold to spend, so it is never held. */
type UncommandedMessagingPolicy = Extract<ActionMessagingPolicy, { mode: "allow" | "session" | "deny" | "undo_only" }>;

/** Nothing over text satisfies a command's hold except these, so never a bare `allow`. */
type CommandMessagingPolicy = Extract<ActionMessagingPolicy, { mode: "confirm" | "bound_target" | "deny" }>;

interface ActionDefinitionFields<
  I extends z.ZodObject,
  O extends z.ZodObject,
> {
  /** snake_case, stable; also the MCP tool name. Never renamed once published. */
  id: string;
  risk: ActionRisk;
  title: string;
  /**
   * Written for a model, not for a changelog: preconditions, what the result
   * contains, and when NOT to use it. This is the entire brief the brain gets
   * about the action, so an omission here is a behaviour bug.
   */
  description: string;
  input: I;
  output: O;
  authorization: ActionAuthorization;
  /**
   * The result carries text from recruiter mail, which anyone can write. Over
   * text, a turn that has run one of these runs no write but marking mail read
   * and a held approval for the rest of that turn.
   */
  carriesThirdPartyMail?: true;
  /**
   * The result carries other text a stranger wrote: a posting, a company
   * profile or a form question, or a piece of recruiter mail in a wider read.
   * `receipt` is our own record of an act: it can quote a form question, and also
   * words Dream wrote, so a link in it is not a stranger's. Every read says
   * which, and `none` when it holds names and titles at most.
   */
  carriesThirdPartyText?: "listing" | "mail" | "receipt" | "none";
  anchor?: Anchor;
  invalidates: ReadonlyArray<InvalidationKey>;
  event: AssistantEventName;
  mcp: ActionMcpExposure;
}

/**
 * One assistant capability. This definition — not a hand-written tool list —
 * is what the site assistant, the MCP server, and the agent docs are generated
 * from.
 *
 * `input` and `output` are objects because every consumer requires one: MCP
 * tool schemas, OpenAI function parameters, and Anthropic `input_schema` are
 * all JSON Schema objects.
 *
 * A `view` action carries no `messaging` policy: it never runs over text, because
 * there is no screen to move.
 */
export type ActionDefinition<
  I extends z.ZodObject = z.ZodObject,
  O extends z.ZodObject = z.ZodObject,
> =
  | (ActionDefinitionFields<I, O> & { kind: "data"; messaging: ActionMessagingPolicy })
  | (ActionDefinitionFields<I, O> & { kind: "view"; messaging?: never });

type MessagingPolicyMatchesAuthorization<Definition> = Definition extends {
  kind: "data";
  authorization: { mode: "command" };
}
  ? { messaging: CommandMessagingPolicy }
  : Definition extends { kind: "data" }
    ? { messaging: UncommandedMessagingPolicy }
    : unknown;

type ReadDeclaresThirdPartyText<Definition> = Definition extends { kind: "data"; risk: "read" }
  ? { carriesThirdPartyMail: true } | { carriesThirdPartyText: NonNullable<ActionDefinition["carriesThirdPartyText"]> }
  : unknown;

/**
 * Identity that preserves each definition's literal types, so `ACTIONS` is a
 * tuple whose member `id`s form a union and the API and web handler maps are
 * exhaustive `Record`s the compiler can check. It also refuses a text policy
 * the authorization cannot honour (`MessagingPolicyMatchesAuthorization`), and
 * a read that does not say whether it returns a stranger's text.
 */
export function defineAction<const Definition extends ActionDefinition>(
  definition: Definition & MessagingPolicyMatchesAuthorization<Definition> & ReadDeclaresThirdPartyText<Definition>,
): Definition {
  return definition;
}

/** The server validates the same response schema that an MCP client sees. */
export function actionOutputSchema(action: ActionDefinition, source: AssistantSource) {
  return source === "mcp" && action.mcp.expose && action.mcp.outputSchema
    ? action.mcp.outputSchema
    : action.output;
}
