import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { ApiClient } from "../src/client.js";
import { createMcpServer } from "../src/mcp.js";

const LISTING_ID = "123e4567-e89b-42d3-a456-426614174000";

for (const { name, version, onInitialize } of [
  { name: "claude-code", version: "1.2.0", onInitialize: true },
  { name: "cursor", version: "0.9", onInitialize: false },
]) {
  const when = onInitialize ? "during initialize" : "on the first call if initialization missed it";
  test(`captures the client identity ${when}`, async (t) => {
    let header: string | null = null;
    t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
      header = new Headers(init.headers).get("x-dreamwork-client");
      return Response.json({ listing: { id: LISTING_ID, title: "Staff Engineer" } });
    });

    const api = new ApiClient("https://api.example.test", "");
    assert.equal(api.hasClientInfo, false);
    const server = createMcpServer(api);
    if (!onInitialize) server.server.oninitialized = undefined;
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name, version });
    t.after(() => client.close());
    t.after(() => server.close());
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
    assert.equal(api.hasClientInfo, onInitialize);

    const result = await client.callTool({ name: "get_listing", arguments: { id: LISTING_ID } });
    assert.equal(result.isError, undefined);
    assert.equal(api.hasClientInfo, true);
    assert.equal(header, `${name}/${version}`);
  });
}
