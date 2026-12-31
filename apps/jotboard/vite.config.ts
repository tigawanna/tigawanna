import { fileURLToPath, URL } from "node:url";
import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";

export default {
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  plugins: [solid({ start: true, ssr: false }), tailwindcss()],
  // Keep one shared copy of @ui-sdk/core between the app and @ui-sdk/solid in dev.
  optimizeDeps: { exclude: ["@ui-sdk/core"] },
  server: { port: 3068 },
};
