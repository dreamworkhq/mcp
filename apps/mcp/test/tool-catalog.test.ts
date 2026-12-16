import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import test from "node:test";
import { dataActions, toMcpToolDefinitions } from "@jobless/assistant-contracts";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { REPO_ROOT, renderAll } from "../scripts/tool-docs.js";
import { PUBLIC_MCP_TOOL_NAMES } from "../src/mcp.js";
import { withMcpClient } from "./session.js";

// Material tools expose document bodies which the registry versions withhold.
const HAND_WRITTEN_TOOLS = [
  "add_contact",
  "add_jobs",
  "browse_listings",
  "generate_outreach",
  "generate_resume",
  "get_application_materials",
  "get_generated_resumes",
  "get_listing",
  "get_market_pulse",
  "get_platform_context",
  "get_top_hiring_companies",
  "get_profile",
  "get_stats",
  "get_upgrade_link",
  "list_contacts",
  "list_interviews",
  "reopen_application_materials",
  "submit_feedback",
  "update_application_materials",
  "update_profile",
  "upload_resume",
];

const EXPECTED_TOOLS = [
  ...toMcpToolDefinitions(dataActions).map((definition) => definition.name),
  ...HAND_WRITTEN_TOOLS,
].sort();

const { tools } = await withMcpClient({ token: "" }, (client) => client.listTools());
const names = new Set(tools.map((tool) => tool.name));

test("every keyless tool name is registered on the server", () => {
  for (const name of PUBLIC_MCP_TOOL_NAMES) {
    assert.equal(names.has(name), true, `${name} is public but not registered`);
  }
});

test("registered tool catalog is the registry's exposed actions plus the hand-written set", () => {
  assert.deepEqual(tools.map((t) => t.name).sort(), EXPECTED_TOOLS);
});

test("every tool declares a title, description, and deliberate annotations", () => {
  for (const tool of tools) {
    assert.ok(tool.title && tool.title.length > 0, `${tool.name}: no title`);
    assert.ok(
      tool.description && tool.description.length > 0,
      `${tool.name}: no description`,
    );
    assert.ok(tool.annotations, `${tool.name}: no annotations`);
    assert.equal(
      tool.annotations.title,
      tool.title,
      `${tool.name}: annotation title must name the tool`,
    );
    assert.equal(
      typeof tool.annotations.readOnlyHint,
      "boolean",
      `${tool.name}: readOnlyHint must be explicitly declared`,
    );
    assert.equal(
      typeof tool.annotations.destructiveHint,
      "boolean",
      `${tool.name}: destructiveHint must be explicitly declared`,
    );
    assert.equal(
      typeof tool.annotations.openWorldHint,
      "boolean",
      `${tool.name}: openWorldHint must be explicitly declared`,
    );
    if (tool.annotations.readOnlyHint) {
      assert.equal(
        tool.annotations.destructiveHint,
        false,
        `${tool.name}: a read-only tool is not destructive`,
      );
    }
    assert.equal(
      tool.inputSchema.type,
      "object",
      `${tool.name}: input schema must be an object schema`,
    );
  }
});

test("registry hints are published as declared, including non-destructive writes", () => {
  for (const definition of toMcpToolDefinitions(dataActions)) {
    const tool = tools.find((entry) => entry.name === definition.name);
    assert.ok(tool, `${definition.name}: not registered`);
    assert.equal(tool.annotations?.readOnlyHint, definition.annotations.readOnlyHint);
    assert.equal(tool.annotations?.openWorldHint, definition.annotations.openWorldHint);
    assert.equal(
      tool.annotations?.destructiveHint,
      definition.annotations.readOnlyHint
        ? false
        : definition.annotations.destructiveHint,
      `${definition.name}: a write's destructiveHint must survive registration`,
    );
  }
});

const STRUCTURED_TOOLS = [
  "get_platform_context",
  "get_application_materials",
  "update_application_materials",
  "reopen_application_materials",
  "get_profile",
  "get_stats",
  "browse_listings",
];

test("structured tools declare an object output schema", () => {
  for (const name of STRUCTURED_TOOLS) {
    const tool = tools.find((t) => t.name === name);
    assert.ok(tool, `${name}: not registered`);
    assert.ok(tool?.outputSchema, `${name}: expected an outputSchema`);
    assert.equal(
      tool?.outputSchema?.type,
      "object",
      `${name}: output schema must be an object schema`,
    );
  }
});

// The SDK requires structured content on every successful call with an output schema.
// A held action returns only a confirmation request.
test("a holdable registry tool advertises no output schema and takes a confirmation token", () => {
  for (const definition of toMcpToolDefinitions(dataActions)) {
    const action = dataActions.find((entry) => entry.id === definition.name);
    if (action?.authorization.mode !== "command") continue;
    const tool = tools.find((t) => t.name === definition.name);
    assert.ok(tool, `${definition.name}: not registered`);
    assert.equal(
      tool?.outputSchema,
      undefined,
      `${definition.name}: a holdable tool must not advertise an output schema`,
    );
    assert.ok(
      (tool?.inputSchema.properties as Record<string, unknown> | undefined)
        ?.confirmationToken,
      `${definition.name}: a holdable tool must accept a confirmationToken`,
    );
  }
});

test("the generated documentation blocks are the ones checked in", async () => {
  for (const { path, contents } of await renderAll()) {
    const name = relative(REPO_ROOT, path).replaceAll("\\", "/");
    // A CRLF checkout (core.autocrlf=true) reads back with \r\n while the
    // rendered block is joined with \n, so the comparison is
    // newline-insensitive; on LF checkouts (and CI) it is the identity and
    // still catches every content drift.
    assert.equal(
      readFileSync(path, "utf-8").replaceAll("\r\n", "\n"),
      contents.replaceAll("\r\n", "\n"),
      `${name} is stale. Run \`pnpm --filter @dreamworkhq/mcp docs\`.`,
    );
  }
});

async function readPrompts(client: Client) {
  const { prompts } = await client.listPrompts();
  assert.ok(prompts.length > 0, "the server registers workflow prompts");
  const texts = [];
  for (const prompt of prompts) {
    const { messages } = await client.getPrompt({
      name: prompt.name,
      arguments: Object.fromEntries(
        (prompt.arguments ?? [])
          .filter((argument) => argument.required)
          .map((argument) => [argument.name, "example"]),
      ),
    });
    const text = messages
      .map(({ content }) => (content.type === "text" ? content.text : ""))
      .join("\n");
    texts.push({ name: prompt.name, text });
  }
  return texts;
}

test("every tool a workflow prompt names is a tool this server registers", async () => {
  for (const { name, text } of await withMcpClient({ token: "" }, readPrompts)) {
    const named = [...text.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)].map((match) => match[1]!);
    assert.ok(named.length > 0, `${name} names the tools it uses`);
    assert.deepEqual(
      named.filter((tool) => !names.has(tool)),
      [],
      `${name} names tools the server does not register`,
    );
  }
});

for (const distribution of ["default", "openai"] as const) {
  test(`the ${distribution} instructions and workflow prompts name exactly the tools that answer held`, async () => {
    await withMcpClient({ token: "sk_test", distribution }, async (client) => {
      const held = (await client.listTools()).tools
        .filter(
          (tool) =>
            (tool.inputSchema.properties as Record<string, unknown> | undefined)
              ?.confirmationToken,
        )
        .map((tool) => tool.name)
        .sort();
      assert.ok(held.length > 0, "the catalog has tools that answer held");
      assert.equal(
        held.includes("start_checkout"),
        distribution === "default",
        "start_checkout is held on the default catalog and absent from the OpenAI one",
      );

      const inInstructions = /([a-z_, ]+) each answer held/.exec(
        client.getInstructions() ?? "",
      );
      assert.deepEqual(
        inInstructions?.[1]?.trim().split(/, | and /).sort(),
        held,
        "the server instructions name a different set of held tools",
      );

      for (const { name, text } of await readPrompts(client)) {
        const inRules = /((?:`[a-z_]+`[, and]*)+) answer held first/.exec(text);
        assert.deepEqual(
          [...(inRules?.[1] ?? "").matchAll(/`([a-z_]+)`/g)]
            .map((match) => match[1]!)
            .sort(),
          held,
          `${name}: its rules name a different set of held tools`,
        );
      }
    });
  });
}
