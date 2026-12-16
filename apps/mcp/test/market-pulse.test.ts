import assert from "node:assert/strict";
import test from "node:test";
import type { fetchMarketPulse } from "../src/market-pulse.js";
import { withMcpClient } from "./session.js";

// Market builders expect the full route response, including the layoffs envelope.
const indexRouteBody = {
  coverage: {
    jobsIndexed: 3_626_813,
    addedLast60d: 400_000,
    firstIndexedAt: "2024-01-01",
  },
  totals: {
    companies: 41_874,
    activeRoles: 774_415,
    newLast7d: 199_541,
    growingCount: 14_065,
    contractingCount: 5_830,
    medianSalary: 132_000,
    aiRoles: 120_000,
  },
  weeklyMovement: { hiringUp: 1_200, pullingBack: 800 },
  standout: {
    domain: "example.com",
    name: "Example",
    currentRoles: 410,
    pct: 74.5,
    addedRoles: 175,
    searchPromotionAllowed: true,
  },
  filtered: { matched: 0, rows: [] },
  query: {},
  generatedAt: "2026-10-20T17:01:43.740Z",
};

const layoffsRouteBody = {
  layoffs: {
    totals: {
      impacted: 87_707,
      companies: 60,
      events: 70,
      matched: 40,
      days: 90,
    },
    recent: [
      {
        company: "Example Corp",
        domain: "examplecorp.com",
        laidOff: 250,
        workforcePct: 5,
        date: "2026-10-18",
        industry: "Technology",
        source: "https://example.com",
        country: "US",
        inIndex: true,
      },
    ],
    industries: [{ industry: "Technology", impacted: 30_000, events: 20 }],
    topCompanies: [
      {
        company: "Example Corp",
        domain: "examplecorp.com",
        totalLaidOff: 5_000,
        eventCount: 2,
        latestDate: "2026-10-18",
        industry: "Technology",
        latestSource: "https://example.com",
        inIndex: true,
      },
    ],
    windowStart: "2026-07-22",
    windowEnd: "2026-10-20",
    sourceLatestDate: "2026-10-18",
    generatedAt: "2026-10-20T17:01:49.475Z",
  },
};

function marketRoutes(responses: Record<string, unknown>): typeof fetch {
  return async (url) => {
    const { pathname, search } = new URL(String(url));
    const body = responses[`${pathname}${search}`];
    assert.ok(body !== undefined, `unexpected request: ${url}`);
    return Response.json(body);
  };
}

test("get_market_pulse validates complete route responses against its advertised schema", async () => {
  const request = marketRoutes({
    "/research/index?sort=active&limit=1": indexRouteBody,
    "/research/layoffs": layoffsRouteBody,
  });
  await withMcpClient({ token: "", request }, async (client) => {
    // The client validates a call only against a schema it has listed.
    const { tools } = await client.listTools();
    assert.ok(tools.find((tool) => tool.name === "get_market_pulse")?.outputSchema);
    const result = await client.callTool({ name: "get_market_pulse", arguments: {} });
    assert.equal(result.isError, undefined);
    const output = result.structuredContent as Awaited<ReturnType<typeof fetchMarketPulse>>;
    assert.equal(output.hiring.companiesTracked, 41_874);
    assert.equal(output.layoffs?.peopleImpacted, 87_707);
    assert.equal(output.layoffs?.topCompanies[0]?.company, "Example Corp");
  });
});

test("get_market_pulse preserves a legitimate null layoffs response", async () => {
  const request = marketRoutes({
    "/research/index?sort=active&limit=1": indexRouteBody,
    "/research/layoffs": { layoffs: null },
  });
  const result = await withMcpClient({ token: "", request }, async (client) => {
    await client.listTools();
    return client.callTool({ name: "get_market_pulse", arguments: {} });
  });
  assert.equal(result.isError, undefined);
  const output = result.structuredContent as Awaited<ReturnType<typeof fetchMarketPulse>>;
  assert.equal(output.layoffs, null);
  assert.equal(output.hiring.activeRoles, 774_415);
});

test("get_top_hiring_companies reads a function by its label or its slug", async () => {
  const requests: string[] = [];
  const request: typeof fetch = async (url) => {
    requests.push(new URL(String(url)).search);
    return Response.json({ ...indexRouteBody, query: { function: "data-science" } });
  };
  await withMcpClient({ token: "", request }, async (client) => {
    for (const spelling of ["Data Science", "data-science", "DATA_SCIENCE"]) {
      const result = await client.callTool({
        name: "get_top_hiring_companies",
        arguments: { function: spelling },
      });
      assert.equal(result.isError, undefined, spelling);
      assert.equal(
        (result.structuredContent as { filters: { function: string } }).filters
          .function,
        "Data Science",
      );
    }
    assert.deepEqual(
      requests.map((search) => new URLSearchParams(search).get("function")),
      ["Data Science", "Data Science", "Data Science"],
    );
    const refused = await client.callTool({
      name: "get_top_hiring_companies",
      arguments: { function: "growth" },
    });
    assert.equal(refused.isError, true);
    assert.equal(requests.length, 3);
  });
});
