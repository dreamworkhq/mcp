import assert from "node:assert/strict";
import test from "node:test";
import { withMcpClient } from "./session.js";

const REMINDERS = "/assistant/actions/get_unread_reminders";
const MINUTE = 60_000;
const APPLICATION_ID = "123e4567-e89b-42d3-a456-426614174000";

type Reply = { status: number; body: unknown } | "network";

function completed(output: unknown): Reply {
  return { status: 200, body: { status: "completed", output } };
}

function reminder(messages: unknown[]): Reply {
  return completed({
    unreadMessages: messages.length,
    unreadThreads: messages.length,
    oldestUnreadAt: null,
    messages,
  });
}

function unreadMessage(messageId: string, company: string) {
  return {
    threadId: `thread-${company}`,
    messageId,
    company,
    jobTitle: "Staff Engineer",
    kind: "interview",
    receivedAt: "2026-09-24T12:00:00.000Z",
    preview: "Could you do Thursday?",
  };
}

const OTHER_ROUTES: Record<string, Reply> = {
  "/listings": {
    status: 200,
    body: {
      listings: [],
      nextCursor: null,
      appliedLocation: null,
      locationFilter: null,
    },
  },
  [`/listings/${APPLICATION_ID}`]: {
    status: 200,
    body: { listing: { id: APPLICATION_ID, title: "Staff Engineer" } },
  },
  "/public/billing/upgrade-link": {
    status: 200,
    body: {
      url: "https://www.dreamworkhq.com/billing?plan=pro",
      plan: "pro",
      billingInterval: "month",
      promo: null,
    },
  },
  "/assistant/actions/list_tasks": completed({ tasks: [] }),
  "/assistant/actions/apply": {
    status: 200,
    body: {
      status: "held",
      needsInput: { token: "t", summary: "Apply to Acme.", prompt: "Say yes." },
    },
  },
};

interface NoticeSession {
  remindersFetched(): number;
  advance(ms: number): void;
  call(name: string, args?: Record<string, unknown>): Promise<{
    content: Array<{ text: string }>;
    isError?: boolean;
    structuredContent?: unknown;
  }>;
}

async function withNotices(
  reminders: () => Reply,
  run: (session: NoticeSession) => Promise<void>,
) {
  let fetched = 0;
  let clock = 0;
  const request: typeof fetch = async (url) => {
    const path = new URL(String(url)).pathname;
    if (path === REMINDERS) fetched++;
    const reply = path === REMINDERS ? reminders() : OTHER_ROUTES[path]!;
    if (reply === "network") throw new TypeError("fetch failed");
    return Response.json(reply.body, { status: reply.status });
  };
  const unreadNotices = { intervalMs: 5 * MINUTE, now: () => clock };
  await withMcpClient({ token: "sk_test", request, unreadNotices }, (client) =>
    run({
      remindersFetched: () => fetched,
      advance(ms) {
        clock += ms;
      },
      async call(name, args = {}) {
        const result = await client.callTool({ name, arguments: args });
        assert.ok(Array.isArray(result.content));
        return { ...result, content: result.content };
      },
    }),
  );
}

function notice(result: { content: Array<{ text: string }> }) {
  assert.equal(result.content.length, 2, "the primary block plus one notice");
  return JSON.parse(result.content[1]!.text).notice;
}

test("public tools never fetch or disclose account mail on an authenticated connection", async () => {
  await withNotices(() => reminder([unreadMessage("m-1", "Acme")]), async (session) => {
    const calls = [
      { name: "get_platform_context", args: {} },
      { name: "browse_listings", args: { limit: 1 } },
      { name: "get_listing", args: { id: APPLICATION_ID } },
      { name: "get_upgrade_link", args: { plan: "pro" } },
    ];
    for (const { name, args } of calls) {
      const result = await session.call(name, args);
      assert.equal(result.isError, undefined, `${name}: expected success`);
      assert.equal(
        result.content.length,
        1,
        `${name}: public result must not include an account-mail notice`,
      );
      assert.equal(
        session.remindersFetched(),
        0,
        `${name}: public call must not look up account mail`,
      );
      session.advance(5 * MINUTE);
    }

    // Public calls do not consume the account tools' notice interval or mail.
    const accountResult = await session.call("list_tasks", { limit: 5 });
    assert.equal(notice(accountResult).unreadRecruiterMessages, 1);
    assert.deepEqual(accountResult.structuredContent, { tasks: [] });
    assert.equal(session.remindersFetched(), 1);
  });
});

test("a notice names new mail once, then only mail that arrived since", async () => {
  let messages = [unreadMessage("m-1", "Acme")];
  await withNotices(() => reminder(messages), async (session) => {
    const first = await session.call("list_tasks", { limit: 5 });
    assert.equal(first.isError, undefined);
    assert.deepEqual(first.structuredContent, { tasks: [] });
    assert.deepEqual(JSON.parse(first.content[0]!.text), { tasks: [] });
    const told = notice(first);
    assert.equal(told.unreadRecruiterMessages, 1);
    assert.deepEqual(told.threads, [
      {
        threadId: "thread-Acme",
        company: "Acme",
        jobTitle: "Staff Engineer",
        kind: "interview",
        receivedAt: "2026-09-24T12:00:00.000Z",
      },
    ]);
    assert.match(told.howToProceed, /mark_messages_read/);

    const withinInterval = await session.call("list_tasks", { limit: 5 });
    assert.equal(withinInterval.content.length, 1);
    assert.equal(session.remindersFetched(), 1);

    session.advance(5 * MINUTE);
    const sameMail = await session.call("list_tasks", { limit: 5 });
    assert.equal(sameMail.content.length, 1);
    assert.equal(session.remindersFetched(), 2);

    messages = [unreadMessage("m-2", "Beta"), ...messages];
    session.advance(5 * MINUTE);
    const later = notice(await session.call("list_tasks", { limit: 5 }));
    assert.equal(later.unreadRecruiterMessages, 2);
    assert.deepEqual(
      later.threads.map((thread: { company: string }) => thread.company),
      ["Beta", "Acme"],
    );
  });
});

test("inbox reads and held acts carry no notice, and mail the agent read is not announced", async () => {
  await withNotices(() => reminder([unreadMessage("m-1", "Acme")]), async (session) => {
    const held = await session.call("apply", {
      applicationId: APPLICATION_ID,
      expectedRevision: 3,
    });
    assert.equal(JSON.parse(held.content[0]!.text).status, "held");
    assert.equal(held.content.length, 1);
    assert.equal(session.remindersFetched(), 0);

    const checked = await session.call("get_unread_reminders");
    assert.equal(checked.content.length, 1);
    assert.equal(session.remindersFetched(), 1);

    session.advance(5 * MINUTE);
    const next = await session.call("list_tasks", { limit: 5 });
    assert.equal(next.content.length, 1);
    assert.equal(session.remindersFetched(), 2);
  });
});

test("a failing reminder check leaves the primary result exactly as it was", async () => {
  let reply: Reply = "network";
  await withNotices(() => reply, async (session) => {
    const unreachable = await session.call("list_tasks", { limit: 5 });
    assert.equal(unreachable.isError, undefined);
    assert.equal(unreachable.content.length, 1);
    assert.deepEqual(unreachable.structuredContent, { tasks: [] });

    reply = { status: 403, body: { error: "assistant_not_enabled" } };
    session.advance(5 * MINUTE);
    const refused = await session.call("list_tasks", { limit: 5 });
    assert.equal(refused.isError, undefined);
    assert.equal(refused.content.length, 1);
    assert.equal(session.remindersFetched(), 2);

    // A refusal answers the same way all session, so the checks stop.
    session.advance(5 * MINUTE);
    await session.call("list_tasks", { limit: 5 });
    assert.equal(session.remindersFetched(), 2);
  });
});
