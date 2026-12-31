# Jotboard

Solid 2 SPA (`solid-js` + `@solidjs/web` ≥ 2.0.0), Vite+ toolchain, Tailwind v4,
TanStack DB collections, `@solidjs/router` v2. Shared repo rules: root `AGENTS.md`.

## ui-sdk

Before using ui-sdk, follow the ui-sdk skill if it's installed, and read
`node_modules/@ui-sdk/solid/docs/llms.txt`. To build a new component, also search
`node_modules/@ui-sdk/solid/docs/core.md` by heading, and read `rendering.md`
next to it.

## Shortcuts

- `@tanstack/hotkeys` core is used directly; the Solid adapter still targets
  Solid 1. The Solid 2 bridge is `src/lib/use-hotkeys.ts`.
- `src/components/ui/Shortcut.tsx` binds a chord and renders its platform
  label; `src/components/layout/ShortcutsDialog.tsx` lists them. Bindings live
  in `Shell.tsx` (search, new project, help) and `ui/sidebar.tsx` (Mod+B).

Setup already in place:

- `@ui-sdk/solid` + `@ui-sdk/core` installed; `optimizeDeps.exclude: ["@ui-sdk/core"]`
  in `vite.config.ts` so dev shares one core copy.
- `src/styles.css` begins with `@layer ui-sdk;`, `@import "tailwindcss";`,
  `@import "@ui-sdk/core/web.css" layer(components);` — keep that order so
  Tailwind's base does not reset ui-sdk styles.
