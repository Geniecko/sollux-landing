import lighthouse, { type Config, type RunnerResult } from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";
import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { ROOT, startPreview } from "../preview.ts";

const OUTPUT_DIR = `${ROOT}tests/lighthouse/output/`;
const PREVIEW_PORT = 4332;
const DEBUGGING_PORT = 9223;
const MIN_SCORE = 95;
const METRICS = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "total-blocking-time",
  "cumulative-layout-shift",
  "speed-index",
];

// Lighthouse's default config emulates a mid-range phone on a slow 4G connection.
const FORM_FACTORS: Record<string, Config | undefined> = {
  mobile: undefined,
  desktop: desktopConfig,
};

function summarize(formFactor: string, result: RunnerResult) {
  const { categories, audits } = result.lhr;
  let passed = true;
  const scores = Object.values(categories).map((category) => {
    const score = Math.round((category.score ?? 0) * 100);
    if (score < MIN_SCORE) passed = false;
    return `${category.title} ${score}`;
  });
  console.log(`${formFactor}: ${scores.join(", ")}`);
  for (const id of METRICS) {
    console.log(`  ${audits[id].title}: ${audits[id].displayValue}`);
  }
  return passed;
}

async function main() {
  const { values } = parseArgs({ options: { url: { type: "string" } } });
  const preview = values.url ? undefined : await startPreview(PREVIEW_PORT);
  const url = values.url ?? preview?.url ?? "";
  const browser = await chromium.launch({
    args: [`--remote-debugging-port=${DEBUGGING_PORT}`],
  });
  try {
    await mkdir(OUTPUT_DIR, { recursive: true });
    let passed = true;
    for (const [formFactor, config] of Object.entries(FORM_FACTORS)) {
      const result = await lighthouse(
        url,
        { port: DEBUGGING_PORT, output: "html", logLevel: "error" },
        config,
      );
      if (!result) throw new Error(`Lighthouse returned no result for ${url}`);
      await writeFile(`${OUTPUT_DIR}${formFactor}.html`, String(result.report));
      if (!summarize(formFactor, result)) passed = false;
    }
    console.log(`Reports: ${OUTPUT_DIR}`);
    if (!passed) {
      console.log(`A category scored below ${MIN_SCORE}.`);
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    preview?.server.kill();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
