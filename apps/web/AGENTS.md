Next.js App Router + Payload. Shared rules: root `AGENTS.md`. Payload: `../../.agents/skills/payload/SKILL.md`.

# Conventions

**Pages:** Thin `page.tsx` — compose + `<Suspense>`. Route UI in `_components/` next to the page.

**Do:** Await `searchParams` under a Suspense boundary. Keep Payload code in `src/lib/payload/` (see Layout). Infer types from Payload / query results.

**Don't:** Dump page UI into `src/components/` or inline a whole screen in `page.tsx`. Put CMS fields outside `src/lib/payload/`. Add a new top-level folder under `src/`. Cast Payload types to homemade shapes.

# Layout (`src/`)

- `app/` — Next routes only.
- `lib/<package>/` — code tied to one dependency or external API. Only `cn.ts` sits loose.
- `lib/payload/` — everything Payload: `access/`, `blocks/`, `collections/`, `fields/`, `jobs/`, `lexical/` (markdown ↔ Lexical), `seed/`, `views/` (admin screens).
- `data-access-layer/` — cached server reads for pages.
- `modules/<domain>/` — app business logic, including its server actions.
- `components/<concern>/` — UI shared across routes. `hooks/` — shared hooks. `utils/` — generic helpers.
- `payload.config.ts` and `payload-types.ts` stay at the root of `src/`.

Admin component paths are strings relative to `src/` (`/lib/payload/views/Devto#DevtoView`). After moving one, run `pnpm generate:importmap`.
