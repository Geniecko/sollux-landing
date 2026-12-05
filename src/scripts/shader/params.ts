export type Band = { from: number; peak: number; to: number };

// Colours from docs/design/README.md ("Tło jako baza dla shadera WebGL"). Positions are fractions of a CSS
// linear-gradient line at the given angle, fitted to the render at 1920 × 835. The CSS fallback is built from
// the same values (fallback.ts): it is the shader's picture without the sway.
export const shaderParams = {
  cycleSeconds: 24,
  maxPixelRatio: 1.5,
  base: {
    angle: 172,
    stops: [
      { color: "#101011", at: 0.25 },
      { color: "#171615", at: 0.38 },
      { color: "#453a1a", at: 0.62 },
      { color: "#6c581e", at: 0.75 },
      { color: "#9a7a21", at: 0.86 },
      { color: "#a17f22", at: 0.98 },
    ],
  },
  streakAngle: 45,
  light: {
    color: "#f2bf25",
    alpha: 0.9,
    band: { from: 0.137, peak: 0.182, to: 0.227 } satisfies Band,
    // Vertical fade: hidden above `from`, full strength at `to` (fractions of the section height).
    mask: { from: 0.65, to: 1 },
  },
  shadow: {
    color: "#101011",
    alpha: 0.8,
    band: { from: 0.555, peak: 0.597, to: 0.64 } satisfies Band,
  },
  // Noise frequency across the section height; the radius of the circle the noise is sampled along once per
  // cycle (with cycleSeconds it sets the speed); how far the gradient and the streaks sway (gradient-line fractions).
  wave: { scale: 1.2, orbit: 0.6, baseSway: 0.06, streakSway: 0.05 },
} as const;
