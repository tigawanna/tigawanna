import { describe, expect, it } from "vite-plus/test";

import { parseDevtoPublishWebhook } from "./publish-webhook";

const body = {
  event: "article.published",
  platform: "devto",
  deliveryId: "d1",
  sentAt: "2026-12-28T10:00:00.000Z",
  article: { id: 42, url: "https://dev.to/a/b", title: "T", slug: "b", canonicalUrl: null },
};

describe("parseDevtoPublishWebhook", () => {
  it("reads the article id from a full delivery", () => {
    expect(parseDevtoPublishWebhook(JSON.stringify(body))?.article.id).toBe(42);
  });

  it.each([
    ["invalid JSON", "{"],
    ["an unknown event", JSON.stringify({ ...body, event: "article.deleted" })],
    ["another platform", JSON.stringify({ ...body, platform: "hashnode" })],
    ["a missing article", JSON.stringify({ ...body, article: undefined })],
    ["a non-numeric id", JSON.stringify({ ...body, article: { id: "42" } })],
  ])("returns null for %s", (_label, raw) => {
    expect(parseDevtoPublishWebhook(raw)).toBeNull();
  });
});
