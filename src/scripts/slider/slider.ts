export type PauseReason = "hover" | "focus" | "hidden";

export type SliderOptions = {
  count: number;
  autoplay: boolean;
  interval?: number;
  onChange?: (index: number) => void;
  onPlayingChange?: (playing: boolean) => void;
};

export type Slider = {
  readonly index: number;
  readonly playing: boolean;
  next(): void;
  prev(): void;
  goTo(index: number): void;
  pause(reason: PauseReason): void;
  resume(reason: PauseReason): void;
};

export function createSlider({
  count,
  autoplay,
  interval = 3000,
  onChange,
  onPlayingChange,
}: SliderOptions): Slider {
  let index = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let remaining = interval;
  let startedAt = 0;
  const pauses = new Set<PauseReason>();

  const playing = () => autoplay && pauses.size === 0;

  function start() {
    clearTimeout(timer);
    if (!playing()) return;
    startedAt = Date.now();
    timer = setTimeout(() => goTo(index + 1), remaining);
  }

  function goTo(target: number) {
    const wrapped = ((target % count) + count) % count;
    if (wrapped === index) return;
    index = wrapped;
    remaining = interval;
    start();
    onChange?.(index);
  }

  start();

  return {
    get index() {
      return index;
    },
    get playing() {
      return playing();
    },
    next: () => goTo(index + 1),
    prev: () => goTo(index - 1),
    goTo,
    pause(reason) {
      const wasPlaying = playing();
      pauses.add(reason);
      if (!wasPlaying) return;
      clearTimeout(timer);
      remaining -= Date.now() - startedAt;
      onPlayingChange?.(false);
    },
    resume(reason) {
      if (!pauses.delete(reason) || !playing()) return;
      start();
      onPlayingChange?.(true);
    },
  };
}
