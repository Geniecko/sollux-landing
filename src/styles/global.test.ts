import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import { describe, expect, test } from "vitest";

const stylesheet = fileURLToPath(new URL("./global.css", import.meta.url));

/** Compiles global.css with a fresh compiler, so earlier candidates never leak into the output. */
async function build(...candidates: string[]): Promise<string> {
  const compiler = await compile(await readFile(stylesheet, "utf8"), {
    base: dirname(stylesheet),
    from: stylesheet,
    onDependency: () => {},
  });
  return compiler.build(candidates);
}

const selectorOf = (className: string) =>
  `.${className.replaceAll("/", "\\/").replaceAll(".", "\\.")}`;

/** Body of the first rule with exactly this selector, nested blocks included. */
function ruleBody(css: string, selector: string): string | undefined {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) return undefined;
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`Unclosed rule ${selector}`);
}

/** Declarations at the top level of a rule body; nested at-rules (e.g. @supports) are skipped. */
function declarations(body: string): Map<string, string> {
  const result = new Map<string, string>();
  const add = (declaration: string) => {
    const colon = declaration.indexOf(":");
    if (colon === -1) return;
    result.set(
      declaration.slice(0, colon).trim(),
      declaration
        .slice(colon + 1)
        .replace(/\s+/g, " ")
        .trim(),
    );
  };
  let depth = 0;
  let current = "";
  for (const char of body) {
    if (char === "{" || char === "}") {
      depth += char === "{" ? 1 : -1;
      current = "";
    } else if (depth === 0) {
      if (char === ";") {
        add(current);
        current = "";
      } else {
        current += char;
      }
    }
  }
  add(current);
  return result;
}

function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (char === separator && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current.trim());
  return parts;
}

/**
 * Substitutes var() references with values from the :root theme block, honouring fallbacks.
 * A variable the theme does not define and that has no fallback (e.g. one set at runtime) stays as is.
 */
function resolveVars(
  value: string,
  theme: Map<string, string>,
  from = 0,
): string {
  const start = value.indexOf("var(", from);
  if (start === -1) return value;
  let depth = 0;
  let end = start + 3;
  for (; end < value.length; end++) {
    if (value[end] === "(") depth++;
    if (value[end] === ")" && --depth === 0) break;
  }
  const [name, ...fallback] = splitTopLevel(value.slice(start + 4, end), ",");
  const replacement =
    theme.get(name) ?? (fallback.length ? fallback.join(", ") : undefined);
  if (replacement === undefined) return resolveVars(value, theme, end + 1);
  return resolveVars(
    value.slice(0, start) + replacement + value.slice(end + 1),
    theme,
    start,
  );
}

/** Evaluates a CSS length made of rem / px / vw terms, optionally wrapped in clamp() or calc(). */
function toPx(value: string, viewportWidth: number): number {
  const clamp = /^clamp\((.*)\)$/.exec(value.trim());
  if (clamp) {
    const [min, preferred, max] = splitTopLevel(clamp[1], ",").map((part) =>
      toPx(part, viewportWidth),
    );
    return Math.max(min, Math.min(preferred, max));
  }
  const calc = /^calc\((.*)\)$/.exec(value.trim());
  if (calc) return toPx(calc[1], viewportWidth);
  const terms = [...value.matchAll(/([+-])?\s*(\d*\.?\d+)(rem|px|vw)/g)];
  if (terms.length === 0) throw new Error(`Not a length: ${value}`);
  return terms.reduce((sum, [, sign, number, unit]) => {
    const px =
      Number(number) *
      (unit === "rem" ? 16 : unit === "vw" ? viewportWidth / 100 : 1);
    return sign === "-" ? sum - px : sum + px;
  }, 0);
}

/** Resolved top-level declarations of a utility class, or undefined when it generates no CSS. */
async function styleOf(
  className: string,
): Promise<Map<string, string> | undefined> {
  const css = await build(className);
  const body = ruleBody(css, selectorOf(className));
  if (body === undefined) return undefined;
  const theme = declarations(ruleBody(css, ":root, :host") ?? "");
  const resolved = new Map<string, string>();
  for (const [property, value] of declarations(body)) {
    resolved.set(property, resolveVars(value, theme));
  }
  return resolved;
}

// Color table from docs/plan.md ("Tokeny").
const colors = [
  ["ink", "#101011"],
  ["body", "#1E1E1E"],
  ["white", "#FFFFFF"],
  ["accent", "#F2BF25"],
  ["line", "#E7E7E7"],
  ["ink-hover", "#4A4A4A"],
  ["tile-configurator", "#72A3F3"],
  ["tile-catalog", "#FDF8EB"],
  ["tile-smart", "#E8E4DF"],
  ["configurator-ring", "#C7DCFF"],
] as const;

/** Resolved declarations of every rule whose selector line is exactly `selector`, merged in order. */
async function baseStyleOf(selector: string): Promise<Map<string, string>> {
  const css = await build();
  const theme = declarations(ruleBody(css, ":root, :host") ?? "");
  const merged = new Map<string, string>();
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const match of css.matchAll(
    new RegExp(`(?:^|\\n)\\s*${escaped} \\{`, "g"),
  )) {
    const body = ruleBody(css.slice(match.index), `${selector}`) ?? "";
    for (const [property, value] of declarations(body)) {
      merged.set(property, resolveVars(value, theme));
    }
  }
  return merged;
}

describe("palette", () => {
  test.each(["bg-neutral-500", "text-red-600", "border-gray-200", "bg-black"])(
    "default palette class %s generates no CSS",
    async (candidate) => {
      expect(await styleOf(candidate)).toBeUndefined();
    },
  );

  test.each(colors)("design color %s is %s", async (token, hex) => {
    const style = await styleOf(`bg-${token}`);
    expect(style?.get("background-color")?.toUpperCase()).toBe(hex);
  });

  test.each(["bg-ink/20", "bg-ink/40", "bg-line/50"])(
    "opacity modifier %s generates CSS",
    async (candidate) => {
      expect(await styleOf(candidate)).toBeDefined();
    },
  );
});

// Typography table from docs/plan.md ("Tokeny"): size in px at the 1920 design width.
const typography = [
  { token: "hero", size: 56, lineHeight: "1", weight: "700", fluidFrom: 36 },
  {
    token: "shader-title",
    size: 52,
    lineHeight: "1.1",
    weight: "700",
    fluidFrom: 32,
  },
  {
    token: "tile-title",
    size: 32,
    lineHeight: "1.1",
    weight: "700",
    fluidFrom: 24,
  },
  {
    token: "subtitle",
    size: 21,
    lineHeight: "1.1",
    weight: "700",
    fluidFrom: 18,
  },
  { token: "lead", size: 16, lineHeight: "1.2", weight: "500" },
  { token: "shader-caption", size: 16, lineHeight: "1.3", weight: "500" },
  { token: "button", size: 16, lineHeight: "1.2", weight: "700" },
  { token: "nav", size: 14, lineHeight: "1.2", weight: "700" },
  { token: "caption", size: 14, lineHeight: "1.2", weight: "500" },
  { token: "label", size: 13, lineHeight: "1.1", weight: "700" },
  { token: "small", size: 13, lineHeight: "1.1", weight: "500" },
  { token: "fine", size: 12, lineHeight: "1.1", weight: "500" },
];

describe("typography", () => {
  test.each(typography)(
    "text-$token sets $size px / $lineHeight / $weight at 1920",
    async ({ token, size, lineHeight, weight }) => {
      const style = await styleOf(`text-${token}`);
      expect(toPx(style?.get("font-size") ?? "", 1920)).toBeCloseTo(size, 1);
      expect(style?.get("line-height")).toBe(lineHeight);
      expect(style?.get("font-weight")).toBe(weight);
    },
  );

  const fluid = typography.flatMap(({ token, size, fluidFrom }) =>
    fluidFrom === undefined ? [] : [{ token, size, fluidFrom }],
  );

  test.each(fluid)(
    "text-$token scales linearly from $fluidFrom px at 360 to $size px at 1920",
    async ({ token, size, fluidFrom }) => {
      const fontSize = (await styleOf(`text-${token}`))?.get("font-size") ?? "";
      expect(toPx(fontSize, 360)).toBeCloseTo(fluidFrom, 1);
      expect(toPx(fontSize, 1140)).toBeCloseTo((fluidFrom + size) / 2, 1);
      expect(toPx(fontSize, 1920)).toBeCloseTo(size, 1);
    },
  );

  test.each(fluid)(
    "text-$token stays at $fluidFrom px below 360 and $size px above 1920",
    async ({ token, size, fluidFrom }) => {
      const fontSize = (await styleOf(`text-${token}`))?.get("font-size") ?? "";
      expect(toPx(fontSize, 320)).toBeCloseTo(fluidFrom, 1);
      expect(toPx(fontSize, 2560)).toBeCloseTo(size, 1);
    },
  );

  test.each(typography.filter(({ fluidFrom }) => fluidFrom === undefined))(
    "text-$token keeps $size px at every width",
    async ({ token, size }) => {
      const fontSize = (await styleOf(`text-${token}`))?.get("font-size") ?? "";
      expect(toPx(fontSize, 360)).toBeCloseTo(size, 1);
      expect(toPx(fontSize, 2560)).toBeCloseTo(size, 1);
    },
  );

  test.each(["text-xs", "text-sm", "text-base", "text-xl", "text-5xl"])(
    "default type scale class %s generates no CSS",
    async (candidate) => {
      expect(await styleOf(candidate)).toBeUndefined();
    },
  );

  test.each(typography.map(({ token }) => token))(
    "text-%s sets no color, so it cannot collide with a color token",
    async (token) => {
      expect((await styleOf(`text-${token}`))?.has("color")).toBe(false);
    },
  );

  test.each(colors.map(([token]) => token))(
    "text-%s sets only the color, so it cannot collide with a typography token",
    async (token) => {
      expect([...((await styleOf(`text-${token}`))?.keys() ?? [])]).toEqual([
        "color",
      ]);
    },
  );
});

describe("font", () => {
  test.each(["font-serif", "font-mono"])(
    "default family %s generates no CSS",
    async (candidate) => {
      expect(await styleOf(candidate)).toBeUndefined();
    },
  );

  test("font-sans is Red Hat Display from the Astro Fonts API", async () => {
    expect((await styleOf("font-sans"))?.get("font-family")).toBe(
      "var(--font-red-hat-display)",
    );
  });
});

describe("base styles", () => {
  test("text is body color on a white background", async () => {
    const body = await baseStyleOf("body");
    expect(body.get("color")?.toUpperCase()).toBe("#1E1E1E");
    expect(body.get("background-color")?.toUpperCase()).toBe("#FFFFFF");
  });

  test("focus ring is a 2px solid currentColor outline, offset by 2px", async () => {
    const focus = await baseStyleOf(":focus-visible");
    expect(focus.get("outline")).toBe("2px solid currentColor");
    expect(focus.get("outline-offset")).toBe("2px");
  });
});
