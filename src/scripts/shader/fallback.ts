import { type Band, shaderParams } from "./params";

const { base, streakAngle, light, shadow } = shaderParams;

const percent = (fraction: number) => `${Number((fraction * 100).toFixed(1))}%`;
const withAlpha = (hex: string, alpha: number) =>
  hex +
  Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0");

const streak = (color: string, alpha: number, band: Band) =>
  `linear-gradient(${streakAngle}deg, ${withAlpha(color, 0)} ${percent(band.from)}, ${withAlpha(color, alpha)} ${percent(band.peak)}, ${withAlpha(color, 0)} ${percent(band.to)})`;

export const fallbackGradients = {
  "--base": `linear-gradient(${base.angle}deg, ${base.stops.map(({ color, at }) => `${color} ${percent(at)}`).join(", ")})`,
  "--light": streak(light.color, light.alpha, light.band),
  "--light-mask": `linear-gradient(to bottom, transparent ${percent(light.mask.from)}, #000 ${percent(light.mask.to)})`,
  "--shadow": streak(shadow.color, shadow.alpha, shadow.band),
};
