import { z } from "zod";
import { responseComponent } from "../registry.js";
import { isoDateTime, uuidString } from "./common.js";
import { landingLink, verifiedListingSalary } from "./job-landings.js";
import { publicSalarySchema } from "./pipeline.js";

/**
 * Listing wire contracts for the two product read surfaces:
 * `GET /listings` (public corpus browse) and `GET /listings/recommended`
 * (personalized feed).
 *
 * Both are exact field allowlists. The recommended feed in particular used to
 * answer with a `{ ...candidate, ...display }` spread, which made the wire
 * shape a side effect of whatever the retrieval queries happened to SELECT.
 * `apps/api/src/api-lib/recommended-listing-response.ts` is now the projection and
 * this schema is its wire twin: no scoring or readiness internal
 * (`semanticScore`, `requirements`, `companyIndustry`, `descriptionQuality`,
 * `classifiedAt`, `enrichedAt`, `embeddedAt`) appears in either.
 */

const remoteEligibilityConfidence = z.enum(["high", "low"]);

const verifiedSalaryIsOte = z
  .boolean()
  .nullable()
  .describe(
    "Verified pay type of a source-provided salary: true for OTE, false for base pay. Null when no verified verdict exists, including every estimate.",
  );

const listingPublicSalary = publicSalarySchema
  .nullable()
  .optional()
  .describe(
    "The pay the public job page shows, or null when the listing has none that is verified. Absent from an older API.",
  );

/** Public browse listing card (`mapPublicListingRow` over the list select). */
export const publicListingSchema = responseComponent(
  z.object({
    id: uuidString,
    title: z.string(),
    // Resolved employer label: the raw corpus attribution never ships.
    companyName: z.string(),
    companyDomain: z.string().nullable(),
    companyLogoUrl: z.string().nullable(),
    companyDescription: z.string().nullable(),
    isDreamwork500: z.boolean(),
    location: z.string().nullable(),
    locationCountryCode: z.string().nullable(),
    remoteType: z.string().nullable(),
    remoteEligibilityCountries: z.array(z.string()).nullable(),
    remoteEligibilitySource: z
      .enum(["parsed", "ats", "application", "llm", "manual", "source_scope"])
      .nullable(),
    remoteEligibilityConfidence: remoteEligibilityConfidence.nullable(),
    salary: z.string().nullable(),
    salaryMin: z.int().nullable(),
    salaryMax: z.int().nullable(),
    salarySource: z.string().nullable(),
    salaryCurrency: z.string().nullable(),
    salaryPeriod: z.string().nullable(),
    salaryLocalMin: z.int().nullable(),
    salaryLocalMax: z.int().nullable(),
    salaryIsOte: verifiedSalaryIsOte,
    department: z.string().nullable(),
    sourceUrl: z.string().nullable(),
    platform: z.string(),
    postedAt: isoDateTime.nullable(),
    sourceUpdatedAt: isoDateTime.nullable(),
    // When Dreamwork first saw the posting; `addedAfter` filters on it.
    firstSeenAt: isoDateTime,
    createdAt: isoDateTime,
    functionPrimary: z.string().nullable(),
    seniorityLevel: z.string().nullable(),
    techStack: z.array(z.string()).nullable(),
    hasEquity: z.boolean().nullable(),
    hasBonus: z.boolean().nullable(),
    hasHealthcare: z.boolean().nullable(),
    isAiRole: z.boolean().nullable(),
    aiRoleKind: z.string().nullable(),
    aiRoleConfidence: z.number().nullable(),
    aiRoleReason: z.string().nullable(),
    publicSalary: listingPublicSalary,
    postedPay: z
      .string()
      .nullable()
      .optional()
      .describe(
        "The employer's stated pay as a job list prints it, also when `publicSalary` is null. Null for an estimate or on-target earnings, and when no pay is shown.",
      ),
    employmentType: z.string().nullable().optional(),
    appliesOnEmployerSite: z
      .boolean()
      .optional()
      .describe(
        "True when the employer takes applications only on its own site, so Dreamwork cannot send one.",
      ),
    saved: z
      .boolean()
      .nullable()
      .optional()
      .describe(
        "True when the caller has the role in their pipeline. Present only on a checked read (`checkOpen`) by a verified account; null when the pipeline could not be read.",
      ),
    applied: z
      .boolean()
      .nullable()
      .optional()
      .describe("True when the caller applied to the role. Present and null as `saved` is."),
  }),
  {
    id: "PublicListing",
    description:
      "One public browse listing card. Description bodies, staleness signals, and enrichment evidence belong to the single-listing detail route, not this list.",
  },
);

/** Country scoping actually applied to a browse request, echoed for the chip UI. */
export const appliedLocationSchema = responseComponent(
  z.object({
    countryCode: z.string(),
    source: z.enum(["param", "search", "geo"]),
  }),
  {
    id: "AppliedBrowseLocation",
    description:
      "Country filter the server applied and why: an explicit param, one inferred from the search text, or the request's coarse edge geo.",
  },
);

/**
 * The place a `location` filter resolved to. Null when no label was sent or
 * the label resolved to no place, in which case the route served the set
 * WITHOUT a location filter; a caller that sent one and reads null must not
 * present the page as filtered.
 */
export const appliedLocationFilterSchema = responseComponent(
  z.object({
    kind: z.enum(["radius", "region", "country", "countries"]),
    city: z.string().nullable(),
    regionCode: z.string().nullable(),
    // Null only for the `countries` kind, which names its codes in countryCodes.
    countryCode: z.string().nullable(),
    /** Present only when `kind` is `countries`: the ISO codes the area covers. */
    countryCodes: z.array(z.string()).nullable(),
    radiusKm: z
      .number()
      .nullable()
      .describe("Distance around the city for a radius filter; null otherwise."),
  }),
  {
    id: "AppliedLocationFilter",
    description:
      "Where the request's location label resolved: a city radius, an ISO region, an ISO country, or a named multi-country area (kind `countries`, whose ISO codes are in `countryCodes`). Remote roles open to that place also match. Null when the label named no place: the page is NOT location-filtered and the caller must not present it as filtered.",
  },
);

/** `GET /listings` 200 body. */
export const listingsResponseSchema = responseComponent(
  z.object({
    listings: z.array(publicListingSchema),
    count: z
      .int()
      .describe(
        "Deprecated alias of `total`, kept for existing consumers. NOT the number of rows in `listings` — a request with limit=3 returns count=1000 alongside 3 rows. Read `listings.length` for the page size.",
      ),
    total: z
      .int()
      .describe(
        "Matching listings, counted up to a cap of 1000. When `totalCapped` is true this is a minimum, not the true total.",
      ),
    totalCapped: z
      .boolean()
      .describe(
        "True when `total` is a minimum: matches passed the 1000 cap, or the count ran too long and `total` covers the rows up to this page plus one. Present so a client can render '1000+' or '26+' rather than a wrong exact number.",
      ),
    pageSize: z
      .int()
      .min(1)
      .describe(
        "The clamped page size this request selected: what the server actually fetched rows for, after the caller's limit was clamped to the plan cap. A short page means rows retired during hydration, not that fewer were selected. A paging client advances its offset by this, never by the row count it received, or a row that retired mid-page is served twice. A `checkOpen` walk follows `nextPage` instead.",
      ),
    nextPage: z
      .object({
        offset: z.int().min(0),
        after: z.string().describe("Send back unchanged as `after`."),
      })
      .nullable()
      .optional()
      .describe(
        "Only on a checked page (`checkOpen`): the `offset` and `after` to send for the next one, or null at the end of the walk. A checked page may be short or empty before the end.",
      ),
    appliedLocation: appliedLocationSchema.nullable(),
    locationFilter: appliedLocationFilterSchema.nullable(),
  }),
  { id: "ListingsResponse", description: "Public listing browse page." },
);

/** Opt-in machine inventory page; completion is nextCursor=null, not a count. */
export const listingInventoryResponseSchema = responseComponent(
  z.object({
    listings: z.array(publicListingSchema),
    nextCursor: z.string().nullable(),
    /** Present (true) only when a keyless walk was cut short at the 1000-row guest cap; signing in lifts it. */
    walkCapped: z.boolean().optional(),
    appliedLocation: appliedLocationSchema.nullable(),
    locationFilter: appliedLocationFilterSchema.nullable(),
  }),
  { id: "ListingInventoryResponse", description: "Bounded UUID-ordered inventory page. Rows inserted after the first request are excluded; current serving eligibility is rechecked on every page. This is not a transactional snapshot. A keyless (unauthenticated) walk serves at most 1000 rows across all its pages and ends with walkCapped=true; an authenticated walk has no row cap." },
);

export const listingsPageResponseSchema = responseComponent(
  z.union([listingsResponseSchema, listingInventoryResponseSchema]),
  { id: "ListingsPageResponse", description: "Offset browse or opt-in cursor inventory response." },
);

const publicListingDetail = publicListingSchema.extend({
  isDiscoveryServable: z.boolean(),
  description: z.string().nullable(),
  descriptionHtml: z.string().nullable(),
  hasFullDescription: z.boolean(),
  locationCity: z.string().nullable(),
  locationState: z.string().nullable(),
  locationCountry: z.string().nullable(),
  employmentType: z.string().nullable(),
  validThrough: isoDateTime.nullable(),
  authoritativeRequisitionId: z.string().nullable(),
  isCanonical: z.boolean(),
  companyPageIndexable: z.boolean(),
  companySearchPromotionAllowed: z.boolean(),
  publicPageHidden: z
    .boolean()
    .describe("True when guests and crawlers get a 410 for the public page of this job."),
  verifiedBenefits: z.array(
    z.object({
      kind: z.enum(["equity", "bonus", "healthcare"]),
      provenance: z.enum([
        "description_explicit",
        "structured_listing_evidence",
        "classifier",
      ]),
      reasonCode: z.enum([
        "explicit_equity_compensation",
        "explicit_bonus_compensation",
        "explicit_health_coverage",
        "trusted_structured_evidence",
        "classifier_verdict",
      ]),
    }),
  ),
  verifiedSalary: verifiedListingSalary.nullable(),
  publicSalary: publicSalarySchema.nullable(),
});

const publicJobSeoContractVersion = z.literal(2);

const unconfirmedWindow = {
  lastConfirmedAt: isoDateTime,
  expiresAt: isoDateTime,
};

/** `GET /listings/{id}` 200 body: exactly one of four shapes. */
export const listingDetailResponseSchema = responseComponent(
  z.union([
    z.object({
      listing: publicListingDetail,
      landingLinks: z
        .array(landingLink)
        .optional()
        .describe(
          "Indexable landing pages that cover this listing, largest first. Present only when the request sends landingLinks=true; empty when none apply or the landing snapshot is unavailable.",
        ),
      postingClosed: z
        .literal(true)
        .optional()
        .describe(
          "The employer has closed this role. Present only when the request sends checkOpen=true, the caller may start a check, and the check finds it gone.",
        ),
      publicJobSeoContractVersion,
    }),
    z.object({ canonicalListingId: uuidString, publicJobSeoContractVersion }),
    z.object({
      graceListing: z.object({
        listing: publicListingDetail,
        reason: z.literal("source_cadence_grace"),
        ...unconfirmedWindow,
      }),
      publicJobSeoContractVersion,
    }),
    z.object({
      tombstone: z.object({
        listing: z.object({
          id: uuidString,
          title: z.string(),
          companyName: z.string(),
          companyDomain: z.string().nullable(),
          companyLogoUrl: z.string().nullable(),
          isDreamwork500: z.boolean(),
          companyPageIndexable: z.boolean(),
          publicPageHidden: z.boolean(),
          location: z.string().nullable(),
          remoteType: z.string().nullable(),
          sourceUrl: z.string().nullable(),
        }),
        reason: z.literal("recent_source_miss"),
        ...unconfirmedWindow,
      }),
      publicJobSeoContractVersion,
    }),
  ]),
  {
    id: "ListingDetailResponse",
    description:
      "A live listing, a redirect to its canonical copy, a listing being reconfirmed with its source, or a tombstone for a recently retired one.",
  },
);

export const listingDetailNotFoundSchema = responseComponent(
  z.object({
    error: z.literal("Listing not found"),
    reason: z.string(),
    gone: z.boolean().describe("True when the removal is definite."),
  }),
  { id: "ListingDetailNotFound", description: "No public page for this listing id." },
);

/** One personalized recommendation card (`toRecommendedListingResponse`). */
export const recommendedListingSchema = responseComponent(
  z.object({
    id: uuidString,
    title: z.string(),
    companyName: z.string(),
    companyDomain: z.string().nullable(),
    companyLogoUrl: z.string().nullable(),
    companyDescription: z.string().nullable(),
    location: z.string().nullable(),
    locationCity: z.string().nullable(),
    locationState: z.string().nullable(),
    locationCountry: z.string().nullable(),
    remoteType: z.string().nullable(),
    remoteEligibilityCountries: z.array(z.string()).nullable(),
    remoteEligibilityConfidence: remoteEligibilityConfidence.nullable(),
    salary: z.string().nullable(),
    salaryMin: z.int().nullable(),
    salaryMax: z.int().nullable(),
    salarySource: z.string().nullable(),
    salaryCurrency: z.string().nullable(),
    salaryPeriod: z.string().nullable(),
    salaryLocalMin: z.int().nullable(),
    salaryLocalMax: z.int().nullable(),
    salaryIsOte: verifiedSalaryIsOte,
    publicSalary: listingPublicSalary,
    department: z.string().nullable(),
    sourceUrl: z.string().nullable(),
    platform: z.string().nullable(),
    postedAt: isoDateTime.nullable(),
    sourceUpdatedAt: isoDateTime.nullable(),
    firstSeenAt: isoDateTime.nullable(),
    createdAt: isoDateTime,
    functionPrimary: z.string().nullable(),
    seniorityLevel: z.string().nullable(),
    techStack: z.array(z.string()).nullable(),
    employmentType: z.string().nullable(),
    hasEquity: z.boolean().nullable(),
    hasBonus: z.boolean().nullable(),
    hasHealthcare: z.boolean().nullable(),
    isAiRole: z.boolean().nullable(),
    aiRoleKind: z.string().nullable(),
    aiRoleConfidence: z.number().nullable(),
    aiRoleReason: z.string().nullable(),
    matchScore: z
      .number()
      .describe(
        "Raw blended match score. Read `scoringVersion` to pick the display curve.",
      ),
    matchReasons: z.array(z.string()),
    isNew: z.boolean(),
    autopilotSkipReason: z
      .string()
      .nullable()
      .describe(
        "Why Autopilot's fit check turned this job down for the viewer, in one line written to them. Null unless that is the job's latest Autopilot verdict.",
      ),
  }),
  {
    id: "RecommendedListing",
    description:
      "One personalized recommendation card. Scoring and readiness internals stay server-side; only matchScore/matchReasons are exposed.",
  },
);

/**
 * Fixed-vocabulary, integer-only serving diagnostics mirrored from the
 * Server-Timing header (Vercel's external rewrite can strip it). No user,
 * search, location, or cache-key data is carried.
 */
export const recommendationTimingSchema = responseComponent(
  z.object({
    totalMs: z.int(),
    prefetchMs: z.int(),
    persistedMs: z.int(),
    semanticMs: z.int(),
    fallbackMs: z.int(),
    hydrateMs: z.int(),
    cacheTier: z.enum([
      "l1",
      "l2",
      "l2-grace",
      "live",
      "fast-serve",
      "coalesced-live",
      "pending",
    ]),
  }),
  {
    id: "RecommendationTiming",
    description:
      "Which layer served the candidate pool and how long each retrieval stage took, in milliseconds.",
  },
);

/** `GET /listings/recommended` 200 body. */
export const recommendedListingsResponseSchema = responseComponent(
  z.object({
    listings: z.array(recommendedListingSchema),
    /**
     * Each listing's offset in the walk, in the order of `listings`. A row
     * that closed after the pool was built is left out and keeps its offset.
     */
    listingOffsets: z.array(z.int()),
    count: z.int(),
    totalAvailable: z.int(),
    requestedLimit: z.int(),
    requestedOffset: z.int(),
    candidatePoolCount: z.int(),
    newListingsCount: z.int(),
    semantic: z.boolean(),
    /**
     * "pending": a signed-in account has no profile embedding and no
     * persisted pool yet, so no rows are served (the web keeps its processing
     * state and re-polls). "ready" everywhere else, including guest and
     * filtered feeds that legitimately serve the fallback lane.
     */
    poolStatus: z.enum(["ready", "pending"]),
    /**
     * False when the pool is not the one built for the current profile
     * version: a version-grace serve of an older pool, the cold fast-serve
     * fallback, a pending pool, or an in-memory cache hit on an entry either
     * fast path seeded (provisional until the background recompute replaces
     * it). A recompute is converging; callers that show a one-shot count keep
     * polling until this is true. True does not imply `semantic`: a fresh
     * pool can still be the fallback feed when semantic retrieval failed or
     * the profile has no embedding.
     */
    poolFresh: z.boolean(),
    /**
     * What the rows are, in one field. "final": ranked, the pool built for
     * the current profile. "provisional": ranked rows from the first pass of
     * a build that is still running; the final pool keeps them in this order
     * and adds rows after them, so totals and `poolVersion` are not final yet
     * (`semantic` is true and `poolFresh` false). "building": no rows yet
     * because a pool is being built (`poolStatus: "pending"`, or an
     * `awaitRanked` request whose build has nothing to show). "fallback":
     * newest-first rows, not ranked. "refreshing": a ranked pool of an older
     * profile version, or one built days ago, which the rebuild replaces. One
     * built days ago is a single page: `totalAvailable` equals `count`, less
     * any `spare` rows.
     * "provisional" and the `awaitRanked` "building" are sent only when
     * first-pass serving is on.
     */
    ranking: z.enum([
      "final",
      "provisional",
      "building",
      "fallback",
      "refreshing",
    ]),
    /**
     * Milliseconds the answering API replica has been answering an
     * `awaitRanked` request for this pool with "building"; 0 for every
     * other response. The server stops after 60 seconds and sends the
     * newest-first page, so a client deadline belongs below that.
     */
    rankingBuildingMs: z.int(),
    /**
     * A new account's one-time fit check of its first matches. "pending": the
     * check is running, and the relevance order of the checked listings
     * changes when it lands, so a client showing that order asks again.
     * "ready": the order already reflects it. "none": no check ran or is
     * running.
     */
    firstMatchRanking: z.enum(["none", "pending", "ready"]),
    hiddenByEligibility: z
      .int()
      .describe(
        "Deprecated, always 0. Kept for existing API consumers; the per-request corpus count behind it was removed.",
      ),
    scoringVersion: z.int(),
    /**
     * Identity of the pool this page was cut from: a digest of the listing
     * ids left after the person's exclusions. Offset pages form one walk only
     * while it holds; a rebuild, a newly saved or dismissed role, or a retired
     * listing changes it, and a client paging by offset may then see a repeat
     * or a skip.
     */
    poolVersion: z.string(),
    locationFilter: appliedLocationFilterSchema.nullable(),
    recommendationTiming: recommendationTimingSchema,
  }),
  {
    id: "RecommendedListingsResponse",
    description: "Personalized listing recommendation page.",
  },
);

const csv = (field: string) =>
  `Comma-separated ${field} values; matched as a union.`;

const truthy =
  'Truthy when the value is "true", "1", or "yes"; any other value is treated as unset.';

const addedAfterDescription =
  "Only listings that entered Dreamwork's index after this ISO 8601 date-time; a malformed value is a 400. A listing can become servable hours after it was first seen, so a poller overlaps its window and drops ids it has already seen.";

/** `GET /listings` query parameters (post-coercion domain). */
export const listListingsQuery = {
  pagination: z.literal("cursor").describe("Opt in to count-free inventory pagination beyond the browse offset ceiling. Cannot combine with offset, sort, or automatic geo."),
  cursor: z.string().max(512).describe("Opaque continuation from the previous inventory page; reuse the same filters. Null nextCursor completes the walk, even when a page is short or empty."),
  limit: z
    .int()
    .min(1)
    .default(25)
    .describe(
      "Page size. The ceiling is plan-owned (anonymous callers get the Free cap) and larger values are clamped, not rejected.",
    ),
  offset: z
    .int()
    .min(0)
    .default(0)
    .describe(
      "Row offset. Results are capped at 1000, so deeper offsets return an empty page with an honest total.",
    ),
  checkOpen: z
    .string()
    .describe(
      `Leave out roles the employer has closed: asks up to ten employers' pages, for three seconds in total. Needs an API key or OAuth token of an account with a verified email, up to 120 searches a minute; otherwise the page shows the stored state. ${truthy}`,
    ),
  after: z
    .string()
    .describe("`nextPage.after` from the previous checked page, sent with its `nextPage.offset`."),
  search: z.string().describe("Free-text search over title/company/location."),
  remote: z.string().describe(`Remote-only filter. ${truthy}`),
  workType: z.string().describe(csv("remote_type")),
  location: z.string().describe("Display label for a structured location filter. Sent alone, it resolves as a named area (\"Europe\", \"European Union\", \"Southern Europe\") or through the gazetteer."),
  locationCity: z.string().describe("Resolved city label for the location filter."),
  locationRegionCode: z.string().describe("Resolved ISO-3166-2 subdivision code for the location filter."),
  locationCountryCode: z.string().regex(/^[A-Z]{2}$/).describe("Resolved ISO-3166-1 alpha-2 country code for the location filter."),
  locationLat: z.number().min(-90).max(90).describe("Resolved latitude for the 50 km city-radius filter."),
  locationLng: z.number().min(-180).max(180).describe("Resolved longitude for the 50 km city-radius filter."),
  country: z
    .string()
    .describe(
      "ISO-3166-1 alpha-2 country filter on the indexed country column; also keeps fully-remote listings.",
    ),
  countryExact: z
    .union([z.string(), z.array(z.string())])
    .describe(
      "Exact country filter for machine consumers; does not union in global-remote listings. Repeatable.",
    ),
  geo: z
    .string()
    .describe(
      'Set to "auto" to default `country` from the request\'s coarse edge geo when no country or location filter was sent.',
    ),
  company: z.string().describe("Company name or domain search."),
  companyDomainExact: z.string().describe("Exact company domain filter."),
  sort: z
    .string()
    .describe(
      'Ordering: "featured" (default browse), "newest" (alias "recent"), "comp-desc", "comp-asc", or legacy "salary". Unrecognized values fall back to the default.',
    ),
  function: z.string().describe(csv("function_primary")),
  seniority: z.string().describe(csv("seniority chip label")),
  seniorityExact: z
    .union([z.string(), z.array(z.string())])
    .describe("Exact canonical seniority for machine consumers. Repeatable."),
  dreamwork500: z.string().describe(`Dreamwork-500 companies only. ${truthy}`),
  startup: z
    .string()
    .describe(
      `Companies whose recorded funding stage is Pre-Seed, Seed, Series A, Series B, or Series C. A company with no recorded stage, a later stage, or an acquisition is excluded. ${truthy}`,
    ),
  aiRole: z.string().describe(`AI roles only. ${truthy}`),
  aiKinds: z
    .string()
    .describe(
      'Exact AI classifier kinds for machine consumers as a comma-separated list: "ai_first", "ai_explicit", or "ai_enabled".',
    ),
  newOnly: z.string().describe(`7-day freshness window. ${truthy}`),
  postedWithin: z
    .int()
    .min(1)
    .max(90)
    .describe(
      "Freshness window in days; generalizes `newOnly` and wins when both are sent.",
    ),
  industry: z.string().describe("Canonical company industry filter."),
  minSalary: z
    .int()
    .describe("Pay floor in thousands of annual USD; keeps listings whose band reaches it."),
  maxSalary: z
    .int()
    .describe("Pay ceiling in thousands of annual USD; keeps listings whose band starts at or under it."),
  equity: z.string().describe(`Equity required. ${truthy}`),
  bonus: z.string().describe(`Bonus required. ${truthy}`),
  healthcare: z.string().describe(`Healthcare required. ${truthy}`),
  internship: z
    .string()
    .describe(
      `Internships, co-ops, and apprenticeships only, detected from employment type, seniority level, or title. ${truthy}`,
    ),
  addedAfter: isoDateTime.describe(addedAfterDescription),
};

/** `GET /listings/recommended` query parameters (post-coercion domain). */
export const recommendedListingsQuery = {
  limit: z
    .int()
    .min(1)
    .max(250)
    .default(200)
    .describe("Page size, clamped to 1-250. Defaults to 200."),
  offset: z.int().min(0).default(0).describe("Row offset. Defaults to 0."),
  spare: z
    .int()
    .min(0)
    .default(0)
    .describe(
      "Rows to add after the page, so a caller can drop some and still fill it. The page's order and the per-company spread stay those of `limit`. `limit` plus `spare` is clamped to 250.",
    ),
  aiRole: z.string().describe(`AI roles only. ${truthy}`),
  startup: listListingsQuery.startup,
  function: z.string().describe(csv("function_primary")),
  seniority: z.string().describe(csv("seniority chip label")),
  remote: z.string().describe(`Remote-only filter. ${truthy}`),
  workType: z.string().describe(csv("remote_type")),
  search: z.string().describe("Free-text search over the candidate pool."),
  location: z.string().describe("Display label for a structured location filter. Sent alone, it resolves as a named area (\"Europe\", \"European Union\", \"Southern Europe\") or through the gazetteer."),
  locationCity: z.string().describe("Resolved city label for the location filter."),
  locationRegionCode: z.string().describe("Resolved ISO-3166-2 subdivision code for the location filter."),
  locationCountryCode: z.string().regex(/^[A-Z]{2}$/).describe("Resolved ISO-3166-1 alpha-2 country code for the location filter."),
  locationLat: z.number().min(-90).max(90).describe("Resolved latitude for the 50 km city-radius filter."),
  locationLng: z.number().min(-180).max(180).describe("Resolved longitude for the 50 km city-radius filter."),
  industry: z.string().describe("Canonical company industry filter."),
  includeIneligible: z
    .string()
    .describe(
      `Escape hatch that disables the work-eligibility filter. ${truthy}`,
    ),
  awaitRanked: z
    .string()
    .describe(
      'Send "1" to get no rows (ranking "building") instead of newest-first rows while a ranked pool is being built. Ignored for a search, for a sort other than relevance, and unless first-pass serving is on.',
    ),
  minSalary: z
    .int()
    .describe("Pay floor in thousands of annual USD; keeps listings whose band reaches it."),
  maxSalary: z
    .int()
    .describe("Pay ceiling in thousands of annual USD; keeps listings whose band starts at or under it."),
  equity: z.string().describe(`Equity required. ${truthy}`),
  bonus: z.string().describe(`Bonus required. ${truthy}`),
  healthcare: z.string().describe(`Healthcare required. ${truthy}`),
  internship: z
    .string()
    .describe(
      `Internships, co-ops, and apprenticeships only, detected from employment type, seniority level, or title. ${truthy}`,
    ),
  newOnly: z.string().describe(`7-day freshness window. ${truthy}`),
  postedWithin: z
    .int()
    .min(1)
    .max(90)
    .describe(
      "Freshness window in days; generalizes `newOnly` and wins when both are sent.",
    ),
  minScore: z
    .number()
    .describe(
      "Match-quality floor on the raw blended matchScore (0-1). Malformed values are ignored.",
    ),
  sort: z
    .string()
    .describe(
      'Ordering override: "newest", "comp-desc", or "comp-asc". Omit for match-score order.',
    ),
  addedAfter: isoDateTime.describe(addedAfterDescription),
};
