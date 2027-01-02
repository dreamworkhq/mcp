import { z } from "zod";
import { requestComponent, responseComponent } from "../registry.js";
import {
  accountRoleSchema,
  billingIntervalSchema,
  isoDateTime,
  subscriptionSourceSchema,
  subscriptionTierSchema,
  uuidString,
} from "./common.js";
import {
  applyNowTrialOfferSchema,
  planPriceCurrencySchema,
} from "./billing.js";
import { meProfileSchema } from "./profile.js";

const timezoneNameSchema = z.string().min(1).max(64).describe("IANA time zone name, such as America/New_York.");

export const updateUserTimezoneRequestSchema = requestComponent(
  z.strictObject({ timezone: timezoneNameSchema.nullable() }),
  { id: "UpdateUserTimezoneRequest", description: "Set the account time zone or clear it with null." },
);

export const userTimezoneResponseSchema = responseComponent(
  z.object({ timezone: timezoneNameSchema.nullable() }),
  { id: "UserTimezoneResponse", description: "The saved account time zone." },
);

export const signOutAllRequestSchema = requestComponent(
  z.strictObject({ userId: uuidString.describe("The account shown at confirmation.") }),
  { id: "SignOutAllRequest", description: "Prevent signing out a different account after a switch." },
);

export const signOutAllRefusalSchema = responseComponent(
  z.object({ error: z.string(), code: z.literal("recent_sign_in_required").optional() }),
  { id: "SignOutAllRefusal", description: "Offer local logout only when the account matches and needs a fresh sign-in." },
);

export const PUSH_ENVIRONMENTS = ["sandbox", "production"] as const;
export type PushEnvironment = (typeof PUSH_ENVIRONMENTS)[number];

/** Apple does not fix the length of a device token. */
export const pushDeviceTokenSchema = z.string().regex(/^[0-9a-f]{32,400}$/);

export const registerPushDeviceRequestSchema = requestComponent(
  z.strictObject({
    environment: z
      .enum(PUSH_ENVIRONMENTS)
      .describe("Which Apple push service issued the token. Debug builds use sandbox."),
    timezone: timezoneNameSchema
      .optional()
      .describe("The phone's IANA time zone. Saved only when the account has none."),
  }),
  { id: "RegisterPushDeviceRequest", description: "The iPhone app build that holds the token." },
);

export const aiConsentSchema = responseComponent(
  z.object({
    userId: uuidString,
    acceptedVersion: z
      .int()
      .nullable()
      .describe("The version of the AI consent text this account agrees to now; null when it never agreed or has withdrawn."),
    withdrawalId: uuidString
      .nullable()
      .describe("The withdrawal in force, null when there is none. Send it back with the next acceptance."),
    recordedAt: isoDateTime.nullable().describe("When the server recorded the answer in force; null when there is none. A yes given offline arrives later than it was given."),
  }),
  { id: "AiConsent", description: "An account's answer to the iPhone app's AI consent text." },
);
export type AiConsent = z.infer<typeof aiConsentSchema>;

export const aiConsentConflictSchema = responseComponent(
  z.object({ error: z.string(), code: z.enum(["ai_consent_withdrawn", "account_mismatch"]) }),
  {
    id: "AiConsentConflict",
    description: "`ai_consent_withdrawn`: a withdrawal newer than this acceptance is in force. `account_mismatch`: another account is signed in.",
  },
);

const aiConsentAnswer = {
  version: z.int().positive().describe("The version of the text the person saw."),
  expectedUserId: uuidString.describe("The account that answered. Another signed-in account gets a 409."),
};

export const acceptAiConsentRequestSchema = requestComponent(
  z.strictObject({
    ...aiConsentAnswer,
    withdrawalId: uuidString
      .nullable()
      .describe("The withdrawal the person had already made when they agreed again. A newer one refuses the acceptance."),
  }),
  { id: "AcceptAiConsentRequest", description: "The person agreed to the AI consent text." },
);

export const withdrawAiConsentRequestSchema = requestComponent(z.strictObject(aiConsentAnswer), {
  id: "WithdrawAiConsentRequest",
  description: "The person took back their agreement to the AI consent text.",
});

export const completeOnboardingRequestSchema = requestComponent(
  z.object({
    timezone: timezoneNameSchema.optional(),
    expectedProfileId: uuidString.optional(),
    expectedProfileIdentityVersion: z.int().positive().optional(),
  }).refine(
    (body) => (body.expectedProfileId === undefined) === (body.expectedProfileIdentityVersion === undefined),
    "Send the profile ID and identity version together.",
  ),
  {
    id: "CompleteOnboardingRequest",
    description: "Send the reviewed profile ID and identity version together. Older clients can omit both. The browser's time zone only fills an empty value.",
  },
);

export const onboardingGateSchema = responseComponent(
  z.object({
    required: z.boolean(),
    requiredVersion: z.int(),
    reason: z.enum([
      "rollout_off",
      "outside_canary",
      "missing_completion",
      "version_outdated",
      "profile_incomplete",
      "complete",
    ]),
  }),
  {
    id: "OnboardingGate",
    description:
      "Server-owned onboarding enforcement decision for the current account and rollout cohort.",
  },
);

/** The `user` object inside `GET /users/me`. */
export const meUserSchema = responseComponent(
  z.object({
    id: uuidString,
    email: z.string(),
    timezone: timezoneNameSchema.nullable(),
    fullName: z
      .string()
      .nullable()
      .describe("Canonical display name from the profile; null when blank."),
    nameStatus: z.enum(["pending", "resolved"]),
    agentEmail: z.string().nullable(),
    agentEmailVerified: z.boolean(),
    // subscriptionTier honors an active admin tier preview;
    // actualSubscriptionTier is the stored subscription ignoring preview.
    // (Kept as bare component refs so the generated doc uses $ref.)
    subscriptionTier: subscriptionTierSchema,
    actualSubscriptionTier: subscriptionTierSchema,
    adminPreviewTier: subscriptionTierSchema.nullable(),
    subscriptionSource: subscriptionSourceSchema,
    subscriptionExpires: isoDateTime.nullable(),
    // Cadence of the Stripe subscription granting the stored tier; null for
    // free, for a plan that never went through Stripe, and for rows written
    // before the interval was recorded.
    subscriptionBillingInterval: billingIntervalSchema.nullable(),
    billingRecovery: z
      .object({
        kind: z.enum([
          "none",
          "update_payment",
          "resume_farcaster",
          "resubscribe",
        ]),
        paidThrough: isoDateTime.nullable(),
      })
      .describe(
        "What would restore paid access. `update_payment`: a linked Stripe subscription whose payment failed, fixed in the billing portal. `resume_farcaster`: a Farcaster plan that will not renew. `resubscribe`: a paid plan that ended, renewed through checkout; `paidThrough` is when access ended, null when unknown.",
      ),
    proHaloSeenVersion: z.int(),
    proHaloCurrentVersion: z.int(),
    role: accountRoleSchema.describe(
      "Account role. `isAdmin` is derived from it (role === \"admin\") and kept for existing readers.",
    ),
    isAdmin: z.boolean(),
    applicationsEnabled: z
      .literal(true)
      .optional()
      .describe(
        "Deprecated: always true. Web bundles built before the Applications queue reached every account read it to choose the queue over the old board.",
      ),
    resumeDocumentEditorEnabled: z.boolean().optional(),
    resumeEditorEnabled: z
      .boolean()
      .optional()
      .describe("This account may use the resume editor at /resume-editor (RESUME_IMPROVER_ROLLOUT)."),
    friendInvitesEnabled: z
      .boolean()
      .describe(
        "This account may make friend invite links and shortlists (FRIEND_SHORTLIST_ROLLOUT).",
      ),
    accountPurpose: z.enum(["customer", "production_canary"]),
    emailUnsubscribed: z.boolean(),
    // Onboarding gate. `onboardingCompletedAt` is null until the wizard's last
    // step is submitted; the client blocks on that rather than inferring
    // completion from whichever profile fields happen to be filled.
    // `onboardingVersion` is what the user finished and
    // `onboardingRequiredVersion` is what the server now requires — a lower
    // stored version re-opens the gate for an existing user.
    onboardingCompletedAt: isoDateTime.nullable(),
    onboardingVersion: z.int(),
    onboardingRequiredVersion: z.int(),
    onboardingGate: onboardingGateSchema,
    createdAt: isoDateTime,
    proTrialEligible: z.boolean(),
    // The apply-now paywall trial: 7 free days, then the regular Pro price, one
    // redemption per account. Present only for accounts checkout will honour
    // it for, and only the apply-now gate may show or send it; null everywhere
    // else so no other checkout entry can promise it.
    applyNowTrial: applyNowTrialOfferSchema.nullable(),
    // The currency this account's Pro card and checkout are priced in: euros
    // for a new subscriber in Europe, dollars for everyone else.
    proPriceCurrency: planPriceCurrencySchema,
    smsFreeWeek: z
      .object({
        status: z.enum(["not_started", "active", "ended"]),
        endsAt: isoDateTime.nullable(),
        endsAtLocal: z
          .string()
          .nullable()
          .describe("`endsAt` on the account's own clock, e.g. \"Saturday, December 13 at 7:30 PM (America/Los_Angeles, UTC-8)\"; null before the week starts or when no time zone is saved."),
        hoursLeft: z.int().nullable().describe("Whole hours until `endsAt`, 0 once it has passed; null before the week starts."),
      })
      .optional()
      .describe(
        "The free week of Dream by text, while it is the only thing letting this account text: `not_started` until a phone connects (`endsAt` null), `active` until `endsAt`, `ended` through the reply grace after it. Absent for paid and admin accounts and outside a week; an admin acting as Free on a free-week day reads as that day.",
      ),
  }),
  {
    id: "MeUser",
    description:
      "Authenticated user identity and entitlements for GET /users/me.",
  },
);

export const instantApplyAccessSchema = responseComponent(
  z.object({
    enabled: z.boolean(),
    reason: z.enum(["disabled", "admin_allowance"]).nullable(),
  }),
  {
    id: "InstantApplyAccess",
    description:
      "Whether instant apply is available; reason is \"disabled\" when gated off, \"admin_allowance\" when an admin is enabled while the global switch is off, null when the global switch is on.",
  },
);

export const meCountsSchema = responseComponent(
  z.object({
    jobs: z.int(),
    applications: z.int(),
    recruiterReplied: z.boolean(),
  }),
  {
    id: "MeCounts",
    description:
      "User-scoped totals; recruiterReplied is the sticky has-any-recruiter-ever-replied signal.",
  },
);

export const meExperiencesSchema = responseComponent(
  z.object({
    autopilotFirst: z
      .literal(true)
      .describe(
        "Deprecated and always true. The Autopilot-first experience reached everyone and its ramp was deleted; web builds from before that read this key to choose the Dashboard layout. Removed in a later release.",
      ),
  }),
  {
    id: "MeExperiences",
    description:
      "Product experiences once ramped per account. Every experience here has reached everyone; the object leaves the response in a later release.",
  },
);

export const meFreeApplicationsSchema = responseComponent(
  z.object({
    limit: z.int(),
    used: z.int(),
    remaining: z.int(),
  }),
  {
    id: "MeFreeApplications",
    description:
      "A free account's lifetime free applications: sends through Apply that reached the employer or may have; a failure that did not gives its credit back.",
  },
);

export const meOneTapApplicationsSchema = responseComponent(
  z.object({
    limit: z.int(),
    used: z.int(),
    remaining: z.int(),
    resetsAt: isoDateTime,
  }),
  {
    id: "MeOneTapApplications",
    description:
      "A paid account's applications this UTC calendar month against the one allowance Apply and Autopilot share: sends that reached the employer or may have, from either; a failure that did not gives its count back. `resetsAt` is the first of next month.",
  },
);

export const applyPreferencesSchema = responseComponent(
  z.object({
    reviewBeforeSending: z
      .boolean()
      .describe(
        "When true, Apply saves the job and the person sends it from Applications; when false, Apply sends once the pack is ready. New accounts start false.",
      ),
  }),
  { id: "ApplyPreferences", description: "How Apply behaves for this account." },
);

export const applyPreferencesUpdateRequestSchema = requestComponent(
  z.strictObject({ reviewBeforeSending: z.boolean() }),
  {
    id: "ApplyPreferencesUpdateRequest",
    description: "The complete apply preference set; every key is required.",
  },
);
export type ApplyPreferences = z.infer<typeof applyPreferencesSchema>;
export type ApplyPreferencesUpdateRequest = z.infer<
  typeof applyPreferencesUpdateRequestSchema
>;

/** `GET /users/me` 200 body. */
export const meResponseSchema = responseComponent(
  z.object({
    user: meUserSchema,
    instantApply: instantApplyAccessSchema,
    experiences: meExperiencesSchema,
    freeApplications: meFreeApplicationsSchema
      .nullable()
      .describe(
        "Non-null only for a free account with free applications, which staff and admin roles have while free applications ramp.",
      ),
    oneTapApplications: meOneTapApplicationsSchema
      .nullable()
      .describe(
        "Non-null only for Pro and Dreamer; null for Free and for an admin without a tier preview.",
      ),
    applyPreferences: applyPreferencesSchema,
    firstQueueSeedAvailable: z
      .boolean()
      .describe(
        "True until a new account's empty Applications board has been seeded with its top matches; the web seeds only while it is.",
      ),
    recruiterReplyReceived: z.boolean(),
    profile: meProfileSchema.nullable(),
    profileId: uuidString.nullable(),
    counts: meCountsSchema,
  }),
  {
    id: "MeResponse",
    description:
      "Session identity probe: user, entitlement flags, profile, and headline counts.",
  },
);

/** `POST /users/me/onboarding/complete` 409 body. */
export const onboardingIncompleteResponseSchema = responseComponent(
  z.object({
    error: z.literal("onboarding_incomplete"),
    code: z.literal("missing_onboarding_fields"),
    message: z.string(),
    missingFields: z.array(
      z.object({
        field: z.string(),
        label: z.string(),
        profilePath: z.string(),
      }),
    ),
  }),
  {
    id: "OnboardingIncompleteResponse",
    description:
      "Stable missing-field response returned when canonical onboarding data is incomplete.",
  },
);

export const onboardingCompletionConflictSchema = responseComponent(
  z.union([
    onboardingIncompleteResponseSchema,
    z.object({
      error: z.string(),
      code: z.enum(["profile_identity_version_conflict", "profile_identity_reset_in_progress"]),
    }),
  ]),
  { id: "OnboardingCompletionConflict", description: "The reviewed profile changed or still needs answers." },
);

/** `GET /users/me/application-usage` 200 body. */
export const applicationUsageResponseSchema = responseComponent(
  z.object({
    tier: subscriptionTierSchema,
    saves: z.object({
      limit: z.int().nullable(),
      used: z.int(),
      remaining: z.int().nullable(),
    }),
    manualApplications: z.object({
      limit: z.int().nullable(),
      used: z.int(),
      remaining: z.int().nullable(),
    }),
    resetsAt: isoDateTime,
  }),
  {
    id: "ApplicationUsageResponse",
    description:
      "UTC-day usage for saved jobs and manual application sends in the admin Applications rollout.",
  },
);

/** `GET /users/me/pack-usage` 200 body. */
export const packUsageResponseSchema = responseComponent(
  z.object({
    tier: subscriptionTierSchema,
    limit: z
      .int()
      .nullable()
      .describe("Daily pack allowance; null means unlimited."),
    used: z.int(),
    remaining: z.int().nullable(),
    unlimited: z.boolean(),
    resetsAt: isoDateTime
      .nullable()
      .describe(
        "Absolute instant the daily allowance rolls over; null for unlimited plans.",
      ),
  }),
  {
    id: "PackUsageResponse",
    description:
      "Daily application-pack allowance and today's usage for the signed-in user.",
  },
);

export const communicationPreferencesResponseSchema = responseComponent(z.object({
  jobAlerts: z.enum(["daily", "twice_weekly", "off"]),
  autopilotResults: z.enum(["individual", "daily_digest", "off"]),
  productUpdates: z.boolean(),
  reviewReminders: z.boolean().describe("Whether Dreamwork emails a reminder when Autopilot holds applications for this person to review. On unless they turned it off or turned off all optional emails."),
  allOptionalEmailsOff: z.boolean(),
  autopilotResultsOffAt: isoDateTime.nullable(),
  recruiterIntroductions: z.boolean().describe("Whether recruiters may find an anonymized summary of this profile and Dreamwork may introduce the person. On unless they turned it off."),
  jobAlertEligibility: z.object({
    eligible: z.boolean(),
    reason: z.enum(["eligible", "off", "inactive", "unsubscribed", "address_suppressed", "banned", "retired"]),
    resumesOnActivity: z.boolean(),
  }),
  // Text channel (docs/SMS_IMESSAGE_CHANNEL.md). `smsOptedIn` is the resolved
  // opt-in: true only with a verified phone AND the stored preference. Paid
  // tiers only; free users read false and the Profile row offers the upgrade.
  smsHighSignal: z.boolean(),
  smsPhone: z.object({
    e164: z.string(),
    verifiedAt: isoDateTime,
  }).nullable(),
  smsPaused: z.boolean().describe("Whether proactive Dream texts are currently paused or snoozed without removing the bound contact."),
  smsPausedUntil: isoDateTime.nullable().describe("ISO timestamp when an active snooze automatically expires, or null."),
  smsCadence: z.enum(["normal", "daily_1", "high_only_90"]).describe("Proactive fresh-match text cadence preference."),
  smsWithPush: z.boolean().describe("Whether this person is texted about employer mail and questions that an iPhone notification already told them about. Off unless they turned it on."),
  smsEligible: z.boolean(),
  smsFreeWeekEndsAt: isoDateTime.nullable().describe("When the free week that is the only thing letting this account text ends. Still set during the three days after it, when Dream answers texts but sends no new matches; null for an account with a plan or with no free week."),
  smsChannelEnabled: z.boolean().describe("Whether the text channel is open to this account for opt-in: the deployment's kill switch and its rollout cohort."),
  smsTextAddress: z.string().nullable().describe("The address people text to reach Dream: an E.164 phone number or an iMessage email. Null when the channel is closed to this account or the deployment has no address configured, in which case a number connects only by verification code."),
}), { id: "CommunicationPreferences", description: "Saved communication choices and effective job-alert delivery eligibility." });

export const communicationPreferencesUpdateRequestSchema = requestComponent(z.strictObject({
  jobAlerts: z.enum(["daily", "twice_weekly", "off"]).optional(),
  autopilotResults: z.enum(["individual", "daily_digest", "off"]).optional(),
  productUpdates: z.boolean().optional(),
  reviewReminders: z.boolean().optional(),
  allOptionalEmailsOff: z.literal(true).optional(),
  recruiterIntroductions: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0 && (!value.allOptionalEmailsOff || Object.keys(value).length === 1), "Choose a category or turn off all optional emails"), { id: "CommunicationPreferencesUpdateRequest", description: "Updates only the supplied category, or disables every optional email. Recruiter introductions are a separate consent that the all-optional-emails switch does not change." });
export type CommunicationPreferencesResponse = z.infer<typeof communicationPreferencesResponseSchema>;
export type CommunicationPreferencesUpdateRequest = z.infer<typeof communicationPreferencesUpdateRequestSchema>;

// The trio is its own surface, NOT a key on the generic PATCH: the text
// channel is paid-only and consent is proven by an OTP delivery, so opting
// in is a flow (start → code → verify), not a boolean a client can flip.

export const phoneOptInStartRequestSchema = requestComponent(z.strictObject({
  phone: z.string().min(5).max(32),
  // Optional region hint for a national (non "+") number: the ISO country or
  // E.164 dial code the picker selected. Never guessed server-side.
  country: z.string().length(2).optional(),
  dialCode: z.string().regex(/^\+\d{1,4}$/).optional(),
}), { id: "PhoneOptInStartRequest", description: "Sends a verification code to a phone to begin text-notification opt-in." });

export const phoneOptInVerifyRequestSchema = requestComponent(z.strictObject({
  phone: z.string().min(5).max(32),
  code: z.string().regex(/^\d{6}$/),
}), { id: "PhoneOptInVerifyRequest", description: "Completes text-notification opt-in by proving the code the phone received." });

export const phoneOptInResponseSchema = responseComponent(z.object({
  status: z.enum(["code_sent", "verified", "removed"]),
  // Present on verified responses: the E.164 phone saved on the account.
  phoneE164: z.string().optional(),
  // Present only in non-production dry-run mode (and in tests): the code the
  // sender WOULD have delivered. Never expose in production responses.
  devCode: z.string().nullable().optional(),
}), { id: "PhoneOptInResponse", description: "Outcome of one text-channel opt-in step." });

export type PhoneOptInStartRequest = z.infer<typeof phoneOptInStartRequestSchema>;
export type PhoneOptInVerifyRequest = z.infer<typeof phoneOptInVerifyRequestSchema>;
export type PhoneOptInResponse = z.infer<typeof phoneOptInResponseSchema>;

export const smsActivationCodeRequestSchema = requestComponent(z.strictObject({
  allowReplace: z.boolean().optional().describe("When true, mints a fresh activation code even if the account already has a bound contact so the user can bind a new phone or iMessage email."),
}), { id: "SmsActivationCodeRequest", description: "Requests a single-use 8-character inbound activation code (24h TTL) for texting Dream." });

export const smsActivationCodeResponseSchema = responseComponent(z.object({
  status: z.enum(["created", "already_bound"]),
  code: z.string().nullable().describe("Canonical 8-character activation code (e.g. DW7K4M9P), or null when already_bound."),
  displayCode: z.string().nullable().describe("Formatted code for display and prefilled messages (e.g. dw7k4m9p), or null when already_bound."),
  expiresAt: isoDateTime.nullable(),
  senderHandle: z.string().nullable().describe("The address to text the code to: Dream's E.164 phone number or iMessage email. Null when the deployment has none configured."),
  alreadyBound: z.boolean(),
  boundContact: z.string().nullable(),
}), { id: "SmsActivationCodeResponse", description: "Result of minting an inbound-first SMS/iMessage activation code." });

export const smsFreeWeekResponseSchema = responseComponent(z.object({
  offered: z.boolean().describe("True when this account may connect Dream by text for its free week. False for an existing account, for a new signup held back to measure the offer, and while the free week is at capacity."),
}), { id: "SmsFreeWeekResponse", description: "Whether a new signup is offered a free week of Dream by text. Decided once per account." });

export const smsPreferencesUpdateRequestSchema = requestComponent(z.strictObject({
  paused: z.boolean().optional(),
  pausedUntil: isoDateTime.nullable().optional(),
  cadence: z.enum(["normal", "daily_1", "high_only_90"]).optional(),
  withPush: z.boolean().optional().describe("Text employer mail and questions even when an iPhone notification already told the person."),
}).refine((value) => Object.keys(value).length > 0, "Specify paused, pausedUntil, cadence, or withPush"), { id: "SmsPreferencesUpdateRequest", description: "Pause or snooze, cadence, and texts beside iPhone notifications, for an already-bound SMS/iMessage handle." });

export const smsPreferencesResponseSchema = responseComponent(z.object({
  paused: z.boolean(),
  pausedUntil: isoDateTime.nullable(),
  cadence: z.enum(["normal", "daily_1", "high_only_90"]),
  withPush: z.boolean(),
}), { id: "SmsPreferencesResponse", description: "Current SMS/iMessage pause or snooze, cadence, and texts beside iPhone notifications." });

export const publicSmsOnboardingStatusResponseSchema = responseComponent(z.object({
  valid: z.boolean(),
  campaignSlug: z.string().nullable(),
}), { id: "PublicSmsOnboardingStatusResponse", description: "Whether an SMS-first onboarding claim token is live, without disclosing any phone number or account identity." });

export const smsOnboardingPreviewRequestSchema = requestComponent(z.strictObject({
  token: z.string().regex(/^[0-9A-Za-z_-]{16,64}$/),
}), { id: "SmsOnboardingPreviewRequest", description: "Opaque single-use token to preview before explicit user confirmation." });

export const smsOnboardingPreviewResponseSchema = responseComponent(z.object({
  status: z.enum([
    "ready",
    "already_claimed",
    "invalid_or_expired",
    "conflict_other_account",
    "already_bound_other_contact",
    "ineligible",
  ]),
  contact: z.string().nullable(),
  accountUserId: z.string().uuid().nullable(),
  accountEmail: z.string().nullable(),
  onboardingRequired: z.boolean(),
  campaignSlug: z.string().nullable(),
}), { id: "SmsOnboardingPreviewResponse", description: "Read-only authenticated preview of an SMS-first onboarding token so the user can confirm their full texting contact and signed-in account before binding." });

export const smsOnboardingClaimRequestSchema = requestComponent(z.strictObject({
  token: z.string().regex(/^[0-9A-Za-z_-]{16,64}$/),
  expectedUserId: z.string().uuid().optional(),
}), { id: "SmsOnboardingClaimRequest", description: "Opaque single-use token received by texting Dream before creating an account, optionally bound to the account ID shown on the confirmation screen." });

export const smsOnboardingClaimResponseSchema = responseComponent(z.object({
  status: z.enum([
    "claimed",
    "invalid_or_expired",
    "conflict_other_account",
    "already_bound_other_contact",
    "account_mismatch",
    "ineligible",
  ]),
  boundContact: z.string().nullable(),
  alreadyBound: z.boolean(),
  onboardingRequired: z.boolean(),
  campaignSlug: z.string().nullable(),
}), { id: "SmsOnboardingClaimResponse", description: "Result of claiming an SMS-first onboarding token on a verified session." });

export type SmsActivationCodeRequest = z.infer<typeof smsActivationCodeRequestSchema>;
export type SmsActivationCodeResponse = z.infer<typeof smsActivationCodeResponseSchema>;
export type SmsFreeWeekResponse = z.infer<typeof smsFreeWeekResponseSchema>;
export type SmsPreferencesUpdateRequest = z.infer<typeof smsPreferencesUpdateRequestSchema>;
export type SmsPreferencesResponse = z.infer<typeof smsPreferencesResponseSchema>;
export type PublicSmsOnboardingStatusResponse = z.infer<typeof publicSmsOnboardingStatusResponseSchema>;
export type SmsOnboardingPreviewRequest = z.infer<typeof smsOnboardingPreviewRequestSchema>;
export type SmsOnboardingPreviewResponse = z.infer<typeof smsOnboardingPreviewResponseSchema>;
export type SmsOnboardingClaimRequest = z.infer<typeof smsOnboardingClaimRequestSchema>;
export type SmsOnboardingClaimResponse = z.infer<typeof smsOnboardingClaimResponseSchema>;

export const productActivityRequestSchema = requestComponent(z.strictObject({ event: z.enum(["visit", "interaction"]) }), { id: "ProductActivityRequest", description: "A foreground visit or deliberate product interaction; the server records its own timestamp." });
