import assert from "node:assert/strict";
import test from "node:test";
import { withMcpClient } from "./session.js";

async function profileRequest(name: string, args: Record<string, unknown>) {
  const requests: unknown[] = [];
  const request: typeof fetch = async (_url, init) => {
    requests.push(JSON.parse(String(init?.body)));
    return Response.json({ profile: { id: "profile-1" } });
  };
  await withMcpClient({ token: "sk_test", request }, async (client) => {
    const { tools } = await client.listTools();
    const tool = tools.find((candidate) => candidate.name === name);
    const expectedVersion = tool?.inputSchema.properties
      ?.expectedProfileIdentityVersion as
      | { type?: unknown; exclusiveMinimum?: unknown; description?: unknown }
      | undefined;
    assert.equal(expectedVersion?.type, "integer");
    assert.equal(expectedVersion?.exclusiveMinimum, 0);
    assert.match(String(expectedVersion?.description), /prior get_profile snapshot/i);
    const result = await client.callTool({ name, arguments: args });
    assert.equal(result.isError, undefined);
  });
  assert.equal(requests.length, 1);
  return requests[0];
}

test("update_profile publishes and forwards profile identity authority", async () => {
  const args = { name: "Ada Lovelace", expectedProfileIdentityVersion: 7 };
  assert.deepEqual(await profileRequest("update_profile", args), args);
});

test("update_profile keeps a tone-only write versionless", async () => {
  const args = { tonePreferences: "Concise and direct" };
  assert.deepEqual(await profileRequest("update_profile", args), args);
});

test("update_profile nests coverLettersEnabled under preferences on the wire", async () => {
  const body = await profileRequest("update_profile", {
    coverLettersEnabled: false,
    expectedProfileIdentityVersion: 3,
  });
  assert.deepEqual(body, {
    expectedProfileIdentityVersion: 3,
    preferences: { coverLettersEnabled: false },
  });
});

test("update_profile omits preferences entirely when the flag is not passed", async () => {
  const args = { name: "Ada Lovelace" };
  assert.deepEqual(await profileRequest("update_profile", args), args);
});

test("upload_resume publishes and forwards profile identity authority", async () => {
  const args = {
    content: "cmVzdW1l",
    format: "txt",
    filename: "resume.txt",
    expectedProfileIdentityVersion: 9,
  };
  assert.deepEqual(await profileRequest("upload_resume", args), args);
});
