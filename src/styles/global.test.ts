import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "@tailwindcss/node";
import { describe, expect, test } from "vitest";

const stylesheet = fileURLToPath(new URL("./global.css", import.meta.url));

// A fresh compiler per call: Tailwind keeps every candidate it has seen and would emit it again.
async function build(...candidates: string[]): Promise<string> {
  const compiler = await compile(await readFile(stylesheet, "utf8"), {
    base: dirname(stylesheet),
    from: stylesheet,
    onDependency: () => {},
  });
  return compiler.build(candidates);
}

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

// Variables the theme does not define (e.g. the font variable set by Astro at runtime) stay as is.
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

function toPx(value: string, viewportWidth: number): number {
  const clamp = /^clamp\((.*)\)$/.exec(value.trim());
  if (clamp) {
    const [min, preferred, max] = splitTopLevel(clamp[1], ",").map((part) =>
      toPx(part, viewportWidth),
    );
    return Math.max(min, Math.min(preferred, max));
  }
  const terms = [...value.matchAll(/([+-])?\s*(\d*\.?\d+)(rem|px|vw)/g)];
  if (terms.length === 0) throw new Error(`Not a length: ${value}`);
  return terms.reduce((sum, [, sign, number, unit]) => {
    const px =
      Number(number) *
      (unit === "rem" ? 16 : unit === "vw" ? viewportWidth / 100 : 1);
    return sign === "-" ? sum - px : sum + px;
  }, 0);
}

async function styleOf(
  selector: string,
  ...candidates: string[]
): Promise<Map<string, string> | undefined> {
  const css = await build(...candidates);
  const theme = declarations(ruleBody(css, ":root, :host") ?? "");
  const rules = [...css.matchAll(/(?:^|\n)\s*([^\n{}]+) \{/g)].filter(
    ([, ruleSelector]) => ruleSelector.trim() === selector,
  );
  if (rules.length === 0) return undefined;
  const style = new Map<string, string>();
  for (const rule of rules) {
    const body = ruleBody(css.slice(rule.index), selector) ?? "";
    for (const [property, value] of declarations(body)) {
      style.set(property, resolveVars(value, theme));
    }
  }
  return style;
}

const utility = (className: string) => styleOf(`.${className}`, className);

const colors = [
  ["ink", "#101011"],
  ["body", "#1E1E1E"],
  ["white", "#FFFFFF"],
  ["accent", "#F2BF25"],
  ["line", "#E7E7E7"],
  ["ink-hover", "#4A4A4A"],
  ["tile-configurator", "#5072AA"],
  ["tile-catalog", "#FDF8EB"],
  ["tile-smart", "#E8E4DF"],
  ["configurator-ring", "#C7DCFF"],
] as const;

// Sizes in px at the 1920 design width; display styles start at fluidFrom at 360.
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

describe("palette", () => {
  test.each(["bg-neutral-500", "text-red-600"])(
    "default palette class %s generates no CSS",
    async (className) => {
      expect(await utility(className)).toBeUndefined();
    },
  );

  test.each(colors)("design color %s is %s", async (token, hex) => {
    const style = await utility(`bg-${token}`);
    expect(style?.get("background-color")?.toUpperCase()).toBe(hex);
  });
});

describe("typography", () => {
  test.each(typography)(
    "text-$token sets $size px / $lineHeight / $weight at 1920",
    async ({ token, size, lineHeight, weight }) => {
      const style = await utility(`text-${token}`);
      expect(toPx(style?.get("font-size") ?? "", 1920)).toBeCloseTo(size, 1);
      expect(style?.get("line-height")).toBe(lineHeight);
      expect(style?.get("font-weight")).toBe(weight);
    },
  );

  test.each(
    typography.flatMap(({ token, size, fluidFrom }) =>
      fluidFrom === undefined ? [] : [{ token, size, fluidFrom }],
    ),
  )(
    "text-$token scales linearly from $fluidFrom px at 360 to $size px at 1920",
    async ({ token, size, fluidFrom }) => {
      const fontSize = (await utility(`text-${token}`))?.get("font-size") ?? "";
      expect(toPx(fontSize, 360)).toBeCloseTo(fluidFrom, 1);
      expect(toPx(fontSize, 1140)).toBeCloseTo((fluidFrom + size) / 2, 1);
      expect(toPx(fontSize, 1920)).toBeCloseTo(size, 1);
    },
  );

  test("font-sans is Red Hat Display from the Astro Fonts API", async () => {
    expect((await utility("font-sans"))?.get("font-family")).toBe(
      "var(--font-red-hat-display)",
    );
  });
});

test("text is body color on a white background", async () => {
  const body = await styleOf("body");
  expect(body?.get("color")?.toUpperCase()).toBe("#1E1E1E");
  expect(body?.get("background-color")?.toUpperCase()).toBe("#FFFFFF");
});
