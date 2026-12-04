export type Rect = { x: number; y: number; width: number; height: number };

export const TILE_HEIGHT = 518;

const percent = (value: number, of: number) =>
  `${Number(((value / of) * 100).toFixed(4))}%`;

export function place(rect: Rect, parent: Rect) {
  return {
    left: percent(rect.x - parent.x, parent.width),
    top: percent(rect.y - parent.y, parent.height),
    width: percent(rect.width, parent.width),
    height: percent(rect.height, parent.height),
  };
}

// Figma reports phone 1's horizontal flip as a 180° rotation; the render shows a mirror image.
export function mirrorX(rect: Rect, within: Rect): Rect {
  return { ...rect, x: 2 * within.x + within.width - rect.x - rect.width };
}

export function rotatedRect(
  boundingBox: Rect,
  width: number,
  height: number,
): Rect {
  return {
    x: boundingBox.x + (boundingBox.width - width) / 2,
    y: boundingBox.y + (boundingBox.height - height) / 2,
    width,
    height,
  };
}

const HOVER_SCALE = 1.1;
const LARGEST_SCALE = (1023 - 32) / 936;

// Canvas scale per layout, matching MockupCanvas: tile width over its 1584 px of design row (lg),
// tile height over 518 (md–lg), and the focus fitted to the tile width, capped at the 480 px tile (below md).
export function mockupImage(
  designWidth: number,
  focusWidth: number,
  sourceWidth: number,
) {
  const width = designWidth * HOVER_SCALE;
  const mobileCap = 480 / TILE_HEIGHT;
  const round = (value: number) => Number(value.toFixed(4));
  const sizes = [
    `(min-width: 1632px) ${Math.round(width)}px`,
    `(min-width: 1024px) calc((100vw - 48px) * ${round(width / 1584)})`,
    `(min-width: 768px) calc((100vw - 32px) * ${round(width / 936)})`,
    `(min-width: ${Math.round(32 + mobileCap * focusWidth)}px) ${Math.round(width * mobileCap)}px`,
    `calc((100vw - 32px) * ${round(width / focusWidth)})`,
  ].join(", ");

  const largest = width * LARGEST_SCALE * 2;
  const widths = [0.25, 0.5, 0.75, 1]
    .map((share) => Math.round(largest * share))
    .filter((candidate) => candidate < sourceWidth);
  if (largest >= sourceWidth) widths.push(sourceWidth);

  return { sizes, widths };
}
