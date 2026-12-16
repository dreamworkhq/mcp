import assert from "node:assert/strict";
import test from "node:test";
import { firstText, withMcpClient } from "./session.js";

const UUID = "123e4567-e89b-42d3-a456-426614174000";

for (const name of ["get_profile", "get_stats"]) {
  test(`${name} gives guests key guidance without calling the API`, async (t) => {
    const request = t.mock.fn(async () => Response.json({}));
    const result = await withMcpClient({ token: "", request }, (client) =>
      client.callTool({ name, arguments: {} }),
    );
    assert.equal(result.isError, true);
    assert.match(firstText(result), /No API key/);
    assert.match(firstText(result), /DREAMWORK_API_KEY/);
    assert.equal(request.mock.callCount(), 0);
  });
}

test("API 401 on a configured key says the key was rejected, not missing", async () => {
  const request = async () => Response.json({ error: "unauthorized" }, { status: 401 });
  const result = await withMcpClient({ token: "sk_expired", request }, (client) =>
    client.callTool({ name: "get_stats", arguments: {} }),
  );
  assert.equal(result.isError, true);
  assert.match(firstText(result), /API key rejected/);
  assert.match(firstText(result), /Profile, then MCP/);
  assert.doesNotMatch(firstText(result), /No API key/);
});

test("API 403 keeps the API's own refusal instead of login guidance", async () => {
  const request = async () => Response.json({ error: "applications_preview_unavailable" }, { status: 403 });
  const result = await withMcpClient({ token: "sk_test", request }, (client) =>
    client.callTool({
      name: "reopen_application_materials",
      arguments: { applicationId: UUID },
    }),
  );
  assert.equal(result.isError, true);
  assert.match(firstText(result), /applications_preview_unavailable/);
  assert.doesNotMatch(firstText(result), /No API key/);
});

test("API operational failure surfaces as sanitized isError text", async () => {
  const request = async () =>
    Response.json({ error: { message: "Something broke upstream" } }, { status: 500 });
  const result = await withMcpClient({ token: "sk_test", request }, (client) =>
    client.callTool({ name: "get_listing", arguments: { id: UUID } }),
  );
  assert.equal(result.isError, true);
  assert.match(firstText(result), /Something broke upstream/);
});

test("unreachable API surfaces as a stable sanitized network error", async () => {
  const request = async () => {
    throw new TypeError("fetch failed: getaddrinfo ENOTFOUND internal-host");
  };
  const result = await withMcpClient({ token: "sk_test", request }, (client) =>
    client.callTool({ name: "get_stats", arguments: {} }),
  );
  assert.equal(result.isError, true);
  assert.match(firstText(result), /Unable to reach the Dreamwork API/);
  assert.doesNotMatch(firstText(result), /internal-host/);
});

test("invalid tool input is rejected by schema validation before any API call", async (t) => {
  const request = t.mock.fn(async () => Response.json({}));
  const result = await withMcpClient({ token: "sk_test", request }, (client) =>
    client.callTool({ name: "get_listing", arguments: { id: "not-a-uuid" } }),
  );
  assert.equal(result.isError, true);
  assert.match(firstText(result), /Input validation error/);
  assert.match(firstText(result), /uuid/i);
  assert.equal(request.mock.callCount(), 0);
});

test("get_platform_context returns structuredContent matching its text result", async () => {
  const result = await withMcpClient({ token: "" }, (client) =>
    client.callTool({ name: "get_platform_context", arguments: {} }),
  );
  assert.ok(result.structuredContent);
  const text = JSON.parse(firstText(result));
  assert.equal(text.platform, "Dreamwork");
  assert.deepEqual(text, result.structuredContent);
});

test("submit_feedback sends a guest's report to the feedback route and relays a refusal", async () => {
  const requests: Array<{
    path: string;
    method?: string;
    body: unknown;
    auth: string | null;
  }> = [];
  const responses = [
    { status: 200, body: { received: true } },
    {
      status: 503,
      body: {
        error: "feedback_not_collected",
        message:
          "Dreamwork is not collecting tool feedback right now, so this report was not recorded.",
      },
    },
  ];
  const request: typeof fetch = async (url, init) => {
    requests.push({
      path: new URL(String(url)).pathname,
      method: init?.method,
      body: JSON.parse(String(init?.body)),
      auth: new Headers(init?.headers).get("authorization"),
    });
    const response = responses.shift()!;
    return Response.json(response.body, { status: response.status });
  };
  await withMcpClient({ token: "", request }, async (client) => {
    const report = {
      tool: "browse_listings",
      summary: "function refused a slug",
      details:
        'Called browse_listings with function: ["data-science"] and got an enum error.',
      proposedFix: "Accept the slug.",
    };
    const sent = await client.callTool({
      name: "submit_feedback",
      arguments: report,
    });
    assert.equal(sent.isError, undefined, firstText(sent));
    assert.deepEqual(JSON.parse(firstText(sent)), { received: true });
    assert.deepEqual(requests[0], {
      path: "/public/mcp/feedback",
      method: "POST",
      body: report,
      auth: null,
    });

    const refused = await client.callTool({
      name: "submit_feedback",
      arguments: report,
    });
    assert.equal(refused.isError, true);
    assert.match(firstText(refused), /was not recorded/);
    assert.equal(requests.length, 2);
  });
});
