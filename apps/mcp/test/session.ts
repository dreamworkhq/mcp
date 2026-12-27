import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { ApiClient } from "../src/client.js";
import { createMcpServer, type McpServerOptions } from "../src/mcp.js";

interface Session extends McpServerOptions {
  token: string;
  api?: ApiClient;
  request?: typeof fetch;
}

export async function withMcpClient<T>(
  { token, api, request, ...options }: Session,
  run: (client: Client) => T | Promise<T>,
): Promise<T> {
  const server = createMcpServer(api ?? new ApiClient("https://api.example.test", token), options);
  const client = new Client({ name: "test", version: "0.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const original = globalThis.fetch;
  try {
    if (request) globalThis.fetch = request;
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
    return await run(client);
  } finally {
    globalThis.fetch = original;
    await Promise.all([client.close(), server.close()]);
  }
}

export function firstText(result: Awaited<ReturnType<Client["callTool"]>>): string {
  assert.ok(Array.isArray(result.content));
  const [first] = result.content;
  assert.equal(first?.type, "text");
  assert.equal(typeof first.text, "string");
  return first.text;
}
