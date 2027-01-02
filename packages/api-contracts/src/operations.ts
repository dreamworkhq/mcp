import { listingStatsSchema, publicStatsSchema } from "./schemas/listing-stats.js";
import { publicStatusResponseSchema } from "./schemas/public-status.js";
import {
  ghostingCommentRequestSchema,
  ghostingCommentsResponseSchema,
  ghostingCommentSubmitResponseSchema,
  ghostingCompanyResponseSchema,
  ghostingBoardResponseSchema,
  ghostingCommentLikeResponseSchema,
  ghostingMineResponseSchema,
  ghostingReportRequestSchema,
  ghostingReportSubmitResponseSchema,
  ghostingSortSchema,
} from "./schemas/ghosting-index.js";
import {
  companyRoleLandingResponseSchema,
  jobLandingIndexResponseSchema,
  jobLandingLinksResponseSchema,
  roleLocationLandingResponseSchema,
} from "./schemas/job-landings.js";
import { startupJobsResearchResponseSchema } from "./schemas/startup-research.js";
import {
  applicationMaterialsConflictResponseSchema,
  applicationCurrentResumeRequestSchema,
  applicationMaterialsResponseSchema,
  applicationMaterialsUpdateRequestSchema,
  applicationResumeVariantSchema,
  resumeDocumentSeedSchema,
} from "./schemas/application-materials.js";
import {
  applicationNeedsInfoAnswerRequestSchema,
  applicationNeedsInfoAnswerResponseSchema,
  applicationNeedsInfoBadRequestSchema,
  applicationNeedsInfoCodedErrorSchema,
  applicationNeedsInfoConflictSchema,
  applicationNeedsInfoDismissResponseSchema,
  applicationNeedsInfoInvalidAnswersSchema,
  applicationNeedsInfoResponseSchema,
  savedIdKindSchema,
  savedIdsResponseSchema,
} from "./schemas/application-needs-info.js";
import { attentionResponseSchema } from "./schemas/attention.js";
import { applicationTimelineResponseSchema } from "./schemas/application-timeline.js";
import {
  profileResumeHtmlResponseSchema,
  profileResumeSaveEditedRequestSchema,
  profileResumeSaveEditedResponseSchema,
  profileResumeSaveHtmlRequestSchema,
  profileResumeSaveHtmlResponseSchema,
  profileResumeStructuredResponseSchema,
  resumeEditorMatchesResponseSchema,
  resumeImprovementAdoptForbiddenSchema,
  resumeImprovementAdoptRequestSchema,
  resumeImprovementApplyRequestSchema,
  resumeImprovementBadRequestSchema,
  resumeImprovementProposeRequestSchema,
  resumeImprovementRefusalSchema,
  resumeImprovementResponseSchema,
  resumeImprovementUndoRequestSchema,
  resumeLineRewordRequestSchema,
  resumeLineRewordResponseSchema,
  resumeRoleTrimResponseSchema,
  resumeQuestionAnswerRequestSchema,
  resumeQuestionAnswerResponseSchema,
} from "./schemas/resume-improvement.js";
import {
  assistantHypothesisConfirmResponseSchema,
  assistantHypothesisCreateRequestSchema,
  assistantHypothesisCreateResponseSchema,
  assistantHypothesisForgetResponseSchema,
  assistantMemoryResponseSchema,
} from "./schemas/assistant-memory.js";
import { z } from "zod";
import {
  billingCancelAtPeriodEndRequestSchema,
  billingCancelAtPeriodEndResponseSchema,
  billingCancelPriceOfferRequestSchema,
  billingCancelPriceOfferResponseSchema,
  billingCancellationReasonRequestSchema,
  billingCancellationReasonResponseSchema,
  billingCheckoutRequestSchema,
  billingCheckoutResponseSchema,
  billingCheckoutErrorSchema,
  billingDreamerUpgradeErrorSchema,
  billingDreamerUpgradePreviewSchema,
  billingPlansSchema,
  billingTrialDismissalRequestSchema,
  billingTrialDismissalResponseSchema,
  billingTrialIntervalRequestSchema,
  billingTrialIntervalResponseSchema,
  billingTrialStatusQuery,
  billingTrialStatusSchema,
  billingDreamerUpgradeRequestSchema,
  billingDreamerUpgradeResponseSchema,
  billingLinkedAccountQuery,
  billingStartProNowErrorSchema,
  billingStartProNowPreviewSchema,
  billingStartProNowRequestSchema,
  billingStartProNowResponseSchema,
  billingPromoPreviewQuery,
  billingPromoPreviewSchema,
  publicProPriceCurrencySchema,
} from "./schemas/billing.js";
import type { OperationDescriptor, OperationResponse } from "./operation.js";
import {
  errorResponseSchema,
  validationErrorResponseSchema,
  uuidString,
} from "./schemas/common.js";
import {
  filteredMailDetailResponseSchema,
  filteredMailListResponseSchema,
  filteredMailShowRequestSchema,
} from "./schemas/filtered-mail.js";
import {
  jobApplicationProgressResponseSchema,
  jobListResponseSchema,
  jobResponseSchema,
  listJobsQuery,
  prepareJobResponseSchema,
} from "./schemas/jobs.js";
import {
  listListingsQuery,
  listingDetailNotFoundSchema,
  listingDetailResponseSchema,
  listingsPageResponseSchema,
  recommendedListingsQuery,
  recommendedListingsResponseSchema,
} from "./schemas/listings.js";
import {
  pipelineErrorResponseSchema,
  pipelineQuery,
  pipelineResponseSchema,
  sendHeldApplicationsRequestSchema,
  sendHeldApplicationsResponseSchema,
} from "./schemas/pipeline.js";
import {
  applicationAnswersPatchRequestSchema,
  applicationAnswersResponseSchema,
  createProfileBadRequestSchema,
  createProfileRequestSchema,
  profileAnalysisResponseSchema,
  profileRevisionConflictResponseSchema,
  savedProfileResponseSchema,
  updateProfileBadRequestSchema,
  updateProfileRequestSchema,
  profileGetResponseSchema,
  profileQuery,
  sessionViewSchema,
  usSelfIdentificationDeleteRequestSchema,
  usSelfIdentificationPutRequestSchema,
  usSelfIdentificationResponseSchema,
} from "./schemas/profile.js";
import { statsResponseSchema } from "./schemas/stats.js";
import {
  acceptAiConsentRequestSchema,
  aiConsentConflictSchema,
  aiConsentSchema,
  applyPreferencesSchema,
  withdrawAiConsentRequestSchema,
  applyPreferencesUpdateRequestSchema,
  communicationPreferencesResponseSchema,
  communicationPreferencesUpdateRequestSchema,
  phoneOptInStartRequestSchema,
  phoneOptInVerifyRequestSchema,
  phoneOptInResponseSchema,
  smsActivationCodeRequestSchema,
  smsActivationCodeResponseSchema,
  smsFreeWeekResponseSchema,
  smsOnboardingClaimRequestSchema,
  smsOnboardingClaimResponseSchema,
  smsOnboardingPreviewRequestSchema,
  smsOnboardingPreviewResponseSchema,
  smsPreferencesUpdateRequestSchema,
  smsPreferencesResponseSchema,
  publicSmsOnboardingStatusResponseSchema,
  productActivityRequestSchema,
  pushDeviceTokenSchema,
  registerPushDeviceRequestSchema,
  signOutAllRequestSchema,
  signOutAllRefusalSchema,
  applicationUsageResponseSchema,
  completeOnboardingRequestSchema,
  meResponseSchema,
  onboardingCompletionConflictSchema,
  packUsageResponseSchema,
  updateUserTimezoneRequestSchema,
  userTimezoneResponseSchema,
} from "./schemas/users.js";

const unauthorized: OperationResponse = {
  description: "Missing or invalid session.",
  schema: errorResponseSchema,
};

const applicationAnswerOptions: OperationDescriptor["parameters"] = [
  {
    name: "includeEducation",
    in: "query",
    required: false,
    description: "Return effective education and its source.",
    schema: z.enum(["true", "false"]),
  },
  {
    name: "includeProfileId",
    in: "query",
    required: false,
    description: "Return the profile ID to use with the identity version when saving answers.",
    schema: z.enum(["true", "false"]),
  },
];

export const operations: readonly OperationDescriptor[] = [
  {
    operationId: "updateApplicationMaterials",
    method: "patch",
    path: "/applications/{id}/materials",
    fastifyPath: "/applications/:id/materials",
    summary: "Persist one application's selected resume and cover letter",
    description:
      "Admin Applications editor. Uses an optimistic revision and stores resume edits only on the application; it never changes the profile resume.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned application id.",
        schema: uuidString,
      },
    ],
    requestBody: {
      description: "Expected revision and the per-job material fields to edit.",
      contentType: "application/json",
      required: true,
      schema: applicationMaterialsUpdateRequestSchema,
    },
    responses: {
      "200": {
        description: "Updated persisted material revision.",
        schema: applicationMaterialsResponseSchema,
      },
      "400": {
        description: "Body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The Applications editor is restricted to administrators.",
        schema: errorResponseSchema,
      },
      "404": {
        description: "Application was not found for this owner.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "Revision changed, materials are locked for sending, or the selected resume is unavailable.",
        schema: applicationMaterialsConflictResponseSchema,
      },
    },
  },
  {
    operationId: "adoptCurrentResumeForApplication",
    method: "post",
    path: "/applications/{id}/materials/current-resume",
    fastifyPath: "/applications/:id/materials/current-resume",
    summary: "Move one unsent application onto the current default resume",
    description:
      "Binds the application's default slot to the profile's default resume as it stands and releases a frozen tailored copy, so later tailoring is what the application shows. Refused for a row that is sending, sent or locked. Never changes the profile resume and never sends.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned application id.",
        schema: uuidString,
      },
    ],
    requestBody: {
      description: "Expected revision and which resume the application should use.",
      contentType: "application/json",
      required: true,
      schema: applicationCurrentResumeRequestSchema,
    },
    responses: {
      "200": {
        description: "New editable material revision.",
        schema: applicationMaterialsResponseSchema,
      },
      "400": {
        description: "Application id or body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "Application was not found for this owner.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "Revision changed, materials are locked or sent, or the profile has no resume that renders.",
        schema: applicationMaterialsConflictResponseSchema,
      },
    },
  },
  {
    operationId: "reopenApplicationMaterials",
    method: "post",
    path: "/applications/{id}/materials/reopen",
    fastifyPath: "/applications/:id/materials/reopen",
    summary: "Restore a proven-unsent failed application to a draft",
    description:
      "Adopts legacy materials or unlocks an exact frozen revision only after durable submission-safety and queue-ownership checks. The application row, its failed status and its submit identity stay; GET /pipeline reads it as a draft until the next apply.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned failed application id.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "New editable material revision.",
        schema: applicationMaterialsResponseSchema,
      },
      "400": {
        description: "Application id or body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The Applications editor is restricted to administrators.",
        schema: errorResponseSchema,
      },
      "404": {
        description: "Application was not found for this owner.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "The attempt is not proven safe to retry or its material/submission state changed.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getApplicationNeedsInfo",
    method: "get",
    path: "/applications/{id}/needs-info",
    fastifyPath: "/applications/:id/needs-info",
    summary: "Read the questions an application is waiting on",
    description:
      "When the apply engine stops on questions only the person can answer, the application waits for them once instead of failing. This lists the open questions in form order, the version to answer against, and when the wait expires. `state` is `none` for an application that is not waiting.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned application id.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "The wait, if any, and its open questions.",
        schema: applicationNeedsInfoResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description:
          "No application with that id is owned by the caller. Unknown, non-owned and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "answerApplicationNeedsInfo",
    method: "post",
    path: "/applications/{id}/needs-info",
    fastifyPath: "/applications/:id/needs-info",
    summary: "Answer the questions an application is waiting on",
    description:
      "Saves answers to some or all open questions. Every answer is checked before any is saved, then they are saved in order; a question that changed underneath stops the save there (409) with the answers before it kept. Answering the last open question puts the application back in the apply queue; a question that may be reused saves its answer so the person is not asked again.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned application id.",
        schema: uuidString,
      },
    ],
    requestBody: {
      description: "The version that was read and one answer per question.",
      contentType: "application/json",
      required: true,
      schema: applicationNeedsInfoAnswerRequestSchema,
    },
    responses: {
      "200": {
        description: "The answers were saved.",
        schema: applicationNeedsInfoAnswerResponseSchema,
      },
      "400": {
        description:
          "A malformed body (Zod issue list), or an answer that names a question that is not open or names one twice (`field_not_actionable`).",
        schema: applicationNeedsInfoBadRequestSchema,
      },
      "401": unauthorized,
      "404": {
        description:
          "No application with that id is owned by the caller. Unknown, non-owned and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "The questions changed since they were read (`action_changed`, with the fresh questions), or the application is not waiting (`not_waiting`).",
        schema: applicationNeedsInfoConflictSchema,
      },
      "422": {
        description:
          "One or more answers would not be accepted by the form. Checked before saving, so normally nothing was saved.",
        schema: applicationNeedsInfoInvalidAnswersSchema,
      },
      "503": {
        description:
          "An answer was stored but projecting it into the application failed (`projection_failed`); the input reconciler finishes it and resumes the application.",
        schema: applicationNeedsInfoCodedErrorSchema,
      },
    },
  },
  {
    operationId: "dismissApplicationNeedsInfo",
    method: "post",
    path: "/applications/{id}/needs-info/dismiss",
    fastifyPath: "/applications/:id/needs-info/dismiss",
    summary: "Stop an application that is waiting on the person",
    description:
      "The person's way out of a wait: the application is canceled as an in-flight one is canceled, and its open questions are closed.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned application id.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "The application is canceled.",
        schema: applicationNeedsInfoDismissResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description:
          "No application with that id is owned by the caller. Unknown, non-owned and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "The application is not waiting on the person (`not_waiting`).",
        schema: applicationNeedsInfoConflictSchema,
      },
    },
  },
  {
    operationId: "getApplicationResumeDocument",
    method: "get",
    path: "/applications/{id}/resume/document",
    fastifyPath: "/applications/:id/resume/document",
    summary: "Seed for the page-faithful resume editor",
    description:
      "The stored tailored resume with the PDF parser's per-line kinds and layout roles, so the editor can show each line as the PDF will draw it. Read-only.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned application id.",
        schema: uuidString,
      },
      {
        name: "variant",
        in: "query",
        required: false,
        description:
          "Which per-job resume to seed from, resolved through the application's materials the way the station shows them. Omitted: the latest tailored resume row, which is what the pack editor edits.",
        schema: applicationResumeVariantSchema,
      },
    ],
    responses: {
      "200": {
        description: "Resume text, per-line kinds and roles, and the stored overlay if any.",
        schema: resumeDocumentSeedSchema,
      },
      "401": unauthorized,
      "404": {
        description: "Application or its tailored resume was not found for this owner.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getApplicationTimeline",
    method: "get",
    path: "/applications/{id}/timeline",
    fastifyPath: "/applications/:id/timeline",
    summary: "Read one application's truthful status timeline",
    description:
      "Ordered facts for a single owned application, each backed by a stored row: apply/submission columns, user-facing inbound mail, and the interview row. `submitted` reads the status vocabulary and `received` reads employer_confirmed_at; neither is inferred from the other. The coverage block states how far the read could see.",
    tags: ["applications"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned application id.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "The application's ordered events and coverage.",
        schema: applicationTimelineResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description:
          "No application with that id is owned by the caller. Unknown, non-owned and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "cancelBillingSubscriptionAtPeriodEnd",
    method: "post",
    path: "/billing/cancel-at-period-end",
    fastifyPath: "/billing/cancel-at-period-end",
    summary: "Cancel the caller's subscription at the end of its period",
    description:
      "The billing page's fallback for when Stripe's own cancel screen fails. Reads the caller's own subscription live from Stripe, refuses one whose customer is not the caller's, and sets `cancel_at_period_end` on it. A subscription already set to end, or already ended, is left as it is and answers 200. Dreamwork's account row changes only through the Stripe subscription webhook. Off unless `BILLING_CANCEL_FALLBACK_ENABLED` is set; `GET /billing/subscription` reports whether it is on.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "The confirmation and a per-confirmation idempotency key.",
      contentType: "application/json",
      required: true,
      schema: billingCancelAtPeriodEndRequestSchema,
    },
    responses: {
      "200": {
        description: "The subscription will not renew.",
        schema: billingCancelAtPeriodEndResponseSchema,
      },
      "400": {
        description: "Missing confirmation or a malformed idempotency key.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description:
          "An API key (`session_required`), an account that may not change billing (`production_canary_side_effect_denied`), or a subscription whose Stripe customer is not the caller's (`subscription_not_owned`).",
        schema: errorResponseSchema,
      },
      "404": {
        description: "The fallback is switched off (`not_found`).",
        schema: errorResponseSchema,
      },
      "409": {
        description: "The account has no Stripe subscription (`stripe_subscription_missing`).",
        schema: errorResponseSchema,
      },
      "502": {
        description: "Stripe refused or did not answer (`stripe_cancel_failed`). Nothing changed unless a retry shows `already_scheduled`.",
        schema: errorResponseSchema,
      },
      "503": {
        description: "Stripe is not configured on this server (`billing_not_configured`).",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "acceptBillingCancelPriceOffer",
    method: "post",
    path: "/billing/cancel-price-offer",
    fastifyPath: "/billing/cancel-price-offer",
    summary: "Take the discount offered to a price cancel",
    description:
      "The billing page offers a discount to a subscriber who answers \"Too expensive\" to the cancel question, or to one the win-back email reached after they scheduled a cancel, or the first month for $19 to a trial set to end. This puts that coupon on the caller's own subscription, read live from Stripe, and marks the account so the offer is made once. For an emailed offer the same Stripe update also removes the scheduled cancel. It charges nothing now and changes nothing else. Eligibility is what `GET /billing/subscription` reports as `cancelPriceOffer` with `arm: \"offer\"`. Off while `BILLING_CANCEL_PRICE_OFFER_PERCENT` is 0 and `BILLING_TRIAL_FIRST_MONTH_OFFER_FROM` is unset.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "The confirmation and a per-offer idempotency key.",
      contentType: "application/json",
      required: true,
      schema: billingCancelPriceOfferRequestSchema,
    },
    responses: {
      "200": {
        description: "The subscription carries the discount.",
        schema: billingCancelPriceOfferResponseSchema,
      },
      "400": {
        description: "Missing confirmation or a malformed idempotency key.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description:
          "An API key (`session_required`), a subscription whose customer is not the caller's (`subscription_not_owned`), or an account the production-canary policy refuses.",
        schema: errorResponseSchema,
      },
      "404": {
        description: "The offer is switched off (`not_found`).",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "No Stripe subscription (`stripe_subscription_missing`), or this account is not offered the discount (`cancel_price_offer_unavailable`): already taken, already discounted, not monthly, already ending, in the holdout, or now offered a different kind than the request's `kind`.",
        schema: errorResponseSchema,
      },
      "502": {
        description: "Stripe refused or did not answer (`stripe_discount_failed`). Nothing changed unless a retry shows `already_applied`.",
        schema: errorResponseSchema,
      },
      "503": {
        description: "Stripe is not configured on this server (`billing_not_configured`).",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "recordBillingCancellationReason",
    method: "post",
    path: "/billing/cancellation-reason",
    fastifyPath: "/billing/cancellation-reason",
    summary: "Record why a subscriber is canceling",
    description:
      "Stores the caller's answer to the billing page's cancel question with their current Stripe subscription id, and reports the reason (never the free text) to PostHog under their profile id. It does not cancel anything: the cancellation itself happens afterwards in the Stripe portal. Each answer is a new row.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "The chosen reason and optional free text.",
      contentType: "application/json",
      required: true,
      schema: billingCancellationReasonRequestSchema,
    },
    responses: {
      "200": {
        description: "The answer is stored.",
        schema: billingCancellationReasonResponseSchema,
      },
      "400": {
        description: "Unknown reason, or free text longer than 2000 characters (`invalid_cancellation_reason`).",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "An API key; only the person in the app answers why they are leaving (`session_required`).",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "createBillingCheckout",
    method: "post",
    path: "/billing/checkout",
    fastifyPath: "/billing/checkout",
    summary: "Open or safely replace a subscription checkout",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description:
        "Subscription terms and optional explicit replacement of the expected owned session.",
      contentType: "application/json",
      required: true,
      schema: billingCheckoutRequestSchema,
    },
    responses: {
      "200": {
        description: "Owned Stripe checkout ready to open.",
        schema: billingCheckoutResponseSchema,
      },
      "400": {
        description: "Invalid plan, promo, or request.",
        schema: billingCheckoutErrorSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The account cannot perform billing side effects, or the iPhone app asked while its checkout is off (billing_checkout_unavailable_in_app).",
        schema: billingCheckoutErrorSchema,
      },
      "404": {
        description: "Account was not found.",
        schema: billingCheckoutErrorSchema,
      },
      "409": {
        description:
          "Existing checkout or entitlement requires reconciliation, with actionable recovery when safe.",
        schema: billingCheckoutErrorSchema,
      },
      "502": {
        description: "Stripe checkout could not be confirmed.",
        schema: billingCheckoutErrorSchema,
      },
      "503": {
        description: "Billing provider unavailable or unconfigured.",
        schema: billingCheckoutErrorSchema,
      },
    },
  },
  {
    operationId: "getBillingPlans",
    method: "get",
    path: "/billing/plans",
    fastifyPath: "/billing/plans",
    summary: "Read what the iPhone app may sell the caller, at the caller's price",
    description:
      "Read-only. Each plan and term the caller can buy now, priced by the rule checkout uses, with the trial checkout would attach. Amounts come from the active Stripe Prices and are cached for five minutes. A Pro subscriber gets the Dreamer plans their subscription can move to. Off unless `IOS_WEB_CHECKOUT_ENABLED` is set: `webCheckout` is then false, `plans` is empty and Stripe is not called.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "documented",
    responses: {
      "200": {
        description: "The plans, which can be none.",
        schema: billingPlansSchema,
      },
      "401": unauthorized,
      "404": {
        description: "The account no longer exists.",
        schema: errorResponseSchema,
      },
      "502": {
        description: "Stripe could not be read. This never means that nothing is on sale.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "previewBillingPromo",
    method: "get",
    path: "/billing/promo",
    fastifyPath: "/billing/promo",
    summary: "Preview what checkout will do with a promo code",
    description:
      "Read-only. Runs the checkout promo validator for the signed-in account without creating a session or touching Stripe. Checkout re-validates on its own.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "code",
        in: "query",
        required: true,
        description: "Customer-typed promo code; trimmed and upper-cased server-side.",
        schema: billingPromoPreviewQuery.code,
      },
    ],
    responses: {
      "200": {
        description: "Validation result for this account, refusals included.",
        schema: billingPromoPreviewSchema,
      },
      "400": {
        description: "Missing or malformed code.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "Account was not found.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "previewBillingStartProNow",
    method: "get",
    path: "/billing/start-pro-now",
    fastifyPath: "/billing/start-pro-now",
    summary: "Preview ending a Pro trial today",
    description:
      "Read-only. For the caller's own trialing Pro subscription, returns what Stripe would charge the card on file if the trial ended now, and the terms a confirmation must echo.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "account",
        in: "query",
        required: false,
        description: "The account the billing link was made for. Omit it when the link carried none.",
        schema: billingLinkedAccountQuery.account,
      },
    ],
    responses: {
      "200": {
        description: "Terms of the charge.",
        schema: billingStartProNowPreviewSchema,
      },
      "400": {
        description: "Malformed query.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description:
          "Account cannot perform billing side effects. The iPhone app is refused (billing_checkout_unavailable_in_app) while `IOS_WEB_CHECKOUT_ENABLED` is off.",
        schema: billingStartProNowErrorSchema,
      },
      "409": {
        description:
          "The billing link was made for another account (billing_account_mismatch). The plan is already paid (billing_start_pro_already_active), or the account has no Pro trial to offer this for (billing_start_pro_unavailable): none is running, ending it would charge nothing, or the customer has been charged before and would get no fresh month.",
        schema: billingStartProNowErrorSchema,
      },
      "502": {
        description:
          "Stripe could not be read.",
        schema: billingStartProNowErrorSchema,
      },
      "503": {
        description:
          "Billing is not configured.",
        schema: billingStartProNowErrorSchema,
      },
    },
  },
  {
    operationId: "startBillingProNow",
    method: "post",
    path: "/billing/start-pro-now",
    fastifyPath: "/billing/start-pro-now",
    summary: "End a Pro trial today and charge the card on file",
    description:
      "Ends the trial on the caller's own Pro subscription and charges the confirmed amount immediately. A scheduled cancellation is removed in the same update. A declined payment leaves the trial unchanged. Repeated and concurrent confirmations reach Stripe as one charge.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "The terms the person confirmed.",
      contentType: "application/json",
      required: true,
      schema: billingStartProNowRequestSchema,
    },
    responses: {
      "200": {
        description: "Stripe charged the card and the paid plan started.",
        schema: billingStartProNowResponseSchema,
      },
      "400": {
        description: "The confirmed terms are missing or malformed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "402": {
        description:
          "The charge failed (billing_payment_failed) or needs 3-D Secure (billing_payment_requires_action); the trial is unchanged.",
        schema: billingStartProNowErrorSchema,
      },
      "403": {
        description:
          "Account cannot perform billing side effects. The iPhone app is refused (billing_checkout_unavailable_in_app) while `IOS_WEB_CHECKOUT_ENABLED` is off.",
        schema: billingStartProNowErrorSchema,
      },
      "409": {
        description:
          "The billing link was made for another account (billing_account_mismatch). Not available (the same codes as the preview), Stripe no longer gives the confirmed terms (billing_start_pro_terms_changed; preview again), or the same charge is still in flight (billing_start_pro_in_progress).",
        schema: billingStartProNowErrorSchema,
      },
      "429": {
        description: "Too many attempts this hour.",
        schema: billingStartProNowErrorSchema,
      },
      "502": {
        description:
          "Stripe did not confirm the charge (billing_start_pro_unconfirmed).",
        schema: billingStartProNowErrorSchema,
      },
      "503": {
        description:
          "Billing is not configured.",
        schema: billingStartProNowErrorSchema,
      },
    },
  },
  {
    operationId: "getBillingTrialStatus",
    method: "get",
    path: "/billing/trial",
    fastifyPath: "/billing/trial",
    summary: "Read the caller's free trial and what it has sent",
    description:
      "Read-only, live from Stripe: when the caller's trial started and ends, the first charge it turns into, and the applications sent, confirmed and replied to since it started. `trial` is null unless the current subscription is trialing.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "invitation",
        in: "query",
        required: false,
        description: "Request the optional quarterly savings link. Omit for trial progress alone.",
        schema: billingTrialStatusQuery.invitation,
      },
    ],
    responses: {
      "200": {
        description: "The trial, or null.",
        schema: billingTrialStatusSchema,
      },
      "401": unauthorized,
      "502": {
        description: "Stripe could not be read.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "confirmBillingTrialInterval",
    method: "post",
    path: "/billing/trial/interval",
    fastifyPath: "/billing/trial/interval",
    summary: "Confirm the first paid interval of a Pro trial",
    description:
      "Requires a session and an explicit confirmation of the review in GET /billing/subscription. Reprices the same subscription in Stripe. Refuses stale reviews, changes to the trial end or any amount due today.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "The confirmed review.",
      contentType: "application/json",
      required: true,
      schema: billingTrialIntervalRequestSchema,
    },
    responses: {
      "200": { description: "Stripe confirmed the new terms.", schema: billingTrialIntervalResponseSchema },
      "400": { description: "Invalid confirmation.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "403": { description: "Account cannot change billing. The iPhone app is refused (billing_checkout_unavailable_in_app) while `IOS_WEB_CHECKOUT_ENABLED` is off.", schema: errorResponseSchema },
      "409": { description: "The offer or its terms changed.", schema: errorResponseSchema },
      "502": { description: "Stripe did not confirm the result.", schema: errorResponseSchema },
      "503": { description: "Stripe is unavailable.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "dismissBillingTrialInvitation",
    method: "post",
    path: "/billing/trial/invitation/dismiss",
    fastifyPath: "/billing/trial/invitation/dismiss",
    summary: "Keep the current plan and dismiss the trial invitation",
    description: "Only a signed-in subscriber can dismiss their trial invitation. This changes no Stripe terms and leaves manual review in Billing available.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "The key from this subscriber's current monthly trial.",
      contentType: "application/json",
      required: true,
      schema: billingTrialDismissalRequestSchema,
    },
    responses: {
      "200": { description: "Dismissal saved.", schema: billingTrialDismissalResponseSchema },
      "400": { description: "Invalid dismissal.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "409": { description: "The account or subscription changed.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "previewBillingDreamerUpgrade",
    method: "get",
    path: "/billing/upgrade-to-dreamer",
    fastifyPath: "/billing/upgrade-to-dreamer",
    summary: "Preview a Pro subscription's upgrade to Dreamer at list price",
    description:
      "Read-only. For the caller's own Pro subscription that the plan-change portal cannot switch (a legacy Price, a discount, or a promo offer), returns the Dreamer list price at the same cadence, the prorated amount invoiced immediately, and whether a discount ends.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "account",
        in: "query",
        required: false,
        description: "The account the billing link was made for. Omit it when the link carried none.",
        schema: billingLinkedAccountQuery.account,
      },
    ],
    responses: {
      "200": {
        description: "Terms of the upgrade.",
        schema: billingDreamerUpgradePreviewSchema,
      },
      "400": {
        description: "Malformed query, or the Dreamer plan is not available.",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "401": unauthorized,
      "403": {
        description: "Account cannot perform billing side effects. The iPhone app is refused (billing_checkout_unavailable_in_app) while `IOS_WEB_CHECKOUT_ENABLED` is off.",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "409": {
        description:
          "The billing link was made for another account (billing_account_mismatch). Not upgradable here: the portal handles it (billing_upgrade_use_portal), the plan is not Pro (billing_upgrade_not_pro), or there is no active, renewing, single-item subscription (billing_upgrade_unavailable).",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "502": {
        description: "Stripe could not be read.",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "503": {
        description: "Billing is not configured.",
        schema: billingDreamerUpgradeErrorSchema,
      },
    },
  },
  {
    operationId: "upgradeBillingToDreamer",
    method: "post",
    path: "/billing/upgrade-to-dreamer",
    fastifyPath: "/billing/upgrade-to-dreamer",
    summary: "Upgrade a Pro subscription to Dreamer at list price",
    description:
      "Moves the caller's own subscription to the Dreamer list Price at the same cadence, removes every discount, and invoices the proration immediately. A declined payment leaves the subscription unchanged. The subscription webhook mapping sets the tier.",
    tags: ["billing"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "Confirmation carrying the idempotency key for this attempt.",
      contentType: "application/json",
      required: true,
      schema: billingDreamerUpgradeRequestSchema,
    },
    responses: {
      "200": {
        description: "Stripe accepted the upgrade.",
        schema: billingDreamerUpgradeResponseSchema,
      },
      "400": {
        description: "Missing idempotency key, or the Dreamer plan is not available.",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "401": unauthorized,
      "402": {
        description:
          "The prorated payment failed (billing_payment_failed) or needs 3-D Secure (billing_payment_requires_action); nothing changed.",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "403": {
        description: "Account cannot perform billing side effects. The iPhone app is refused (billing_checkout_unavailable_in_app) while `IOS_WEB_CHECKOUT_ENABLED` is off.",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "409": {
        description:
          "The billing link was made for another account (billing_account_mismatch). Not upgradable here (the same codes as the preview), the subscription or its prices no longer match the confirmed terms or the preview is too old (billing_upgrade_terms_changed; preview again), or the same attempt is still in flight at Stripe (billing_upgrade_in_progress).",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "502": {
        description: "Stripe did not confirm the change.",
        schema: billingDreamerUpgradeErrorSchema,
      },
      "503": {
        description: "Billing is not configured.",
        schema: billingDreamerUpgradeErrorSchema,
      },
    },
  },
  {
    operationId: "listFilteredMail",
    method: "get",
    path: "/conversations/filtered",
    fastifyPath: "/conversations/filtered",
    summary: "List the owner's mail that Messages hides",
    description:
      "Inbound mail for the signed-in account from the last 30 days that Messages does not show, newest first, at most 100 rows. Verification codes (including link-only verification, activation and password-reset mail), support mail, own-address mail, the user's own mail, unclaimed personal-inbox mail and mail still being routed never appear; a code the user asked for reaches them through the code forward.",
    tags: ["messages"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    responses: {
      "200": {
        description: "Filtered mail, newest first.",
        schema: filteredMailListResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "An API key; filtered mail answers only a signed-in session (`session_required`).",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getFilteredMail",
    method: "get",
    path: "/conversations/filtered/{id}",
    fastifyPath: "/conversations/filtered/:id",
    summary: "Read one filtered email",
    description:
      "Read-only detail of one email the list would return. The body carries the same `content` and untrusted `contentHtml` fields as Messages.",
    tags: ["messages"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Inbound email id from the filtered list.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "The email.",
        schema: filteredMailDetailResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "An API key; filtered mail answers only a signed-in session (`session_required`).",
        schema: errorResponseSchema,
      },
      "404": {
        description:
          "No filtered email with that id belongs to the caller. Unknown, non-owned, excluded and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "showFilteredMail",
    method: "post",
    path: "/conversations/filtered/{id}/show",
    fastifyPath: "/conversations/filtered/:id/show",
    summary: "Say a filtered email should have been shown",
    description:
      "Records the user's label as classifier ground truth and moves the email into Messages, threaded into its application's conversation when it matched one. Nothing is emailed. A receipt keeps its `ats_confirmation` label. Idempotent while the email stays shown.",
    tags: ["messages"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Inbound email id from the filtered list.",
        schema: uuidString,
      },
    ],
    requestBody: {
      description: "Optional label; `recruiter_reply` when omitted.",
      contentType: "application/json",
      required: false,
      schema: filteredMailShowRequestSchema,
    },
    responses: {
      "204": {
        description: "The email is in Messages: moved now, or already moved by an earlier press, whose unfinished steps this one completes.",
      },
      "400": {
        description: "Unknown label (`Unknown label`), or a body that is not JSON.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "An API key; filtered mail answers only a signed-in session (`session_required`).",
        schema: errorResponseSchema,
      },
      "404": {
        description:
          "No filtered email with that id belongs to the caller. Unknown, non-owned, excluded and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
      "500": {
        description:
          "Threading into the application's conversation failed. Pressing again finishes the move.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getGhostingIndex",
    method: "get",
    path: "/ghosting-index",
    fastifyPath: "/ghosting-index",
    summary: "Read one page of the Ghosting Index board",
    description:
      "Every directory company, 25 to a page: graded companies worst first, then reported companies, then the rest unranked. `q` filters by name or domain and keeps each company's rank.",
    tags: ["ghosting-index"],
    auth: "public",
    contractMaturity: "consumer-adopted",
    parameters: [
      { name: "page", in: "query", required: false, description: "1-based page number.", schema: z.int().min(1).max(10000) },
      { name: "q", in: "query", required: false, description: "Company name or domain; under two characters is ignored.", schema: z.string().max(80) },
      { name: "sort", in: "query", required: false, description: "`worst` (default) or `best`.", schema: ghostingSortSchema },
    ],
    responses: {
      "200": { description: "One page of the board.", schema: ghostingBoardResponseSchema },
      "404": { description: "The rollout does not admit this reader.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "likeGhostingComment",
    method: "put",
    path: "/ghosting-index/comments/{commentId}/like",
    fastifyPath: "/ghosting-index/comments/:commentId/like",
    summary: "Like a Ghosting Index comment",
    description: "Idempotent; one like per person per comment.",
    tags: ["ghosting-index"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [{ name: "commentId", in: "path", required: true, description: "Approved comment id.", schema: uuidString }],
    responses: {
      "200": { description: "The comment's like count after the change.", schema: ghostingCommentLikeResponseSchema },
      "401": unauthorized,
      "403": { description: "Guests and API keys cannot like.", schema: errorResponseSchema },
      "404": { description: "No approved comment with that id, or the rollout does not admit this reader.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "unlikeGhostingComment",
    method: "delete",
    path: "/ghosting-index/comments/{commentId}/like",
    fastifyPath: "/ghosting-index/comments/:commentId/like",
    summary: "Remove a like from a Ghosting Index comment",
    description: "Idempotent.",
    tags: ["ghosting-index"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [{ name: "commentId", in: "path", required: true, description: "Approved comment id.", schema: uuidString }],
    responses: {
      "200": { description: "The comment's like count after the change.", schema: ghostingCommentLikeResponseSchema },
      "401": unauthorized,
      "403": { description: "Guests and API keys cannot like.", schema: errorResponseSchema },
      "404": { description: "No approved comment with that id, or the rollout does not admit this reader.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getGhostingCompany",
    method: "get",
    path: "/ghosting-index/companies/{companyId}",
    fastifyPath: "/ghosting-index/companies/:companyId",
    summary: "Read one company on the Ghosting Index",
    tags: ["ghosting-index"],
    auth: "public",
    contractMaturity: "consumer-adopted",
    parameters: [{ name: "companyId", in: "path", required: true, description: "Directory company id.", schema: uuidString }],
    responses: {
      "200": { description: "The company's entry and newest comments.", schema: ghostingCompanyResponseSchema },
      "404": { description: "Unknown company, or the index is not launched.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "listGhostingComments",
    method: "get",
    path: "/ghosting-index/companies/{companyId}/comments",
    fastifyPath: "/ghosting-index/companies/:companyId/comments",
    summary: "Page through a company's approved comments",
    tags: ["ghosting-index"],
    auth: "public",
    contractMaturity: "consumer-adopted",
    parameters: [
      { name: "companyId", in: "path", required: true, description: "Directory company id.", schema: uuidString },
      { name: "cursor", in: "query", required: false, description: "nextCursor from the previous page.", schema: z.string().max(80) },
    ],
    responses: {
      "200": { description: "Approved comments, newest first.", schema: ghostingCommentsResponseSchema },
      "404": { description: "The Ghosting Index is not launched.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "commentGhosting",
    method: "post",
    path: "/ghosting-index/companies/{companyId}/comments",
    fastifyPath: "/ghosting-index/companies/:companyId/comments",
    summary: "Comment on a company the caller has reported",
    tags: ["ghosting-index"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [{ name: "companyId", in: "path", required: true, description: "Directory company id.", schema: uuidString }],
    requestBody: { description: "The caller's report and the comment.", contentType: "application/json", required: true, schema: ghostingCommentRequestSchema },
    responses: {
      "201": { description: "Stored; status says whether it shows now, was refused, or is held.", schema: ghostingCommentSubmitResponseSchema },
      "401": unauthorized,
      "403": { description: "Guests and API keys cannot comment.", schema: errorResponseSchema },
      "404": { description: "The Ghosting Index is not launched.", schema: errorResponseSchema },
      "409": { description: "The caller has no report on this company (`report_first`).", schema: errorResponseSchema },
      "429": { description: "Daily comment limit reached.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getMyGhostingActivity",
    method: "get",
    path: "/ghosting-index/companies/{companyId}/mine",
    fastifyPath: "/ghosting-index/companies/:companyId/mine",
    summary: "Read the caller's own reports and comments for a company",
    tags: ["ghosting-index"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [{ name: "companyId", in: "path", required: true, description: "Directory company id.", schema: uuidString }],
    responses: {
      "200": { description: "The caller's reports and comments, any status.", schema: ghostingMineResponseSchema },
      "401": unauthorized,
      "403": { description: "Guests and API keys cannot report.", schema: errorResponseSchema },
      "404": { description: "The Ghosting Index is not launched.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "reportGhosting",
    method: "post",
    path: "/ghosting-index/companies/{companyId}/reports",
    fastifyPath: "/ghosting-index/companies/:companyId/reports",
    summary: "Report being ghosted by a company",
    description:
      "The role is checked by a cheap model; a failed check holds the report for review instead of posting it. One report per person, company and role; ten per account per day.",
    tags: ["ghosting-index"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [{ name: "companyId", in: "path", required: true, description: "Directory company id.", schema: uuidString }],
    requestBody: { description: "The role and an optional comment.", contentType: "application/json", required: true, schema: ghostingReportRequestSchema },
    responses: {
      "201": { description: "Stored; status says whether it shows now or is held.", schema: ghostingReportSubmitResponseSchema },
      "401": unauthorized,
      "403": { description: "Guests and API keys cannot report.", schema: errorResponseSchema },
      "404": { description: "Unknown company, or the index is not launched.", schema: errorResponseSchema },
      "409": { description: "Already reported for this role.", schema: errorResponseSchema },
      "422": { description: "The role does not read like a job title.", schema: errorResponseSchema },
      "429": { description: "Daily report limit reached.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "listJobs",
    method: "get",
    path: "/jobs",
    fastifyPath: "/jobs",
    summary: "List the user's jobs",
    description:
      "Core pipeline list ordered by createdAt descending, with optional worker-status filter and offset pagination.",
    tags: ["jobs"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "status",
        in: "query",
        required: false,
        description: "Filter to a single worker status.",
        schema: listJobsQuery.status,
      },
      {
        name: "listingId",
        in: "query",
        required: false,
        description:
          "Filter to the jobs saved for one listing id, or the job with that id.",
        schema: listJobsQuery.listingId,
      },
      {
        name: "limit",
        in: "query",
        required: false,
        description: "Page size, 1-100. Defaults to 50.",
        schema: listJobsQuery.limit,
      },
      {
        name: "offset",
        in: "query",
        required: false,
        description: "Row offset. Defaults to 0.",
        schema: listJobsQuery.offset,
      },
    ],
    responses: {
      "200": {
        description: "Page of jobs plus the returned row count.",
        schema: jobListResponseSchema,
      },
      "400": {
        description: "Query validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
    },
  },
  {
    operationId: "getJob",
    method: "get",
    path: "/jobs/{id}",
    fastifyPath: "/jobs/:id",
    summary: "Get one job",
    description: "Single job read scoped to the authenticated user.",
    tags: ["jobs"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Job id.",
        schema: z.uuid(),
      },
    ],
    responses: {
      "200": {
        description: "The job.",
        schema: jobResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No job with this id belongs to the user.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getJobApplicationProgress",
    method: "get",
    path: "/jobs/{id}/application-progress",
    fastifyPath: "/jobs/:id/application-progress",
    summary: "Get one job's live application submission progress",
    description:
      "Lightweight submission-progress read for polling the standalone pack page while an application is preparing or sending.",
    tags: ["jobs"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned job id.",
        schema: z.uuid(),
      },
      {
        name: "applicationId",
        in: "query",
        required: false,
        description:
          "Optional application id to pin submission-progress reads to one sibling application.",
        schema: z.uuid(),
      },
      {
        name: "include",
        in: "query",
        required: false,
        description:
          "Set to `view` to add what to show for the application and what it permits.",
        schema: z.literal("view"),
      },
    ],
    responses: {
      "200": {
        description: "Current submission status, stage, and confirmation timestamp.",
        schema: jobApplicationProgressResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No job with this id belongs to the user.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "prepareJobApplication",
    method: "post",
    path: "/jobs/{id}/prepare",
    fastifyPath: "/jobs/:id/prepare",
    summary: "Prepare one saved job's application materials",
    description:
      "Admin-only lazy bridge for a saved job. Creates or adopts one workflow, initializes per-job materials, and durably queues pack generation.",
    tags: ["jobs"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned saved job id.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "The stable application id and pack preparation status.",
        schema: prepareJobResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The Applications preview is unavailable for this account.",
        schema: errorResponseSchema,
      },
      "404": {
        description: "No job with this id belongs to the user.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "The job, application, profile, or materials are not safe to prepare.",
        schema: errorResponseSchema,
      },
      "429": {
        description:
          "The Free daily pack allowance is spent (`daily_pack_limit`, with `limit` and `used`); the saved job stays saved.",
        schema: errorResponseSchema,
      },
      "503": {
        description: "The durable pack enqueue could not be established.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "listListings",
    method: "get",
    path: "/listings",
    fastifyPath: "/listings",
    summary: "Browse the public listing corpus",
    description:
      "Unauthenticated corpus browse with filtering, sorting, and offset pagination. Page size ceilings are plan-owned; anonymous callers get the Free cap. Totals are bounded at 1000 with `totalCapped` reporting the truncation. Opt-in pagination=cursor returns a count-free inventory page with nextCursor, uses UUID order, and excludes rows inserted after the walk began.",
    tags: ["listings"],
    auth: "public",
    contractMaturity: "runtime-validated",
    parameters: [
      {
        name: "pagination",
        description: "Use cursor for complete, count-free inventory traversal.",
        in: "query",
        required: false,
        schema: listListingsQuery.pagination,
      },
      {
        name: "cursor",
        description: "Continuation token; keep the original filters.",
        in: "query",
        required: false,
        schema: listListingsQuery.cursor,
      },
      {
        name: "limit",
        in: "query",
        required: false,
        description: "Page size. Defaults to 25; larger values are clamped.",
        schema: listListingsQuery.limit,
      },
      {
        name: "offset",
        in: "query",
        required: false,
        description: "Row offset. Defaults to 0.",
        schema: listListingsQuery.offset,
      },
      {
        name: "checkOpen",
        in: "query",
        required: false,
        description: "Signed-in callers with a verified email only: leave out roles the employer has closed.",
        schema: listListingsQuery.checkOpen,
      },
      {
        name: "after",
        in: "query",
        required: false,
        description: "Continues a `checkOpen` page; see `nextPage`.",
        schema: listListingsQuery.after,
      },
      {
        name: "search",
        in: "query",
        required: false,
        description: "Free-text search over the indexed title/company columns.",
        schema: listListingsQuery.search,
      },
      {
        name: "remote",
        in: "query",
        required: false,
        description: "Remote-only filter.",
        schema: listListingsQuery.remote,
      },
      {
        name: "workType",
        in: "query",
        required: false,
        description: "Comma-separated remote_type values (union).",
        schema: listListingsQuery.workType,
      },
      {
        name: "location",
        in: "query",
        required: false,
        description: "Display label for a structured location filter.",
        schema: listListingsQuery.location,
      },
      {
        name: "locationCity",
        in: "query",
        required: false,
        description: "Resolved city label.",
        schema: listListingsQuery.locationCity,
      },
      {
        name: "locationRegionCode",
        in: "query",
        required: false,
        description: "Resolved ISO subdivision code.",
        schema: listListingsQuery.locationRegionCode,
      },
      {
        name: "locationCountryCode",
        in: "query",
        required: false,
        description: "Resolved ISO country code.",
        schema: listListingsQuery.locationCountryCode,
      },
      {
        name: "locationLat",
        in: "query",
        required: false,
        description: "Resolved city latitude.",
        schema: listListingsQuery.locationLat,
      },
      {
        name: "locationLng",
        in: "query",
        required: false,
        description: "Resolved city longitude.",
        schema: listListingsQuery.locationLng,
      },
      {
        name: "country",
        in: "query",
        required: false,
        description:
          "ISO-3166-1 alpha-2 country filter; keeps fully-remote listings.",
        schema: listListingsQuery.country,
      },
      {
        name: "countryExact",
        in: "query",
        required: false,
        description:
          "Exact country filter for machine consumers; repeatable, no remote union.",
        schema: listListingsQuery.countryExact,
      },
      {
        name: "geo",
        in: "query",
        required: false,
        description:
          'Set to "auto" to default the country from coarse edge geo headers.',
        schema: listListingsQuery.geo,
      },
      {
        name: "company",
        in: "query",
        required: false,
        description: "Company name or domain search.",
        schema: listListingsQuery.company,
      },
      {
        name: "companyDomainExact",
        in: "query",
        required: false,
        description: "Exact company domain filter.",
        schema: listListingsQuery.companyDomainExact,
      },
      {
        name: "sort",
        in: "query",
        required: false,
        description: "Ordering selector; unknown values fall back.",
        schema: listListingsQuery.sort,
      },
      {
        name: "function",
        in: "query",
        required: false,
        description: "Comma-separated function_primary values.",
        schema: listListingsQuery.function,
      },
      {
        name: "seniority",
        in: "query",
        required: false,
        description: "Comma-separated seniority chip labels.",
        schema: listListingsQuery.seniority,
      },
      {
        name: "seniorityExact",
        in: "query",
        required: false,
        description: "Exact canonical seniority; repeatable.",
        schema: listListingsQuery.seniorityExact,
      },
      {
        name: "dreamwork500",
        in: "query",
        required: false,
        description: "Restrict to Dreamwork-500 companies.",
        schema: listListingsQuery.dreamwork500,
      },
      {
        name: "startup",
        in: "query",
        required: false,
        description:
          "Restrict to listings from the job boards of companies at Pre-Seed through Series C.",
        schema: listListingsQuery.startup,
      },
      {
        name: "aiRole",
        in: "query",
        required: false,
        description: "Restrict to AI roles.",
        schema: listListingsQuery.aiRole,
      },
      {
        name: "aiKinds",
        in: "query",
        required: false,
        description: "Restrict to exact AI classifier kinds (comma-separated).",
        schema: listListingsQuery.aiKinds,
      },
      {
        name: "newOnly",
        in: "query",
        required: false,
        description: "Restrict to the 7-day freshness window.",
        schema: listListingsQuery.newOnly,
      },
      {
        name: "postedWithin",
        in: "query",
        required: false,
        description: "Freshness window in days (1-90); wins over newOnly.",
        schema: listListingsQuery.postedWithin,
      },
      {
        name: "industry",
        in: "query",
        required: false,
        description: "Canonical company industry filter.",
        schema: listListingsQuery.industry,
      },
      {
        name: "minSalary",
        in: "query",
        required: false,
        description: "Pay floor in thousands of annual USD; keeps listings whose band reaches it.",
        schema: listListingsQuery.minSalary,
      },
      {
        name: "maxSalary",
        in: "query",
        required: false,
        description: "Pay ceiling in thousands of annual USD; keeps listings whose band starts at or under it.",
        schema: listListingsQuery.maxSalary,
      },
      {
        name: "equity",
        in: "query",
        required: false,
        description: "Require an equity signal.",
        schema: listListingsQuery.equity,
      },
      {
        name: "bonus",
        in: "query",
        required: false,
        description: "Require a bonus signal.",
        schema: listListingsQuery.bonus,
      },
      {
        name: "healthcare",
        in: "query",
        required: false,
        description: "Require a healthcare signal.",
        schema: listListingsQuery.healthcare,
      },
      {
        name: "internship",
        in: "query",
        required: false,
        description: "Internships, co-ops, and apprenticeships only.",
        schema: listListingsQuery.internship,
      },
      {
        name: "addedAfter",
        in: "query",
        required: false,
        description:
          "Only listings first seen after this ISO 8601 date-time; part of the inventory cursor's filters.",
        schema: listListingsQuery.addedAfter,
      },
    ],
    responses: {
      "200": {
        description: "Browse page with bounded totals, or an inventory page with nextCursor.",
        schema: listingsPageResponseSchema,
      },
      "400": {
        description: "Invalid, expired, or mismatched inventory cursor, incompatible pagination options, or a malformed addedAfter.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getRecommendedListings",
    method: "get",
    path: "/listings/recommended",
    fastifyPath: "/listings/recommended",
    summary: "Get the personalized recommendation feed",
    description:
      "Scored, paged recommendations for the current user. Malformed numeric filters are clamped or ignored rather than rejected; the one validation failure is a malformed addedAfter.",
    tags: ["listings"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        description: "Page size, clamped to 1-250. Defaults to 200.",
        schema: recommendedListingsQuery.limit,
      },
      {
        name: "offset",
        in: "query",
        required: false,
        description: "Row offset. Defaults to 0.",
        schema: recommendedListingsQuery.offset,
      },
      {
        name: "spare",
        in: "query",
        required: false,
        description:
          "Rows to add after the page without changing its order. Defaults to 0.",
        schema: recommendedListingsQuery.spare,
      },
      {
        name: "aiRole",
        in: "query",
        required: false,
        description: "Restrict to AI roles.",
        schema: recommendedListingsQuery.aiRole,
      },
      {
        name: "startup",
        in: "query",
        required: false,
        description:
          "Restrict to listings from the job boards of companies at Pre-Seed through Series C.",
        schema: recommendedListingsQuery.startup,
      },
      {
        name: "function",
        in: "query",
        required: false,
        description: "Comma-separated function_primary values.",
        schema: recommendedListingsQuery.function,
      },
      {
        name: "seniority",
        in: "query",
        required: false,
        description: "Comma-separated seniority chip labels.",
        schema: recommendedListingsQuery.seniority,
      },
      {
        name: "remote",
        in: "query",
        required: false,
        description: "Remote-only filter.",
        schema: recommendedListingsQuery.remote,
      },
      {
        name: "workType",
        in: "query",
        required: false,
        description: "Comma-separated remote_type values (union).",
        schema: recommendedListingsQuery.workType,
      },
      {
        name: "search",
        in: "query",
        required: false,
        description: "Free-text search over the candidate pool.",
        schema: recommendedListingsQuery.search,
      },
      {
        name: "location",
        in: "query",
        required: false,
        description: "Display label for a structured location filter.",
        schema: recommendedListingsQuery.location,
      },
      {
        name: "locationCity",
        in: "query",
        required: false,
        description: "Resolved city label.",
        schema: recommendedListingsQuery.locationCity,
      },
      {
        name: "locationRegionCode",
        in: "query",
        required: false,
        description: "Resolved ISO subdivision code.",
        schema: recommendedListingsQuery.locationRegionCode,
      },
      {
        name: "locationCountryCode",
        in: "query",
        required: false,
        description: "Resolved ISO country code.",
        schema: recommendedListingsQuery.locationCountryCode,
      },
      {
        name: "locationLat",
        in: "query",
        required: false,
        description: "Resolved city latitude.",
        schema: recommendedListingsQuery.locationLat,
      },
      {
        name: "locationLng",
        in: "query",
        required: false,
        description: "Resolved city longitude.",
        schema: recommendedListingsQuery.locationLng,
      },
      {
        name: "industry",
        in: "query",
        required: false,
        description: "Canonical company industry filter.",
        schema: recommendedListingsQuery.industry,
      },
      {
        name: "includeIneligible",
        in: "query",
        required: false,
        description: "Escape hatch that disables the work-eligibility filter.",
        schema: recommendedListingsQuery.includeIneligible,
      },
      {
        name: "awaitRanked",
        in: "query",
        required: false,
        description:
          'Send "1" to get no rows (ranking "building") instead of newest-first rows while a ranked pool is being built.',
        schema: recommendedListingsQuery.awaitRanked,
      },
      {
        name: "minSalary",
        in: "query",
        required: false,
        description: "Pay floor in thousands of annual USD; keeps listings whose band reaches it.",
        schema: recommendedListingsQuery.minSalary,
      },
      {
        name: "maxSalary",
        in: "query",
        required: false,
        description: "Pay ceiling in thousands of annual USD; keeps listings whose band starts at or under it.",
        schema: recommendedListingsQuery.maxSalary,
      },
      {
        name: "equity",
        in: "query",
        required: false,
        description: "Require an equity signal.",
        schema: recommendedListingsQuery.equity,
      },
      {
        name: "bonus",
        in: "query",
        required: false,
        description: "Require a bonus signal.",
        schema: recommendedListingsQuery.bonus,
      },
      {
        name: "healthcare",
        in: "query",
        required: false,
        description: "Require a healthcare signal.",
        schema: recommendedListingsQuery.healthcare,
      },
      {
        name: "internship",
        in: "query",
        required: false,
        description: "Internships, co-ops, and apprenticeships only.",
        schema: recommendedListingsQuery.internship,
      },
      {
        name: "newOnly",
        in: "query",
        required: false,
        description: "Restrict to the 7-day freshness window.",
        schema: recommendedListingsQuery.newOnly,
      },
      {
        name: "postedWithin",
        in: "query",
        required: false,
        description: "Freshness window in days (1-90); wins over newOnly.",
        schema: recommendedListingsQuery.postedWithin,
      },
      {
        name: "minScore",
        in: "query",
        required: false,
        description: "Match-quality floor on the raw blended matchScore.",
        schema: recommendedListingsQuery.minScore,
      },
      {
        name: "sort",
        in: "query",
        required: false,
        description: "Ordering override; omit for match-score order.",
        schema: recommendedListingsQuery.sort,
      },
      {
        name: "addedAfter",
        in: "query",
        required: false,
        description: "Only listings first seen after this ISO 8601 date-time.",
        schema: recommendedListingsQuery.addedAfter,
      },
    ],
    responses: {
      "200": {
        description:
          "Scored recommendation page plus pool, eligibility, and serving diagnostics.",
        schema: recommendedListingsResponseSchema,
      },
      "400": {
        description: "addedAfter is not an ISO 8601 date-time.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
    },
  },
  {
    operationId: "getListing",
    method: "get",
    path: "/listings/{id}",
    fastifyPath: "/listings/:id",
    summary: "Read one public listing",
    tags: ["listings"],
    auth: "public",
    contractMaturity: "handler-verified",
    parameters: [
      { name: "id", in: "path", required: true, description: "Listing UUID.", schema: uuidString },
      { name: "landingLinks", in: "query", required: false, description: "Send `true` to add `landingLinks` to a live listing's reply.", schema: z.string() },
      { name: "checkOpen", in: "query", required: false, description: "Send `true` to ask the employer's page about a live listing and add `postingClosed` when the role is gone. Honored as on `GET /listings`.", schema: z.string() },
    ],
    responses: {
      "200": { description: "The listing, or where and why it moved.", schema: listingDetailResponseSchema },
      "400": { description: "The id is not a UUID.", schema: errorResponseSchema },
      "404": { description: "No public page for this id.", schema: listingDetailNotFoundSchema },
    },
  },
  {
    operationId: "getPipeline",
    method: "get",
    path: "/pipeline",
    fastifyPath: "/pipeline",
    summary: "Get the product pipeline board",
    description:
      "Deduplicated, product-shaped pipeline cards for the current user: active cards first, then closed ones, each by last pipeline activity, with a tenth of `limit` held for the most recently closed cards.",
    tags: ["pipeline"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "limit",
        in: "query",
        required: false,
        description: "Maximum cards returned, 1-500. Defaults to 200.",
        schema: pipelineQuery.limit,
      },
      {
        name: "include",
        in: "query",
        required: false,
        description:
          "What to add to each card: `matchPercent`, scored against the feed, and `view`, what to show for the application and what it permits. Comma-separated for both.",
        schema: pipelineQuery.include,
      },
      {
        name: "listingIds",
        in: "query",
        required: false,
        description:
          "Comma-separated corpus listing UUIDs (1-100) to limit the board query to rows matching `metadata.listingId`.",
        schema: pipelineQuery.listingIds,
      },
    ],
    responses: {
      "200": {
        description: "Pipeline cards plus pagination signals.",
        schema: pipelineResponseSchema,
      },
      "400": {
        description: "Query validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "500": {
        description:
          "Pipeline query failed; empty board payload with an error message.",
        schema: pipelineErrorResponseSchema,
      },
    },
  },
  {
    operationId: "getProfile",
    method: "get",
    path: "/profile",
    fastifyPath: "/profile",
    summary: "Get the user profile",
    description:
      "Full profile by default. Use analysis_status for the resume analysis or without_file for profile details with resumeUrl set to null.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "runtime-validated",
    parameters: [
      {
        name: "view",
        in: "query",
        required: false,
        description:
          "Use analysis_status for the analysis only or without_file to skip downloading the resume file.",
        schema: profileQuery.view,
      },
    ],
    responses: {
      "200": {
        description:
          "Profile payload; shape depends on the `view` query parameter.",
        schema: profileGetResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "Profile identity reset is in progress; identity-bound profile data is temporarily unavailable.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "createProfile",
    method: "post",
    path: "/profile",
    fastifyPath: "/profile",
    summary: "Create the user profile",
    description: "Creates one profile for the signed-in account.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Initial profile.",
      contentType: "application/json",
      required: true,
      schema: createProfileRequestSchema,
    },
    responses: {
      "201": { description: "Created profile.", schema: savedProfileResponseSchema },
      "400": { description: "Invalid profile.", schema: createProfileBadRequestSchema },
      "401": unauthorized,
      "409": { description: "The account already has a profile.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "updateProfile",
    method: "put",
    path: "/profile",
    fastifyPath: "/profile",
    summary: "Update the user profile",
    description:
      "Merges supplied settings into the current profile. Use return=minimal to save without downloading the profile or its resume file.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [{
      name: "return",
      in: "query",
      required: false,
      description: "Return an empty 204 response on success.",
      schema: z.literal("minimal"),
    }],
    requestBody: {
      description: "Profile changes.",
      contentType: "application/json",
      required: true,
      schema: updateProfileRequestSchema,
    },
    responses: {
      "200": { description: "Saved profile.", schema: savedProfileResponseSchema },
      "204": { description: "Saved with return=minimal." },
      "400": { description: "Invalid profile changes.", schema: updateProfileBadRequestSchema },
      "401": unauthorized,
      "404": { description: "No profile to update.", schema: errorResponseSchema },
      "409": {
        description: "The profile changed, an identity reset is in progress or the saved application answers are invalid.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "getProfileAnalysis",
    method: "get",
    path: "/profile/analysis",
    fastifyPath: "/profile/analysis",
    summary: "Get or create resume analysis",
    description:
      "Returns cached analysis when available; otherwise may synchronously analyze the stored resume.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    responses: {
      "200": {
        description: "Cached or freshly computed resume analysis.",
        schema: profileAnalysisResponseSchema,
      },
      "400": {
        description: "The profile has no uploaded resume.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description:
          "No profile configured for this user, or an analysis is still in flight — retry until it resolves.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getApplicationAnswers",
    method: "get",
    path: "/profile/application-answers",
    fastifyPath: "/profile/application-answers",
    summary: "Get reusable application answers",
    description:
      "Returns the authenticated user's expanded canonical application-answer document, including application-scoped screening facts.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: applicationAnswerOptions,
    responses: {
      "200": {
        description: "Expanded canonical application answers.",
        schema: applicationAnswersResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "A profile identity reset is in progress.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "patchApplicationAnswers",
    method: "patch",
    path: "/profile/application-answers",
    fastifyPath: "/profile/application-answers",
    summary: "Update reusable application answers",
    description:
      "CAS-safe partial update for canonical application answers, including application-scoped screening facts; voluntary self-identification is excluded.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: applicationAnswerOptions,
    requestBody: {
      description: "Canonical application-answer patch.",
      contentType: "application/json",
      required: true,
      schema: applicationAnswersPatchRequestSchema,
    },
    responses: {
      "200": {
        description: "Updated expanded canonical application answers.",
        schema: applicationAnswersResponseSchema,
      },
      "400": {
        description: "Body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "Stored base is invalid or the optimistic write conflicted.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "getAssistantMemory",
    method: "get",
    path: "/profile/assistant-memory",
    fastifyPath: "/profile/assistant-memory",
    summary: "Read the assistant's working hypotheses",
    description:
      "What the assistant believes about the candidate and was never told, plus the candidate's standing writing likes and dislikes. Hypotheses are held apart from the career record: nothing that reads preferences reads this, and a hypothesis is never a claim or a filter until it is confirmed.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    responses: {
      "200": {
        description: "The stored hypotheses and writing preferences.",
        schema: assistantMemoryResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "A profile identity reset is in progress.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "createAssistantHypothesis",
    method: "post",
    path: "/profile/assistant-memory/hypotheses",
    fastifyPath: "/profile/assistant-memory/hypotheses",
    summary: "Record one working hypothesis",
    description:
      "Store a belief about the candidate that they have not stated. Refused once the memory holds its cap of hypotheses, so an unreviewed second profile cannot accumulate.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "The belief, in one sentence, and who formed it.",
      contentType: "application/json",
      required: true,
      schema: assistantHypothesisCreateRequestSchema,
    },
    responses: {
      "201": {
        description: "The stored hypothesis and the memory it belongs to.",
        schema: assistantHypothesisCreateResponseSchema,
      },
      "400": {
        description: "Body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "The memory already holds its cap of hypotheses, a profile identity reset is in progress, or the write conflicted.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "deleteAssistantHypothesis",
    method: "delete",
    path: "/profile/assistant-memory/hypotheses/{id}",
    fastifyPath: "/profile/assistant-memory/hypotheses/:id",
    summary: "Forget one working hypothesis",
    description:
      "Delete a stored belief. Nothing is written to the career record. Unknown, non-owned and malformed ids are indistinguishable.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned hypothesis id.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "The hypothesis is gone and the memory is returned.",
        schema: assistantHypothesisForgetResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description:
          "No hypothesis with that id belongs to the caller. Unknown, non-owned and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "A profile identity reset is in progress, or the write conflicted.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "confirmAssistantHypothesis",
    method: "post",
    path: "/profile/assistant-memory/hypotheses/{id}/confirm",
    fastifyPath: "/profile/assistant-memory/hypotheses/:id/confirm",
    summary: "Promote a hypothesis the candidate agreed with",
    description:
      "Move the hypothesis text into the career record and delete the hypothesis. A refusal (\"no on-site roles\") becomes a stated deal-breaker; anything else becomes a work-vault note, which filters nothing. `destination` says which happened.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned hypothesis id.",
        schema: uuidString,
      },
    ],
    responses: {
      "200": {
        description: "Where the confirmed text landed, and the memory after.",
        schema: assistantHypothesisConfirmResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description:
          "No hypothesis with that id belongs to the caller. Unknown, non-owned and malformed ids are indistinguishable.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "The work vault is full, a profile identity reset is in progress, or the write conflicted.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getProfileResumeHtml",
    method: "get",
    path: "/profile/resume/html",
    fastifyPath: "/profile/resume/html",
    summary: "Read the default resume text for HTML editing",
    description:
      "Returns the profile's default resume text together with its `resumeContentHash` and slot/file `resumeRevisionHash` so subsequent saves fail with 409 if another resume becomes default.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": {
        description: "The default resume text and its revision hashes.",
        schema: profileResumeHtmlResponseSchema,
      },
      "401": unauthorized,
      "409": {
        description: "A profile identity reset is in progress (`profile_identity_reset_in_progress`).",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "getResumeImprovement",
    method: "get",
    path: "/profile/resume/improvement",
    fastifyPath: "/profile/resume/improvement",
    summary: "Read the improvement held for the default resume",
    description:
      "What the resume improver holds for the profile's resume as it is now: nothing, a proposal that has not been saved, or the improvement in use. Runs no model.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": {
        description: "The current state, with the improvement when there is one.",
        schema: resumeImprovementResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "A profile identity reset is in progress.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "proposeResumeImprovement",
    method: "post",
    path: "/profile/resume/improvement",
    fastifyPath: "/profile/resume/improvement",
    summary: "Improve the default resume",
    description:
      "Lay the default resume out for the PDF renderer and reword the lines that need it, returning the result for review. Nothing is saved to the resume. A resume that has already been through the improver returns its stored proposal without running a model. Every rewrite is checked in code and dropped if it adds or removes a number, a named term, a claim or emphasis.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Optional revision fence from the loaded resume state.",
      contentType: "application/json",
      required: false,
      schema: resumeImprovementProposeRequestSchema,
    },
    responses: {
      "200": {
        description: "The proposal for the resume as it is now.",
        schema: resumeImprovementResponseSchema,
      },
      "400": {
        description: "The profile has no resume, or request body validation failed.",
        schema: resumeImprovementBadRequestSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "The resume, default slot, or profile identity changed before or during the run (`resume_content_version_conflict`, `profile_identity_reset_in_progress`).",
        schema: resumeImprovementRefusalSchema,
      },
      "422": {
        description: "The resume is too short to be a resume, or too long to improve in one pass.",
        schema: resumeImprovementRefusalSchema,
      },
      "429": {
        description: "The daily limit of new improvements is used up.",
        schema: resumeImprovementRefusalSchema,
      },
      "502": {
        description: "The run could not be verified against the resume and was thrown away. The resume is unchanged.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "adoptResumeImprovement",
    method: "post",
    path: "/profile/resume/improvement/adopt",
    fastifyPath: "/profile/resume/improvement/adopt",
    summary: "Adopt a resume edited before signing in to an existing account",
    description:
      "Replace the signed-in account's default resume with the saved improvement referenced by a signed guest carry token, preserving the account's previous resume (or the guest's pre-edit upload when the account had no resume) so Restore original can put it back.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "The signed guest carry token and the profile identity fence.",
      contentType: "application/json",
      required: true,
      schema: resumeImprovementAdoptRequestSchema,
    },
    responses: {
      "200": {
        description: "The adopted improvement, now the account's default resume.",
        schema: resumeImprovementResponseSchema,
      },
      "400": {
        description: "Body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description:
          "The caller is an unverified session (`Email verification required`) or the improver is not available to this account.",
        schema: resumeImprovementAdoptForbiddenSchema,
      },
      "409": {
        description: "The profile identity or resume moved while adopting.",
        schema: resumeImprovementRefusalSchema,
      },
      "410": {
        description: "The guest carry token expired or no longer matches the saved guest resume.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "findResumeEditorMatches",
    method: "post",
    path: "/profile/resume/improvement/matches",
    fastifyPath: "/profile/resume/improvement/matches",
    summary: "Find a few jobs the default resume fits",
    description:
      "Rank the nearest 50 live listings against the profile's stored resume, ask the fit judge about the top 15, and return up to five it scored well. Stores nothing and records no impressions. Returns `none` when the resume has no job function the corpus covers or fewer than three listings score well.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": {
        description: "The jobs, or why there are none to show.",
        schema: resumeEditorMatchesResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "A profile identity reset is in progress.",
        schema: resumeImprovementRefusalSchema,
      },
      "429": {
        description: "Too many match requests from this caller today.",
        schema: errorResponseSchema,
      },
      "502": {
        description: "The match could not be run.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "applyResumeImprovement",
    method: "post",
    path: "/profile/resume/improvement/{id}/apply",
    fastifyPath: "/profile/resume/improvement/:id/apply",
    summary: "Save an improvement as the default resume",
    description:
      "Replace the default resume with the improved text, keeping the person's own wording on every rejected line, and re-render its PDF. The resume it replaces is kept so the change can be undone. With `resaveOver`, the improvement that is already the resume in use is saved again with the choices sent, and undo still returns the resume the person had before the first save.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned improvement id.",
        schema: uuidString,
      },
    ],
    requestBody: {
      description: "The lines to leave as written, and the identity fence.",
      contentType: "application/json",
      required: true,
      schema: resumeImprovementApplyRequestSchema,
    },
    responses: {
      "200": {
        description: "The improvement, now the resume in use.",
        schema: resumeImprovementResponseSchema,
      },
      "400": {
        description: "Body validation failed, or every change was rejected.",
        schema: resumeImprovementBadRequestSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No improvement with that id belongs to the caller.",
        schema: resumeImprovementRefusalSchema,
      },
      "409": {
        description:
          "The resume is no longer the one this improvement was made from, on a save with `resaveOver` the resume in use is not the one named, or the profile identity changed.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "rewordResumeImprovementLine",
    method: "post",
    path: "/profile/resume/improvement/{id}/lines/{line}/reword",
    fastifyPath: "/profile/resume/improvement/:id/lines/:line/reword",
    summary: "Reword one line the way the person asks",
    description:
      "Reword a single line of an improvement following a typed or spoken request. A fact the person states in the request may be added; anything the model adds on its own is refused in code. Nothing is stored.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned improvement id.",
        schema: uuidString,
      },
      {
        name: "line",
        in: "path",
        required: true,
        description: "The line's ordinal among the resume's non-blank lines.",
        schema: z.number().int().nonnegative(),
      },
    ],
    requestBody: {
      description: "The request and the line as it reads now.",
      contentType: "application/json",
      required: true,
      schema: resumeLineRewordRequestSchema,
    },
    responses: {
      "200": {
        description: "The rewording, or why none was used.",
        schema: resumeLineRewordResponseSchema,
      },
      "400": {
        description: "Body validation failed, or the resume has no such line.",
        schema: resumeImprovementRefusalSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No improvement with that id belongs to the caller.",
        schema: resumeImprovementRefusalSchema,
      },
      "502": {
        description: "The model call failed. Nothing was changed.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "answerResumeImprovementQuestion",
    method: "post",
    path: "/profile/resume/improvement/{id}/questions/{index}/answer",
    fastifyPath: "/profile/resume/improvement/:id/questions/:index/answer",
    summary: "Answer one of an improvement's questions",
    description:
      "Write the person's answer into the resume: a `line` question rewrites its line, a `role` question writes a new bullet. What is written may state only what the line and the person said; code holds figures, names and the person's part, and a second reader holds meaning. Nothing is stored.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned improvement id.",
        schema: uuidString,
      },
      {
        name: "index",
        in: "path",
        required: true,
        description: "The question's position in the improvement's `questions`.",
        schema: z.number().int().nonnegative(),
      },
    ],
    requestBody: {
      description: "The question, the answer and the line as it reads now.",
      contentType: "application/json",
      required: true,
      schema: resumeQuestionAnswerRequestSchema,
    },
    responses: {
      "200": {
        description: "The rewritten line, a follow-up question, a skip, or a refusal.",
        schema: resumeQuestionAnswerResponseSchema,
      },
      "400": {
        description: "Body validation failed, or the improvement has no such question.",
        schema: resumeImprovementRefusalSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No improvement with that id belongs to the caller.",
        schema: resumeImprovementRefusalSchema,
      },
      "502": {
        description: "The model call failed. Nothing was changed.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "trimResumeImprovementRole",
    method: "post",
    path: "/profile/resume/improvement/{id}/roles/{line}/trim",
    fastifyPath: "/profile/resume/improvement/:id/roles/:line/trim",
    summary: "Pick the bullets a crowded role could drop",
    description:
      "For a role that lists more than six bullets, name the ones that tell a recruiter least, so the role keeps its strongest five. Nothing is reworded or stored.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned improvement id.",
        schema: uuidString,
      },
      {
        name: "line",
        in: "path",
        required: true,
        description: "The ordinal of the role's employer line.",
        schema: z.number().int().nonnegative(),
      },
    ],
    responses: {
      "200": {
        description: "The bullets to take out, or a refusal when none could be picked.",
        schema: resumeRoleTrimResponseSchema,
      },
      "400": {
        description: "The line does not open a role.",
        schema: resumeImprovementRefusalSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No improvement with that id belongs to the caller.",
        schema: resumeImprovementRefusalSchema,
      },
      "502": {
        description: "The model call failed. Nothing was changed.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "undoResumeImprovement",
    method: "post",
    path: "/profile/resume/improvement/{id}/undo",
    fastifyPath: "/profile/resume/improvement/:id/undo",
    summary: "Put back the resume an improvement replaced",
    description:
      "Restore the resume text and file that were in place before the improvement was applied. Refused once the resume has changed again.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Owned improvement id.",
        schema: uuidString,
      },
    ],
    requestBody: {
      description: "The identity fence.",
      contentType: "application/json",
      required: true,
      schema: resumeImprovementUndoRequestSchema,
    },
    responses: {
      "200": {
        description: "The earlier resume is back, and the improvement is a proposal again.",
        schema: resumeImprovementResponseSchema,
      },
      "400": {
        description: "Body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The improver is not available to this account.",
        schema: resumeImprovementRefusalSchema,
      },
      "404": {
        description: "No improvement with that id belongs to the caller.",
        schema: resumeImprovementRefusalSchema,
      },
      "409": {
        description: "The improvement is not the resume in use, or the profile identity changed.",
        schema: resumeImprovementRefusalSchema,
      },
    },
  },
  {
    operationId: "saveProfileResumeEdited",
    method: "post",
    path: "/profile/resume/save-edited",
    fastifyPath: "/profile/resume/save-edited",
    summary: "Save structured JSON edits onto the default resume",
    description:
      "Atomically updates `user_profiles` and the active default slot in `profile_resumes` from edited structured JSON, re-rendering the PDF when text changes and refusing with `409 resume_content_version_conflict` when the default slot, PDF, or text moved since the editor loaded.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Edited structured resume JSON and optimistic concurrency fences.",
      contentType: "application/json",
      required: true,
      schema: profileResumeSaveEditedRequestSchema,
    },
    responses: {
      "200": {
        description: "Saved resume metadata and updated revision hashes.",
        schema: profileResumeSaveEditedResponseSchema,
      },
      "400": {
        description: "Missing `json` or invalid `expectedProfileIdentityVersion`.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "The profile identity changed (`profile_identity_version_conflict`), a profile identity reset is in progress (`profile_identity_reset_in_progress`), or the resume text, PDF, or default slot changed (`resume_content_version_conflict`).",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "saveProfileResumeHtml",
    method: "post",
    path: "/profile/resume/save-html",
    fastifyPath: "/profile/resume/save-html",
    summary: "Save HTML edits onto the default resume",
    description:
      "Atomically updates `user_profiles` and the active default slot in `profile_resumes` from edited HTML, re-rendering the PDF when text changes and refusing with `409 resume_content_version_conflict` when the default slot, PDF, or text moved since the editor loaded.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Edited HTML and optimistic concurrency fences.",
      contentType: "application/json",
      required: true,
      schema: profileResumeSaveHtmlRequestSchema,
    },
    responses: {
      "200": {
        description: "Saved resume id and updated revision hashes.",
        schema: profileResumeSaveHtmlResponseSchema,
      },
      "400": {
        description:
          "Missing or empty `html`, unsupported or hidden HTML markup outside the rich-text editor subset, or invalid `expectedProfileIdentityVersion`.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description:
          "The profile identity changed (`profile_identity_version_conflict`), a profile identity reset is in progress (`profile_identity_reset_in_progress`), or the resume text, PDF, or default slot changed (`resume_content_version_conflict`).",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "getProfileResumeStructured",
    method: "get",
    path: "/profile/resume/structured",
    fastifyPath: "/profile/resume/structured",
    summary: "Read the structured JSON parse of the default resume",
    description:
      "Returns the cached or freshly parsed structured JSON for the default resume together with its `resumeContentHash` and slot/file `resumeRevisionHash`.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "documented",
    parameters: [
      {
        name: "force",
        in: "query",
        required: false,
        description:
          "Pass `1` to bypass the cached structured parse and re-parse from the current resume text.",
        schema: z.string(),
      },
    ],
    responses: {
      "200": {
        description: "Structured resume JSON and its revision hashes.",
        schema: profileResumeStructuredResponseSchema,
      },
      "400": {
        description: "The profile has no resume uploaded.",
        schema: errorResponseSchema,
      },
      "401": unauthorized,
      "409": {
        description:
          "A profile identity reset is in progress (`profile_identity_reset_in_progress`), the profile identity changed (`profile_identity_version_conflict`), or the resume text, PDF, structured cache, or default slot changed while persisting the parse (`resume_content_version_conflict`).",
        schema: profileRevisionConflictResponseSchema,
      },
      "429": {
        description: "The account's daily limit for resume model calls is reached (`daily_limit`).",
        schema: errorResponseSchema,
      },
      "500": {
        description: "Structured resume parsing failed.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getSavedIds",
    method: "get",
    path: "/profile/saved-ids",
    fastifyPath: "/profile/saved-ids",
    summary: "List saved IDs",
    description:
      "IDs the user typed on an application that other applications can use, as last two digits only.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": { description: "The saved IDs, or an empty list.", schema: savedIdsResponseSchema },
      "401": unauthorized,
    },
  },
  {
    operationId: "deleteSavedId",
    method: "delete",
    path: "/profile/saved-ids/{kind}",
    fastifyPath: "/profile/saved-ids/:kind",
    summary: "Stop using a saved ID",
    description:
      "No later run uses the ID. Waiting applications that took it from another application ask for it again; a run already in progress can still send it. Applications the user typed it on keep it.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "kind",
        in: "path",
        required: true,
        description: "Kind of ID to stop using.",
        schema: savedIdKindSchema,
      },
    ],
    responses: {
      "200": { description: "The saved IDs that remain.", schema: savedIdsResponseSchema },
      "400": { description: "Unknown kind.", schema: validationErrorResponseSchema },
      "401": unauthorized,
    },
  },
  {
    operationId: "getUsVoluntarySelfIdentification",
    method: "get",
    path: "/profile/voluntary-self-identification/us",
    fastifyPath: "/profile/voluntary-self-identification/us",
    summary: "Get US voluntary self-identification",
    description:
      "Returns the authenticated user's restricted US self-identification record, if any.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": {
        description: "Restricted US self-identification state.",
        schema: usSelfIdentificationResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "No profile configured for this user.",
        schema: errorResponseSchema,
      },
      "409": {
        description: "A profile identity reset is in progress.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "putUsVoluntarySelfIdentification",
    method: "put",
    path: "/profile/voluntary-self-identification/us",
    fastifyPath: "/profile/voluntary-self-identification/us",
    summary: "Replace US voluntary self-identification",
    description:
      "Creates or replaces the complete restricted document at an expected revision.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Strict whole-document replacement.",
      contentType: "application/json",
      required: true,
      schema: usSelfIdentificationPutRequestSchema,
    },
    responses: {
      "200": {
        description: "Updated restricted US self-identification state.",
        schema: usSelfIdentificationResponseSchema,
      },
      "400": {
        description: "Body or notice-version validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "409": {
        description: "Expected revision did not match.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "deleteUsVoluntarySelfIdentification",
    method: "delete",
    path: "/profile/voluntary-self-identification/us",
    fastifyPath: "/profile/voluntary-self-identification/us",
    summary: "Clear US voluntary self-identification",
    description: "Deletes the restricted row at an expected revision.",
    tags: ["profile"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Exact revision to clear.",
      contentType: "application/json",
      required: true,
      schema: usSelfIdentificationDeleteRequestSchema,
    },
    responses: {
      "204": { description: "Restricted self-identification row deleted." },
      "400": {
        description: "Body validation failed.",
        schema: validationErrorResponseSchema,
      },
      "401": unauthorized,
      "409": {
        description: "Expected revision did not match.",
        schema: profileRevisionConflictResponseSchema,
      },
    },
  },
  {
    operationId: "getPublicProPriceCurrency",
    method: "get",
    path: "/public/billing/pro-price-currency",
    fastifyPath: "/public/billing/pro-price-currency",
    summary: "The currency a signed-out visitor's Pro card is priced in",
    description:
      "Reads the connecting IP's country from the edge geo header and no account. Euros in Europe while the euro price is on, dollars otherwise. Checkout charges the signed-in answer on GET /users/me, not this one.",
    tags: ["billing"],
    auth: "public",
    contractMaturity: "documented",
    responses: {
      "200": {
        description: "The currency for this connection.",
        schema: publicProPriceCurrencySchema,
      },
    },
  },
  {
    operationId: "previewPublicBillingPromo",
    method: "get",
    path: "/public/billing/promo",
    fastifyPath: "/public/billing/promo",
    summary: "Preview what a promo code is worth, without a session",
    description:
      "Read-only catalog lookup: whether the code names a live offer and which tiers it touches. Whether a given account may redeem it is answered by GET /billing/promo and enforced by checkout.",
    tags: ["billing"],
    auth: "public",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "code",
        in: "query",
        required: true,
        description: "Customer-typed promo code; trimmed and upper-cased server-side.",
        schema: billingPromoPreviewQuery.code,
      },
    ],
    responses: {
      "200": {
        description: "Catalog result for the code, refusals included; never the per-account statuses.",
        schema: billingPromoPreviewSchema,
      },
      "400": { description: "Missing or malformed code.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getListingStats",
    method: "get",
    path: "/public/listing-stats",
    fastifyPath: "/public/listing-stats",
    summary: "Read the canonical active-job observation",
    tags: ["listings"],
    auth: "public",
    contractMaturity: "consumer-adopted",
    responses: {
      "200": { description: "The shared active-job count and observation time.", schema: listingStatsSchema },
      "503": { description: "No fresh active-job observation is available.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getPublicSmsOnboardingStatus",
    method: "get",
    path: "/public/sms-onboarding/{token}",
    fastifyPath: "/public/sms-onboarding/:token",
    summary: "Check whether an SMS-first onboarding link token is live",
    description:
      "Public token liveness check before sign-in. Returns only whether the token is valid and any non-PII campaign slug.",
    tags: ["users"],
    auth: "public",
    contractMaturity: "handler-verified",
    parameters: [
      {
        name: "token",
        in: "path",
        required: true,
        description: "Opaque SMS-first onboarding token from /start/<token>.",
        schema: z.string().regex(/^[0-9A-Za-z_-]{16,64}$/),
      },
    ],
    responses: {
      "200": { description: "Token validity status.", schema: publicSmsOnboardingStatusResponseSchema },
      "400": { description: "Malformed token.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getPublicStats",
    method: "get",
    path: "/public/stats",
    fastifyPath: "/public/stats",
    summary: "Read public product statistics",
    tags: ["listings"],
    auth: "public",
    contractMaturity: "handler-verified",
    responses: {
      "200": { description: "Product statistics with the shared active-job observation.", schema: publicStatsSchema },
      "503": { description: "No fresh active-job observation is available.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getPublicStatus",
    method: "get",
    path: "/public/status",
    fastifyPath: "/public/status",
    summary: "Read public service status, 90-day uptime rollups, and recent notices",
    tags: ["system"],
    auth: "public",
    contractMaturity: "consumer-adopted",
    responses: {
      "200": {
        description: "Current operational state, 90-day daily uptime ticks, trailing 24h latency, and recent public notices.",
        schema: publicStatusResponseSchema,
      },
    },
  },
  {
    operationId: "getJobLandingIndex",
    method: "get",
    path: "/research/job-landings",
    fastifyPath: "/research/job-landings",
    summary: "List the public job landing pages",
    tags: ["research"],
    auth: "public",
    contractMaturity: "handler-verified",
    responses: {
      "200": { description: "Every landing page the current snapshot covers, with its indexability.", schema: jobLandingIndexResponseSchema },
      "503": { description: "No landing snapshot has been computed yet.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getCompanyRoleLanding",
    method: "get",
    path: "/research/job-landings/company/{domain}/{role}",
    fastifyPath: "/research/job-landings/company/:domain/:role",
    summary: "Read one company-by-role landing page",
    tags: ["research"],
    auth: "public",
    contractMaturity: "handler-verified",
    parameters: [
      { name: "domain", in: "path", required: true, description: "Company domain.", schema: z.string() },
      { name: "role", in: "path", required: true, description: "Catalog role slug.", schema: z.string() },
    ],
    responses: {
      "200": { description: "The page data.", schema: companyRoleLandingResponseSchema },
      "404": { description: "Unknown role or company, or no open roles.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getJobLandingLinks",
    method: "get",
    path: "/research/job-landings/links",
    fastifyPath: "/research/job-landings/links",
    summary: "List indexable landing pages for a listing or a company",
    tags: ["research"],
    auth: "public",
    contractMaturity: "handler-verified",
    parameters: [
      { name: "listingId", in: "query", required: false, description: "A listing UUID.", schema: uuidString },
      { name: "domain", in: "query", required: false, description: "A company domain.", schema: z.string() },
    ],
    responses: {
      "200": { description: "Up to a handful of landing pages, largest first.", schema: jobLandingLinksResponseSchema },
      "400": { description: "Neither parameter, or a malformed listingId.", schema: errorResponseSchema },
      "503": { description: "No landing snapshot has been computed yet.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getRoleLocationLanding",
    method: "get",
    path: "/research/job-landings/role/{role}/{location}",
    fastifyPath: "/research/job-landings/role/:role/:location",
    summary: "Read one role-by-location landing page",
    tags: ["research"],
    auth: "public",
    contractMaturity: "handler-verified",
    parameters: [
      { name: "role", in: "path", required: true, description: "Catalog role slug.", schema: z.string() },
      { name: "location", in: "path", required: true, description: "Catalog location slug.", schema: z.string() },
    ],
    responses: {
      "200": { description: "The page data.", schema: roleLocationLandingResponseSchema },
      "404": { description: "Unknown slug, or no open roles in the snapshot.", schema: errorResponseSchema },
      "503": { description: "No landing snapshot has been computed yet.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "getStartupJobsResearch",
    method: "get",
    path: "/research/startups",
    fastifyPath: "/research/startups",
    summary: "Read open jobs at startups",
    tags: ["research"],
    auth: "public",
    contractMaturity: "handler-verified",
    parameters: [
      { name: "limit", in: "query", required: false, description: "Listings to return: 50 by default and at most. A value that is not a positive integer is read as the default.", schema: z.coerce.number().int().positive() },
    ],
    responses: {
      "200": { description: "Counts over every startup listing, and its newest rows with at most three per job board.", schema: startupJobsResearchResponseSchema },
    },
  },
  {
    operationId: "getStats",
    method: "get",
    path: "/stats",
    fastifyPath: "/stats",
    summary: "Get aggregate pipeline stats",
    description:
      "Dashboard aggregates across jobs, applications, and outreach for the current user. The escalations block is always zero.",
    tags: ["stats"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": {
        description: "Aggregate stats.",
        schema: statsResponseSchema,
      },
      "401": unauthorized,
    },
  },
  {
    operationId: "sendHeldApplications",
    method: "post",
    path: "/turbo-apply/review-holds/send",
    fastifyPath: "/turbo-apply/review-holds/send",
    summary: "Send every Autopilot pick held by Review first",
    description:
      "Sends each held pick through POST /jobs/{id}/apply, oldest first, with the same checks and charge as its own Send. A closed role is skipped, and a pick refused for a reason of its own is counted and passed over. A limit, plan, profile or onboarding refusal stops the rest, which stay held. At most 20 are tried per call.",
    tags: ["pipeline"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "Which held picks to try last.",
      contentType: "application/json",
      required: false,
      schema: sendHeldApplicationsRequestSchema,
    },
    responses: {
      "200": { description: "What was sent and what still waits.", schema: sendHeldApplicationsResponseSchema },
      "401": unauthorized,
    },
  },
  {
    operationId: "getMe",
    method: "get",
    path: "/users/me",
    fastifyPath: "/users/me",
    summary: "Get the authenticated user",
    description:
      "Session identity probe: user identity, entitlements, profile, and headline counts.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    parameters: [
      {
        name: "view",
        in: "query",
        required: false,
        description: "Use without_file to receive the same session and profile with resumeUrl set to null.",
        schema: sessionViewSchema,
      },
    ],
    responses: {
      "200": {
        description: "The authenticated user and profile context.",
        schema: meResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "Session user no longer exists.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "recordProductActivity", method: "post",
    path: "/users/me/activity", fastifyPath: "/users/me/activity",
    summary: "Record a deliberate foreground product interaction", tags: ["users"], auth: "user-session", contractMaturity: "documented",
    requestBody: { description: "Foreground event", contentType: "application/json", required: true, schema: productActivityRequestSchema },
    responses: { "204": { description: "Activity recorded" }, "400": { description: "Invalid event", schema: errorResponseSchema }, "401": unauthorized },
  },
  {
    operationId: "getAiConsent",
    method: "get",
    path: "/users/me/ai-consent",
    fastifyPath: "/users/me/ai-consent",
    summary: "Read the account's AI consent",
    description: "The answer in force to the iPhone app's AI consent text, whichever phone gave it.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": { description: "The answer in force.", schema: aiConsentSchema },
      "401": unauthorized,
      "403": { description: "An API key cannot read it.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "acceptAiConsent",
    method: "put",
    path: "/users/me/ai-consent",
    fastifyPath: "/users/me/ai-consent",
    summary: "Record that the person agreed to the AI consent text",
    description: "A repeat adds nothing. The server sets the time and the client. An acceptance given before a withdrawal on another phone is refused.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: { description: "Which text, and by whom.", contentType: "application/json", required: true, schema: acceptAiConsentRequestSchema },
    responses: {
      "200": { description: "The answer in force.", schema: aiConsentSchema },
      "400": { description: "Invalid answer.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "403": { description: "An API key cannot agree for the person.", schema: errorResponseSchema },
      "409": { description: "Withdrawn since, or another account is signed in.", schema: aiConsentConflictSchema },
    },
  },
  {
    operationId: "withdrawAiConsent",
    method: "delete",
    path: "/users/me/ai-consent",
    fastifyPath: "/users/me/ai-consent",
    summary: "Withdraw the AI consent",
    description: "Every call adds a withdrawal with its own id and leaves the account withdrawn. Also turns Autopilot and recruiter introductions off, in the same transaction. Nothing is deleted, no plan is canceled and no application is stopped after it is sent.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: { description: "Which text, and by whom.", contentType: "application/json", required: true, schema: withdrawAiConsentRequestSchema },
    responses: {
      "200": { description: "The withdrawal in force.", schema: aiConsentSchema },
      "400": { description: "Invalid request.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "403": { description: "An API key cannot withdraw for the person.", schema: errorResponseSchema },
      "409": { description: "Another account is signed in.", schema: aiConsentConflictSchema },
    },
  },
  {
    operationId: "getApplicationUsage",
    method: "get",
    path: "/users/me/application-usage",
    fastifyPath: "/users/me/application-usage",
    summary: "Get today's Applications usage",
    description:
      "Admin-only rollout counter for saved jobs and manual applications. An active tier preview determines whether the five-per-day free limits apply.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "documented",
    responses: {
      "200": {
        description: "Save and manual-application usage through the next UTC reset.",
        schema: applicationUsageResponseSchema,
      },
      "401": unauthorized,
      "403": {
        description: "The Applications rollout is restricted to administrators.",
        schema: errorResponseSchema,
      },
      "404": {
        description: "Session user no longer exists.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "getApplyPreferences", method: "get",
    path: "/users/me/apply-preferences", fastifyPath: "/users/me/apply-preferences",
    summary: "Read apply preferences", tags: ["users"], auth: "user-session", contractMaturity: "documented",
    responses: { "200": { description: "Current apply preferences", schema: applyPreferencesSchema }, "401": unauthorized, "404": { description: "User not found", schema: errorResponseSchema } },
  },
  {
    operationId: "updateApplyPreferences", method: "put",
    path: "/users/me/apply-preferences", fastifyPath: "/users/me/apply-preferences",
    summary: "Replace apply preferences", tags: ["users"], auth: "user-session", contractMaturity: "documented",
    requestBody: { description: "The complete apply preference set", contentType: "application/json", required: true, schema: applyPreferencesUpdateRequestSchema },
    responses: { "200": { description: "Stored apply preferences", schema: applyPreferencesSchema }, "400": { description: "Invalid apply preferences", schema: errorResponseSchema }, "401": unauthorized, "404": { description: "User not found", schema: errorResponseSchema } },
  },
  {
    operationId: "getAttention",
    method: "get",
    path: "/users/me/attention",
    fastifyPath: "/users/me/attention",
    summary: "List what needs the person, most urgent first",
    description:
      "Header notifications can include a failed payment, incomplete Autopilot setup, applications waiting for answers, a disconnected inbox and an expired plan. Each kind appears at most once, sorted by its fixed rank. Kept off `/users/me` so the session probe's strict client parser never meets a new field.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    responses: {
      "200": {
        description: "The items that apply, possibly none.",
        schema: attentionResponseSchema,
      },
      "401": unauthorized,
    },
  },
  {
    operationId: "getCommunicationPreferences", method: "get",
    path: "/users/me/communication-preferences", fastifyPath: "/users/me/communication-preferences",
    summary: "Read communication preferences", tags: ["users"], auth: "user-session", contractMaturity: "consumer-adopted",

    responses: { "200": { description: "Current preferences and delivery eligibility", schema: communicationPreferencesResponseSchema }, "401": unauthorized, "404": { description: "User not found", schema: errorResponseSchema } },
  },
  {
    operationId: "updateCommunicationPreferences", method: "patch",
    path: "/users/me/communication-preferences", fastifyPath: "/users/me/communication-preferences",
    summary: "Update communication preferences", tags: ["users"], auth: "user-session", contractMaturity: "consumer-adopted",
    requestBody: { description: "Edited preference", contentType: "application/json", required: true, schema: communicationPreferencesUpdateRequestSchema },
    responses: { "200": { description: "Current preferences and delivery eligibility", schema: communicationPreferencesResponseSchema }, "400": { description: "Invalid preference update", schema: errorResponseSchema }, "401": unauthorized, "409": { description: "A retired guest account cannot re-enable communications", schema: errorResponseSchema }, "404": { description: "User not found", schema: errorResponseSchema } },
  },
  {
    operationId: "registerPushDevice",
    method: "put",
    path: "/users/me/devices/{token}",
    fastifyPath: "/users/me/devices/:token",
    summary: "Send this iPhone's notifications to the account",
    description: "Idempotent. A token registered to another account moves to the caller. The phone is forgotten when the session that registered it ends.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [{ name: "token", in: "path", required: true, description: "Apple device token in lowercase hex.", schema: pushDeviceTokenSchema }],
    requestBody: { description: "Which Apple push service issued the token.", contentType: "application/json", required: true, schema: registerPushDeviceRequestSchema },
    responses: {
      "204": { description: "The device gets this account's notifications." },
      "400": { description: "Invalid token, environment or time zone.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "403": { description: "Only an app session can register a phone.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "removePushDevice",
    method: "delete",
    path: "/users/me/devices/{token}",
    fastifyPath: "/users/me/devices/:token",
    summary: "Stop this iPhone's notifications",
    description: "Idempotent. Only a token registered to the caller is removed.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    parameters: [{ name: "token", in: "path", required: true, description: "Apple device token in lowercase hex.", schema: pushDeviceTokenSchema }],
    responses: {
      "204": { description: "The device gets none of this account's notifications." },
      "400": { description: "Invalid token.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "403": { description: "API keys cannot remove a phone.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "signOutAllDevices",
    method: "post",
    path: "/users/me/logout-all",
    fastifyPath: "/users/me/logout-all",
    summary: "Log out on all browsers and phones, including this one",
    description: "Ends account sessions, pending sign-in handoffs and push registrations. Connected apps, API keys, texts with Dream and terminal sign-ins stay active.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: { description: "The account shown at confirmation.", contentType: "application/json", required: true, schema: signOutAllRequestSchema },
    responses: {
      "204": { description: "The account's sessions have ended." },
      "400": { description: "Invalid account ID.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "403": { description: "A recent sign-in to the reviewed account is required.", schema: signOutAllRefusalSchema },
      "429": { description: "Too many attempts.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "completeOnboarding",
    method: "post",
    path: "/users/me/onboarding/complete",
    fastifyPath: "/users/me/onboarding/complete",
    summary: "Complete onboarding",
    description:
      "Validates the signed-in user's canonical profile and eligibility answers before recording the server-owned onboarding completion stamp.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Optional reviewed profile identity and browser time zone.",
      contentType: "application/json",
      required: false,
      schema: completeOnboardingRequestSchema,
    },
    responses: {
      "204": {
        description: "Onboarding completion recorded.",
      },
      "400": { description: "Invalid onboarding request.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "409": {
        description: "Profile identity changed, a reset is pending, or required answers are missing.",
        schema: onboardingCompletionConflictSchema,
      },
    },
  },
  {
    operationId: "getPackUsage",
    method: "get",
    path: "/users/me/pack-usage",
    fastifyPath: "/users/me/pack-usage",
    summary: "Get today's pack allowance and usage",
    description:
      "Daily application-pack allowance and today's usage; unlimited plans return null limit/remaining.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    responses: {
      "200": {
        description: "Allowance, usage, and reset instant.",
        schema: packUsageResponseSchema,
      },
      "401": unauthorized,
      "404": {
        description: "Session user no longer exists.",
        schema: errorResponseSchema,
      },
    },
  },
  {
    operationId: "clearPhoneOptIn", method: "delete",
    path: "/users/me/phone-opt-in", fastifyPath: "/users/me/phone-opt-in",
    summary: "Opt out of text notifications",
    description:
      "Clears the verified phone and the smsHighSignal preference together. The STOP reply word runs the same path.",
    tags: ["users"], auth: "user-session", contractMaturity: "consumer-adopted",
    responses: {
      "200": { description: "Opted out", schema: phoneOptInResponseSchema },
      "401": unauthorized,
      "404": { description: "User not found", schema: errorResponseSchema },
    },
  },
  {
    operationId: "startPhoneOptIn", method: "post",
    path: "/users/me/phone-opt-in/start", fastifyPath: "/users/me/phone-opt-in/start",
    summary: "Start text-notification opt-in",
    description:
      "Sends a 6-digit verification code to a phone in any country. Paid plans only; one code per user, 10-minute expiry, 1-minute resend cooldown.",
    tags: ["users"], auth: "user-session", contractMaturity: "consumer-adopted",
    requestBody: { description: "Phone as entered plus an optional region hint", contentType: "application/json", required: true, schema: phoneOptInStartRequestSchema },
    responses: {
      "200": { description: "Code sent (devCode only outside production)", schema: phoneOptInResponseSchema },
      "400": { description: "Not a valid phone number", schema: errorResponseSchema },
      "401": unauthorized,
      "403": { description: "Text notifications require a paid plan", schema: errorResponseSchema },
      "429": { description: "Resend cooldown", schema: errorResponseSchema },
      "503": { description: "Text channel unavailable", schema: errorResponseSchema },
    },
  },
  {
    operationId: "verifyPhoneOptIn", method: "post",
    path: "/users/me/phone-opt-in/verify", fastifyPath: "/users/me/phone-opt-in/verify",
    summary: "Complete text-notification opt-in",
    description:
      "Consumes the code and permanently stores the verified phone plus the smsHighSignal preference. Wrong codes are rate-limited to 5 attempts per code.",
    tags: ["users"], auth: "user-session", contractMaturity: "consumer-adopted",
    requestBody: { description: "Phone plus the code it received", contentType: "application/json", required: true, schema: phoneOptInVerifyRequestSchema },
    responses: {
      "200": { description: "Opt-in complete", schema: phoneOptInResponseSchema },
      "400": { description: "Wrong code", schema: errorResponseSchema },
      "401": unauthorized,
      "403": { description: "Text notifications require a paid plan", schema: errorResponseSchema },
      "410": { description: "Code expired", schema: errorResponseSchema },
      "503": { description: "Text channel unavailable", schema: errorResponseSchema },
    },
  },
  {
    operationId: "createSmsActivationCode",
    method: "post",
    path: "/users/me/sms/activation-code",
    fastifyPath: "/users/me/sms/activation-code",
    summary: "Mint an inbound-first SMS/iMessage activation code",
    description:
      "Generates a single-use 8-character activation code valid for 24 hours so the user can initiate a text to Dream from their phone or iMessage email. Returns already_bound idempotently unless allowReplace is true.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Optional allowReplace flag to re-bind a new contact handle.",
      contentType: "application/json",
      required: false,
      schema: smsActivationCodeRequestSchema,
    },
    responses: {
      "200": { description: "Activation code created or account already bound.", schema: smsActivationCodeResponseSchema },
      "400": { description: "Invalid request.", schema: errorResponseSchema },
      "401": unauthorized,
      "403": { description: "Text notifications require a paid plan.", schema: errorResponseSchema },
      "503": { description: "Text channel unavailable.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "claimSmsOnboardingToken",
    method: "post",
    path: "/users/me/sms/claim-onboarding",
    fastifyPath: "/users/me/sms/claim-onboarding",
    summary: "Claim an SMS-first onboarding token and bind the texting contact",
    description:
      "Atomically binds the phone or iMessage handle that sent the inbound text to the authenticated user's account, starts their SMS-first free week when eligible, prefills profile phone when blank, and triggers Dream's welcome if onboarding is already complete.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Opaque token from the SMS onboarding link.",
      contentType: "application/json",
      required: true,
      schema: smsOnboardingClaimRequestSchema,
    },
    responses: {
      "200": { description: "Claim result.", schema: smsOnboardingClaimResponseSchema },
      "400": { description: "Invalid claim request.", schema: errorResponseSchema },
      "401": unauthorized,
      "503": { description: "Text channel unavailable.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "decideSmsFreeWeek",
    method: "post",
    path: "/users/me/sms/free-week",
    fastifyPath: "/users/me/sms/free-week",
    summary: "Decide whether a new signup is offered a free week of Dream by text",
    description:
      "Called at the end of onboarding. Decides once per account and answers the same way on every later call. An offered account can then mint an activation code without a paid plan.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "documented",
    responses: {
      "200": { description: "Whether the free week is offered to this account.", schema: smsFreeWeekResponseSchema },
      "401": unauthorized,
    },
  },
  {
    operationId: "updateSmsPreferences",
    method: "patch",
    path: "/users/me/sms/preferences",
    fastifyPath: "/users/me/sms/preferences",
    summary: "Pause, snooze, or adjust SMS/iMessage cadence",
    description:
      "Updates pause/snooze state, fresh-match cadence, or texts beside iPhone notifications for a bound SMS/iMessage handle without removing the bound contact or touching profile phone fields.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Pause toggle, optional future snooze timestamp, cadence choice, or texts beside iPhone notifications.",
      contentType: "application/json",
      required: true,
      schema: smsPreferencesUpdateRequestSchema,
    },
    responses: {
      "200": { description: "Updated SMS preferences.", schema: smsPreferencesResponseSchema },
      "400": { description: "Invalid SMS preference update.", schema: errorResponseSchema },
      "401": unauthorized,
      "403": { description: "Text notifications require a paid plan.", schema: errorResponseSchema },
      "409": { description: "Account has no bound SMS/iMessage contact.", schema: errorResponseSchema },
      "503": { description: "Text channel unavailable.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "previewSmsOnboardingToken",
    method: "post",
    path: "/users/me/sms/preview-onboarding",
    fastifyPath: "/users/me/sms/preview-onboarding",
    summary: "Preview an SMS-first onboarding token before explicit user confirmation",
    description:
      "Read-only session endpoint returning the full formatted texting contact and signed-in email so the user explicitly confirms before binding their phone.",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "handler-verified",
    requestBody: {
      description: "Opaque token from the SMS onboarding link.",
      contentType: "application/json",
      required: true,
      schema: smsOnboardingPreviewRequestSchema,
    },
    responses: {
      "200": { description: "Preview result.", schema: smsOnboardingPreviewResponseSchema },
      "400": { description: "Invalid preview request.", schema: errorResponseSchema },
      "401": unauthorized,
      "503": { description: "Text channel unavailable.", schema: errorResponseSchema },
    },
  },
  {
    operationId: "updateUserTimezone",
    method: "patch",
    path: "/users/me/timezone",
    fastifyPath: "/users/me/timezone",
    summary: "Update the account time zone",
    tags: ["users"],
    auth: "user-session",
    contractMaturity: "consumer-adopted",
    requestBody: {
      description: "An IANA time zone name or null to clear the setting.",
      contentType: "application/json",
      required: true,
      schema: updateUserTimezoneRequestSchema,
    },
    responses: {
      "200": { description: "The saved time zone.", schema: userTimezoneResponseSchema },
      "400": { description: "Invalid time zone update.", schema: validationErrorResponseSchema },
      "401": unauthorized,
      "404": { description: "User not found.", schema: errorResponseSchema },
    },
  },
];
