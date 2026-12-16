import { MATCH_SENIORITIES, type MatchSeniority } from "./browser.js";

export { MATCH_SENIORITIES, type MatchSeniority };
export {
  LISTING_INDUSTRIES,
  canonicalListingIndustry,
  type ListingIndustry,
} from "./browser.js";

/** The work settings a listing presents. A posting that states none counts
 *  as onsite, which is what its card prints. */
export const WORK_SETTINGS = ["remote", "hybrid", "onsite"] as const;

export type WorkSetting = (typeof WORK_SETTINGS)[number];

/**
 * The seniority label a word names: case, spacing, hyphens and the trailing
 * `+` are ignored, so "staff" is Staff+ and "mid level" is Mid-Level. Anything
 * else is `null`, never the nearest label.
 */
export function canonicalMatchSeniority(value: string): MatchSeniority | null {
  const key = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const wanted = key(value);
  if (!wanted) return null;
  return MATCH_SENIORITIES.find((label) => key(label) === wanted) ?? null;
}
