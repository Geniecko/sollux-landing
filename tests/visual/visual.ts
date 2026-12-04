/**
 * Compares Sekcje of the built page with the Figma renders in docs/design/render/.
 *
 *   npm run visual -- [section...] [--url <address>]
 *
 * A Sekcja is marked in markup with `data-visual="<section>"` (keys in SECTIONS below). Without
 * section names every marked Sekcja on the page is compared. Without --url the site is built and
 * served with `astro preview` for the run. Screenshots, diffs and percentages go to OUTPUT_DIR.
 */
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import pixelmatch from "pixelmatch";
import pngjs from "pngjs";
import { chromium } from "playwright";

const { PNG } = pngjs;

/** Section key (value of data-visual) → render file in docs/design/render/. */
const SECTIONS: Record<string, string> = {
  hero: "sekcja_01_hero.png",
  // One Sekcja holds both Wartości and Kafelki, and so does its render.
  "wartosci-kafelki": "sekcja_02_wartosci_kafelki.png",
  shader: "sekcja_03_shader.png",
  stopka: "sekcja_04_stopka.png",
};

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const RENDER_DIR = `${ROOT}docs/design/render/`;
const OUTPUT_DIR = `${ROOT}tests/visual/output/`;
const VIEWPORT = { width: 1920, height: 1080 };
const PREVIEW_PORT = 4329;

type Png = InstanceType<typeof PNG>;

interface Comparison {
  diff: Png;
  mismatchedPixels: number;
  totalPixels: number;
  percent: number;
}

/**
 * Pixel difference over the union of both images. Where the sizes differ, every pixel outside
 * the shared area counts as different and is painted red in the diff.
 */
function compare(actual: Png, expected: Png): Comparison {
  const width = Math.max(actual.width, expected.width);
  const height = Math.max(actual.height, expected.height);
  const sharedWidth = Math.min(actual.width, expected.width);
  const sharedHeight = Math.min(actual.height, expected.height);

  const crop = (image: Png) => {
    const cropped = new PNG({ width: sharedWidth, height: sharedHeight });
    PNG.bitblt(image, cropped, 0, 0, sharedWidth, sharedHeight, 0, 0);
    return cropped;
  };
  const sharedDiff = new PNG({ width: sharedWidth, height: sharedHeight });
  const sharedMismatch = pixelmatch(
    crop(actual).data,
    crop(expected).data,
    sharedDiff.data,
    sharedWidth,
    sharedHeight,
    { threshold: 0.1 },
  );

  const diff = new PNG({ width, height });
  for (let i = 0; i < diff.data.length; i += 4)
    diff.data.set([255, 0, 0, 255], i);
  PNG.bitblt(sharedDiff, diff, 0, 0, sharedWidth, sharedHeight, 0, 0);

  const totalPixels = width * height;
  const mismatchedPixels =
    sharedMismatch + totalPixels - sharedWidth * sharedHeight;
  return {
    diff,
    mismatchedPixels,
    totalPixels,
    percent: (mismatchedPixels / totalPixels) * 100,
  };
}

async function startPreview(): Promise<{ url: string; server: ChildProcess }> {
  const astro = `${ROOT}node_modules/.bin/astro`;
  const build = spawnSync(astro, ["build"], { cwd: ROOT, stdio: "inherit" });
  if (build.status !== 0) throw new Error("astro build failed");

  const url = `http://localhost:${PREVIEW_PORT}/`;
  const server = spawn(
    astro,
    ["preview", "--port", String(PREVIEW_PORT), "--ignore-lock"],
    {
      cwd: ROOT,
      stdio: "ignore",
    },
  );
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(url)).ok) return { url, server };
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  server.kill();
  throw new Error(`astro preview did not answer on ${url}`);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { url: { type: "string" } },
  });
  const unknown = positionals.filter((name) => !(name in SECTIONS));
  if (unknown.length) {
    throw new Error(
      `Unknown section ${unknown.join(", ")}. Known: ${Object.keys(SECTIONS).join(", ")}`,
    );
  }

  const preview = values.url ? undefined : await startPreview();
  const url = values.url ?? preview?.url ?? "";
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
      // The Slider and the shader stand still, so every run captures the same frame.
      reducedMotion: "reduce",
    });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const marked = await page
      .locator("[data-visual]")
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("data-visual")),
      );
    const sections = positionals.length
      ? positionals
      : Object.keys(SECTIONS).filter((name) => marked.includes(name));
    if (sections.length === 0) {
      console.log(
        "No Sekcja marked with data-visual on the page; nothing to compare.",
      );
      return;
    }

    await mkdir(OUTPUT_DIR, { recursive: true });
    for (const section of sections) {
      const element = page.locator(`[data-visual="${section}"]`);
      if ((await element.count()) !== 1) {
        console.log(
          `${section}: expected exactly one [data-visual="${section}"], skipped`,
        );
        process.exitCode = 1;
        continue;
      }
      // Lazy images below the fold must be in the frame too.
      await element.evaluate((root) =>
        Promise.all(
          [...root.querySelectorAll("img")].map(async (image) => {
            image.loading = "eager";
            // A broken image still leaves the rest of the Sekcja to compare.
            await image.decode().catch(() => {});
          }),
        ),
      );
      const actual = PNG.sync.read(
        await element.screenshot({ animations: "disabled", caret: "hide" }),
      );
      const expected = PNG.sync.read(
        await readFile(`${RENDER_DIR}${SECTIONS[section]}`),
      );
      const result = compare(actual, expected);

      await writeFile(
        `${OUTPUT_DIR}${section}.actual.png`,
        PNG.sync.write(actual),
      );
      await writeFile(
        `${OUTPUT_DIR}${section}.diff.png`,
        PNG.sync.write(result.diff),
      );
      const report = {
        section,
        render: `docs/design/render/${SECTIONS[section]}`,
        actualSize: [actual.width, actual.height],
        renderSize: [expected.width, expected.height],
        mismatchedPixels: result.mismatchedPixels,
        totalPixels: result.totalPixels,
        percent: Number(result.percent.toFixed(2)),
      };
      await writeFile(
        `${OUTPUT_DIR}${section}.json`,
        `${JSON.stringify(report, null, 2)}\n`,
      );

      const sizeNote =
        actual.width === expected.width && actual.height === expected.height
          ? ""
          : ` (size ${actual.width}×${actual.height}, render ${expected.width}×${expected.height})`;
      console.log(`${section}: ${report.percent}% of pixels differ${sizeNote}`);
    }
    console.log(`Screenshots, diffs and reports: ${OUTPUT_DIR}`);
  } finally {
    await browser.close();
    preview?.server.kill();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
