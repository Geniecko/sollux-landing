import { type Streak, shaderParams } from "./params";

const percent = (fraction: number) => `${Number((fraction * 100).toFixed(2))}%`;
const withAlpha = (hex: string, alpha: number) =>
  hex +
  Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0");
const smoothstep = (t: number) => t * t * (3 - 2 * t);

// CSS has no Gaussian or smoothstep, so both are sampled into gradient stops.
const SIGMAS = [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3];
const FADE_STEPS = [0, 0.25, 0.5, 0.75, 1];

function streakLayer({ color, alpha, angle, center, width, fade }: Streak) {
  const stops = SIGMAS.map((k) => {
    const at = center + k * (k < 0 ? width.before : width.after);
    return `${withAlpha(color, alpha * Math.exp(-k * k))} ${percent(at)}`;
  });
  const mask = FADE_STEPS.map((step) => {
    const at = fade.from + step * (fade.to - fade.from);
    return `rgb(0 0 0 / ${smoothstep(step).toFixed(3)}) ${percent(at)}`;
  });
  return {
    backgroundImage: `linear-gradient(${angle}deg, ${stops.join(", ")})`,
    maskImage: `linear-gradient(to bottom, ${mask.join(", ")})`,
  };
}

const { base, streaks } = shaderParams;

export const fallback = {
  base: {
    backgroundImage: `linear-gradient(${base.angle}deg, ${base.stops.map(({ color, at }) => `${color} ${percent(at)}`).join(", ")})`,
  },
  streaks: streaks.map(streakLayer),
};
