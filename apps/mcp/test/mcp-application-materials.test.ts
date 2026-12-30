import assert from "node:assert/strict";
import test from "node:test";
import { firstText, withMcpClient } from "./session.js";

const APPLICATION_ID = "11111111-1111-4111-8111-111111111111";

function materials(revision: number, pdfBase64: string | null = "cGRm") {
  return {
    materials: {
      revision,
      resumeVariant: "default",
      coverLetter: "Reviewed letter",
      coverLetterIncluded: true,
      locked: false,
      defaultResume: { html: "Reviewed resume", pdfBase64 },
      tailoredResume: { html: "Tailored resume", pdfBase64 },
    },
  };
}

test("application material tools preserve revisions across their API proxies", async () => {
  const requests: Array<{ method: string; path: string; body: unknown }> = [];
  const request: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    requests.push({ method, path: url.pathname, body });

    let response: unknown;
    if (url.pathname === `/applications/${APPLICATION_ID}/pack`) {
      response = materials(1);
    } else if (
      url.pathname === `/applications/${APPLICATION_ID}/materials` &&
      method === "PATCH"
    ) {
      response = materials(2);
    } else if (
      url.pathname === `/applications/${APPLICATION_ID}/materials/reopen`
    ) {
      response = materials(3);
    } else {
      throw new Error(`Unexpected request: ${method} ${url.pathname}`);
    }
    return Response.json(response);
  };
  await withMcpClient({ token: "sk_test", request }, async (client) => {
    const getResult = await client.callTool({
      name: "get_application_materials",
      arguments: { applicationId: APPLICATION_ID },
    });
    assert.deepEqual(getResult.structuredContent, materials(1, null));

    const updateResult = await client.callTool({
      name: "update_application_materials",
      arguments: {
        applicationId: APPLICATION_ID,
        expectedRevision: 1,
        resumeVariant: "default",
        coverLetterIncluded: false,
      },
    });
    assert.deepEqual(updateResult.structuredContent, materials(2, null));

    const reopenResult = await client.callTool({
      name: "reopen_application_materials",
      arguments: { applicationId: APPLICATION_ID },
    });
    assert.deepEqual(reopenResult.structuredContent, materials(3, null));

    assert.deepEqual(requests, [
      {
        method: "GET",
        path: `/applications/${APPLICATION_ID}/pack`,
        body: undefined,
      },
      {
        method: "PATCH",
        path: `/applications/${APPLICATION_ID}/materials`,
        body: {
          expectedRevision: 1,
          resumeVariant: "default",
          coverLetterIncluded: false,
        },
      },
      {
        method: "POST",
        path: `/applications/${APPLICATION_ID}/materials/reopen`,
        body: {},
      },
    ]);
  });
});

test("an account outside the Applications rollout is told so, not handed a malformed-data error", async () => {
  const request = async () => Response.json({ status: "ready", materials: null });
  await withMcpClient({ token: "sk_test", request }, async (client) => {
    const result = await client.callTool({
      name: "get_application_materials",
      arguments: { applicationId: APPLICATION_ID },
    });
    assert.equal(result.isError, true);
    const text = firstText(result);
    assert.match(text, /not available to this account/);
    assert.doesNotMatch(text, /malformed/);
  });
});

test("application material read exposes draft edit targets without the rest of the pack", async () => {
  const answer = {
    id: "synthetic-prose-question",
    questionText: "Describe a project.",
    generatedAnswer: "I built a fictional demo.\nIt used a queue.",
    type: "textarea",
  };
  const choice = {
    id: "synthetic-choice-question",
    questionText: "Preferred setup?",
    generatedAnswer: "Remote",
    type: "select",
    options: [{ label: "Remote" }, { label: "Hybrid" }],
  };
  let draftAnswers: unknown = [{
    ...answer,
    approved: false,
    required: true,
    privateExtra: "not-a-draft-answer-field",
  }, choice];
  const request = async () => Response.json({
    ...materials(4),
    answers: draftAnswers,
    record: { unrelated: "not-a-material-field" },
  });
  await withMcpClient({ token: "sk_test", request }, async (client) => {
    const read = () => client.callTool({
      name: "get_application_materials",
      arguments: { applicationId: APPLICATION_ID },
    });
    const result = await read();
    const expected = { ...materials(4, null), answers: [answer, choice] };
    assert.deepEqual(result.structuredContent, expected);
    assert.deepEqual(JSON.parse(firstText(result)), expected);

    draftAnswers = [];
    assert.deepEqual((await read()).structuredContent, { ...materials(4, null), answers: [] });

    draftAnswers = [{ ...answer, generatedAnswer: 42 }];
    const malformed = await read();
    assert.equal(malformed.isError, true);
    assert.equal(malformed.structuredContent, undefined);
    assert.doesNotMatch(JSON.stringify(malformed.content), /synthetic-prose-question|not-a-material-field/);
  });
});
