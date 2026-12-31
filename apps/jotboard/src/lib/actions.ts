import { cardsCollection, columnsCollection, projectsCollection } from "./collections";
import { createId, now } from "./id";
import {
  DEFAULT_COLUMNS,
  type Attachment,
  type BoardColumn,
  type Bullet,
  type Card,
  type Project,
  type ProjectColor,
  type ProjectLink,
} from "./types";

type ProjectPatch = Partial<
  Pick<Project, "title" | "notes" | "color" | "pinned" | "tags" | "links" | "attachments" | "bullets">
>;

type CardPatch = Partial<Pick<Card, "title" | "notes" | "labels">>;

function patchProject(id: string, patch: ProjectPatch): void {
  projectsCollection.update(id, (draft) => {
    if (patch.title !== undefined) draft.title = patch.title;
    if (patch.notes !== undefined) draft.notes = patch.notes;
    if (patch.color !== undefined) draft.color = patch.color;
    if (patch.pinned !== undefined) draft.pinned = patch.pinned;
    if (patch.tags !== undefined) draft.tags = patch.tags;
    if (patch.links !== undefined) draft.links = patch.links;
    if (patch.attachments !== undefined) draft.attachments = patch.attachments;
    if (patch.bullets !== undefined) draft.bullets = patch.bullets;
    draft.updatedAt = now();
  });
}

function patchCard(id: string, patch: CardPatch): void {
  cardsCollection.update(id, (draft) => {
    if (patch.title !== undefined) draft.title = patch.title;
    if (patch.notes !== undefined) draft.notes = patch.notes;
    if (patch.labels !== undefined) draft.labels = patch.labels;
    draft.updatedAt = now();
  });
}

function projectOrThrow(id: string): Project {
  const project = projectsCollection.get(id);
  if (!project) throw new Error(`Unknown project: ${id}`);
  return project;
}

export function createProject(title = "Untitled project"): string {
  const id = createId("proj");
  const timestamp = now();
  const project: Project = {
    id,
    title,
    notes: "",
    color: "slate",
    pinned: false,
    tags: [],
    links: [],
    attachments: [],
    bullets: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  projectsCollection.insert(project);
  DEFAULT_COLUMNS.forEach((columnTitle, order) => {
    columnsCollection.insert({ id: createId("col"), projectId: id, title: columnTitle, order });
  });
  return id;
}

export function deleteProject(id: string): void {
  for (const card of cardsCollection.values()) {
    if (card.projectId === id) cardsCollection.delete(card.id);
  }
  for (const column of columnsCollection.values()) {
    if (column.projectId === id) columnsCollection.delete(column.id);
  }
  projectsCollection.delete(id);
}

export function setProjectTitle(id: string, title: string): void {
  patchProject(id, { title });
}

export function setProjectNotes(id: string, notes: string): void {
  patchProject(id, { notes });
}

export function setProjectColor(id: string, color: ProjectColor): void {
  patchProject(id, { color });
}

export function addLink(id: string, label: string, url: string): void {
  patchProject(id, {
    links: [...projectOrThrow(id).links, { id: createId("link"), label: label.trim(), url }],
  });
}

export function updateLink(id: string, linkId: string, patch: Partial<Pick<ProjectLink, "label" | "url">>): void {
  patchProject(id, {
    links: projectOrThrow(id).links.map((link) => (link.id === linkId ? { ...link, ...patch } : link)),
  });
}

export function removeLink(id: string, linkId: string): void {
  patchProject(id, { links: projectOrThrow(id).links.filter((link) => link.id !== linkId) });
}

export function togglePinned(id: string): void {
  patchProject(id, { pinned: !projectOrThrow(id).pinned });
}

export function addTag(id: string, rawTag: string): void {
  const tag = rawTag.trim().replace(/^#/, "").toLowerCase();
  const tags = projectOrThrow(id).tags;
  if (!tag || tags.includes(tag)) return;
  patchProject(id, { tags: [...tags, tag] });
}

export function removeTag(id: string, tag: string): void {
  patchProject(id, { tags: projectOrThrow(id).tags.filter((item) => item !== tag) });
}

export function addBullet(id: string, text: string): void {
  const trimmed = text.trim();
  if (!trimmed) return;
  const bullet: Bullet = { id: createId("b"), text: trimmed, done: false };
  patchProject(id, { bullets: [...projectOrThrow(id).bullets, bullet] });
}

export function toggleBullet(id: string, bulletId: string): void {
  patchProject(id, {
    bullets: projectOrThrow(id).bullets.map((bullet) =>
      bullet.id === bulletId ? { ...bullet, done: !bullet.done } : bullet,
    ),
  });
}

export function setBulletText(id: string, bulletId: string, text: string): void {
  patchProject(id, {
    bullets: projectOrThrow(id).bullets.map((bullet) =>
      bullet.id === bulletId ? { ...bullet, text } : bullet,
    ),
  });
}

export function removeBullet(id: string, bulletId: string): void {
  patchProject(id, { bullets: projectOrThrow(id).bullets.filter((bullet) => bullet.id !== bulletId) });
}

export function addAttachment(id: string, attachment: Attachment): void {
  patchProject(id, { attachments: [...projectOrThrow(id).attachments, attachment] });
}

export function removeAttachment(id: string, attachmentId: string): void {
  patchProject(id, {
    attachments: projectOrThrow(id).attachments.filter((attachment) => attachment.id !== attachmentId),
  });
}

export function sortedColumns(projectId: string): BoardColumn[] {
  return [...columnsCollection.values()]
    .filter((column) => column.projectId === projectId)
    .sort((a, b) => a.order - b.order);
}

export function createColumn(projectId: string, title: string): void {
  const trimmed = title.trim();
  if (!trimmed) return;
  columnsCollection.insert({
    id: createId("col"),
    projectId,
    title: trimmed,
    order: sortedColumns(projectId).length,
  });
}

export function renameColumn(id: string, title: string): void {
  const trimmed = title.trim();
  if (!trimmed) return;
  columnsCollection.update(id, (draft) => {
    draft.title = trimmed;
  });
}

export function deleteColumn(id: string): void {
  const column = columnsCollection.get(id);
  if (!column) return;
  const remaining = sortedColumns(column.projectId).filter((item) => item.id !== id);
  const fallback = remaining[0];
  if (!fallback) return;

  const cards = sortedCards(column.projectId, id);
  for (const card of cards) {
    cardsCollection.update(card.id, (draft) => {
      draft.columnId = fallback.id;
      draft.order = fallbackOrder(fallback.id) + cards.indexOf(card) + 1;
      draft.updatedAt = now();
    });
  }
  columnsCollection.delete(id);
  reindex(fallback.id);
}

function fallbackOrder(columnId: string): number {
  const orders = sortedCardsByColumn(columnId).map((card) => card.order);
  return orders.length ? Math.max(...orders) : -1;
}

export function sortedCards(projectId: string, columnId?: string): Card[] {
  return [...cardsCollection.values()]
    .filter((card) => card.projectId === projectId && (!columnId || card.columnId === columnId))
    .sort((a, b) => a.order - b.order);
}

function sortedCardsByColumn(columnId: string): Card[] {
  return [...cardsCollection.values()]
    .filter((card) => card.columnId === columnId)
    .sort((a, b) => a.order - b.order);
}

function reindex(columnId: string): void {
  sortedCardsByColumn(columnId).forEach((card, index) => {
    if (card.order !== index) {
      cardsCollection.update(card.id, (draft) => {
        draft.order = index;
      });
    }
  });
}

export function createCard(projectId: string, columnId: string, title: string): void {
  const trimmed = title.trim();
  if (!trimmed) return;
  const timestamp = now();
  cardsCollection.insert({
    id: createId("card"),
    projectId,
    columnId,
    title: trimmed,
    notes: "",
    labels: [],
    order: fallbackOrder(columnId) + 1,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
}

export function updateCard(id: string, patch: CardPatch): void {
  patchCard(id, patch);
}

export function deleteCard(id: string): void {
  const card = cardsCollection.get(id);
  if (!card) return;
  cardsCollection.delete(id);
  reindex(card.columnId);
}

/** Moves a card to a column and index, then compacts both column orderings. */
export function moveCard(cardId: string, toColumnId: string, toIndex: number): void {
  const card = cardsCollection.get(cardId);
  if (!card) return;
  const fromColumnId = card.columnId;

  const targetIds = sortedCardsByColumn(toColumnId)
    .filter((item) => item.id !== cardId)
    .map((item) => item.id);
  targetIds.splice(Math.max(0, Math.min(toIndex, targetIds.length)), 0, cardId);

  targetIds.forEach((id, index) => {
    cardsCollection.update(id, (draft) => {
      draft.columnId = toColumnId;
      draft.order = index;
      if (id === cardId) draft.updatedAt = now();
    });
  });

  if (fromColumnId !== toColumnId) reindex(fromColumnId);
}
