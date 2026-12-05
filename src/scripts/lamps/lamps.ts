import { prefersReducedMotion } from "../../utils/motion";

const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

const between = (min: number, max: number) => min + Math.random() * (max - min);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

// Web Animations rather than CSS: the entrance waits for the PNGs to decode, and both movements add up on one transform.
export function initLamps(lamps: HTMLElement[]): void {
  if (prefersReducedMotion()) return;

  const entrances = lamps.flatMap(enter);
  entrances.forEach((animation) => animation.pause());
  const images = lamps.flatMap((lamp) => [...lamp.querySelectorAll("img")]);
  void Promise.allSettled(images.map((image) => image.decode())).then(() =>
    entrances.forEach((animation) => animation.play()),
  );

  lamps.forEach((lamp, i) => {
    levitate(lamp, i);
    const light = lamp.querySelector<HTMLElement>("[data-diffuser-light]");
    if (light) void lightDiffuserAtRandom(light);
  });
}

function enter(lamp: HTMLElement, i: number) {
  const timing: KeyframeAnimationOptions = {
    duration: 700,
    delay: 150 * i,
    easing: EASE,
    fill: "backwards",
  };
  return [
    lamp.animate({ opacity: [0, 1] }, timing),
    lamp.animate(
      { transform: ["translateY(24px)", "translateY(0)"] },
      { ...timing, composite: "add" },
    ),
  ];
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

async function lightDiffuserAtRandom(light: HTMLElement) {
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
