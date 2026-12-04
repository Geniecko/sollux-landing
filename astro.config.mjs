// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // SSG: every page is prerendered to static HTML in dist/ at build time.
  output: "static",
  // Downloaded from Google at build time and served from dist/: no requests to Google at runtime.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Red Hat Display",
      cssVariable: "--font-red-hat-display",
      weights: [500, 700],
      styles: ["normal"],
      // latin-ext carries the Polish letters (ą, ę, ł, ś...).
      subsets: ["latin", "latin-ext"],
      // A generic family lets Astro generate a fallback with matched metrics.
      fallbacks: ["sans-serif"],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
