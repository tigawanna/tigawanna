import { createCollection, localStorageCollectionOptions } from "@tanstack/db";
import { cardSchema, columnSchema, projectSchema, type BoardColumn, type Card, type Project } from "./types";

/**
 * The three collections are the single source of truth for the app.
 * Swapping localStorage for a Firebase-backed sync collection later only
 * changes this file — actions and components keep the same contract.
 */
export const projectsCollection = createCollection(
  localStorageCollectionOptions({
    id: "jotboard-projects",
    storageKey: "jotboard:projects:v1",
    getKey: (item: Project) => item.id,
    schema: projectSchema,
  }),
);

export const columnsCollection = createCollection(
  localStorageCollectionOptions({
    id: "jotboard-columns",
    storageKey: "jotboard:columns:v1",
    getKey: (item: BoardColumn) => item.id,
    schema: columnSchema,
  }),
);

export const cardsCollection = createCollection(
  localStorageCollectionOptions({
    id: "jotboard-cards",
    storageKey: "jotboard:cards:v1",
    getKey: (item: Card) => item.id,
    schema: cardSchema,
  }),
);
