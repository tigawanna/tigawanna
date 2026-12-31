import { createHmac, timingSafeEqual } from "node:crypto";

/** How far a webhook's timestamp may be from now, to limit replayed requests. */
const MAX_AGE_SECONDS = 5 * 60;

export type WebhookSignatureInput = {
  secret: string;
  /** `X-Publish-Timestamp`: Unix seconds. */
  timestamp: string | null;
  /** `X-Publish-Signature`: `sha256=<hex>`. */
  signature: string | null;
  /** Request body exactly as received, before any JSON parsing. */
  rawBody: string;
  nowMs?: number;
};

/**
 * Signs a webhook body: HMAC-SHA256 of `{timestamp}.{rawBody}`, formatted `sha256=<hex>`.
 */
export function signWebhookBody(input: {
  secret: string;
  timestamp: string;
  rawBody: string;
}): string {
  const hex = createHmac("sha256", input.secret)
    .update(`${input.timestamp}.${input.rawBody}`)
    .digest("hex");
  return `sha256=${hex}`;
}

/**
 * Whether a webhook was signed with our secret within the last few minutes.
 */
export function isWebhookSignatureValid({
  secret,
  timestamp,
  signature,
  rawBody,
  nowMs = Date.now(),
}: WebhookSignatureInput): boolean {
  if (!secret || !signature || !timestamp || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(nowMs / 1000 - Number(timestamp)) > MAX_AGE_SECONDS) return false;

  const expected = Buffer.from(signWebhookBody({ secret, timestamp, rawBody }));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
