# AGENTS.md

`@tigawanna/credit` — embeddable floating credit badge.

## Stack

- Framework-free core (`src/core`) + thin adapters: React 19 (`.`), Solid, Astro, Svelte, custom element
- StyleX (`unplugin-stylex`, class prefix `twc`), light DOM only
- Library build via **tsdown** (`dts: true`, `isolatedDeclarations`), multi-entry
- Stories via Ladle; DOM tests via `node:test` + happy-dom

## Rules

- One implementation of markup + behavior: `renderCreditHTML` / `upgradeCredit`. Adapters only bind props.
- No design-system resets or global CSS. Published CSS is StyleX atomics only.
- Keep the custom element in the light DOM so global atomics and host CSS variables cascade.
- Host theming via CSS variables (`--primary`, `--card`, `--border`, …) with literal fallbacks.
- Framework adapters ship as source; never import a framework runtime from the core.
- Ladle's Vite config scopes Solid to `src/solid/**`, Svelte to `.svelte`, and React to everything else — keep those filters when adding stories.
- After changes: `pnpm build` (attw), `pnpm test`, `pnpm check-types`, `pnpm check-types:solid`, `pnpm ladle:build`.
