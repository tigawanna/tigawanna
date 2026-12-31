import { z } from "zod";

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/** Accepts `example.com` as well as a full URL; returns null when invalid. */
export function normalizeLinkUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (!z.url().safeParse(candidate).success) return null;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    const host = url.hostname;
    const plausible = host === "localhost" || host.includes(".") || host.includes(":") || IPV4.test(host);
    return plausible ? url.href : null;
  } catch {
    return null;
  }
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function suggestLabel(url: string): string {
  const first = hostnameOf(url).split(".")[0] || "Link";
  return first.charAt(0).toUpperCase() + first.slice(1);
}
