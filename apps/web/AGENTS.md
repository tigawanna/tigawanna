Next.js App Router + Payload. Shared rules: root `AGENTS.md`. Payload: `../../.agents/skills/payload/SKILL.md`.

# Conventions

**Pages:** Thin `page.tsx` — compose + `<Suspense>`. Route UI in `_components/` next to the page.

**Do:** Await `searchParams` under a Suspense boundary. Keep Payload code in `src/lib/payload/` (see Layout). Infer types from Payload / query results.

**Don't:** Dump page UI into `src/components/` or inline a whole screen in `page.tsx`. Put CMS fields outside `src/lib/payload/`. Add a new top-level folder under `src/`. Cast Payload types to homemade shapes.

# Layout (`src/`)

Every file belongs to a logical parent. Do not add a new top-level folder under `src/` — if nothing below fits, ask.

## Where does this file go?

Take the first row that matches.

| The code is…                                              | Put it in                                   |
| --------------------------------------------------------- | ------------------------------------------- |
| A route, layout, loading or error file, or an API route   | `app/`                                      |
| UI used by one route                                      | that route's `_components/`                 |
| Anything that configures or extends Payload               | `lib/payload/<folder>/`                     |
| Shared code tied to one dependency or external API        | `lib/<that-lib>/` (e.g. `lib/telegram/`)    |
| A cached server read used by pages                        | `data-access-layer/`                        |
| Business logic for this app, including its server actions | `modules/<domain>/` (e.g. `modules/devto/`) |
| shadcn generated UI                                       | `components/ui/` (generated files only)     |
| UI shared across routes                                   | `components/<concern>/`                     |
| A shared React hook                                       | `hooks/`                                    |
| A generic helper with no app rules                        | `utils/`                                    |
| A type that cannot be inferred                            | `types/` (sparingly)                        |
| Shared CSS                                                | `styles/`                                   |

## `lib/payload/`

- `access/` — access control functions.
- `blocks/` — Lexical blocks: `config.ts` plus the component that renders it.
- `collections/` — collections with their own `components/`, `endpoints/` and `hooks/`.
- `fields/` — reusable fields and editor setups.
- `jobs/` — job tasks, workflows and queues.
- `lexical/` — Markdown ↔ Lexical conversion.
- `seed/` — seed, import and migration scripts.
- `views/` — custom admin screens.

## Rules

- `app/` is for routes only. No business logic or shared code.
- No loose files in `lib/` or `modules/`. `lib/cn.ts` is the only exception.
- No `actions/`, `helpers/`, `common/`, `shared/` or `misc/` folders. A server action goes in the module it belongs to.
- Start next to the code that uses it. Move it out when a second place needs it.
- `payload.config.ts` and `payload-types.ts` (generated) stay at the root of `src/`.

## When moving files

- Admin component paths are strings relative to `src/` (`/lib/payload/views/Devto#DevtoView`), so the type check misses them. Update them, then run `pnpm generate:importmap`.
- Seed scripts find `.env` and `payload.db` by relative path. Fix those if their folder depth changes.
