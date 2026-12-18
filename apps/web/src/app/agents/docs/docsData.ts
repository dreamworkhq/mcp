export type DocPage = {
  slug: string;
  label: string;
  group: "Start" | "Core surface" | "Automation" | "Reference";
  title: string;
  eyebrow: string;
  summary: string;
};

export type EndpointStatus = "stable" | "beta" | "stabilizing";

export type EndpointMethod =
  "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "TOOL";

export type Endpoint = {
  method: EndpointMethod;
  path: string;
  description: string;
  status: EndpointStatus;
};

export type EndpointGroup = {
  id: string;
  title: string;
  blurb: string;
  endpoints: Endpoint[];
};

export type McpTool = {
  name: string;
  purpose: string;
  calls: string;
};

export const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_ORIGIN?.trim().replace(/\/$/, "") ||
  "https://www.dreamworkhq.com";

export const DOCS_BASE_PATH = "/agents/docs";

export const DOC_PAGES: DocPage[] = [
  {
    slug: "overview",
    label: "Overview",
    group: "Start",
    title: "Agent docs",
    eyebrow: "Start",
    summary:
      "Set up Dreamwork in Claude Code, Cursor or Claude and apply to jobs from your own agent.",
  },
  {
    slug: "quickstart",
    label: "Quickstart",
    group: "Start",
    title: "Quickstart",
    eyebrow: "Start",
    summary:
      "Add the MCP package to your agent, then add a key when it should tailor, apply, and track.",
  },
  {
    slug: "authentication",
    label: "Authentication",
    group: "Start",
    title: "Authentication",
    eyebrow: "Start",
    summary:
      "Keys represent a single candidate, carry the scopes they were given, and inherit that candidate's limits, access tier, and feature flags.",
  },
  {
    slug: "mcp",
    label: "MCP server",
    group: "Automation",
    title: "MCP server",
    eyebrow: "Automation",
    summary:
      "Use Dreamwork through MCP tools backed by the same authenticated service as the web app.",
  },
  {
    slug: "http-endpoints",
    label: "HTTP endpoints",
    group: "Core surface",
    title: "HTTP endpoints",
    eyebrow: "Core surface",
    summary:
      "The current route surface for listings, profiles, pipeline jobs, application packs, and workflow triggers.",
  },
  {
    slug: "profiles",
    label: "Profiles",
    group: "Core surface",
    title: "Profiles",
    eyebrow: "Core surface",
    summary:
      "Candidate identity, resume readiness, preferences, and profile analysis exposed to web and agent clients.",
  },
  {
    slug: "listings",
    label: "Listings",
    group: "Core surface",
    title: "Listings",
    eyebrow: "Core surface",
    summary:
      "Public listings, personalized recommendations, dismissal signals, and add-to-pipeline handoff.",
  },
  {
    slug: "pipeline",
    label: "Pipeline",
    group: "Core surface",
    title: "Pipeline",
    eyebrow: "Core surface",
    summary:
      "Added roles, stage updates, job details, tailored packs, and application status for a candidate.",
  },
  {
    slug: "applications",
    label: "Applications",
    group: "Automation",
    title: "Applications",
    eyebrow: "Automation",
    summary:
      "Generate tailored materials, submit applications, and route anything uncertain back to the candidate.",
  },
  {
    slug: "conventions",
    label: "Conventions",
    group: "Reference",
    title: "Conventions",
    eyebrow: "Reference",
    summary:
      "Base URLs, response formats, errors, rate limits, plans, and contract status.",
  },
  {
    slug: "changelog",
    label: "Changelog",
    group: "Reference",
    title: "Changelog",
    eyebrow: "Reference",
    summary:
      "What changed in the agent surface and which contracts are stable or still maturing.",
  },
];

export const DOC_SLUGS = DOC_PAGES.map((page) => page.slug);

export const ENDPOINT_GROUPS: EndpointGroup[] = [
  {
    id: "discovery",
    title: "Discovery",
    blurb:
      "Read platform listings, personalized recommendations, and hidden-listing state. Public listing detail is available without a candidate key; personalized routes use candidate context.",
    endpoints: [
      {
        method: "GET",
        path: "/listings",
        description:
          "Paginated live listings with company, function, seniority, and remote filters.",
        status: "stable",
      },
      {
        method: "GET",
        path: "/listings/:id",
        description:
          "Full detail for one listing: description, salary, company, source metadata, and apply URL.",
        status: "stable",
      },
      {
        method: "GET",
        path: "/listings/recommended",
        description:
          "Personalized matches ranked against the candidate's profile and preferences.",
        status: "beta",
      },
      {
        method: "POST",
        path: "/listings/:id/dismiss",
        description:
          "Hide a listing from future recommendations for the authenticated candidate.",
        status: "stabilizing",
      },
      {
        method: "DELETE",
        path: "/listings/:id/dismiss",
        description:
          "Restore a hidden listing so it can return to the candidate's recommendations.",
        status: "stabilizing",
      },
      {
        method: "GET",
        path: "/listings/dismissed",
        description:
          "Page through listings the candidate has hidden, newest first, with title, company and whether each is still active.",
        status: "stabilizing",
      },
    ],
  },
  {
    id: "profiles",
    title: "Profiles",
    blurb:
      "Candidate context for every agent action: identity, resume status, preferences, assets, and analysis.",
    endpoints: [
      {
        method: "GET",
        path: "/profile",
        description:
          "Return profile, resume status, readiness flags, and plan information.",
        status: "stable",
      },
      {
        method: "PUT",
        path: "/profile",
        description:
          "Patch candidate profile fields from structured agent input.",
        status: "stable",
      },
      {
        method: "POST",
        path: "/profile/preferences/natural-language",
        description:
          "Turn plain-English preferences into structured search constraints.",
        status: "beta",
      },
      {
        method: "GET",
        path: "/profile/analysis",
        description:
          "Resume analysis output: skills, seniority, salary range, and fit signals.",
        status: "beta",
      },
      {
        method: "POST",
        path: "/profile/resume/reprocess",
        description:
          "Re-run resume parsing and profile analysis for the candidate.",
        status: "stabilizing",
      },
    ],
  },
  {
    id: "pipeline",
    title: "Pipeline",
    blurb:
      "The candidate's working set of roles across web, HTTP, and MCP clients. Updates are user-scoped and durable.",
    endpoints: [
      {
        method: "GET",
        path: "/pipeline",
        description:
          "Kanban-shaped response: added, in review, pack-ready, sent, and closed.",
        status: "stable",
      },
      {
        method: "PATCH",
        path: "/pipeline/:jobId/status",
        description: "Move one added job between pipeline stages.",
        status: "stabilizing",
      },
      {
        method: "GET",
        path: "/jobs",
        description: "List added jobs with optional status, listingId and limit filters.",
        status: "stable",
      },
      {
        method: "POST",
        path: "/listings/:id/add",
        description: "Add a platform listing to the candidate's pipeline.",
        status: "stable",
      },
      {
        method: "POST",
        path: "/jobs",
        description:
          "Manually add a job that did not come from the platform listing index.",
        status: "stabilizing",
      },
      {
        method: "GET",
        path: "/jobs/:id/details",
        description: "Fetch an added job with application and pack state.",
        status: "stable",
      },
      {
        method: "GET",
        path: "/jobs/:id",
        description: "Read full details for one added job.",
        status: "stable",
      },
      {
        method: "POST",
        path: "/jobs/import",
        description: "Import a job from a URL and extract structured details.",
        status: "beta",
      },
      {
        method: "POST",
        path: "/jobs/:id/skip",
        description: "Skip or dismiss an added job.",
        status: "stabilizing",
      },
    ],
  },
  {
    id: "applications",
    title: "Applications",
    blurb:
      "Generate application materials, trigger submission, and surface cases that require candidate review.",
    endpoints: [
      {
        method: "POST",
        path: "/jobs/:id/pack",
        description:
          "Queue application materials for an added job. `assets` names a subset (`resume`, `coverLetter`, `answers`); omitting it generates all three.",
        status: "beta",
      },
      {
        method: "GET",
        path: "/applications/:id/pack",
        description:
          "Read generated pack state and application materials for an application.",
        status: "beta",
      },
      {
        method: "POST",
        path: "/jobs/:id/apply",
        description:
          "Submit the prepared application or return a candidate-review state when more context is needed.",
        status: "stabilizing",
      },
      {
        method: "POST",
        path: "/applications/:id/resume",
        description: "Generate a tailored resume for an application.",
        status: "beta",
      },
      {
        method: "GET",
        path: "/applications/:id/resumes",
        description: "List tailored resumes generated for an application.",
        status: "beta",
      },
    ],
  },
  {
    id: "outreach",
    title: "Contacts and outreach",
    blurb:
      "Optional recruiter and referrer workflows for agents that coordinate candidate-reviewed outreach.",
    endpoints: [
      {
        method: "GET",
        path: "/contacts",
        description: "List saved contacts, optionally filtered by company.",
        status: "stabilizing",
      },
      {
        method: "POST",
        path: "/contacts",
        description: "Add a recruiter or referrer contact.",
        status: "stabilizing",
      },
      {
        method: "POST",
        path: "/outreach/generate",
        description:
          "Generate a personalized outreach draft for a contact and job.",
        status: "beta",
      },
      {
        method: "POST",
        path: "/outreach/send",
        description: "Send an outreach email to a contact.",
        status: "stabilizing",
      },
    ],
  },
  {
    id: "signals",
    title: "Signals",
    blurb:
      "Read-only product signals that help agents summarize pipeline progress and detected interviews.",
    endpoints: [
      {
        method: "GET",
        path: "/stats",
        description: "Read aggregate pipeline stats.",
        status: "stable",
      },
      {
        method: "GET",
        path: "/interviews",
        description: "List detected interviews with schedule details.",
        status: "stabilizing",
      },
    ],
  },
  {
    id: "assistant-actions",
    title: "Assistant actions",
    blurb:
      "One route per registry action, the same code the MCP tools and the on-site assistant run. Send { args } and, to confirm a held act, the confirmationToken from the held answer.",
    endpoints: [
      {
        method: "POST",
        path: "/assistant/actions/:id",
        description:
          "Run one action, such as prepare_applications, get_application_readiness, get_updates_since, or apply. Consequential actions answer held with a summary and a token first.",
        status: "beta",
      },
      {
        method: "GET",
        path: "/assistant/tasks",
        description: "List the candidate's recent action tasks and their receipts.",
        status: "beta",
      },
      {
        method: "GET",
        path: "/assistant/tasks/:id",
        description: "Read one task: the action, its status, the object it touched, its receipt, any error code, and when its undo window closes.",
        status: "beta",
      },
      {
        method: "POST",
        path: "/assistant/tasks/:id/undo",
        description: "Undo a completed task while its undo window is still open.",
        status: "beta",
      },
      {
        method: "POST",
        path: "/assistant/tasks/:id/cancel",
        description: "Cancel a task that has not finished, such as a queued application.",
        status: "beta",
      },
    ],
  },
];

// generated:mcp-tools:start
// Generated by `pnpm --filter @dreamworkhq/mcp docs` from the MCP server's
// own tool catalog. Edit the tool, not this array.
export const MCP_TOOLS: McpTool[] = [
  {
    name: "add_contact",
    purpose: "Adds a recruiter or referrer contact to the account using the supplied contact details.",
    calls: "POST /contacts",
  },
  {
    name: "add_jobs",
    purpose: "Adds a job to the account's private pipeline using title, company and optional description, URL, contact email and application method.",
    calls: "POST /jobs",
  },
  {
    name: "analyze_fit",
    purpose: "Returns a six-axis comparison (1-10) between what one saved role asks for and what the account's resume shows, with the axes that meet the role and the gaps.",
    calls: "POST /assistant/actions/analyze_fit",
  },
  {
    name: "answer_application_questions",
    purpose: "Submits person-stated answers to an application's open questions against actionVersion and each requestRevision.",
    calls: "POST /assistant/actions/answer_application_questions",
  },
  {
    name: "apply",
    purpose: "Submits one application to an employer under the account holder's name using the saved materials at expectedRevision.",
    calls: "POST /assistant/actions/apply",
  },
  {
    name: "browse_listings",
    purpose: "Returns indexed listings filtered by title or company keywords, function, seniority, work setting, location, pay, benefits, industry, AI role, startup, internship and posting or discovery age.",
    calls: "GET /listings",
  },
  {
    name: "cancel_apply",
    purpose: "Stops a queued or in-progress application when submission can still be prevented.",
    calls: "POST /assistant/actions/cancel_apply",
  },
  {
    name: "cancel_reminder",
    purpose: "Cancels one pending reminder by id so it is not texted.",
    calls: "POST /assistant/actions/cancel_reminder",
  },
  {
    name: "confirm_hypothesis",
    purpose: "Promotes a stored hypothesis after the person confirms it, then deletes the hypothesis.",
    calls: "POST /assistant/actions/confirm_hypothesis",
  },
  {
    name: "dismiss_application_questions",
    purpose: "Cancels an application that is waiting on the account holder's answers and closes its open questions; the held application allowance is returned.",
    calls: "POST /assistant/actions/dismiss_application_questions",
  },
  {
    name: "dismiss_match",
    purpose: "Hides one role, every listing with the same employer and title in any location, from the account's match feed, job alerts and Autopilot until the account restores or saves it.",
    calls: "POST /assistant/actions/dismiss_match",
  },
  {
    name: "edit_answer",
    purpose: "Revises one employer-question answer identified by questionId; other answers and documents remain unchanged.",
    calls: "POST /assistant/actions/edit_answer",
  },
  {
    name: "edit_cover_letter",
    purpose: "Revises an existing application's cover letter using the supplied instruction.",
    calls: "POST /assistant/actions/edit_cover_letter",
  },
  {
    name: "edit_resume",
    purpose: "Revises one application's tailored resume using the supplied instruction, preserving its formatting and regenerating the PDF.",
    calls: "POST /assistant/actions/edit_resume",
  },
  {
    name: "find_hiring_manager",
    purpose: "Starts or reads the research for the likely hiring manager and recruiter of one listing: names, titles, confidence, LinkedIn profiles and likely work emails.",
    calls: "POST /assistant/actions/find_hiring_manager",
  },
  {
    name: "forget_hypothesis",
    purpose: "Deletes the specified unconfirmed career hypothesis from the account's stored hypotheses.",
    calls: "POST /assistant/actions/forget_hypothesis",
  },
  {
    name: "format_resume",
    purpose: "Changes alignment, bold, italic or underline formatting of a tailored resume without changing its words.",
    calls: "POST /assistant/actions/format_resume",
  },
  {
    name: "generate_outreach",
    purpose: "Generates a personalized outreach-email draft for the specified contact and job.",
    calls: "POST /outreach/generate",
  },
  {
    name: "generate_pack",
    purpose: "Queues a tailored resume, cover letter and employer-question answers for one saved role.",
    calls: "POST /assistant/actions/generate_pack",
  },
  {
    name: "generate_resume",
    purpose: "Generates a tailored resume for the specified account-owned application and returns it.",
    calls: "POST /applications/:id/resume",
  },
  {
    name: "get_application_documents",
    purpose: "Returns version-specific resume PDF and DOCX, cover-letter PDF and combined-pack PDF download links for one application, plus source, inclusion, lock state and revision.",
    calls: "POST /assistant/actions/get_application_documents",
  },
  {
    name: "get_application_materials",
    purpose: "Returns one account-owned application's resume and cover-letter materials plus draft employer-question answers with IDs, labels, current text and input type.",
    calls: "GET /applications/:id/pack",
  },
  {
    name: "get_application_questions",
    purpose: "Returns the open questions an application waits on, in form order, with kind, options, revision, actionVersion and expiry.",
    calls: "POST /assistant/actions/get_application_questions",
  },
  {
    name: "get_application_readiness",
    purpose: "Returns readiness for one-off submission and Autopilot, plan entitlement, one-off missing items (missing), and Autopilot-specific missing items (autopilotMissing, which excludes mailing address once onboarding is complete and keeps the onboarding setup blocker visible alongside completion requirements while setup is incomplete).",
    calls: "POST /assistant/actions/get_application_readiness",
  },
  {
    name: "get_application_status",
    purpose: "Returns an application's event timeline and separate submitted, employerConfirmed and replied facts.",
    calls: "POST /assistant/actions/get_application_status",
  },
  {
    name: "get_attention_items",
    purpose: "Returns the items that need the account holder, sorted by rank: payment_failed (billing portal), autopilot_setup_required (profile setup), answers_waiting (count, soonest application, up to three companies), inbox_disconnected (connected email stopped working; sending moved to the Dreamwork inbox) and plan_ended (renew on Billing).",
    calls: "POST /assistant/actions/get_attention_items",
  },
  {
    name: "get_autopilot_settings",
    purpose: "Returns the saved minimum Matches score, the default-versus-tailored resume choice, and whether Autopilot skips roles whose posted pay tops out below the person's minimum salary, with that minimum.",
    calls: "POST /assistant/actions/get_autopilot_settings",
  },
  {
    name: "get_autopilot_status",
    purpose: "Returns Autopilot state (on or off, matching the product switch, or unavailable when the plan does not include it), daily and monthly sent counts and plan limits, match-score floor, eligible and in-flight counts and nextRunAt, which is null unless the state is on.",
    calls: "POST /assistant/actions/get_autopilot_status",
  },
  {
    name: "get_career_record",
    purpose: "Returns the account holder's profile name, resume-derived professional facts, document-vault metadata, person-stated preferences, writing preferences and unconfirmed hypotheses as separate fields.",
    calls: "POST /assistant/actions/get_career_record",
  },
  {
    name: "get_communication_preferences",
    purpose: "Returns job-alert settings and cadence, Autopilot result-email mode, product-update consent, review-reminder emails, all-optional-emails-off state, and SMS/iMessage connection, pause/snooze, and cadence preferences.",
    calls: "POST /assistant/actions/get_communication_preferences",
  },
  {
    name: "get_company_profile",
    purpose: "Returns one employer's profile from Dreamwork's job data: industry, size, description, hiring trend with open, new and closed role counts, top functions and locations, remote mix, posted pay range, common tech and a few open roles.",
    calls: "POST /assistant/actions/get_company_profile",
  },
  {
    name: "get_generated_resumes",
    purpose: "Returns tailored resumes generated for the specified account-owned application.",
    calls: "GET /applications/:id/resumes",
  },
  {
    name: "get_inbox",
    purpose: "Returns recruiter conversations ordered by newest activity, including role, message kind, unread state and whether the employer wrote last.",
    calls: "POST /assistant/actions/get_inbox",
  },
  {
    name: "get_job",
    purpose: "Returns one role by id, whether saved or only listed, with full description, company, location and remote terms, salary, posted date, match score, saved state, board column, application id, material readiness and work-eligibility verdict.",
    calls: "POST /assistant/actions/get_job",
  },
  {
    name: "get_listing",
    purpose: "Returns full details of a platform job listing identified by id.",
    calls: "GET /listings/:id",
  },
  {
    name: "get_market_pulse",
    purpose: "Returns CURRENT worldwide hiring-market context from Dreamwork's live job corpus, refreshed twice daily: companies tracked, open roles, roles added in the last 7 days, growing vs contracting companies, week-over-week movement, plus global layoff pressure by industry and company.",
    calls: "GET /research/index + GET /research/layoffs",
  },
  {
    name: "get_pack_status",
    purpose: "Returns material preparation state for the specified application, board-card or listing ids: queued, generating, ready, partial, failed, stale, not_started or not_found.",
    calls: "POST /assistant/actions/get_pack_status",
  },
  {
    name: "get_pipeline",
    purpose: "Returns saved and applied roles as board cards plus precomputed counts and summary stats (total and summary.uniqueCompanies honor status; counts, summary.appliedTotal, summary.appliedUniqueCompanies, summary.appliedLast7Days, summary.appliedUniqueCompaniesLast7Days, summary.appliedLast30Days, summary.appliedUniqueCompaniesLast30Days, and summary.awaitingYourAnswers cover the loaded board window across all columns including REJECTED and WITHDRAWN, bounded upstream by a 1,000-row pre-deduplication job fetch cap and a 500-card window ceiling).",
    calls: "POST /assistant/actions/get_pipeline",
  },
  {
    name: "get_platform_context",
    purpose: "Returns Dreamwork's job-search, pipeline, resume-tailoring, application, outreach and interview capabilities, plus its product context.",
    calls: "MCP context",
  },
  {
    name: "get_preferences",
    purpose: "Returns stated target functions, work locations and modes, relocation, pay floor, availability, deal-breakers, excluded companies, places and levels, seniority, AI-role interest and cover-letter settings.",
    calls: "POST /assistant/actions/get_preferences",
  },
  {
    name: "get_profile",
    purpose: "Returns the authenticated account's profile, resume text, preferences and profileIdentityVersion snapshot.",
    calls: "GET /profile",
  },
  {
    name: "get_resume_download_link",
    purpose: "Returns a download link for the account's main profile resume as a PDF, with its expiry, filename and MIME type.",
    calls: "POST /assistant/actions/get_resume_download_link",
  },
  {
    name: "get_resume_work_history",
    purpose: "Returns the account's main resume grouped by role: each employer with its title, location, dates and bullets as read from the file's page layout, plus achievements placed under no role and a count of bullets whose extracted-text position disagrees with the layout.",
    calls: "POST /assistant/actions/get_resume_work_history",
  },
  {
    name: "get_stats",
    purpose: "Returns aggregate account-owned job, application (including employer replies, active interviews and items waiting on you) and outreach statistics.",
    calls: "GET /stats",
  },
  {
    name: "get_task",
    purpose: "Returns one entry from the account's record of assistant actions by taskId, including action, status, receipt, error code, and creation and update times.",
    calls: "POST /assistant/actions/get_task",
  },
  {
    name: "get_top_hiring_companies",
    purpose: "Returns the companies hiring the most right now, ranked by open roles among companies active in the last 7 days, with hiring trend, week-over-week velocity and median pay.",
    calls: "GET /research/index",
  },
  {
    name: "get_unread_reminders",
    purpose: "Returns unread recruiter-message and thread counts, oldest unread time and recent message previews with thread, company, role and kind.",
    calls: "POST /assistant/actions/get_unread_reminders",
  },
  {
    name: "get_updates_since",
    purpose: "Returns new matches, board-status changes, employer-mail threads, roles Dreamwork sent by First Look email or text (sentToYou, at most seven days back) and Autopilot state since the supplied timestamp.",
    calls: "POST /assistant/actions/get_updates_since",
  },
  {
    name: "get_upgrade_link",
    purpose: "Returns a browser link to checkout for the requested Pro or Dreamer plan and optional billing interval or promo code.",
    calls: "GET /public/billing/upgrade-link",
  },
  {
    name: "get_usage",
    purpose: "Returns daily pack usage and limit (with daily resetsAt) plus enforced application usage and limit (applicationsUsedToday, applicationsLimit, applicationsPeriod as month, lifetime, or none, and applicationsResetsAt).",
    calls: "POST /assistant/actions/get_usage",
  },
  {
    name: "import_job",
    purpose: "Fetches a public job-posting URL and imports it as a private role in the account's pipeline.",
    calls: "POST /assistant/actions/import_job",
  },
  {
    name: "list_contacts",
    purpose: "Returns the account's saved recruiter and referrer contacts, optionally filtered by company.",
    calls: "GET /contacts",
  },
  {
    name: "list_dismissed_matches",
    purpose: "Returns the account's dismissed listings, newest first, with listing id, title, company, Dreamwork page url, dismissal time and whether the listing is still active.",
    calls: "POST /assistant/actions/list_dismissed_matches",
  },
  {
    name: "list_interviews",
    purpose: "Returns all interviews detected for the account, including role, company, time and platform when known.",
    calls: "GET /interviews",
  },
  {
    name: "list_matches",
    purpose: "Returns the account's ranked live match pool with job id, its Dreamwork page url, title, company, location, remote terms, salary, dates, match percent and saved/applied state.",
    calls: "POST /assistant/actions/list_matches",
  },
  {
    name: "list_reminders",
    purpose: "Returns the account's reminders (pending by default, or all including sent and canceled) with id, text, due instant, due time in the account's time zone, status, condition, linked application or listing and cancel reason, plus the saved time zone and the current local time.",
    calls: "POST /assistant/actions/list_reminders",
  },
  {
    name: "list_tasks",
    purpose: "Returns recent account-owned assistant actions, newest first, across the site and MCP.",
    calls: "POST /assistant/actions/list_tasks",
  },
  {
    name: "mark_applied_offsite",
    purpose: "Records an application the account holder submitted outside Dreamwork.",
    calls: "POST /assistant/actions/mark_applied_offsite",
  },
  {
    name: "mark_messages_read",
    purpose: "Marks the specified recruiter messages read within one thread.",
    calls: "POST /assistant/actions/mark_messages_read",
  },
  {
    name: "message_team",
    purpose: "Sends the person's problem report, feature request, or question to the Dreamwork support inbox, where the team answers by email.",
    calls: "POST /assistant/actions/message_team",
  },
  {
    name: "move_pipeline",
    purpose: "Moves one role's board card to the requested column using the account holder's reported state.",
    calls: "POST /assistant/actions/move_pipeline",
  },
  {
    name: "parse_preferences_text",
    purpose: "Parses a sentence describing job preferences, applies supported fields and returns applied values and unparsed fragments.",
    calls: "POST /assistant/actions/parse_preferences_text",
  },
  {
    name: "prepare_applications",
    purpose: "Saves and prepares materials for up to ten specified roles sequentially without submitting applications.",
    calls: "POST /assistant/actions/prepare_applications",
  },
  {
    name: "prepare_interview",
    purpose: "Returns the material for interview preparation for one role: the posting text, the account's fit analysis for it when the role is saved, and the employer's profile from Dreamwork's job data.",
    calls: "POST /assistant/actions/prepare_interview",
  },
  {
    name: "remember_hypothesis",
    purpose: "Stores an unconfirmed career hypothesis separately from established facts.",
    calls: "POST /assistant/actions/remember_hypothesis",
  },
  {
    name: "reopen_application_materials",
    purpose: "Opens a new editable material revision for a failed or skipped application, and only once Dreamwork has established that the earlier attempt cannot still submit.",
    calls: "POST /applications/:id/materials/reopen",
  },
  {
    name: "replace_application_document",
    purpose: "Replaces one application's resume or cover letter with the person's supplied text or raw-base64 PDF, DOCX, TXT or MD.",
    calls: "POST /assistant/actions/replace_application_document",
  },
  {
    name: "reply_to_recruiter",
    purpose: "Sends the supplied reply text to one existing recruiter conversation under the account holder's identity.",
    calls: "POST /assistant/actions/reply_to_recruiter",
  },
  {
    name: "restore_match",
    purpose: "Reverses the dismissal of a role, every listing with the same employer and title, so it can return to the account's match feed, job alerts and Autopilot.",
    calls: "POST /assistant/actions/restore_match",
  },
  {
    name: "restore_material",
    purpose: "Restores a cover letter, tailored resume or answer to a recorded pre-edit version within its undo window.",
    calls: "POST /assistant/actions/restore_material",
  },
  {
    name: "save_application_answers",
    purpose: "Saves person-stated application-answer and contact groups through onboarding validation, then rechecks readiness and completes setup when no requirements remain.",
    calls: "POST /assistant/actions/save_application_answers",
  },
  {
    name: "save_job",
    purpose: "Saves one role to the account's pipeline at SAVED as a bookmark.",
    calls: "POST /assistant/actions/save_job",
  },
  {
    name: "set_autopilot",
    purpose: "Sets Autopilot on or off after explicit consent.",
    calls: "POST /assistant/actions/set_autopilot",
  },
  {
    name: "set_reminder",
    purpose: "Schedules a reminder text to the account's connected Dream text channel at a wall-clock time in the account's saved time zone (localDueAt, YYYY-MM-DDTHH:mm).",
    calls: "POST /assistant/actions/set_reminder",
  },
  {
    name: "start_checkout",
    purpose: "Returns a checkout URL for the requested plan change after explicit consent.",
    calls: "POST /assistant/actions/start_checkout",
  },
  {
    name: "strengthen_application",
    purpose: "Improves an application's existing materials against its role and recorded career evidence, spending one refine allowance per changed asset.",
    calls: "POST /assistant/actions/strengthen_application",
  },
  {
    name: "submit_feedback",
    purpose: "Sends the Dreamwork team a report about a tool on this server that got in the way: an error, a refused input, a confusing or incomplete result, or a missing capability.",
    calls: "POST /public/mcp/feedback",
  },
  {
    name: "undo_last",
    purpose: "Reverses the latest action with an available undo, or the action identified by taskId.",
    calls: "POST /assistant/actions/undo_last",
  },
  {
    name: "update_application_materials",
    purpose: "Updates an application's resume selection, resume or cover-letter contents or inclusion.",
    calls: "PATCH /applications/:id/materials",
  },
  {
    name: "update_autopilot_settings",
    purpose: "Changes the minimum Matches score from 50 to 97, with null restoring 70, the default-versus-tailored resume choice, or whether roles whose posted pay tops out below the profile's minimum salary are skipped.",
    calls: "POST /assistant/actions/update_autopilot_settings",
  },
  {
    name: "update_communication_preferences",
    purpose: "Changes the supplied optional email categories while preserving omitted settings.",
    calls: "POST /assistant/actions/update_communication_preferences",
  },
  {
    name: "update_preferences",
    purpose: "Merges the supplied preference fields into the account's stored preferences and refreshes matching.",
    calls: "POST /assistant/actions/update_preferences",
  },
  {
    name: "update_profile",
    purpose: "Updates profile text fields such as name, email, phone and tone.",
    calls: "PUT /profile",
  },
  {
    name: "update_sms_preferences",
    purpose: "Updates pause/snooze state, proactive match cadence (normal, daily_1, high_only_90), or the time zone texts are timed by, for a connected Dream SMS/iMessage handle without removing the handle.",
    calls: "POST /assistant/actions/update_sms_preferences",
  },
  {
    name: "upload_resume",
    purpose: "Uploads original resume-file bytes encoded as base64 with PDF, DOCX, TXT, MD, PNG, JPG, JPEG or WEBP format and the current profileIdentityVersion.",
    calls: "POST /profile/resume",
  },
];
// generated:mcp-tools:end

export function docsHref(
  slug: string,
): typeof DOCS_BASE_PATH | `${typeof DOCS_BASE_PATH}/${string}` {
  return slug === "overview" ? DOCS_BASE_PATH : `${DOCS_BASE_PATH}/${slug}`;
}

export function findDocPage(slug?: string) {
  return DOC_PAGES.find((page) => page.slug === (slug || "overview"));
}
