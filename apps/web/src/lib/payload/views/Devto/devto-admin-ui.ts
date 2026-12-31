import type { DevtoOverviewRow } from "@/modules/devto/overview";

/**
 * Reads a JSON error body (Payload `{ errors: [{ message }] }` or `{ message }`).
 */
async function readErrorMessage(res: Response): Promise<string> {
  try {
    const data: unknown = await res.json();
    if (data && typeof data === "object") {
      if ("errors" in data && Array.isArray(data.errors) && data.errors[0]?.message) {
        return String(data.errors[0].message);
      }
      if ("message" in data && typeof data.message === "string") return data.message;
      if ("error" in data && typeof data.error === "string") return data.error;
    }
  } catch {
    // fall through
  }
  return `Request failed (${res.status})`;
}

/**
 * Cookie-authenticated JSON request against the Payload REST API.
 */
export async function adminFetch<T>(
  url: string,
  init?: { method?: "GET" | "POST" | "DELETE"; body?: unknown },
): Promise<T> {
  const res = await fetch(url, {
    method: init?.method ?? "GET",
    credentials: "include",
    headers: init?.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  return (await res.json()) as T;
}

/** What the admin should do with a row: import it, update it, or nothing. */
export type DevtoRowStatus = "new" | "update" | "synced";

/**
 * Collapses sync + canonical state into the one status the page shows.
 */
export function rowStatus(row: DevtoOverviewRow): DevtoRowStatus {
  if (row.sync === "missing") return "new";
  if (row.sync === "synced" && row.canonical !== "outdated") return "synced";
  return "update";
}

/**
 * Whether an imported row has something to fix (stale copy, canonical, or duplicates).
 */
export function needsAttention(row: DevtoOverviewRow): boolean {
  return rowStatus(row) === "update" || row.duplicates.length > 0;
}

/**
 * Plain-language reasons an imported row needs updating.
 */
export function updateReasons(row: DevtoOverviewRow): string[] {
  if (rowStatus(row) !== "update") return [];
  return [
    row.sync === "outdated" ? "Edited on Dev.to since the last import" : null,
    row.sync === "series" ? "Series isn't linked yet" : null,
    row.canonical === "outdated" ? "Dev.to canonical doesn't point here yet" : null,
  ].filter((reason) => reason !== null);
}

/**
 * Formats an ISO date as e.g. `27 Dec 2026`, `—` when missing.
 */
export function shortDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

const RELATIVE_UNITS = [
  ["year", 365 * 24 * 60 * 60 * 1000],
  ["month", 30 * 24 * 60 * 60 * 1000],
  ["day", 24 * 60 * 60 * 1000],
  ["hour", 60 * 60 * 1000],
  ["minute", 60 * 1000],
] as const;

/**
 * Formats an ISO date relative to `now`, e.g. `12 hours ago`.
 */
export function relativeDate(value: string, now: string): string {
  const diff = Date.parse(value) - Date.parse(now);
  if (Number.isNaN(diff)) return "";
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  const [unit, size] = RELATIVE_UNITS.find(([, ms]) => Math.abs(diff) >= ms) ?? ["minute", 60_000];
  return format.format(Math.round(diff / size), unit);
}
