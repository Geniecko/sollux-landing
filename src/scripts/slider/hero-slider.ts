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

  // Touch also fires pointerenter, but never a matching pointerleave until the next tap elsewhere.
  root.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") slider.pause("hover");
  });
  root.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") slider.resume("hover");
  });
  // Only keyboard focus pauses: a tapped button keeps focus, which would stop autoplay for good on touch screens.
  root.addEventListener("focusin", (event) => {
    const target = event.target;
    if (target instanceof Element && target.matches(":focus-visible"))
      slider.pause("focus");
  });
  root.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;
    if (next instanceof Node && root.contains(next)) return;
    slider.resume("focus");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) slider.pause("hidden");
    else slider.resume("hidden");
  });
  if (document.hidden) slider.pause("hidden");
}
