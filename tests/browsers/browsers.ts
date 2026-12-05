import { mkdir } from "node:fs/promises";
import { parseArgs } from "node:util";
import {
  chromium,
  firefox,
  webkit,
  type Browser,
  type BrowserType,
  type Locator,
  type Page,
} from "playwright";
import { ROOT, startPreview } from "../preview.ts";

const ENGINES: Record<string, BrowserType> = { chromium, webkit, firefox };
const VIEWPORTS = [
  { width: 360, height: 780 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];
const CONTAINER_MAX = 1600;
const INK = "rgb(16, 16, 17)";
const OUTPUT_DIR = `${ROOT}tests/browsers/output/`;
const PREVIEW_PORT = 4333;

type Check = () => Promise<void>;

let failures = 0;

async function run(label: string, check: Check) {
  try {
    await check();
    console.log(`  ok    ${label}`);
  } catch (error) {
    failures++;
    console.log(
      `  FAIL  ${label}: ${error instanceof Error ? error.message : error}`,
    );
  }
}

function expect(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

// Transitions and dialog events finish a moment after the action, at a pace that differs between engines.
async function poll<T>(
  read: () => Promise<T>,
  done: (value: T) => boolean,
  message: (value: T) => string,
  timeout = 2000,
) {
  const end = Date.now() + timeout;
  let value = await read();
  while (!done(value) && Date.now() < end) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    value = await read();
  }
  expect(done(value), message(value));
}

// Lazy images below the fold would otherwise be blank in a full-page screenshot.
async function loadImages(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map(async (image) => {
        image.loading = "eager";
        await image.decode().catch(() => {});
      }),
    ),
  );
  await page.evaluate(() => document.fonts.ready);
}

async function checkLayout(page: Page, width: number) {
  const layout = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    // Kontener has no data hook; its max-width class is the one thing that identifies it.
    containers: [
      ...document.querySelectorAll<HTMLElement>('[class*="max-w-[1600px]"]'),
    ]
      .filter((element) => element.offsetParent)
      .map((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return {
          content:
            box.width -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight),
          left: box.left,
          right: document.documentElement.clientWidth - box.right,
        };
      }),
    sections: [
      ...document.querySelectorAll<HTMLElement>(
        "[data-hero-slider], main > section, footer",
      ),
    ].map((element) => element.getBoundingClientRect().width),
  }));
  expect(
    layout.scrollWidth <= width,
    `page is ${layout.scrollWidth}px wide, viewport ${width}px`,
  );
  for (const { content, left, right } of layout.containers) {
    expect(
      content <= CONTAINER_MAX,
      `a Kontener is ${content}px wide, more than ${CONTAINER_MAX}px`,
    );
    expect(
      Math.abs(left - right) <= 1,
      `a Kontener is off centre (${left}px left, ${right}px right)`,
    );
    // Above 1600 px plus padding, content stops growing at exactly the Kontener width.
    if (width >= CONTAINER_MAX + 32)
      expect(
        Math.round(content) === CONTAINER_MAX,
        `a Kontener is ${content}px wide at ${width}px, not ${CONTAINER_MAX}px`,
      );
  }
  const narrowest = Math.min(...layout.sections);
  expect(
    narrowest === width,
    `a Sekcja is ${narrowest}px wide, viewport ${width}px`,
  );
}

async function screenshots(browser: Browser, name: string, url: string) {
  await mkdir(`${OUTPUT_DIR}${name}`, { recursive: true });
  for (const viewport of VIEWPORTS) {
    await run(`${viewport.width}px: layout`, async () => {
      const page = await browser.newPage({
        viewport,
        reducedMotion: "reduce",
      });
      try {
        await page.goto(url, { waitUntil: "networkidle" });
        await loadImages(page);
        await checkLayout(page, viewport.width);
        await page.screenshot({
          path: `${OUTPUT_DIR}${name}/${viewport.width}.png`,
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });
      } finally {
        await page.close();
      }
    });
  }
}

const activeSlide = (page: Page) =>
  page
    .locator("[data-slide]")
    .evaluateAll((slides) =>
      slides.findIndex((slide) => slide.hasAttribute("data-active")),
    );

async function swipeLeft(page: Page, name: string) {
  const box = await page.locator("[data-hero-slider]").boundingBox();
  if (!box) throw new Error("Hero is not rendered");
  const y = box.y + box.height / 2;
  const from = box.x + box.width * 0.8;
  const to = box.x + box.width * 0.2;
  if (name === "chromium") {
    // Chromium can drive the real touch pipeline, so touch-action and pointercancel take part.
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    await touch("touchStart", from);
    for (let step = 1; step <= 10; step++)
      await touch("touchMove", from + ((to - from) * step) / 10);
    await touch("touchEnd", to);
    return;
  }
  // WebKit and Firefox in Playwright can only tap, so the gesture is dispatched as touch pointer events.
  const hero = page.locator("[data-hero-slider]");
  const init = {
    pointerId: 2,
    pointerType: "touch",
    isPrimary: true,
    clientY: y,
  };
  await hero.dispatchEvent("pointerdown", { ...init, clientX: from });
  await hero.dispatchEvent("pointerup", { ...init, clientX: to });
}

async function interactions(browser: Browser, name: string, url: string) {
  const shot = (target: Page | Locator, state: string) =>
    target.screenshot({ path: `${OUTPUT_DIR}${name}/${state}.png` });
  const open = async (
    viewport: { width: number; height: number },
    options: { hasTouch?: boolean; noWebgl?: boolean } = {},
  ) => {
    const context = await browser.newContext({
      viewport,
      hasTouch: options.hasTouch,
    });
    if (options.noWebgl) {
      await context.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (
          this: HTMLCanvasElement,
          type: string,
          ...rest: unknown[]
        ) {
          if (type.startsWith("webgl")) return null;
          return (getContext as (...args: unknown[]) => unknown).call(
            this,
            type,
            ...rest,
          );
        } as typeof getContext;
      });
    }
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    return page;
  };
  const withPage = async (
    viewport: { width: number; height: number },
    options: { hasTouch?: boolean; noWebgl?: boolean },
    check: (page: Page) => Promise<void>,
  ) => {
    const page = await open(viewport, options);
    try {
      await check(page);
    } finally {
      await page.context().close();
    }
  };
  const phone = { width: 360, height: 780 };
  const desktop = { width: 1920, height: 1080 };

  await run("mobile menu opens and closes", () =>
    withPage(phone, {}, async (page) => {
      const toggle = page.locator("[data-menu-toggle]");
      const dialog = page.locator("[data-mobile-menu]");
      await toggle.click();
      await dialog.waitFor({ state: "visible" });
      expect(
        (await toggle.getAttribute("aria-expanded")) === "true",
        "aria-expanded is not true after opening",
      );
      const overflow = await page.evaluate(
        () => getComputedStyle(document.documentElement).overflow,
      );
      expect(
        overflow === "hidden",
        `page scrolls under the panel (${overflow})`,
      );
      await shot(page, "menu-open");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await poll(
        () => toggle.getAttribute("aria-expanded"),
        (value) => value === "false",
        (value) => `aria-expanded is ${value} after Esc`,
      );
      await poll(
        () => toggle.evaluate((element) => element === document.activeElement),
        Boolean,
        () => "focus does not return to the hamburger",
      );
      await toggle.click();
      await dialog.locator("nav a").first().click();
      await dialog.waitFor({ state: "hidden" });
      await poll(
        () => toggle.getAttribute("aria-expanded"),
        (value) => value === "false",
        (value) => `aria-expanded is ${value} after following a link`,
      );
    }),
  );

  await run("Slider changes Slajd on swipe", () =>
    withPage(phone, { hasTouch: true }, async (page) => {
      expect((await activeSlide(page)) === 0, "Slajd 1 is not active at start");
      await swipeLeft(page, name);
      expect(
        (await activeSlide(page)) === 1,
        "swipe left did not show Slajd 2",
      );
      await page.waitForTimeout(1000);
      await shot(page, "slide-2");
    }),
  );

  await run("Nagłówek turns white on hover", () =>
    withPage(desktop, {}, async (page) => {
      await page.locator("header").hover({ position: { x: 800, y: 40 } });
      await poll(
        () =>
          page.evaluate(() => ({
            layer: getComputedStyle(
              document.querySelector("header [data-hover-layer]")!,
            ).opacity,
            color: getComputedStyle(document.querySelector("header")!).color,
          })),
        ({ layer, color }) => layer === "1" && color === INK,
        ({ layer, color }) => `white layer opacity ${layer}, text ${color}`,
      );
      await shot(page.locator("header"), "header-hover");
    }),
  );

  await run("Kafelek scales its Mockup on hover", () =>
    withPage(desktop, {}, async (page) => {
      const tile = page.locator("article").first();
      await tile.scrollIntoViewIfNeeded();
      await tile.hover();
      // Tailwind 4 scales with the standalone scale property, not transform.
      await poll(
        () =>
          tile.evaluate((element) => ({
            scale: getComputedStyle(element.querySelector("[data-mockup]")!)
              .scale,
            layer: getComputedStyle(
              element.querySelector("[data-hover-layer]")!,
            ).opacity,
          })),
        ({ scale, layer }) => scale === "1.1" && layer === "1",
        ({ scale, layer }) => `Mockup scale ${scale}, button layer ${layer}`,
      );
      await shot(tile, "tile-hover");
    }),
  );

  await run("shader starts near the viewport", () =>
    withPage(desktop, {}, async (page) => {
      const canvas = page.locator("[data-shader]");
      await canvas.scrollIntoViewIfNeeded();
      await poll(
        () => canvas.evaluate((element) => getComputedStyle(element).opacity),
        (opacity) => opacity === "1",
        (opacity) => `canvas opacity is ${opacity}`,
        5000,
      );
      const section = page.locator('[data-visual="shader"]');
      const before = await section.screenshot();
      await page.waitForTimeout(1000);
      await shot(section, "shader");
      const after = await section.screenshot();
      expect(!before.equals(after), "shader does not move");
    }),
  );

  await run("shader falls back to the CSS gradient without WebGL", () =>
    withPage(desktop, { noWebgl: true }, async (page) => {
      const canvas = page.locator("[data-shader]");
      await canvas.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      const state = await canvas.evaluate((element) => ({
        ready: element.hasAttribute("data-ready"),
        opacity: getComputedStyle(element).opacity,
        fallback: getComputedStyle(element.previousElementSibling!)
          .backgroundImage,
      }));
      expect(!state.ready, "canvas is marked ready without WebGL");
      expect(state.opacity === "0", `canvas opacity is ${state.opacity}`);
      expect(
        state.fallback.startsWith("linear-gradient"),
        `fallback background is ${state.fallback}`,
      );
      await shot(page.locator('[data-visual="shader"]'), "shader-fallback");
    }),
  );
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { url: { type: "string" } },
  });
  const unknown = positionals.filter((name) => !(name in ENGINES));
  if (unknown.length) {
    throw new Error(
      `Unknown browser ${unknown.join(", ")}. Known: ${Object.keys(ENGINES).join(", ")}`,
    );
  }
  const names = positionals.length ? positionals : Object.keys(ENGINES);

  const preview = values.url ? undefined : await startPreview(PREVIEW_PORT);
  const url = values.url ?? preview?.url ?? "";
  try {
    for (const name of names) {
      console.log(name);
      const browser = await ENGINES[name].launch();
      try {
        await screenshots(browser, name, url);
        await interactions(browser, name, url);
      } finally {
        await browser.close();
      }
    }
    console.log(`Screenshots: ${OUTPUT_DIR}`);
  } finally {
    preview?.server.kill();
  }
  if (failures > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
