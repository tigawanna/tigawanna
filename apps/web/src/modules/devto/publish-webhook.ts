import { z } from "zod";

/**
 * Body the desktop editor sends after Dev.to confirms a publish or update.
 *
 * Only `article.id` is used: the content is always read back from Dev.to, so the webhook can
 * trigger an import but can't put its own text on the site. Extra fields are ignored.
 */
export const devtoPublishWebhookSchema = z.object({
  event: z.enum(["article.published", "article.updated"]),
  platform: z.literal("devto"),
  article: z.object({ id: z.number().int().positive() }),
});

export type DevtoPublishWebhook = z.infer<typeof devtoPublishWebhookSchema>;

/**
 * Parses a raw webhook body, returning `null` when it isn't valid JSON or misses the contract.
 */
export function parseDevtoPublishWebhook(rawBody: string): DevtoPublishWebhook | null {
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return null;
  }
  return devtoPublishWebhookSchema.safeParse(body).data ?? null;
}
