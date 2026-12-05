const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

const between = (min: number, max: number) => min + Math.random() * (max - min);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export function initLamps(lamps: HTMLElement[]): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  lamps.forEach((lamp, i) => {
    enter(lamp, i);
    levitate(lamp, i);
    const light = lamp.querySelector<HTMLElement>("[data-lamp-light]");
    if (light) void glowAtRandom(light);
  });
}

// Both movements add to the Lamp's transform, so the entrance and the levitation run together.
function enter(lamp: HTMLElement, i: number) {
  const timing: KeyframeAnimationOptions = {
    duration: 700,
    delay: 150 * i,
    easing: EASE,
    fill: "backwards",
  };
  lamp.animate({ opacity: [0, 1] }, timing);
  lamp.animate(
    { transform: ["translateY(24px)", "translateY(0)"] },
    { ...timing, composite: "add" },
  );
}

function levitate(lamp: HTMLElement, i: number) {
  lamp.animate(
    { transform: ["translateY(0)", "translateY(-6px)", "translateY(0)"] },
    {
      duration: 6000,
      delay: -2000 * i,
      iterations: Infinity,
      easing: EASE,
      composite: "add",
    },
  );
}

async function glowAtRandom(light: HTMLElement) {
  const fade = (from: number, to: number, duration: number) =>
    light.animate(
      { opacity: [from, to] },
      { duration, easing: EASE, fill: "forwards" },
    ).finished;

  await wait(between(500, 4000));
  for (;;) {
    await fade(0, 1, between(800, 1200));
    await wait(between(1000, 3500));
    await fade(1, 0, between(1100, 1500));
    await wait(between(1500, 6000));
  }
}
