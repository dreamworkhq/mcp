import type { ActionId } from "@jobless/assistant-contracts";

export type DirectToolReason =
  | "works_without_account"
  | "about_the_connector"
  | "no_shared_action"
  | "different_result";

export interface DirectTool {
  /** What it calls, as the agent docs print it. */
  calls: string;
  reason: DirectToolReason;
  /** What a person or their agent would lose, or gain, on the shared action. */
  note: string;
  /** The action for the nearest act. A rule changed there may be owed here. */
  closestAction?: ActionId;
  /** Set when one distribution alone registers it. */
  only?: "muse";
}

/**
 * Every tool `mcp.ts` registers without going through
 * `POST /assistant/actions/:id`, and why. A shared action's rules (closed
 * roles, confirmations, receipts, undo) do not reach these.
 */
export const DIRECT_TOOLS = {
  add_contact: {
    calls: "POST /contacts",
    reason: "no_shared_action",
    note: "No action saves a contact.",
  },
  add_jobs: {
    calls: "POST /jobs",
    reason: "different_result",
    note: "Saves a role from a title and company the agent supplies. The action needs a link and reads the posting itself.",
    closestAction: "import_job",
  },
  browse_listings: {
    calls: "GET /listings",
    reason: "works_without_account",
    note: "Returns whole listings with a cursor. The action returns a short list for a conversation.",
    closestAction: "search_jobs",
  },
  generate_outreach: {
    calls: "POST /outreach/generate",
    reason: "no_shared_action",
    note: "No action drafts a note to a saved contact.",
  },
  generate_resume: {
    calls: "POST /applications/:id/resume",
    reason: "different_result",
    note: "Answers with the finished resume. The action queues a full set of materials.",
    closestAction: "generate_pack",
  },
  get_application_materials: {
    calls: "GET /applications/:id/pack",
    reason: "different_result",
    note: "Returns the document bodies, which the action withholds.",
    closestAction: "get_application_materials",
  },
  get_generated_resumes: {
    calls: "GET /applications/:id/resumes",
    reason: "different_result",
    note: "Returns resume contents. The action returns download links.",
    closestAction: "get_application_documents",
  },
  get_listing: {
    calls: "GET /listings/:id",
    reason: "works_without_account",
    note: "Returns the public listing. The action adds what the account knows about the role.",
    closestAction: "get_job",
  },
  get_market_pulse: {
    calls: "GET /research/index + GET /research/layoffs",
    reason: "works_without_account",
    note: "Same figures as the action, from the same shared builder.",
    closestAction: "get_market_pulse",
  },
  get_platform_context: {
    calls: "MCP context",
    reason: "about_the_connector",
    note: "Fixed text that introduces Dreamwork to an agent.",
  },
  get_profile: {
    calls: "GET /profile",
    reason: "different_result",
    note: "Returns the resume text, job preferences and the version an edit quotes. The action returns contact details and application answers, and no resume text.",
    closestAction: "get_profile_details",
  },
  get_resume_version: {
    calls: "GET /profile/resume-version",
    reason: "about_the_connector",
    note: "Lets a connection that cannot read the profile replace the main resume safely.",
    only: "muse",
  },
  get_stats: {
    calls: "GET /stats",
    reason: "different_result",
    note: "Counts jobs, applications and outreach. The action counts the roles on the pipeline board, so the totals can differ.",
    closestAction: "get_pipeline",
  },
  get_top_hiring_companies: {
    calls: "GET /research/index",
    reason: "works_without_account",
    note: "Same ranking as the action, from the same shared builder.",
    closestAction: "get_top_hiring_companies",
  },
  get_upgrade_link: {
    calls: "GET /public/billing/upgrade-link",
    reason: "works_without_account",
    note: "Returns a link that asks for sign-in first. The action returns a checkout link for the signed-in account, after a yes.",
    closestAction: "start_checkout",
  },
  list_contacts: {
    calls: "GET /contacts",
    reason: "no_shared_action",
    note: "No action reads saved contacts.",
  },
  list_interviews: {
    calls: "GET /interviews",
    reason: "no_shared_action",
    note: "No action lists interviews across every role.",
  },
  reopen_application_materials: {
    calls: "POST /applications/:id/materials/reopen",
    reason: "different_result",
    note: "Answers with the reopened materials. The action answers with a receipt.",
    closestAction: "reopen_application_materials",
  },
  submit_feedback: {
    calls: "POST /public/mcp/feedback",
    reason: "about_the_connector",
    note: "Reports a problem with a tool. The action sends the person's own message to support.",
    closestAction: "message_team",
  },
  update_application_materials: {
    calls: "PATCH /applications/:id/materials",
    reason: "different_result",
    note: "Takes and returns the document bodies, which the action withholds.",
    closestAction: "update_application_materials",
  },
  update_profile: {
    calls: "PUT /profile",
    reason: "different_result",
    note: "Changes name, email, phone, writing tone and document settings in one save. The shared actions split these between two calls and take neither email nor tone.",
    closestAction: "save_application_answers",
  },
  upload_resume: {
    calls: "POST /profile/resume",
    reason: "no_shared_action",
    note: "No action replaces the main resume.",
  },
} as const satisfies Record<string, DirectTool>;

export type DirectToolName = keyof typeof DIRECT_TOOLS;
