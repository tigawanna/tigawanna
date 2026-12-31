import type { Endpoint } from "payload";

import { getBlogCanonicalUrl } from "@/utils/site-url";
import { isWebhookSignatureValid } from "@/lib/webhooks/signature";
import { DevtoArticleAuthorError } from "@/modules/devto/devto-sync";
import { importDevtoArticle } from "@/modules/devto/import-from-devto";
import { parseDevtoPublishWebhook } from "@/modules/devto/publish-webhook";

/**
 * POST /api/webhooks/devto — imports an article right after it's published on Dev.to.
 *
 * Signed with `DEVTO_WEBHOOK_SECRET`. Safe to retry: importing the same article updates it.
 *
 * Keep this a Payload endpoint. As a standalone Next route, production builds fail to convert
 * the article's markdown because Lexical's node classes don't match.
 */
export const devtoPublishWebhookEndpoint: Endpoint = {
  path: "/webhooks/devto",
  method: "post",
  handler: async (req) => {
    const secret = process.env.DEVTO_WEBHOOK_SECRET?.trim();
    if (!secret) {
      return Response.json({ ok: false, error: "Webhook is not configured" }, { status: 503 });
    }

    const rawBody = (await req.text?.()) ?? "";
    const signed = isWebhookSignatureValid({
      secret,
      rawBody,
      timestamp: req.headers.get("x-publish-timestamp"),
      signature: req.headers.get("x-publish-signature"),
    });
    if (!signed) {
      return Response.json({ ok: false, error: "Invalid signature" }, { status: 401 });
    }

    const webhook = parseDevtoPublishWebhook(rawBody);
    if (!webhook) {
      return Response.json({ ok: false, error: "Unsupported webhook body" }, { status: 400 });
    }

    try {
      const result = await importDevtoArticle(req.payload, webhook.article.id);
      return Response.json({
        ok: true,
        action: result.action,
        slug: result.slug,
        url: getBlogCanonicalUrl(result.slug),
        canonical: result.canonical,
        ...(result.canonicalError ? { canonicalError: result.canonicalError } : {}),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Import failed";
      const status = err instanceof DevtoArticleAuthorError ? 403 : 502;
      return Response.json({ ok: false, error: message }, { status });
    }
  },
};
