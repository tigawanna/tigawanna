import { describe, expect, it } from "vite-plus/test";

import { isWebhookSignatureValid, signWebhookBody } from "./signature";

const secret = "test-secret";
const rawBody = '{"event":"article.published"}';
const nowMs = 1_800_000_000_000;
const timestamp = String(nowMs / 1000);
const signature = signWebhookBody({ secret, timestamp, rawBody });
const valid = { secret, rawBody, timestamp, signature, nowMs };

describe("isWebhookSignatureValid", () => {
  it("matches a fixed HMAC so other senders can check theirs", () => {
    expect(signature).toBe(
      "sha256=d60853307a631540916abc3db178f358e79b67fd4b4c704e3744e052dd934955",
    );
  });

  it("accepts a fresh, correctly signed body", () => {
    expect(isWebhookSignatureValid(valid)).toBe(true);
  });

  it.each([
    ["a changed body", { rawBody: `${rawBody} ` }],
    ["another secret", { secret: "other" }],
    ["an empty secret", { secret: "" }],
    ["a changed timestamp", { timestamp: String(nowMs / 1000 + 1) }],
    ["a missing signature", { signature: null }],
    ["a missing timestamp", { timestamp: null }],
    ["a signature of another length", { signature: "sha256=abc" }],
  ])("rejects %s", (_label, change) => {
    expect(isWebhookSignatureValid({ ...valid, ...change })).toBe(false);
  });

  it("rejects correctly signed requests that are too old or too far ahead", () => {
    const sixMinutes = 6 * 60 * 1000;
    expect(isWebhookSignatureValid({ ...valid, nowMs: nowMs + sixMinutes })).toBe(false);
    expect(isWebhookSignatureValid({ ...valid, nowMs: nowMs - sixMinutes })).toBe(false);
  });

  it("rejects a timestamp that isn't whole seconds, even when signed", () => {
    const odd = "1e9";
    const signed = signWebhookBody({ secret, timestamp: odd, rawBody });
    expect(isWebhookSignatureValid({ ...valid, timestamp: odd, signature: signed })).toBe(false);
  });
});
