import { createSlider } from "./slider";
import { initSwipe } from "./swipe";
import { prefersReducedMotion } from "../../utils/motion";

const INTERVAL = 3000;

export function initHeroSlider(root: HTMLElement): void {
  const slides = [...root.querySelectorAll<HTMLElement>("[data-slide]")];
  const segments = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-progress-segment]"),
  ];
  const autoplay = !prefersReducedMotion();
  let fill: Animation | undefined;

  const slider = createSlider({
    count: slides.length,
    autoplay,
    interval: INTERVAL,
    onChange: render,
    onPlayingChange: (playing) => (playing ? fill?.play() : fill?.pause()),
  });

  function render(index: number) {
    slides.forEach((slide, i) => {
      slide.toggleAttribute("data-active", i === index);
    });
    segments.forEach((segment, i) => {
      if (i === index) segment.setAttribute("aria-current", "true");
      else segment.removeAttribute("aria-current");
    });

    fill?.cancel();
    fill = undefined;
    if (!autoplay) return;
    fill = segments[index]
      .querySelector("[data-progress-fill]")
      ?.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: INTERVAL,
        easing: "linear",
        fill: "forwards",
      });
    if (!slider.playing) fill?.pause();
  }

  render(slider.index);

  root
    .querySelector("[data-slider-prev]")
    ?.addEventListener("click", () => slider.prev());
  root
    .querySelector("[data-slider-next]")
    ?.addEventListener("click", () => slider.next());
  segments.forEach((segment, i) => {
    segment.addEventListener("click", () => slider.goTo(i));
  });
  initSwipe(root, "(width < 48rem)", (direction) => slider[direction]());

  root.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button === 0)
      slider.pause("press");
  });
  // The button can be released outside the Hero, so listen on the window.
  window.addEventListener("pointerup", () => slider.resume("press"));
  window.addEventListener("pointercancel", () => slider.resume("press"));
  window.addEventListener("blur", () => slider.resume("press"));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) slider.pause("hidden");
    else slider.resume("hidden");
  });
  if (document.hidden) slider.pause("hidden");
}
