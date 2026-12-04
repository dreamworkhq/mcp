import { z } from "zod";

/**
 * The product's pages, by name.
 *
 * A destination is a NAME rather than a path, so nothing in the system types a
 * URL by hand. `DESTINATION_PATHS` and `DESTINATION_QUERY_KEYS` are the single
 * contract shared across the API (`assistant-actions.ts`, `prompt.ts`) and the
 * browser (`apps/web/src/lib/assistant/viewActions.ts`, which mirrors the table
 * under `import type` and proves parity in `viewActions.test.ts`).
 */
export const openDestinationSchema = z.enum([
  "matches",
  "browse",
  "applications",
  "messages",
  "profile",
  "billing",
  "help",
  "feedback",
  "job",
  "pack",
  "resume_rewriter",
]);

export type OpenDestination = z.infer<typeof openDestinationSchema>;

/** Canonical route template for every named destination. */
export const DESTINATION_PATHS: Readonly<Record<OpenDestination, string>> = {
  matches: "/",
  browse: "/browse",
  applications: "/dashboard",
  messages: "/messages",
  profile: "/profile",
  billing: "/billing",
  help: "/help",
  feedback: "/feedback",
  job: "/job/:listingId",
  pack: "/pack/:listingId",
  resume_rewriter: "/resume-editor",
};

/**
 * Query keys each destination reads from the URL, in canonical order.
 * A key absent here is ignored rather than appended.
 */
export const DESTINATION_QUERY_KEYS: Readonly<
  Partial<Record<OpenDestination, readonly string[]>>
> = {
  applications: ["settings"],
  profile: ["section", "field"],
  messages: ["thread"],
  resume_rewriter: ["start"],
};

function wellFormed(value: string): string {
  return value.replace(
    /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g,
    (match) => (match.length === 2 ? match : "\uFFFD"),
  );
}

/** Matches `URLSearchParams` (`application/x-www-form-urlencoded`) encoding. */
function encodeQueryComponent(value: string): string {
  return encodeURIComponent(wellFormed(value))
    .replace(/[!'()~]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, "+");
}

/**
 * Fill a destination's path parameters and allowlisted query keys.
 * Returns `null` when a required path parameter (such as `listingId`) is empty.
 */
export function resolveDestinationPath(
  destination: OpenDestination,
  params: Readonly<Record<string, string>> = {},
): string | null {
  const template = DESTINATION_PATHS[destination];
  let missing = false;
  const consumed = new Set<string>();
  const resolved = template.replace(/:([A-Za-z0-9_]+)/g, (_match, name: string) => {
    const value = Object.hasOwn(params, name) ? params[name] : undefined;
    if (!value) {
      missing = true;
      return "";
    }
    consumed.add(name);
    return encodeURIComponent(wellFormed(value));
  });
  if (missing) return null;

  const queryParts: string[] = [];
  for (const key of DESTINATION_QUERY_KEYS[destination] ?? []) {
    if (consumed.has(key)) continue;
    const value = Object.hasOwn(params, key) ? params[key] : undefined;
    if (value) {
      queryParts.push(
        `${encodeQueryComponent(key)}=${encodeQueryComponent(value)}`,
      );
    }
  }
  return queryParts.length > 0 ? `${resolved}?${queryParts.join("&")}` : resolved;
}

/**
 * The values a destination needs, as the browser's own query allowlist reads
 * them: `job` and `pack` each take a `listingId`; `applications` takes
 * `settings`, which opens Application settings; `profile` takes `section`
 * and, on the About section, `field`; `messages` takes `thread`, though
 * `open_thread` is the action that names one; `resume_rewriter` takes `start`,
 * which begins a rewrite on arrival. A key the app does not read is
 * dropped rather than carried, so a param invented here changes nothing.
 */
export const openParamsSchema = z.record(z.string(), z.string());
