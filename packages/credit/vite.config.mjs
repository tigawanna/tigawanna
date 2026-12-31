import react from "@vitejs/plugin-react";
import solid from "vite-plugin-solid";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import stylexPlugin from "unplugin-stylex/vite";

/**
 * Ladle loads this config and merges its own React plugin after these.
 *
 * Framework scoping matters:
 * - `.svelte` files are handled only by the Svelte plugin.
 * - Solid JSX lives under `src/solid/**`, so only the Solid plugin sees it.
 * - React is explicitly excluded from `src/solid/**`, and its presence here
 *   stops Ladle from adding a second React plugin with a broader filter.
 */
export default {
  plugins: [
    svelte(),
    solid({
      include: ["**/solid/**", "**/*.solid.{jsx,tsx}"],
    }),
    react({
      include: ["**/*.{jsx,tsx}"],
      exclude: ["**/solid/**", "**/node_modules/**"],
    }),
    stylexPlugin({
      stylex: {
        filename: "stylex.css",
        classNamePrefix: "twc",
        useCSSLayers: true,
        treeshakeCompensation: true,
      },
    }),
  ],
};
