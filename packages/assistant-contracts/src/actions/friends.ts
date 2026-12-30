import { z } from "zod";
import { defineAction } from "../action.js";
import { ASSISTANT_EVENTS } from "../events.js";

/**
 * "Get a friend hired" (docs/FRIEND_SHORTLISTS.md). The person shares a link;
 * Dream never contacts the friend. The routes behind both actions refuse an
 * API key or OAuth token (`SESSION_ONLY_ROUTES`), so neither is offered to MCP.
 */
const friendOfferSchema = z.object({
  friendFreeDays: z.int().describe("Free days the friend gets on joining."),
  senderFreeDays: z
    .int()
    .describe("Free days the person gets once the friend makes a first payment."),
});

const friendShortlistStatusSchema = z.enum(["building", "ready", "failed"]);
const friendMessaging = { mode: "session", webPath: "/profile?section=friend" } as const;

export const friendActions = [
  defineAction({
    id: "get_friend_referrals",
    kind: "data",
    messaging: friendMessaging,
    risk: "read",
    title: "Read the person's friend invite link and shortlists",
    description:
      "The person's own invite link (it works for any friend, with nothing to look up), the shortlists they have made for friends with each one's share link once ready, whether a friend joined through it, and how many friends joined and earned them free days. Use it when they ask for their referral or invite link, or how a shortlist they made is doing. To make a new shortlist, use `start_friend_shortlist`. The person shares every link themselves.",
    input: z.object({}),
    output: z.object({
      inviteUrl: z.string().describe("The person's own invite link."),
      offer: friendOfferSchema,
      shortlists: z
        .array(
          z.object({
            id: z.string(),
            status: friendShortlistStatusSchema,
            friendFirstName: z.string().nullable(),
            shareUrl: z
              .string()
              .nullable()
              .describe("Null until the shortlist is ready, and for a failed or deleted one."),
            roles: z.int().describe("Roles on a ready shortlist."),
            createdAt: z.string(),
            joined: z.boolean().describe("A friend signed up through this link."),
          }),
        )
        .describe("Newest first, at most twenty."),
      referrals: z.object({
        joined: z.int().describe("Friends who signed up through any of their links."),
        rewarded: z
          .int()
          .describe("Of those, friends whose first payment earned the person their free days."),
      }),
    }),
    authorization: { mode: "none" },
    carriesThirdPartyText: "none",
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: false,
      reason: "unsafe_unattended",
      note: "Its routes are session-only, so an API key or OAuth token is refused.",
    },
  }),

  defineAction({
    id: "start_friend_shortlist",
    kind: "data",
    messaging: friendMessaging,
    risk: "async",
    title: "Start a job shortlist for a friend",
    description:
      "Builds a shareable page of up to ten roles that fit a friend, from the friend's LinkedIn profile link, which is the only input: ask the person for it when they have not given one, and never guess it. Takes about thirty seconds; the result carries `shareUrl` once ready, or `status: \"building\"` when it is still going, in which case `get_friend_referrals` returns the link shortly. Ten shortlists a day. When they have no LinkedIn link for the friend, give them their invite link from `get_friend_referrals` instead. Dream never contacts the friend: the person shares the link.",
    input: z.object({
      linkedinUrl: z
        .string()
        .min(1)
        .max(500)
        .describe("The friend's LinkedIn profile link, as the person gave it."),
    }),
    output: z.object({
      id: z.string(),
      status: friendShortlistStatusSchema,
      friendFirstName: z.string().nullable(),
      shareUrl: z.string().nullable().describe("The link to share; null while building."),
      roles: z.int(),
      offer: friendOfferSchema,
    }),
    authorization: { mode: "receipt" },
    invalidates: [],
    event: ASSISTANT_EVENTS.ACTION_COMPLETED,
    mcp: {
      expose: false,
      reason: "unsafe_unattended",
      note: "Its routes are session-only, so an API key or OAuth token is refused.",
    },
  }),
] as const;
