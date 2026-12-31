import { cardsCollection, columnsCollection, projectsCollection } from "./collections";
import { createId } from "./id";
import { DEFAULT_COLUMNS, type BoardColumn, type Card, type Project } from "./types";

const SEED_KEY = "jotboard:seeded:v1";

type Seed = {
  id: string;
  title: string;
  notes: string;
  color: Project["color"];
  pinned: boolean;
  tags: string[];
  links: Project["links"];
  bullets: Project["bullets"];
  cards: Array<{ title: string; notes: string; labels: string[]; column: number }>;
};

const SEEDS: Seed[] = [
  {
    id: "proj_jotboard",
    title: "Jotboard itself",
    notes:
      "A home for the messy stream of ideas before they become tickets.\n\nAgent brief:\n- Check that every project has a repo or a source attached.\n- Turn unchecked bullets into scoped issues with acceptance criteria.\n- Flag anything that is still vague after two weeks.",
    color: "mint",
    pinned: true,
    tags: ["tooling", "solid"],
    links: [
      { id: "link_jb_repo", label: "GitHub", url: "https://github.com/tigawanna/tigawanna" },
      { id: "link_jb_issues", label: "Issues", url: "https://github.com/tigawanna/tigawanna/issues" },
    ],
    bullets: [
      { id: "b_jb_1", text: "Keep-style project grid with quick capture", done: true },
      { id: "b_jb_2", text: "Kanban drag & drop between columns", done: true },
      { id: "b_jb_3", text: "Wire Firebase client as a TanStack DB sync collection", done: false },
      { id: "b_jb_4", text: "Expose read/write tools over MCP", done: false },
    ],
    cards: [
      { title: "Sketch the data model", notes: "Projects → columns → cards. Bullets and attachments live on the project.", labels: ["design"], column: 2 },
      { title: "Firebase adapter", notes: "Swap localStorageCollectionOptions for a Firestore sync collection.", labels: ["backend"], column: 1 },
      { title: "MCP tool contract", notes: "list_projects, get_project, append_note, move_card.", labels: ["mcp"], column: 0 },
      { title: "Keyboard drag support", notes: "Already covered by createDraggable — verify in the browser.", labels: ["a11y"], column: 0 },
    ],
  },
  {
    id: "proj_portfolio",
    title: "Portfolio sync · GitHub → Payload",
    notes:
      "Weekly metadata sync is live. Next pass is about trust: make enrichment failures obvious and keep the admin UI honest about what is stale.\n\nAsk the agent to verify:\n- 429 backoff still requeues with +20m.\n- Jobs queue runner stays at limit 1.\n- lastEnrichedAt is surfaced in the collection list.",
    color: "sky",
    pinned: true,
    tags: ["open-source", "payload"],
    links: [
      { id: "link_pf_repo", label: "GitHub", url: "https://github.com/tigawanna/tigawanna" },
      { id: "link_pf_site", label: "Website", url: "https://tigawanna.com" },
    ],
    bullets: [
      { id: "b_pf_1", text: "Weekly cron upserts repository metadata", done: true },
      { id: "b_pf_2", text: "Enrichment workflow with staggered waitUntil", done: true },
      { id: "b_pf_3", text: "Surface stale enrichment in admin", done: false },
      { id: "b_pf_4", text: "Add a retry budget before giving up", done: false },
    ],
    cards: [
      { title: "Audit job triggers", notes: "Three entry points should all land in the same queue.", labels: ["jobs"], column: 2 },
      { title: "Stale badge in admin", notes: "Compare lastEnrichedAt against a 7 day window.", labels: ["ui"], column: 1 },
      { title: "Retry budget", notes: "Cap requeues, then mark the repo as needs-attention.", labels: ["jobs"], column: 0 },
    ],
  },
  {
    id: "proj_payroll",
    title: "PAYE Kenya calculator · polish",
    notes:
      "The calculator is solid. Collect the small irritations here instead of losing them in chat threads.\n\nCheck with the agent: does the theme bubble still work with reduced motion, and are exchange-rate timeouts surfaced clearly?",
    color: "amber",
    pinned: false,
    tags: ["open-source", "solid"],
    links: [{ id: "link_pc_repo", label: "GitHub", url: "https://github.com/tigawanna/calc-paye-kenya" }],
    bullets: [
      { id: "b_pc_1", text: "Rate refresh has a 5s timeout", done: true },
      { id: "b_pc_2", text: "Check reduced-motion theme transition", done: false },
      { id: "b_pc_3", text: "Add a copy-breakdown action", done: false },
    ],
    cards: [
      { title: "Copy breakdown button", notes: "Plain text summary for WhatsApp / notes.", labels: ["feature"], column: 0 },
    ],
  },
  {
    id: "proj_ideas",
    title: "Ideas parking lot",
    notes:
      "Dump anything half-formed here. No structure required.\n\n- Could the MCP server answer 'what did I promise to check last week?'\n- Try a weekly digest that groups bullets by repo.\n- What if a board card can be promoted into a GitHub issue?",
    color: "violet",
    pinned: false,
    tags: ["ideas"],
    links: [],
    bullets: [],
    cards: [],
  },
];

function seedRows(seed: Seed): { project: Project; columns: BoardColumn[]; cards: Card[] } {
  const createdAt = new Date().toISOString();
  const columns = DEFAULT_COLUMNS.map((title, order) => ({
    id: `col_${seed.id}_${order}`,
    projectId: seed.id,
    title,
    order,
  }));

  const cards = seed.cards.map((card, index) => ({
    id: `card_${seed.id}_${index}`,
    projectId: seed.id,
    columnId: columns[card.column]?.id ?? columns[0]!.id,
    title: card.title,
    notes: card.notes,
    labels: card.labels,
    order: index,
    createdAt,
    updatedAt: createdAt,
  }));

  return {
    project: {
      id: seed.id,
      title: seed.title,
      notes: seed.notes,
      color: seed.color,
      pinned: seed.pinned,
      tags: seed.tags,
      links: seed.links,
      attachments: [],
      bullets: seed.bullets,
      createdAt,
      updatedAt: createdAt,
    },
    columns,
    cards,
  };
}

/** Populates a fresh browser once; existing data is never overwritten. */
export async function ensureSeed(): Promise<void> {
  let seeded = false;
  try {
    seeded = localStorage.getItem(SEED_KEY) === "1";
  } catch {
    return;
  }

  await Promise.all([
    projectsCollection.preload(),
    columnsCollection.preload(),
    cardsCollection.preload(),
  ]);

  // One-time migration from the old single repoUrl field to labeled links.
  for (const project of projectsCollection.values()) {
    const legacy = project.repoUrl?.trim();
    if (!legacy && project.links) continue;
    projectsCollection.update(project.id, (draft) => {
      if (!draft.links) draft.links = [];
      if (legacy && !draft.links.some((link) => link.url === legacy)) {
        draft.links.push({ id: createId("link"), label: "GitHub", url: legacy });
      }
      draft.repoUrl = "";
    });
  }

  if (seeded || projectsCollection.size > 0) {
    localStorage.setItem(SEED_KEY, "1");
    return;
  }

  for (const seed of SEEDS) {
    const { project, columns, cards } = seedRows(seed);
    projectsCollection.insert(project);
    for (const column of columns) columnsCollection.insert(column);
    for (const card of cards) cardsCollection.insert(card);
  }

  localStorage.setItem(SEED_KEY, "1");
}
