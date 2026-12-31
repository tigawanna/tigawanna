import { z } from "zod";

export const PROJECT_COLORS = ["coral", "amber", "mint", "sky", "violet", "rose", "slate"] as const;

export type ProjectColor = (typeof PROJECT_COLORS)[number];

export const PROJECT_COLOR_LABELS: Record<ProjectColor, string> = {
  coral: "Coral",
  amber: "Amber",
  mint: "Mint",
  sky: "Sky",
  violet: "Violet",
  rose: "Rose",
  slate: "Slate",
};

export const attachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  /** Downscaled data URL so the whole board stays portable across backends. */
  dataUrl: z.string(),
  createdAt: z.string(),
});

export const bulletSchema = z.object({
  id: z.string(),
  text: z.string(),
  done: z.boolean(),
});

export const projectLinkSchema = z.object({
  id: z.string(),
  label: z.string(),
  url: z.string(),
});

export const projectSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** Long-form notes / agent brief — the big chunk of prompts and ideas. */
  notes: z.string(),
  color: z.enum(PROJECT_COLORS),
  pinned: z.boolean(),
  tags: z.array(z.string()),
  /** Website, analytics, backend, repo — any resource worth keeping handy. */
  links: z.array(projectLinkSchema),
  /** Legacy single-repo field, migrated into links on first load. */
  repoUrl: z.string().optional(),
  attachments: z.array(attachmentSchema),
  bullets: z.array(bulletSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const columnSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string(),
  order: z.number(),
});

export const cardSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  columnId: z.string(),
  title: z.string(),
  notes: z.string(),
  labels: z.array(z.string()),
  order: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Attachment = z.infer<typeof attachmentSchema>;
export type Bullet = z.infer<typeof bulletSchema>;
export type ProjectLink = z.infer<typeof projectLinkSchema>;
export type Project = z.infer<typeof projectSchema>;
export type BoardColumn = z.infer<typeof columnSchema>;
export type Card = z.infer<typeof cardSchema>;

export const DEFAULT_COLUMNS = ["Backlog", "In progress", "Done"] as const;
