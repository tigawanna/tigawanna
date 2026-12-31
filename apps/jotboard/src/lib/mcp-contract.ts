import { z } from "zod";

/**
 * Shape of the future MCP surface. The GUI and a Firebase-backed MCP server
 * share these names and schemas so an agent sees the same model a human does.
 * No transport is implemented yet — this is the contract to build against.
 */
export const mcpTools = {
  list_projects: {
    description: "List projects with their tags, pin state and progress counts.",
    input: z.object({ tag: z.string().optional(), pinned: z.boolean().optional() }),
  },
  get_project: {
    description: "Read a project's notes, bullets, attachments and board.",
    input: z.object({ projectId: z.string() }),
  },
  append_note: {
    description: "Append an agent's findings to a project's long-form brief.",
    input: z.object({ projectId: z.string(), text: z.string() }),
  },
  add_bullet: {
    description: "Capture a new jotting against a project.",
    input: z.object({ projectId: z.string(), text: z.string() }),
  },
  move_card: {
    description: "Advance a formulated step on the Kanban board.",
    input: z.object({ cardId: z.string(), columnId: z.string(), index: z.number().int().min(0) }),
  },
} as const;

export type McpToolName = keyof typeof mcpTools;
