import { z } from "zod";
import { requestComponent, responseComponent, sharedComponent } from "../registry.js";
import { billingIntervalSchema, isoDateTime } from "./common.js";

export const checkoutConflictSchema = responseComponent(
  z.object({
    sessionId: z.string().min(1).max(255),
    url: z.url(),
  }),
  {
    id: "CheckoutConflict",
    description:
      "An owned open checkout that can be resumed or explicitly replaced using its expected session identifier.",
  },
);

export type CheckoutConflict = z.infer<typeof checkoutConflictSchema>;

export const billingCheckoutRequestSchema = requestComponent(
  z.object({
    tier: z.enum(["pro", "dreamer"]),
    billingInterval: billingIntervalSchema
      .optional()
      .describe(
        "Invoice cadence for the new subscription; omitted means month. Offers price a monthly invoice, so a promo code, a Farcaster resume, or the apply-now intent combined with quarter is refused.",
      ),
    recovery: z.literal("farcaster").optional(),
    replaceSessionId: z.string().min(1).max(255).optional(),
    returnTo: z.string().optional(),
    referral: z.string().max(100).optional(),
    promoCode: z.string().max(64).optional(),
    redditAttribution: z.unknown().optional(),
    metaAttribution: z
      .unknown()
      .optional()
      .describe(
        "The browser's Meta _fbc and _fbp cookie values, for server-side conversion matching. Omitted under Global Privacy Control.",
      ),
    intent: z
      .literal("apply_now")
      .optional()
      .describe(
        "Which paywall started this checkout. Only the apply-now gate sends it, and only that intent can carry the apply-now trial; every other entry is pay-now.",
      ),
  }),
  {
    id: "BillingCheckoutRequest",
    description:
      "Requested subscription terms. replaceSessionId explicitly authorizes replacement of that owned checkout only. intent names the paywall that opened checkout so the API can attach an entry-specific offer.",
  },
);

export const billingCheckoutPriceSchema = responseComponent(
  z.object({
    dueTodayCents: z.number().int().describe("What Stripe charges when the person confirms; 0 on a free trial."),
    renewalCents: z.number().int().describe("What each later invoice charges, after a lasting discount."),
    currency: z.string().describe("Lowercase ISO code."),
  }),
  {
    id: "BillingCheckoutPrice",
    description: "Read from the Stripe session that opens, in the currency's smallest unit.",
  },
);

export type BillingCheckoutPrice = z.infer<typeof billingCheckoutPriceSchema>;

export const billingCheckoutResponseSchema = responseComponent(
  z.object({
    url: z.url(),
    sessionId: z
      .string()
      .min(1)
      .max(255)
      .optional()
      .describe(
        "Only for the iPhone app, which never sees the success page: the checkout session it confirms on POST /billing/checkout/confirm.",
      ),
    price: billingCheckoutPriceSchema
      .optional()
      .describe("Only for the iPhone app, which shows a price first and compares before it opens the page."),
    offerId: z
      .string()
      .optional()
      .describe(
        "The tracked billing offer the session carries (e.g. the apply-now trial); absent on a plain pay-now checkout. Mirrors Stripe metadata.offerId so the client funnel can tag checkout_started with the same offer the webhook reports.",
      ),
  }),
  {
    id: "BillingCheckoutResponse",
    description: "Stripe-hosted checkout ready to open, either new or reused.",
  },
);

export const billingCheckoutErrorSchema = responseComponent(
  z.object({
    error: z.string(),
    message: z.string().optional(),
    checkoutConflict: checkoutConflictSchema.optional(),
  }),
  {
    id: "BillingCheckoutError",
    description:
      "Checkout rejection. A checkoutConflict supplies safe recovery for one unambiguous owned open session.",
  },
);

export const billingPromoPreviewQuery = {
  code: z
    .string()
    .min(1)
    .max(64)
    .describe("Customer-typed promo code; trimmed and upper-cased server-side."),
};

export const billingPromoCardTermsSchema = responseComponent(
  z.strictObject({
    trialDays: z
      .number()
      .int()
      .nullable()
      .describe("Free days before the first charge; null when the offer has no trial."),
    price: z
      .string()
      .nullable()
      .describe(
        'Monthly amount after any trial while the coupon applies, e.g. "$10"; null when the recurring price is unchanged.',
      ),
    priceNote: z
      .string()
      .describe('Cadence text beside the price, e.g. "/ month forever".'),
    cta: z.string().describe('Primary button label on the card, e.g. "Start 14 days free".'),
  }),
  {
    id: "BillingPromoCardTerms",
    description:
      "How the plan card renders a staged code's discount. All copy is owned by the API beside the coupon it describes; the web places it and never derives pricing itself.",
  },
);

export type BillingPromoCardTerms = z.infer<typeof billingPromoCardTermsSchema>;

export const applyNowTrialOfferSchema = responseComponent(
  z.strictObject({
    offerId: z
      .string()
      .describe("Tracked billing offer id, echoed on checkout_started and Stripe metadata."),
    terms: billingPromoCardTermsSchema,
    giftedBy: z
      .object({
        firstName: z
          .string()
          .nullable()
          .describe("The sender's first name, or null when their profile gives none."),
      })
      .nullable()
      .describe(
        "The friend whose link granted this trial, or null for the apply-now trial. A gifted trial is also offered on the billing page.",
      ),
  }),
  {
    id: "ApplyNowTrialOffer",
    description:
      "The free-trial-first offer checkout will attach when the apply-now paywall starts it. Card copy is owned by the API beside the offer it describes; the web places it.",
  },
);

export type ApplyNowTrialOffer = z.infer<typeof applyNowTrialOfferSchema>;

export const planPriceCurrencySchema = z
  .enum(["usd", "eur"])
  .describe("Lowercase ISO code of the currency Pro is priced in.");

export const publicProPriceCurrencySchema = responseComponent(
  z.strictObject({ currency: planPriceCurrencySchema }),
  {
    id: "PublicProPriceCurrency",
    description:
      "The currency a signed-out visitor's Pro card is priced in, from the connecting IP's country alone. A signed-in account reads proPriceCurrency on GET /users/me.",
  },
);

export const billingPromoPreviewSchema = responseComponent(
  z.discriminatedUnion("status", [
    z.object({
      status: z.literal("valid"),
      code: z.string(),
      hint: z.string(),
      terms: billingPromoCardTermsSchema,
      applicableTiers: z.array(z.enum(["pro", "dreamer"])),
      overridesFounders: z.boolean(),
    }),
    z.object({
      status: z.literal("founders"),
      code: z.string(),
      hint: z.string(),
      applicableTiers: z.array(z.enum(["pro", "dreamer"])),
      overridesFounders: z.boolean(),
    }),
    z.object({
      status: z.enum(["invalid", "expired", "already_redeemed", "not_available"]),
      code: z.string(),
      message: z.string(),
    }),
  ]),
  {
    id: "BillingPromoPreview",
    description:
      "What checkout will do with the code for this account. `valid` stages the code's own terms; `founders` means the auto-applied founders offer wins and the code is ignored; the rest are refusals checkout would also return.",
  },
);

export type BillingPromoPreview = z.infer<typeof billingPromoPreviewSchema>;

const linkedAccount = z
  .string()
  .max(64)
  .optional()
  .describe(
    "The account a link to the billing page was made for (`users.id`). Send it only when the link carried one; the API refuses with billing_account_mismatch when it is not the caller.",
  );

export const billingLinkedAccountQuery = { account: linkedAccount } as const;

export const billingDreamerUpgradeTermsSchema = sharedComponent(
  z.strictObject({
    subscriptionId: z.string().min(1).max(255),
    fromPriceId: z.string().min(1).max(255).describe("The Price the subscription bills at when previewed."),
    toPriceId: z.string().min(1).max(255).describe("The Dreamer list Price the upgrade moves to."),
    trialEnd: z
      .number()
      .int()
      .nullable()
      .describe("Unix seconds the trial ends, or null outside a trial."),
    coupons: z
      .array(z.string().max(255))
      .max(20)
      .describe("Coupon ids the upgrade removes, sorted."),
    prorationDate: z
      .number()
      .int()
      .describe("Unix seconds Stripe prorated the preview at; the upgrade prorates at the same instant."),
  }),
  {
    id: "BillingDreamerUpgradeTerms",
    description:
      "The exact terms a preview priced. The upgrade echoes them back and is refused with billing_upgrade_terms_changed when the subscription no longer matches, so the charge is always the amount the subscriber confirmed.",
  },
);

export type BillingDreamerUpgradeTerms = z.infer<typeof billingDreamerUpgradeTermsSchema>;

export const billingDreamerUpgradePreviewSchema = responseComponent(
  z.strictObject({
    terms: billingDreamerUpgradeTermsSchema,
    interval: billingIntervalSchema.describe(
      "The cadence the subscription bills at today; the upgrade keeps it.",
    ),
    currency: z.string().describe("Lowercase ISO currency code of both amounts."),
    newPriceAmount: z
      .number()
      .int()
      .describe("Dreamer list price per invoice at that cadence, in the currency's minor unit."),
    amountDueToday: z
      .number()
      .int()
      .min(0)
      .describe(
        "Prorated charge the upgrade invoices immediately, in the currency's minor unit: remaining time at the Dreamer list price less unused time at the current rate. 0 during a free trial or when the credit covers it.",
      ),
    discountEnds: z
      .boolean()
      .describe("The subscription carries a discount or coupon that the upgrade removes."),
  }),
  {
    id: "BillingDreamerUpgradePreview",
    description:
      "What upgrading this Pro subscription to Dreamer at list price costs, read from Stripe without changing anything.",
  },
);

export type BillingDreamerUpgradePreview = z.infer<typeof billingDreamerUpgradePreviewSchema>;

export const billingPlanSchema = responseComponent(
  z.strictObject({
    tier: z.enum(["pro", "dreamer"]),
    interval: billingIntervalSchema,
    amountCents: z
      .int()
      .positive()
      .describe(
        "What each invoice charges this account, in the currency's minor unit, after a discount that never ends.",
      ),
    currency: z.string().describe("Lowercase ISO currency code."),
    trial: z
      .strictObject({
        days: z.int().positive().describe("Free days before the first charge."),
        offerId: z
          .string()
          .describe("The offerId that checkout answers when it attached this trial."),
        intent: z
          .literal("apply_now")
          .nullable()
          .describe("Send it to checkout to get the trial. Null when checkout attaches the trial by itself."),
      })
      .nullable(),
    opens: z
      .enum(["checkout", "portal", "billing_page"])
      .describe(
        "How the person buys it: POST /billing/checkout, POST /billing/portal with flow subscription_update, or the website's /settings/billing page.",
      ),
  }),
  {
    id: "BillingPlan",
    description: "One plan and term that this account can buy now, at the price it would pay.",
  },
);

export type BillingPlan = z.infer<typeof billingPlanSchema>;

export const billingPlansSchema = responseComponent(
  z.strictObject({
    webCheckout: z
      .boolean()
      .describe("Whether the iPhone app may open the website's checkout for this account."),
    plans: z
      .array(billingPlanSchema)
      .describe("Empty while webCheckout is false, or when the account has nothing to buy."),
  }),
  {
    id: "BillingPlans",
    description:
      "What the iPhone app may sell this account now. Released apps read it, so never rename a field.",
  },
);

export type BillingPlans = z.infer<typeof billingPlansSchema>;

export const billingTrialChoiceSchema = responseComponent(
  z.strictObject({
    reviewUntil: isoDateTime.optional().describe("The last instant for an invitation to open a review before collection."),
    dismissalKey: z.string().length(64).optional().describe("Identifies the current trial for an invitation opt-out. Never authorizes a billing change."),
    reviewId: z.string().length(64).describe("Binds consent to this account, trial, revision and pair of Prices."),
    currentInterval: billingIntervalSchema,
    targetInterval: billingIntervalSchema,
    currentAmountCents: z.int().positive(),
    targetAmountCents: z.int().positive(),
    dueTodayCents: z.literal(0),
    currency: z.literal("usd"),
    endsAt: isoDateTime,
  }),
  {
    id: "BillingTrialChoice",
    description: "An available interval change on the current Pro trial, priced by Stripe for today and the original renewal date.",
  },
);
export type BillingTrialChoice = z.infer<typeof billingTrialChoiceSchema>;

export const billingTrialIntervalRequestSchema = requestComponent(
  z.strictObject({
    targetInterval: billingIntervalSchema,
    reviewId: z.string().regex(/^[a-f0-9]{64}$/),
  }),
  { id: "BillingTrialIntervalRequest", description: "The interval and review the subscriber explicitly confirmed." },
);

export const billingTrialIntervalResponseSchema = responseComponent(
  z.strictObject({
    interval: billingIntervalSchema,
    amountCents: z.int().positive(),
    currency: z.literal("usd"),
    endsAt: isoDateTime,
  }),
  { id: "BillingTrialIntervalResponse", description: "The existing subscription, read back from Stripe after the change." },
);

export const billingTrialDismissalRequestSchema = requestComponent(
  z.strictObject({ dismissalKey: z.string().regex(/^[a-f0-9]{64}$/) }),
  { id: "BillingTrialDismissalRequest", description: "Decline further quarterly invitations for this trial." },
);
export const billingTrialDismissalResponseSchema = responseComponent(
  z.strictObject({ dismissed: z.literal(true) }),
  { id: "BillingTrialDismissalResponse", description: "The invitation is suppressed. The subscription is unchanged." },
);

export const billingTrialStatusQuery = {
  invitation: z.literal("savings_link"),
} as const;

export const billingTrialStatusSchema = responseComponent(
  z.strictObject({
    userId: z
      .string()
      .optional()
      .describe(
        "Authenticated user id (`users.id`) that owns this trial status, so clients never persist a cross-tab cookie-switched answer under another profile.",
      ),
    trial: z
      .strictObject({
        startedAt: isoDateTime,
        endsAt: isoDateTime.describe("When the trial ends. A scheduled cancellation will not renew."),
        cancelScheduled: z.boolean().optional(),
        invitation: billingTrialChoiceSchema.optional().describe("Present only when the trial meter may invite this subscriber to review quarterly billing."),
        amountCents: z
          .number()
          .int()
          .nullable()
          .describe(
            "The first charge after the trial, after any coupon, in the currency's minor unit. Null when Stripe gave no price; show no price then.",
          ),
        currency: z.string().describe("Lowercase ISO currency code."),
        giftedBy: z
          .object({ firstName: z.string().nullable() })
          .nullable()
          .describe("The friend whose link brought this account, when the trial is theirs to thank; null otherwise."),
        interval: z
          .enum(["month", "quarter", "year"])
          .nullable()
          .describe("The billing cadence the trial turns into; null for a cadence outside the three."),
        progress: z
          .strictObject({
            sent: z.int().describe("Applications that reached an employer since the trial started."),
            confirmed: z
              .int()
              .describe("Of those, the ones with an employer's confirmation receipt on file."),
            replies: z
              .int()
              .describe("Of those, the ones an employer responded to (reply_received or later)."),
          })
          .describe("Counted once per application, with the trial-ending email's definitions."),
      })
      .nullable()
      .describe("Null unless Stripe reports the caller's current subscription as trialing."),
  }),
  {
    id: "BillingTrialStatus",
    description:
      "The caller's free trial as Stripe reports it, with what Dreamwork sent during it, for the trial meter.",
  },
);

export type BillingTrialStatus = z.infer<typeof billingTrialStatusSchema>;

export const billingDreamerUpgradeRequestSchema = requestComponent(
  z.strictObject({
    idempotencyKey: z
      .string()
      .regex(/^[A-Za-z0-9-]{16,64}$/)
      .describe(
        "Generated by the client once per confirmation and reused on a repeated click, so a double submit reaches Stripe as one update. A new attempt after a failure sends a new key.",
      ),
    terms: billingDreamerUpgradeTermsSchema,
    account: linkedAccount,
  }),
  {
    id: "BillingDreamerUpgradeRequest",
    description: "Confirms the upgrade the preview described.",
  },
);

export const billingDreamerUpgradeResponseSchema = responseComponent(
  z.strictObject({
    upgraded: z.literal(true),
    entitlementApplied: z
      .boolean()
      .describe(
        "The account row already reflects Dreamer. False means Stripe accepted the change and the subscription webhook applies it.",
      ),
  }),
  {
    id: "BillingDreamerUpgradeResponse",
    description:
      "Stripe moved the subscription to the Dreamer list price and invoiced the prorated change.",
  },
);

export const billingDreamerUpgradeErrorSchema = responseComponent(
  z.object({
    error: z.string(),
    message: z.string().optional(),
  }),
  {
    id: "BillingDreamerUpgradeError",
    description:
      "Upgrade refusal. `billing_upgrade_use_portal` means the subscription changes plans in the Stripe portal instead; `billing_payment_failed` carries the processor's message and nothing changed; `billing_payment_requires_action` means the card needs 3-D Secure, which this upgrade cannot run, and nothing changed.",
  },
);

export const billingStartProNowTermsSchema = sharedComponent(
  z.strictObject({
    subscriptionId: z.string().min(1).max(255),
    trialEnd: z.number().int().describe("Unix seconds the trial would otherwise end."),
    amountDueToday: z
      .number()
      .int()
      .min(1)
      .describe("What Stripe charges when the trial ends now, in the currency's minor unit."),
    currency: z.string().min(1).max(10).describe("Lowercase ISO currency code."),
    keepsCanceledPlan: z
      .boolean()
      .describe("The subscription was set to end; paying now also removes that cancellation."),
  }),
  {
    id: "BillingStartProNowTerms",
    description:
      "The exact terms a preview priced. The confirmation echoes them back and is refused with billing_start_pro_terms_changed when a fresh read from Stripe gives a different answer.",
  },
);

export type BillingStartProNowTerms = z.infer<typeof billingStartProNowTermsSchema>;

export const billingStartProNowPreviewSchema = responseComponent(
  z.strictObject({
    terms: billingStartProNowTermsSchema,
    interval: billingIntervalSchema.describe("The cadence the subscription renews at."),
    renewalAmount: z
      .number()
      .int()
      .nullable()
      .describe(
        "Each later charge, in the currency's minor unit. Null when a discount makes it uncertain; show no renewal price then.",
      ),
  }),
  {
    id: "BillingStartProNowPreview",
    description:
      "What ending this Pro trial today costs, read from Stripe without changing anything.",
  },
);

export type BillingStartProNowPreview = z.infer<typeof billingStartProNowPreviewSchema>;

export const billingStartProNowRequestSchema = requestComponent(
  z.strictObject({ terms: billingStartProNowTermsSchema, account: linkedAccount }),
  {
    id: "BillingStartProNowRequest",
    description: "Confirms the charge the preview described.",
  },
);

export const billingStartProNowResponseSchema = responseComponent(
  z.strictObject({
    started: z.literal(true),
    entitlementApplied: z
      .boolean()
      .describe(
        "The account already reflects the paid plan. False means Stripe charged the card and its webhooks apply the rest.",
      ),
  }),
  {
    id: "BillingStartProNowResponse",
    description: "Stripe ended the trial and charged the card on file.",
  },
);

export const billingStartProNowErrorSchema = responseComponent(
  z.object({ error: z.string(), message: z.string().optional() }),
  {
    id: "BillingStartProNowError",
    description:
      "Refusal to end a trial early. `billing_payment_failed` and `billing_payment_requires_action` (the card needs 3-D Secure, which this charge cannot run) mean nothing was charged and the trial is unchanged; `billing_start_pro_already_active` means the trial has already ended and Pro is paid; `billing_start_pro_unconfirmed` means Stripe gave no clear answer.",
  },
);

export const billingCancellationReasonSchema = sharedComponent(
  z.enum(["got_job", "applications_not_sent", "matches_wrong", "too_expensive", "other"]),
  {
    id: "BillingCancellationReason",
    description:
      "Why a subscriber is canceling, as answered on the billing page before the Stripe cancel screen opens. `got_job` is success churn; `applications_not_sent` and `matches_wrong` are the two product failures.",
  },
);

export type BillingCancellationReason = z.infer<typeof billingCancellationReasonSchema>;

export const billingCancellationReasonRequestSchema = requestComponent(
  z.strictObject({
    reason: billingCancellationReasonSchema,
    detail: z
      .string()
      .max(2000)
      .optional()
      .describe("The subscriber's own words. The billing page sends it with `other`; it is stored as written and never sent to analytics."),
  }),
  {
    id: "BillingCancellationReasonRequest",
    description: "One answer to the cancel question.",
  },
);

export const billingCancellationReasonResponseSchema = responseComponent(
  z.strictObject({
    recorded: z.literal(true),
  }),
  {
    id: "BillingCancellationReasonResponse",
    description: "The answer is stored. Nothing about the subscription changed.",
  },
);

export const billingCancelAtPeriodEndRequestSchema = requestComponent(
  z.strictObject({
    confirm: z
      .literal(true)
      .describe("The subscriber confirmed the cancellation in the app. Anything else is refused."),
    idempotencyKey: z
      .string()
      .regex(/^[A-Za-z0-9-]{16,64}$/)
      .describe(
        "Generated by the client once per confirmation and reused on a repeated click, so a double submit reaches Stripe as one update. A new attempt after a failure sends a new key.",
      ),
  }),
  {
    id: "BillingCancelAtPeriodEndRequest",
    description: "Confirms cancelling the caller's own subscription at the end of its current period.",
  },
);

export const billingCancelAtPeriodEndResponseSchema = responseComponent(
  z.strictObject({
    status: z
      .enum(["scheduled", "already_scheduled", "already_canceled"])
      .describe(
        "`scheduled`: this request set the cancellation. `already_scheduled`: the subscription was already set to end and nothing changed. `already_canceled`: the subscription has already ended and nothing changed.",
      ),
    endsAt: isoDateTime
      .nullable()
      .describe("When access ends, as Stripe reports it. Null for an ended subscription or when Stripe reports no period end."),
  }),
  {
    id: "BillingCancelAtPeriodEndResponse",
    description:
      "The subscription will not renew. Dreamwork's own copy of the cancellation arrives through the Stripe subscription webhook.",
  },
);

export type BillingCancelAtPeriodEndResponse = z.infer<typeof billingCancelAtPeriodEndResponseSchema>;

export const billingCancelPriceOfferRequestSchema = requestComponent(
  z.strictObject({
    confirm: z
      .literal(true)
      .describe("The subscriber chose the discount on the billing page. Anything else is refused."),
    idempotencyKey: z
      .string()
      .regex(/^[A-Za-z0-9-]{16,64}$/)
      .describe(
        "Generated by the client once per offer shown and reused on a repeated click, so a double submit reaches Stripe as one update. A new attempt after a failure sends a new key.",
      ),
    kind: z
      .enum(["percent", "first_month"])
      .optional()
      .describe(
        "The offer the page showed, from `cancelPriceOffer.kind`. When the account's live offer is a different kind the request is refused, so nobody is given terms they did not see.",
      ),
  }),
  {
    id: "BillingCancelPriceOfferRequest",
    description: "Takes the discount the billing page offered: after a \"Too expensive\" answer to the cancel question, or from an email to a subscription set to end.",
  },
);

export const billingCancelPriceOfferResponseSchema = responseComponent(
  z.strictObject({
    status: z
      .enum(["applied", "already_applied"])
      .describe(
        "`applied`: this request put the discount on the subscription. `already_applied`: the subscription already carried it and nothing changed.",
      ),
  }),
  {
    id: "BillingCancelPriceOfferResponse",
    description: "The subscription carries the offer's discount. Nothing was charged and the plan did not change.",
  },
);

export type BillingCancelPriceOfferResponse = z.infer<typeof billingCancelPriceOfferResponseSchema>;
