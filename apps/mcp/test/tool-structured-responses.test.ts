import assert from "node:assert/strict";
import test from "node:test";
import { POSTING_CLOSED_MESSAGE } from "@jobless/assistant-contracts";
import { firstText, withMcpClient } from "./session.js";

async function callWithStub(
  name: string,
  args: Record<string, unknown>,
  { status, body }: { status: number; body: unknown },
) {
  return withMcpClient(
    { token: "sk_test", request: async () => Response.json(body, { status }) },
    (client) => client.callTool({ name, arguments: args }),
  );
}

const UUID_A = "123e4567-e89b-42d3-a456-426614174000";
const UUID_B = "123e4567-e89b-42d3-a456-426614174001";
const ISO = "2026-07-24T00:00:00.000Z";

const PROFILE_RESPONSE = {
  profile: {
    id: UUID_A,
    userId: UUID_B,
    name: "Ada Lovelace",
    nameStatus: "resolved" as const,
    email: "ada@example.test",
    phone: null,
    phoneDialCode: null,
    resumeText: null,
    resumeUrl: null,
    profileIdentityVersion: 1,
    preferences: { roles: ["Engineering"], remote: true },
    tonePreferences: null,
    createdAt: ISO,
    updatedAt: ISO,
  },
  prefsVerifyPending: false,
};

const STATS_RESPONSE = {
  jobs: { total: 3, queued: 1, applied: 1, failed: 1, skipped: 0 },
  applications: {
    total: 2,
    applied: 1,
    conversing: 0,
    interview: 0,
    escalated: 0,
    failed: 1,
    avgFitScore: "72.50",
    successRate: 50,
  },
  escalations: { total: 0, pending: 0, resolved: 0 },
  outreach: { total: 0, sent: 0, replied: 0, draft: 0 },
};

const PUBLIC_LISTING = {
  id: UUID_A,
  title: "Staff Engineer",
  companyName: "Example Co",
  companyDomain: "example.test",
  companyLogoUrl: null,
  companyDescription: null,
  isDreamwork500: false,
  location: "Remote",
  locationCountryCode: "US",
  remoteType: "remote",
  remoteEligibilityCountries: ["US"],
  remoteEligibilitySource: "parsed" as const,
  remoteEligibilityConfidence: "high" as const,
  salary: "$200k",
  salaryMin: 180000,
  salaryMax: 220000,
  salarySource: "posting",
  salaryCurrency: "USD",
  salaryPeriod: "year",
  salaryLocalMin: 180000,
  salaryLocalMax: 220000,
  salaryIsOte: false,
  department: "Engineering",
  sourceUrl: "https://example.test/jobs/1",
  platform: "greenhouse",
  postedAt: ISO,
  sourceUpdatedAt: ISO,
  firstSeenAt: ISO,
  createdAt: ISO,
  functionPrimary: "engineering",
  seniorityLevel: "staff",
  techStack: ["TypeScript"],
  hasEquity: true,
  hasBonus: null,
  hasHealthcare: true,
  isAiRole: false,
  aiRoleKind: null,
  aiRoleConfidence: null,
  aiRoleReason: null,
};

const NYC = {
  kind: "radius" as const,
  city: "New York",
  regionCode: "NY",
  countryCode: "US",
  countryCodes: null,
  radiusKm: 50,
};

/** Each covered tool with a valid fixture for the operation it calls. */
const STRUCTURED_CASES = [
  { tool: "get_profile", args: {}, body: PROFILE_RESPONSE },
  { tool: "get_stats", args: {}, body: STATS_RESPONSE },
] as const;

for (const { tool, args, body } of STRUCTURED_CASES) {
  test(`${tool} returns structuredContent matching its serialized text`, async () => {
    const result = await callWithStub(tool, args, { status: 200, body });
    assert.equal(result.isError, undefined, firstText(result));
    assert.ok(result.structuredContent, `${tool}: expected structuredContent`);
    assert.deepEqual(result.structuredContent, body);
    assert.deepEqual(JSON.parse(firstText(result)), result.structuredContent);
  });
}

test("get_profile withholds an inline resume file and keeps a linked one", async () => {
  const inline = {
    ...PROFILE_RESPONSE,
    profile: { ...PROFILE_RESPONSE.profile, resumeText: "Resume", resumeUrl: "data:application/pdf;base64,cGRm" },
  };
  const result = await callWithStub("get_profile", {}, { status: 200, body: inline });
  assert.equal(result.isError, undefined, firstText(result));
  assert.deepEqual(result.structuredContent, {
    ...inline,
    profile: { ...inline.profile, resumeUrl: null },
  });
  assert.ok(!firstText(result).includes("base64"));

  const linked = {
    ...PROFILE_RESPONSE,
    profile: { ...PROFILE_RESPONSE.profile, resumeUrl: "https://files.example.test/r.pdf" },
  };
  const linkedResult = await callWithStub("get_profile", {}, { status: 200, body: linked });
  assert.deepEqual(linkedResult.structuredContent, linked);
});

test("untyped resume and profile proxies withhold PDFs and data: URIs at any depth", async () => {
  const resumes = await callWithStub(
    "get_generated_resumes",
    { applicationId: UUID_A },
    { status: 200, body: { resumes: [{ id: UUID_B, html: "<p>r</p>", pdfBase64: "cGRm" }] } },
  );
  assert.deepEqual(JSON.parse(firstText(resumes)), {
    resumes: [{ id: UUID_B, html: "<p>r</p>", pdfBase64: null }],
  });

  const updated = await callWithStub(
    "update_profile",
    { tonePreferences: "warm" },
    { status: 200, body: { profile: { id: UUID_A, resumeUrl: "data:application/pdf;base64,cGRm", resumeText: "Resume" } } },
  );
  assert.deepEqual(JSON.parse(firstText(updated)), {
    profile: { id: UUID_A, resumeUrl: null, resumeText: "Resume" },
  });
});

test("unknown additive success fields are accepted and stripped everywhere", async () => {
  const result = await callWithStub(
    "get_stats",
    {},
    {
      status: 200,
      body: {
        ...STATS_RESPONSE,
        jobs: { ...STATS_RESPONSE.jobs, futureCountField: "additive" },
        futureTopLevelField: "additive",
      },
    },
  );

  assert.equal(result.isError, undefined, firstText(result));
  assert.deepEqual(result.structuredContent, STATS_RESPONSE);
  assert.deepEqual(JSON.parse(firstText(result)), STATS_RESPONSE);
  assert.ok(
    !firstText(result).includes("additive"),
    "stripped fields must not survive in the serialized text either",
  );
});

async function browseSequence(
  calls: Array<{ args: Record<string, unknown>; body?: unknown }>,
) {
  const paths: string[] = [];
  const bodies = calls.flatMap((call) =>
    call.body === undefined ? [] : [call.body],
  );
  const request: typeof fetch = async (url) => {
    paths.push(new URL(String(url)).search);
    return Response.json(bodies.shift());
  };
  return withMcpClient({ token: "", request }, async (client) => {
    const results = [];
    for (const call of calls) {
      results.push(
        await client.callTool({ name: "browse_listings", arguments: call.args }),
      );
    }
    return { results, paths };
  });
}

test("browse_listings pages with its own cursor and refuses it for another search", async () => {
  const search = {
    function: ["Engineering"],
    minSalary: 200000,
    location: "New York",
    postedWithinDays: 7,
  };
  const inventoryPage = (nextCursor: string | null) => ({
    listings: [PUBLIC_LISTING],
    nextCursor,
    appliedLocation: null,
    locationFilter: NYC,
  });
  const { results, paths } = await browseSequence([
    { args: search, body: inventoryPage("api-cursor-1") },
  ]);
  const first = results[0]!;
  assert.equal(first.isError, undefined, firstText(first));
  const page = first.structuredContent as {
    listings: Array<Record<string, unknown>>;
    nextCursor: string | null;
    appliedFilters: Record<string, unknown>;
  };
  assert.deepEqual(page.listings[0], {
    id: UUID_A,
    title: "Staff Engineer",
    company: "Example Co",
    location: "Remote",
    workSetting: "remote",
    salary: "$200k",
    salaryMin: 180000,
    salaryMax: 220000,
    // A guest, and an API older than these fields.
    publicSalary: null,
    postedPay: null,
    employmentType: null,
    appliesOnEmployerSite: null,
    saved: null,
    applied: null,
    postedAt: ISO,
    firstSeenAt: ISO,
    url: `https://www.dreamworkhq.com/job/${UUID_A}`,
    sourceUrl: "https://example.test/jobs/1",
  });
  assert.deepEqual(JSON.parse(firstText(first)), first.structuredContent);
  assert.deepEqual(page.appliedFilters.location, NYC);
  // An unsorted walk is the route's complete inventory walk, and pay reaches
  // the route in the thousands it filters by.
  const firstQuery = new URLSearchParams(paths[0]);
  assert.equal(firstQuery.get("pagination"), "cursor");
  assert.equal(firstQuery.get("minSalary"), "200");
  assert.ok(page.nextCursor);

  const next = await browseSequence([
    { args: { ...search, cursor: page.nextCursor }, body: inventoryPage(null) },
    { args: { ...search, minSalary: 150000, cursor: page.nextCursor } },
  ]);
  assert.equal(next.results[0]!.isError, undefined, firstText(next.results[0]!));
  assert.equal(new URLSearchParams(next.paths[0]).get("cursor"), "api-cursor-1");
  assert.equal(
    (next.results[0]!.structuredContent as { nextCursor: unknown }).nextCursor,
    null,
  );
  // Same cursor, different floor: refused before any request.
  assert.equal(next.results[1]!.isError, true);
  assert.match(firstText(next.results[1]!), /different search/);
  assert.equal(next.paths.length, 1);
});

test("a sorted browse pages by the clamped page size, not what came back", async () => {
  const offsetPage = (count: number, total: number, pageSize: number) => ({
    listings: Array.from({ length: count }, () => PUBLIC_LISTING),
    count: total,
    total,
    totalCapped: false,
    pageSize,
    appliedLocation: null,
    locationFilter: null,
  });
  // Hydration dropped a selected row. Advance by the server's page size, not the returned count.
  const short = await browseSequence([
    { args: { sort: "newest", limit: 100 }, body: offsetPage(24, 30, 25) },
  ]);
  const shortCursor = (
    short.results[0]!.structuredContent as { nextCursor: string }
  ).nextCursor;
  assert.equal(new URLSearchParams(short.paths[0]).get("sort"), "newest");
  const second = await browseSequence([
    {
      args: { sort: "newest", limit: 100, cursor: shortCursor },
      body: offsetPage(5, 30, 25),
    },
  ]);
  assert.equal(new URLSearchParams(second.paths[0]).get("offset"), "25");
  assert.equal(
    (second.results[0]!.structuredContent as { nextCursor: unknown })
      .nextCursor,
    null,
  );
});

test("a sorted browse continues where the API says, past an empty page", async () => {
  const page = (nextPage: { offset: number; after: string } | null) => ({
    listings: [],
    count: 30,
    total: 30,
    totalCapped: false,
    pageSize: 25,
    nextPage,
    appliedLocation: null,
    locationFilter: null,
  });
  const after = Array.from({ length: 5 }, () => PUBLIC_LISTING.id).join(",");
  const first = await browseSequence([
    { args: { sort: "newest" }, body: page({ offset: 21, after }) },
  ]);
  const { nextCursor } = first.results[0]!.structuredContent as { nextCursor: string };
  const second = await browseSequence([
    { args: { sort: "newest", cursor: nextCursor }, body: page(null) },
  ]);
  const sent = new URLSearchParams(second.paths[0]);
  assert.equal(sent.get("offset"), "21");
  assert.equal(sent.get("after"), after);
  assert.equal(
    (second.results[0]!.structuredContent as { nextCursor: unknown }).nextCursor,
    null,
  );
});

test("browse_listings reads a function by its label or its slug", async () => {
  const page = {
    listings: [PUBLIC_LISTING],
    nextCursor: null,
    appliedLocation: null,
    locationFilter: null,
  };
  const { results, paths } = await browseSequence([
    { args: { function: ["Data Science", "Customer Success"] }, body: page },
    { args: { function: ["data-science", "customer_success"] }, body: page },
    { args: { function: ["growth"] } },
  ]);
  for (const [index, result] of results.slice(0, 2).entries()) {
    assert.equal(result.isError, undefined, firstText(result));
    assert.deepEqual(
      (result.structuredContent as { appliedFilters: { functions: string[] } })
        .appliedFilters.functions,
      ["Customer Success", "Data Science"],
    );
    assert.equal(
      new URLSearchParams(paths[index]).get("function"),
      "Customer Success,Data Science",
    );
  }
  assert.equal(results[2]!.isError, true);
  assert.match(firstText(results[2]!), /Data Science/);
  assert.equal(paths.length, 2);
});

test("browse_listings sends the startup filter and keys the cursor on it", async () => {
  const inventoryPage = {
    listings: [PUBLIC_LISTING],
    nextCursor: "api-cursor-1",
    appliedLocation: null,
    locationFilter: null,
  };
  const { results, paths } = await browseSequence([
    { args: { startup: true }, body: inventoryPage },
    { args: {}, body: inventoryPage },
  ]);
  const startups = results[0]!.structuredContent as {
    nextCursor: string;
    appliedFilters: Record<string, unknown>;
  };
  assert.equal(results[0]!.isError, undefined, firstText(results[0]!));
  assert.equal(startups.appliedFilters.startup, true);
  assert.equal(new URLSearchParams(paths[0]).get("startup"), "true");
  assert.equal(new URLSearchParams(paths[1]).has("startup"), false);

  const everything = results[1]!.structuredContent as { nextCursor: string };
  const crossed = await browseSequence([
    { args: { startup: true, cursor: everything.nextCursor } },
    { args: { cursor: startups.nextCursor } },
  ]);
  assert.equal(crossed.results[0]!.isError, true);
  assert.equal(crossed.results[1]!.isError, true);
  assert.equal(crossed.paths.length, 0);
});

test("browse_listings refuses a filter the route could not apply", async () => {
  const { results, paths } = await browseSequence([
    {
      args: { location: "Qwzxv" },
      body: {
        listings: [PUBLIC_LISTING],
        nextCursor: null,
        appliedLocation: null,
        locationFilter: null,
      },
    },
    // 1.x took thousands; a bare 150 is refused rather than read as $150.
    { args: { minSalary: 150 } },
    { args: { industry: "Crypto" } },
  ]);
  assert.equal(results[0]!.isError, true);
  assert.match(firstText(results[0]!), /not a place Dreamwork recognizes/);
  assert.equal(results[1]!.isError, true);
  assert.match(firstText(results[1]!), /annual US dollars/);
  assert.equal(results[2]!.isError, true);
  assert.match(firstText(results[2]!), /Pharma & Biotech/);
  assert.equal(paths.length, 1);
});

test("a malformed 200 fails closed as a sanitized isError result", async () => {
  const result = await callWithStub(
    "get_stats",
    {},
    {
      status: 200,
      body: { jobs: "sensitive resume text must not leak" },
    },
  );

  assert.equal(result.isError, true);
  assert.equal(
    result.structuredContent,
    undefined,
    "a failed decode must never emit structured content",
  );

  const text = firstText(result);
  assert.match(text, /malformed data for getStats/);
  // No payload contents and no validator internals reach the agent.
  assert.doesNotMatch(text, /sensitive|resume text|leak/i);
  assert.doesNotMatch(
    text,
    /zod|invalid_type|invalid_union|expected|received|issue/i,
  );
});

test("a missing known field fails closed rather than returning a partial payload", async () => {
  const result = await callWithStub(
    "get_stats",
    {},
    {
      status: 200,
      body: { jobs: STATS_RESPONSE.jobs },
    },
  );

  assert.equal(result.isError, true);
  assert.equal(result.structuredContent, undefined);
  assert.match(firstText(result), /malformed data for getStats/);
});

async function callAddJobs(body: unknown): Promise<Record<string, unknown>> {
  const result = await callWithStub(
    "add_jobs",
    {
      title: "Growth PM",
      company: "Iterable",
      url: "https://iterable.com/careers/growth-pmm",
    },
    { status: 201, body },
  );
  return JSON.parse(firstText(result) || "{}") as Record<string, unknown>;
}

test("add_jobs rows carry the Dreamwork page and demote the posting link", async () => {
  const output = await callAddJobs({
    jobs: [
      {
        id: "private-123",
        title: "Growth PM",
        company: "Iterable",
        url: "https://iterable.com/careers/growth-pmm",
      },
    ],
    count: 1,
  });
  const jobs = output.jobs as Array<Record<string, unknown>>;
  assert.equal(jobs.length, 1);
  assert.equal(
    jobs[0]!.url,
    "https://www.dreamworkhq.com/job/private/private-123",
    "the row's url must be the role's page on Dreamwork",
  );
  assert.equal(
    jobs[0]!.sourceUrl,
    "https://iterable.com/careers/growth-pmm",
    "the person-supplied posting link moves to sourceUrl",
  );
  assert.equal(output.count, 1);
});

test("an add_jobs row without an id passes through unprojected rather than crashing", async () => {
  const output = await callAddJobs({ jobs: [{ title: "No id yet" }], count: 1 });
  const jobs = output.jobs as Array<Record<string, unknown>>;
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0]!.url, undefined);
});

test("an add_jobs response without a jobs array passes through unchanged", async () => {
  const output = await callAddJobs({ count: 0 });
  assert.deepEqual(output, { count: 0 });
});

const WINDOW = { lastConfirmedAt: ISO, expiresAt: ISO };
const CLOSED = { postingClosed: true, message: POSTING_CLOSED_MESSAGE };
const PAGE = `https://www.dreamworkhq.com/job/${UUID_A}`;

for (const { title, body, expected } of [
  {
    title: "a listing the employer closed since the last crawl",
    body: { listing: PUBLIC_LISTING, postingClosed: true },
    expected: { listing: { ...PUBLIC_LISTING, url: PAGE }, ...CLOSED },
  },
  {
    title: "a listing its source has not confirmed lately",
    body: { graceListing: { listing: PUBLIC_LISTING, reason: "source_cadence_grace", ...WINDOW } },
    expected: {
      graceListing: { listing: { ...PUBLIC_LISTING, url: PAGE }, reason: "source_cadence_grace", ...WINDOW },
      ...CLOSED,
    },
  },
  {
    title: "a retired listing",
    body: { tombstone: { listing: { id: UUID_A, title: "Staff Engineer" }, reason: "recent_source_miss", ...WINDOW } },
    expected: {
      tombstone: { listing: { id: UUID_A, title: "Staff Engineer", url: PAGE }, reason: "recent_source_miss", ...WINDOW },
      ...CLOSED,
    },
  },
  {
    title: "an open listing",
    body: { listing: PUBLIC_LISTING },
    expected: { listing: { ...PUBLIC_LISTING, url: PAGE } },
  },
]) {
  test(`get_listing on ${title} carries its Dreamwork page and says whether it closed`, async () => {
    const result = await callWithStub("get_listing", { id: UUID_A }, { status: 200, body });
    assert.deepEqual(JSON.parse(firstText(result)), expected);
    assert.deepEqual(result.structuredContent, expected);
  });
}

const CARD_FIELDS = {
  publicSalary: { min: 60, max: 75, currency: "USD", period: "hour", isOte: false, disclosure: "source_provided" },
  employmentType: "CONTRACT",
  appliesOnEmployerSite: true,
  saved: true,
  applied: false,
};

const ROLE = {
  id: UUID_A,
  title: "Staff Engineer",
  company: "Example Co",
  location: null,
  url: PAGE,
  remote: null,
  salary: null,
  postedAt: null,
  score: 0.7,
  matchPercent: 82,
  description: "Build it.",
  eligible: null,
  whyItMatches: [],
  applicationId: null,
  materialsReady: false,
  sourceUrl: null,
  pipelineStatus: "SAVED",
  roleClosed: false,
  importStatus: null,
  importFailureReason: null,
  ...CARD_FIELDS,
};

for (const distribution of ["default", "openai"] as const) {
  test(`the ${distribution} endpoint carries what a job card draws`, async () => {
    const listing = { ...PUBLIC_LISTING, ...CARD_FIELDS };
    const request: typeof fetch = async (input) => {
      const { pathname } = new URL(String(input));
      if (pathname === "/assistant/actions/get_job") {
        return Response.json({ status: "completed", output: { job: ROLE } });
      }
      return Response.json(
        pathname === "/listings"
          ? { listings: [{ ...listing, postedPay: "$60 - $75/hr" }], nextCursor: null, appliedLocation: null, locationFilter: null }
          : { listing },
      );
    };
    const [browse, one, role] = await withMcpClient({ token: "sk_test", request, distribution }, async (client) => {
      // Listing the tools first makes the client check results against the advertised schema.
      await client.listTools();
      return [
        await client.callTool({ name: "browse_listings", arguments: {} }),
        await client.callTool({ name: "get_listing", arguments: { id: UUID_A } }),
        await client.callTool({ name: "get_job", arguments: { jobId: UUID_A } }),
      ];
    });
    const [row] = (browse!.structuredContent as { listings: object[] }).listings;
    const { listing: detail } = one!.structuredContent as { listing: object };
    const { job } = role!.structuredContent as { job: object };
    assert.equal((row as Record<string, unknown>).postedPay, "$60 - $75/hr");
    for (const shown of [row!, detail, job]) {
      for (const [key, value] of Object.entries(CARD_FIELDS)) {
        assert.deepEqual((shown as Record<string, unknown>)[key], value, key);
      }
    }
  });
}

test("get_listing reads a moved listing at its new id, and only an account asks for the live check", async () => {
  for (const { token, query } of [{ token: "sk_test", query: "?checkOpen=true" }, { token: "", query: "" }]) {
    const paths: string[] = [];
    const request: typeof fetch = async (input) => {
      const url = new URL(String(input));
      paths.push(url.pathname + url.search);
      return Response.json(
        url.pathname.endsWith(UUID_B) ? { canonicalListingId: UUID_A } : { listing: PUBLIC_LISTING },
      );
    };
    const result = await withMcpClient({ token, request }, (client) =>
      client.callTool({ name: "get_listing", arguments: { id: UUID_B } }),
    );
    assert.deepEqual(JSON.parse(firstText(result)), {
      canonicalListingId: UUID_A,
      listing: { ...PUBLIC_LISTING, url: PAGE },
    });
    assert.deepEqual(paths, [`/listings/${UUID_B}${query}`, `/listings/${UUID_A}${query}`]);
  }
});

test("get_listing still names a moved listing's new id when that listing cannot be read", async () => {
  const request: typeof fetch = async (input) =>
    String(input).includes(UUID_B)
      ? Response.json({ canonicalListingId: UUID_A })
      : Response.json({ error: "Listing not found" }, { status: 404 });
  const result = await withMcpClient({ token: "sk_test", request }, (client) =>
    client.callTool({ name: "get_listing", arguments: { id: UUID_B } }),
  );
  assert.equal(result.isError, undefined);
  assert.deepEqual(JSON.parse(firstText(result)), { canonicalListingId: UUID_A });
});
