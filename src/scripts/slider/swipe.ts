export type SwipeDirection = "next" | "prev";

const THRESHOLD = 50;

export function initSwipe(
  element: HTMLElement,
  query: string,
  onSwipe: (direction: SwipeDirection) => void,
): void {
  const media = matchMedia(query);
  let start: { id: number; x: number; y: number } | undefined;

  element.addEventListener("pointerdown", (event) => {
    if (!media.matches || !event.isPrimary || event.pointerType === "mouse")
      return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  element.addEventListener("pointerup", (event) => {
    if (event.pointerId !== start?.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = undefined;
    if (Math.abs(dx) < THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return;
    onSwipe(dx < 0 ? "next" : "prev");
  });

  // The browser cancels the pointer when it takes over the gesture, e.g. to scroll the page vertically.
  element.addEventListener("pointercancel", () => {
    start = undefined;
  });
}
