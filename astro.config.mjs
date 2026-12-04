// @ts-check
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // SSG: every page is prerendered to static HTML in dist/ at build time.
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
