# `@tigawanna/credit`

Floating “made by tigawanna” credit badge for project landing pages. Dialog on desktop, bottom sheet on mobile.

One shared core (markup + behavior + StyleX atomics) with thin adapters for **React**, **Solid**, **Astro**, **Svelte**, and a framework-free **custom element**. No design-system reset, unique `twc*` class prefix so it won't fight host styles.

## Install

```bash
pnpm add @tigawanna/credit
# or: npm i / yarn add @tigawanna/credit
```

React is an **optional** peer — non-React consumers don't install it. Only import the stylesheet once, regardless of adapter:

```ts
import "@tigawanna/credit/styles.css";
```

## Exports

| Subpath | What it is | Needs a framework runtime? |
| --- | --- | --- |
| `.` / `./react` | React 19 component | React |
| `./element` | `<tigawanna-credit>` custom element (auto-registers on import) | No |
| `./html` | `renderCreditHTML`, `upgradeCredit`, `creditProfile`, types | No |
| `./solid` | Solid component (`solid-js` ^1.9) | Solid |
| `./astro` | `.astro` component | Astro |
| `./svelte` | `.svelte` component (Svelte 5) | Svelte |
| `./styles.css` | Published StyleX atomics + dark-mode bridge | — |

The framework adapters are shipped as source so your own compiler handles them. In every case the rendered DOM, `data-test` hooks and theming are identical.

## React

```tsx
import { TigawannaCredit } from "@tigawanna/credit";
import "@tigawanna/credit/styles.css";

export function App() {
  return (
    <>
      {/* your page */}
      <TigawannaCredit />
    </>
  );
}
```

In Next.js App Router, put it in a client layout/page (the component is `"use client"`). Markup is server-rendered; listeners attach after hydration.

## Web component

```ts
import { defineCreditElement } from "@tigawanna/credit/element";
import "@tigawanna/credit/styles.css";

defineCreditElement(); // idempotent; also called automatically on import
```

```html
<tigawanna-credit position="bottom-left" label="Built by tigawanna" default-open></tigawanna-credit>
```

Props are lowercase/kebab-case attributes: `position`, `label`, `surface`, `default-open`. The element uses the **light DOM** so the global stylesheet and host CSS variables cascade normally. You can pre-render children (SSR) and the element will adopt them instead of replacing them.

It also exposes camelCase properties (`position`, `label`, `surface`, `defaultOpen`) that reflect to those attributes — Solid's JSX compiler assigns DOM properties rather than attributes, and this is what makes the Solid adapter work.

Events: `credit-open` / `credit-close` (bubbling, composed). Methods: `open()`, `close()`.

## Solid

```tsx
import { TigawannaCredit } from "@tigawanna/credit/solid";
import "@tigawanna/credit/styles.css";

export function App() {
  return <TigawannaCredit position="inline" />;
}
```

SSR markup comes from the shared template; the custom element is registered on mount.

## Astro

```astro
---
import Credit from "@tigawanna/credit/astro";
import "@tigawanna/credit/styles.css";
---

<Credit position="inline" label="Crafted by tigawanna" />
```

The `.astro` component renders the badge markup at build time and includes a `<script>` that registers the custom element on the client. No framework integration or hydration directive is needed.

## Svelte

```svelte
<script lang="ts">
  import Credit from "@tigawanna/credit/svelte";
  import "@tigawanna/credit/styles.css";
</script>

<Credit position="inline" />
```

Uses Svelte 5 runes and `{@html}` for SSR markup; the custom element is registered in `onMount`.

## Framework-free / custom SSR

```ts
import {
  creditProfile,
  renderCreditHTML,
  getCreditRootAttributes,
  upgradeCredit,
} from "@tigawanna/credit/html";
```

- `renderCreditHTML(props)` returns the **children** of the root as an HTML string. Pass a stable `titleId` (e.g. from `useId` or `createUniqueId`) so server and client markup match.
- `getCreditRootAttributes(props)` returns the root attributes (`data-tigawanna-credit`, `data-test`, class, …).
- `upgradeCredit(root, { getProps, titleId })` attaches behavior to existing markup and returns `{ getOpen, setOpen, sync, destroy }`.

This is what every adapter uses. See `packages/credit/src/astro/TigawannaCredit.astro` for a complete example.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `position` | `"bottom-right" \| "bottom-left" \| "top-right" \| "top-left" \| "inline"` | `"bottom-right"` | Corner (fixed) or `"inline"` for normal document flow |
| `label` | `string` | `Built with ❤️ by tigawanna` | Trigger text (escaped) |
| `defaultOpen` | `boolean` | `false` | Start with the profile surface open |
| `surface` | `"auto" \| "dialog" \| "sheet"` | `"auto"` | Overlay mode (`auto` → sheet ≤768px, dialog above) |

### Theming

The badge reads host CSS variables when present (shadcn / Tailwind v4 style). Fallbacks use CSS `light-dark()` so dark mode doesn't stay stuck on a white pill:

- `--primary` / `--color-primary`
- `--card` / `--foreground` / `--muted` / `--border` / `--radius`

For class-based dark mode (`.dark`), set those variables on the themed root (or on `:root` / `html`) so the fixed badge can see them. The badge uses `color-scheme: inherit` so it follows the host.

### Other exports

```ts
import {
  creditProfile, // baked profile snapshot
  DEFAULT_CREDIT_LABEL,
  type TigawannaCreditProps,
  type CreditPosition,
  type CreditSurface,
  type CreditProfile,
} from "@tigawanna/credit";
```

## Local development

```bash
pnpm dev                # tsdown watch + Ladle
pnpm build              # library build + export check (attw)
pnpm test               # shared-core / element / adapter contract tests
pnpm check-types        # React + core types
pnpm check-types:solid  # Solid adapter types
```

### Multi-framework Ladle story

`src/MultiFramework.stories.tsx` renders React, the custom element, Solid and Svelte badges in a single Ladle page. All three compilers are scoped in `vite.config.mjs`:

- `svelte()` handles `.svelte` files.
- `solid({ include: ["**/solid/**", "**/*.solid.{jsx,tsx}"] })` handles only Solid JSX.
- `react({ exclude: ["**/solid/**"] })` handles everything else and prevents Ladle from adding a second, broader React plugin.

Run `pnpm ladle:build` (or `pnpm dev`) and open the **Multi framework → All frameworks** story to verify every adapter renders and opens its dialog.

## License

MIT
