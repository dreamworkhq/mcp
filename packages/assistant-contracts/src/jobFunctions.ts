import { z } from "zod";
import { JOB_FUNCTIONS } from "./browser.js";

export { JOB_FUNCTIONS };

export type JobFunction = (typeof JOB_FUNCTIONS)[number];

/** Case, spaces, hyphens and underscores do not distinguish two spellings. */
function spellingKey(value: string): string {
  return value.toLowerCase().replace(/[\s_-]+/g, "");
}

export function canonicalJobFunction(value: string): JobFunction | null {
  const wanted = spellingKey(value);
  return JOB_FUNCTIONS.find((label) => spellingKey(label) === wanted) ?? null;
}

// Normalize spoken labels before validating the enum advertised to tools.
export const jobFunctionInputSchema = z.preprocess(
  (value) =>
    typeof value === "string" ? (canonicalJobFunction(value) ?? value) : value,
  z.enum(JOB_FUNCTIONS),
);

/** How every tool that filters by function describes the spellings it reads. */
export const JOB_FUNCTION_INPUT_HINT =
  'Case, spaces and hyphens are ignored: "data-science" is read as Data Science.';
