import stylexPlugin from "unplugin-stylex/rolldown";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "tsdown";

const root = dirname(fileURLToPath(import.meta.url));

/**
 * Copy StyleX CSS to the published `styles.css` export after each emit.
 * @see https://tsdown.dev/options/dts
 * @see https://tsdown.dev/advanced/plugins
 */
function rebuildCss() {
  return {
    name: "rebuild-credit-css",
    writeBundle() {
      spawnSync(process.execPath, [join(root, "scripts/build-css.mjs")], {
        cwd: root,
        stdio: "inherit",
      });
    },
  };
}

export default defineConfig({
  entry: ["src/index.ts", "src/html.ts", "src/element.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  outDir: "dist",
  sourcemap: true,
  tsconfig: "./tsconfig.build.json",
  exports: {
    customExports(exports) {
      const { ["./stylex.css"]: _stylex, ...rest } = exports;
      return {
        ...rest,
        // Explicit framework entries. Solid/Svelte/Astro are shipped as source so
        // the consumer's own compiler handles them (no framework runtime in dist).
        "./react": "./dist/index.mjs",
        "./solid": "./src/solid/index.tsx",
        "./svelte": "./src/svelte/TigawannaCredit.svelte",
        "./astro": "./src/astro/TigawannaCredit.astro",
        "./package.json": "./package.json",
        "./styles.css": "./dist/styles.css",
      };
    },
  },
  deps: {
    neverBundle: ["react", "react-dom", "react/jsx-runtime", "@stylexjs/stylex"],
  },
  plugins: [
    stylexPlugin({
      stylex: {
        filename: "stylex.css",
        classNamePrefix: "twc",
        useCSSLayers: true,
        treeshakeCompensation: true,
        runtimeInjection: false,
      },
    }),
    rebuildCss(),
  ],
});
