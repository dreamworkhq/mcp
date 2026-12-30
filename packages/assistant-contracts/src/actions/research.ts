import { z } from "zod";
import { defineAction } from "../action.js";
import { ASSISTANT_EVENTS } from "../events.js";
import { JOB_FUNCTION_INPUT_HINT, jobFunctionInputSchema } from "../jobFunctions.js";
import { MATCH_SENIORITIES } from "../listingFilters.js";

/**
 * Research actions: what a person asks about a role or an employer before
 * they act on it. Each output is cut to what fits one text message turn,
 * because the text channel offers all five.
 */

const roleIdInput = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .describe(
    "The role's id: a listing id from list_matches or search_jobs, a saved job's id or applicationId from get_pipeline, or a threadId from get_inbox.",
  );

const fitAxisSchema = z.object({
  axis: z.enum([
    "experienceDepth",
    "impact",
    "skillset",
    "domain",
    "leadership",
    "trajectory",
  ]),
  roleExpects: z.number().describe("What the role asks for, 1-10."),
  personBrings: z.number().describe("What the person's resume shows, 1-10."),
});

const fitAnalysisSchema = z.object({
  status: z
    .enum(["ready", "pending", "unavailable"])
    .describe(
      "`pending` means the analysis is in progress. Ask again in a few seconds. `unavailable` means there is no analysis to show. Read-only connections can only use an existing result.",
    ),
  axes: z.array(fitAxisSchema),
  strengths: z
    .array(z.string())
    .describe("Axes where the person meets or beats what the role asks."),
  gaps: z
    .array(z.string())
    .describe("Axes where the role asks for more than the resume shows, largest gap first."),
});

const companySnapshotSchema = z.object({
  name: z.string(),
  domain: z.string(),
  url: z.string().nullable().describe("The company's page on Dreamwork."),
  industry: z.string().nullable(),
  size: z.string().nullable(),
  about: z.string().nullable(),
  hiringTrend: z.enum(["growing", "stable", "contracting"]),
  activeRoles: z.number(),
  newRolesLast30d: z.number(),
  closedRolesLast30d: z.number(),
});

const hiringPersonSchema = z.object({
  name: z.string(),
  title: z.string().nullable(),
  role: z.enum(["hiring_manager", "hiring_chain", "recruiter"]),
  confidencePercent: z.number(),
  linkedinUrl: z.string().nullable(),
  email: z.string().nullable(),
});

export const researchActions = [
  defineAction({
    id: "search_jobs",
    kind: "data",
    messaging: { mode: "allow" },
    risk: "read",
    title: "Search every job",
    description:
      "Search every open listing Dreamwork holds, not only the person's matches: by words in the title or company, company, function, seniority, remote, location, posting age and pay floor. Use it when they ask what exists (\"any staff designer roles at Figma?\", \"remote Rust jobs posted this week\"); use list_matches for their own ranked feed. Each job carries its id, `url` (its page on Dreamwork, the link you give the person) and pay; it has no match percent, so call get_job on one before saying how well it fits. `hasMore` means `page` + 1 has more.",
    input: z.object({
      query: z
        .string()
        .trim()
        .max(200)
        .optional()
        .describe(
          "Words that must all appear in the job title or company name. Keep it to one short title word (`postgres` also matches PostgreSQL; `postgresql` misses Postgres). For alternatives such as \"postgres or backend\", make one call per word. Put a company in `company` and a level in `seniority`, not here.",
        ),
      company: z.string().trim().max(120).optional().describe("Company name or domain."),
      function: z
        .array(jobFunctionInputSchema)
        .min(1)
        .max(5)
        .optional()
        .describe(`Job functions to keep, as a union. ${JOB_FUNCTION_INPUT_HINT}`),
      seniority: z
        .array(z.enum(MATCH_SENIORITIES))
        .min(1)
        .max(MATCH_SENIORITIES.length)
        .optional()
        .describe("Seniority levels to keep, as a union."),
      remote: z.boolean().optional().describe("Remote roles only."),
      location: z
        .string()
        .trim()
        .max(120)
        .optional()
        .describe("City, region or country. Remote roles open to that country match too."),
      postedWithinDays: z.int().min(1).max(90).optional(),
      minSalary: z
        .int()
        .min(1000)
        .optional()
        .describe("Pay floor in whole annual US dollars, e.g. 150000. Listings with no posted pay drop out."),
      sort: z.enum(["newest", "pay_high"]).optional().describe("Default newest."),
      page: z.int().min(0).max(20).optional().describe("Zero-based page. Default 0."),
      limit: z.int().min(1).max(10).optional().describe("Jobs per page, 1-10. Default 5."),
    }),
    output: z.object({
      total: z.number().describe("Matching listings, counted up to 1,000."),
      totalCapped: z.boolean().describe("True when more match than `total`: say at least that many."),
      page: z.number(),
      hasMore: z.boolean(),
      jobs: z.array(
        z.object({
          id: z.string(),
          url: z.string().nullable(),
          title: z.string(),
          company: z.string(),
          location: z.string().nullable(),
          remote: z.boolean().nullable(),
          salary: z.string().nullable(),
          postedAt: z.string().nullable(),
        }),
      ),
    }),
    authorization: { mode: "none" },
    carriesThirdPartyText: "none",
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: false,
      reason: "duplicate_of_mcp_tool",
      note: "browse_listings serves the same index search on MCP, to guests too, with every filter and a cursor; this is its short form for a chat turn.",
    },
  }),

  defineAction({
    id: "get_company_profile",
    kind: "data",
    messaging: { mode: "allow" },
    risk: "read",
    carriesThirdPartyText: "listing",
    title: "Read a company profile",
    description:
      "Read what Dreamwork's own job data says about one employer: what it does, size, industry, whether its hiring is growing or contracting (open roles, roles opened and closed in the last 30 days), the functions and places it hires for most, its remote mix, posted pay range, common tech, and a few of its open roles. Take a name or a domain. A name must match one employer exactly; when several share it the call fails and names their domains, so ask which one they mean and call again with that domain. Use it when the person asks about a company, before an interview, or to judge a role's employer. These are hiring facts from postings, not news: say so when the person asks about funding, layoffs at the company, or culture, and do not fill that in from memory as if current. For market-wide context use get_market_pulse.",
    input: z.object({
      company: z
        .string()
        .trim()
        .min(1)
        .max(120)
        .describe("Company name or domain, e.g. \"stripe.com\" or \"Stripe\"."),
    }),
    output: z.object({
      company: companySnapshotSchema,
      topFunctions: z.array(z.object({ name: z.string(), count: z.number() })),
      topLocations: z.array(z.object({ name: z.string(), count: z.number() })),
      remoteMix: z.object({ remote: z.number(), hybrid: z.number(), onsite: z.number() }),
      pay: z.object({
        floor: z.number().nullable(),
        median: z.number().nullable(),
        ceiling: z.number().nullable(),
      }),
      techStack: z.array(z.string()),
      openRoles: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          location: z.string().nullable(),
          url: z.string().nullable(),
        }),
      ),
      generatedAt: z.string(),
    }),
    authorization: { mode: "none" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: true,
      description:
        "Returns one employer's profile from Dreamwork's job data: industry, size, description, hiring trend with open, new and closed role counts, top functions and locations, remote mix, posted pay range, common tech and a few open roles.",
      readOnlyHint: true,
      openWorldHint: false,
    },
  }),

  defineAction({
    id: "analyze_fit",
    kind: "data",
    messaging: { mode: "allow" },
    risk: "read",
    carriesThirdPartyText: "listing",
    title: "Analyze fit for a role",
    description:
      "Compare the person's resume with what one role asks for, on six axes scored 1-10 (experience depth, impact, skillset, domain, leadership, trajectory), with the axes where they are strong and where the role asks for more. Works for a role on their board and for any open listing, and saves nothing; `saved` says which one it was. A link they pasted is imported with import_job first, which adds it to their board, so ask before doing that. The first analysis of a role takes a few seconds; `pending` means ask again. Explain gaps as what to address in the application or interview, never as a reason they cannot apply.",
    input: z.object({ jobId: roleIdInput }),
    output: z.object({
      jobId: z.string(),
      title: z.string(),
      company: z.string(),
      saved: z.boolean().optional().describe("Whether the role is on their board."),
      fit: fitAnalysisSchema,
    }),
    authorization: { mode: "none" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: true,
      description:
        "Returns a six-axis comparison (1-10) between what one role, saved or open on Dreamwork, asks for and what the account's resume shows, with the axes that meet the role and the gaps.",
      readOnlyHint: true,
      openWorldHint: false,
    },
  }),

  defineAction({
    id: "prepare_interview",
    kind: "data",
    messaging: { mode: "allow" },
    risk: "read",
    carriesThirdPartyText: "listing",
    title: "Prepare for an interview",
    description:
      "Gather what you need to prep the person for an interview for one role: the role's description, the fit analysis and the employer's profile. You then write the prep yourself from it: the five or so questions this role's description makes likely, a gap from the fit analysis they should be ready to answer and how, one or two specifics about the employer worth bringing up, and two questions for them to ask. Ground every question in the description or the fit result, never in generic interview lists. When `fit` or `company` is `failed`, say that part could not be read rather than that none exists, or give the `reason` when there is one; when `company` is `ambiguous`, leave the employer out rather than guess. Offer it when a recruiter wants to book time or the role's status is Interviewing.",
    input: z.object({ jobId: roleIdInput }),
    output: z.object({
      role: z.object({
        id: z.string(),
        title: z.string(),
        company: z.string(),
        url: z.string().nullable(),
        boardStatus: z.string().nullable().describe("Where the role sits on their board, null when it is not saved."),
        description: z.string().describe("The posting's text, cut to its first 2,500 characters."),
      }),
      fit: z
        .discriminatedUnion("state", [
          z.object({ state: z.literal("ok"), analysis: fitAnalysisSchema }),
          z.object({ state: z.literal("not_saved") }),
          z.object({ state: z.literal("failed"), reason: z.string().optional() }),
        ])
        .describe("`not_saved`: the role is not on their board and no analysis could be made for it, because it has closed or this connection can only read. `failed`: there is no analysis, and `reason` says why when it is known. `resume_required`: the account has no resume to compare. `daily_limit`: today's analyses of roles not on their board are used up, and tomorrow works."),
      company: z
        .discriminatedUnion("state", [
          z.object({ state: z.literal("ok"), profile: companySnapshotSchema }),
          z.object({ state: z.literal("not_found") }),
          z.object({
            state: z.literal("ambiguous"),
            candidates: z.array(z.string()).describe("Domains of the employers that share the name."),
          }),
          z.object({ state: z.literal("failed") }),
        ])
        .describe("`not_found`: Dreamwork has no data for this employer. `ambiguous`: several employers share the name and none was picked. `failed`: the read did not answer."),
    }),
    authorization: { mode: "none" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: true,
      description:
        "Returns the material for interview preparation for one role: the posting text, the account's fit analysis for it, and the employer's profile from Dreamwork's job data.",
      readOnlyHint: true,
      openWorldHint: false,
    },
  }),

  defineAction({
    id: "find_hiring_manager",
    kind: "data",
    messaging: { mode: "allow" },
    risk: "async",
    title: "Find who to contact for a role",
    description:
      "Find the likely hiring manager and recruiter for one listing, the \"Who to contact\" research on its job page: up to three people with title, confidence, LinkedIn and a likely work email. A stored result that names a hiring manager is returned at any age and costs nothing; `foundAt` is when it was found, so say the date when it is old. A newer search that fails or finds no hiring manager leaves that result, and its `foundAt`, in place. A result that names no hiring manager is returned for 14 days. With no result to return this starts the research, which takes a minute or two and answers `queued` or `running`; call it again later with the same id to read the result. When the last run failed and there is no result to return, it answers that it failed and starts nothing. Do not call it again in the same turn, and send `retry: true` only when the person asks to try again or for a fresh search. A search counts against the person's Who to contact allowance only once it names someone; `quota` says what is left. If it answers that it is not available, the account does not have this feature: say so plainly and do not offer another way to find contacts. Never contact anyone yourself.",
    input: z.object({
      jobId: roleIdInput,
      retry: z
        .boolean()
        .optional()
        .describe("Start a new run when the last one failed or is more than 14 days old; otherwise the stored result or the run in progress is returned. Send true only when the person asked to try again or for a fresh search."),
    }),
    output: z.object({
      listingId: z.string(),
      status: z.enum(["queued", "running", "ready"]),
      employer: z.string().nullable(),
      people: z.array(hiringPersonSchema),
      foundAt: z.string().nullable(),
      quota: z.object({
        plan: z.enum(["unlimited", "pro", "free"]),
        remaining: z.number().nullable(),
        resetsAt: z.string().nullable(),
      }),
    }),
    authorization: { mode: "receipt" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: true,
      description:
        "Starts or reads the research for the likely hiring manager and recruiter of one listing: names, titles, confidence, LinkedIn profiles and likely work emails. Starting it spends one of the account's Who to contact searches once it names someone; the feature is limited to some accounts.",
      readOnlyHint: false,
      openWorldHint: true,
      destructiveHint: true,
    },
  }),
] as const;
