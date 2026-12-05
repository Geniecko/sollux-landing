// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // No deploy yet; the production domain gives canonical, Open Graph, sitemap and structured data their absolute URLs.
  site: "https://sollux.pl",
  // SSG: every page is prerendered to static HTML in dist/ at build time.
  output: "static",
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Red Hat Display",
      cssVariable: "--font-red-hat-display",
      weights: [500, 700],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
    },
  ],
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
