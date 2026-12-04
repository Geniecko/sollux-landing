/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

export default getViteConfig({
  test: {
    environment: "node",
    // Tests live next to the code they test (docs/plan.md, "Struktura katalogów").
    include: ["src/**/*.test.ts"],
    passWithNoTests: true,
  },
});
