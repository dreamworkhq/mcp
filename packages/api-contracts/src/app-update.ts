import { z } from "zod";

/**
 * The body of a 426: this version of the iPhone app no longer works with the
 * API. Almost any route can answer it, so no single operation lists it.
 * Released apps read these fields, so never rename one.
 */
export const appUpdateRequiredSchema = z.object({
  error: z.string().describe("One sentence for the person."),
  code: z.literal("app_update_required"),
  appStoreUrl: z.url(),
});

export type AppUpdateRequired = z.infer<typeof appUpdateRequiredSchema>;
