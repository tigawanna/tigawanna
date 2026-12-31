# Jotboard

A client-only Solid 2 productivity board for tracking open-source projects: quick
notes, long-form agent briefs, checklists, photo attachments, arbitrary labeled
links (website, analytics, backend, repo…), and a per-project Kanban board with
drag & drop.

## Run

From the repo root:

```sh
pnpm install
pnpm --filter jotboard dev      # http://localhost:3068
pnpm --filter jotboard build
pnpm --filter jotboard check-types
```

`vp dev --port 3068` prefers 3068 and falls back to the next free port if it is
taken (check the terminal output).

## Architecture

```
src/
  router.tsx        One route tree for /, /projects/:id, /projects/:id/board
  routes/           Route entry components (incl. 404)
  lib/
    types.ts          Zod schemas + domain types (the shared data contract)
    collections.ts    TanStack DB localStorage collections (source of truth)
    actions.ts        All mutations: projects, bullets, attachments, cards, columns
    use-collection.ts Bridges TanStack DB changes into a Solid 2 store
    mcp-contract.ts   Tool names/schemas for the future MCP server
  state/
    ui-store.tsx      One store for filters, theme, notices (no route state)
    data.tsx          One provider that shares the three collection stores
    project-context   The project resolved by the /projects/:id layout
  components/
    projects/         Google Keep-style note wall
    project/          Project layout + notes, checklist, attachments, source, tabs
    board/            Kanban columns/cards using @solid-primitives/drag-drop
```

Routing uses `@solidjs/router` v2 with real, deep-linkable URLs. Links are
plain `<a href>` elements intercepted by the router; `/projects/:id` is a
layout route that resolves the project and provides it to the nested Notes and
Board routes. Browser back/forward and direct URL loads work, and unknown
addresses hit the 404 route.

State rules:

- Structured state lives in `createStore`; signals are only used for scalar
  flags (collection readiness, composer drafts).
- Components never call `collection.insert/update` directly — they go through
  `lib/actions.ts`, which keeps mutations consistent and gives a future MCP
  server the same API surface as the GUI.
- Droppable payloads use getters so their column/index stay current after a
  card has already been moved once.

## Links

Each project has a `links: { id, label, url }[]` list. Add links on the project
page with a label (quick chips for Website / Analytics / Backend / GitHub) and
a URL — `example.com` is normalized to `https://example.com`. Labels and URLs
are editable in place, every link has an "open in new tab" action, and note
cards show the first two links. Search matches link labels and hosts. Old data
stored in the single `repoUrl` field is migrated into a "GitHub" link on first
load.

## Firebase + MCP (next steps)

`localStorageCollectionOptions` in `lib/collections.ts` is intentionally the
only persistence-specific code. To move to Firebase:

1. Replace each collection's sync options with a Firebase-backed TanStack DB
   sync collection backed by the **Firebase client SDK** (web app credentials).
2. Keep `lib/actions.ts` and the UI unchanged — they operate on collections,
   not on localStorage.
3. The MCP server can use the **Firebase Admin SDK** against the same
   collections/documents, or a narrow Firestore repository that mirrors
   `lib/actions.ts`. Start from the schemas in `lib/mcp-contract.ts`
   (`list_projects`, `get_project`, `append_note`, `add_bullet`, `move_card`).

Photos are downscaled to a 1024px JPEG before being stored as data URLs. That
keeps the first version portable, but a Firebase/Storage migration should move
image bytes to object storage and keep only a download URL in `attachments`.

## First run

`lib/seed.ts` inserts a few example projects once per browser (guarded by a
localStorage flag). Existing data is never overwritten.
