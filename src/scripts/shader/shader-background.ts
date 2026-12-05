import { prefersReducedMotion } from "../../utils/motion";
import { shaderParams } from "./params";
import { type ShaderRenderer, createRenderer } from "./renderer";

const CYCLE_MS = shaderParams.cycleSeconds * 1000;

// The canvas stays transparent, over the CSS fallback, until its first frame is drawn.
export function initShaderBackground(canvas: HTMLCanvasElement): void {
  const animate = !prefersReducedMotion();
  let renderer: ShaderRenderer | null = null;
  let started = false;
  let nearViewport = false;
  let elapsed = 0;
  let lastFrame: number | undefined;
  let frame = 0;

  const draw = () =>
    renderer?.draw(((elapsed % CYCLE_MS) / CYCLE_MS) * 2 * Math.PI);

  function start() {
    renderer = createRenderer(canvas);
    if (!renderer) return;
    renderer.resize(canvas.clientWidth, canvas.clientHeight);
    draw();
    canvas.toggleAttribute("data-ready", true);
  }

  function tick(now: number) {
    if (lastFrame !== undefined) elapsed += now - lastFrame;
    lastFrame = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function update() {
    const run = animate && renderer && nearViewport && !document.hidden;
    if (run && !frame) {
      lastFrame = undefined;
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  new IntersectionObserver(
    ([entry]) => {
      nearViewport = entry.isIntersecting;
      if (nearViewport && !started) {
        started = true;
        start();
      }
      update();
    },
    { rootMargin: "200px 0px" },
  ).observe(canvas);

  new ResizeObserver(([entry]) => {
    if (!renderer) return;
    const { inlineSize, blockSize } = entry.contentBoxSize[0];
    renderer.resize(inlineSize, blockSize);
    draw();
  }).observe(canvas);

  document.addEventListener("visibilitychange", update);

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    renderer = null;
    canvas.toggleAttribute("data-ready", false);
    update();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    start();
    update();
  });
}
