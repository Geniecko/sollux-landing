export type Streak = {
  color: string;
  alpha: number;
  angle: number;
  center: number;
  width: { before: number; after: number };
  fade: { from: number; to: number };
};

// Fitted to docs/design/render/sekcja_03_shader.png (text left out): at rest the shader matches the render within
// about 2/255 per channel at 1920 × 835. Angles are CSS linear-gradient angles; `at`, `center` and `width` are
// fractions of that gradient line. A streak is a Gaussian band (its width differs before and after the centre),
// faded in from top to bottom between `fade.from` and `fade.to` (fractions of the section height).
export const shaderParams = {
  cycleSeconds: 24,
  maxPixelRatio: 1.5,
  base: {
    angle: 170.1,
    stops: [
      { color: "#101011", at: 0.323 },
      { color: "#171615", at: 0.433 },
      { color: "#272317", at: 0.512 },
      { color: "#c79b25", at: 1.015 },
    ],
  },
  streaks: [
    {
      color: "#ffc62a",
      alpha: 1,
      angle: 40.3,
      center: 0.174,
      width: { before: 0.025, after: 0.026 },
      fade: { from: 0.638, to: 1.064 },
    },
    {
      color: "#101011",
      alpha: 1,
      angle: 41.7,
      center: 0.583,
      width: { before: 0.031, after: 0.037 },
      fade: { from: -0.6, to: 0.2 },
    },
    {
      color: "#101011",
      alpha: 1,
      angle: 63.1,
      center: 0.879,
      width: { before: 0.03, after: 0.086 },
      fade: { from: 0.408, to: 0.631 },
    },
    {
      color: "#ffcc33",
      alpha: 0.16,
      angle: 76.1,
      center: 0.605,
      width: { before: 0.197, after: 0.209 },
      fade: { from: 0.132, to: 0.694 },
    },
    {
      color: "#8d7021",
      alpha: 0.66,
      angle: 35,
      center: 0.604,
      width: { before: 0.018, after: 0.129 },
      fade: { from: 0.488, to: 0.711 },
    },
  ] satisfies Streak[],
  // Noise frequency across the section height; the radius of the circle the noise is sampled along once per
  // cycle (with cycleSeconds it sets the speed); how far the gradient and the streaks sway (gradient-line fractions).
  wave: { scale: 1.2, orbit: 0.6, baseSway: 0.03, streakSway: 0.025 },
} as const;
