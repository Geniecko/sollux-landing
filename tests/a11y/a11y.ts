import { AxeBuilder } from "@axe-core/playwright";
import { parseArgs } from "node:util";
import { chromium, type Page } from "playwright";
import { startPreview } from "../preview.ts";

const VIEWPORTS = [
  { width: 360, height: 780 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
];
const TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];
const MOBILE_MENU_BELOW = 1280;
const PREVIEW_PORT = 4331;

type Violations = Awaited<ReturnType<AxeBuilder["analyze"]>>["violations"];

interface Scenario {
  name: string;
  applies: (width: number) => boolean;
  prepare: (page: Page) => Promise<void>;
}

const SCENARIOS: Scenario[] = [
  { name: "start", applies: () => true, prepare: async () => {} },
  {
    name: "Slajd 2",
    applies: () => true,
    prepare: async (page) => {
      await page.click("[data-progress-segment]:nth-child(2)");
      await page.waitForTimeout(1000);
    },
  },
  {
    name: "menu mobilne",
    applies: (width) => width < MOBILE_MENU_BELOW,
    prepare: async (page) => {
      await page.click("[data-menu-toggle]");
    },
  },
];

function report(violations: Violations) {
  for (const violation of violations) {
    console.log(`  ${violation.id} (${violation.impact}): ${violation.help}`);
    for (const node of violation.nodes) {
      console.log(`    ${node.target.join(" ")}`);
    }
  }
}

async function main() {
  const { values } = parseArgs({ options: { url: { type: "string" } } });
  const preview = values.url ? undefined : await startPreview(PREVIEW_PORT);
  const url = values.url ?? preview?.url ?? "";
  const browser = await chromium.launch();
  let total = 0;
  try {
    for (const viewport of VIEWPORTS) {
      for (const scenario of SCENARIOS) {
        if (!scenario.applies(viewport.width)) continue;
        // AxeBuilder needs a page from an explicit context.
        const context = await browser.newContext({
          viewport,
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: "networkidle" });
        await scenario.prepare(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(TAGS)
          .analyze();
        console.log(
          `${viewport.width}px, ${scenario.name}: ${violations.length} violation(s)`,
        );
        report(violations);
        total += violations.length;
        await context.close();
      }
    }
  } finally {
    await browser.close();
    preview?.server.kill();
  }
  // Text on images and gradients comes back as "incomplete" and is measured by hand: docs/plan.md, "Dostępność".
  if (total > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
