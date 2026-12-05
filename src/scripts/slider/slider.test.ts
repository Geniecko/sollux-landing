import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createSlider } from "./slider";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test("next moves to the following Slide and wraps from the last to the first", () => {
  const slider = createSlider({ count: 3, autoplay: false });

  slider.next();
  expect(slider.index).toBe(1);
  slider.next();
  slider.next();
  expect(slider.index).toBe(0);
});

test("prev moves to the preceding Slide and wraps from the first to the last", () => {
  const slider = createSlider({ count: 3, autoplay: false });

  slider.prev();
  expect(slider.index).toBe(2);
  slider.prev();
  expect(slider.index).toBe(1);
});

test("goTo shows the given Slide, wrapping indexes outside the range", () => {
  const slider = createSlider({ count: 3, autoplay: false });

  slider.goTo(2);
  expect(slider.index).toBe(2);
  slider.goTo(3);
  expect(slider.index).toBe(0);
  slider.goTo(-1);
  expect(slider.index).toBe(2);
});

test("every Slide change is reported, and going to the current Slide is not a change", () => {
  const changes: number[] = [];
  const slider = createSlider({
    count: 3,
    autoplay: false,
    onChange: (index) => changes.push(index),
  });

  slider.next();
  slider.prev();
  slider.goTo(2);
  slider.goTo(2);

  expect(changes).toEqual([1, 0, 2]);
});

test("autoplay advances one Slide every 3 s and loops", () => {
  const slider = createSlider({ count: 2, autoplay: true });

  vi.advanceTimersByTime(2999);
  expect(slider.index).toBe(0);
  vi.advanceTimersByTime(1);
  expect(slider.index).toBe(1);
  vi.advanceTimersByTime(3000);
  expect(slider.index).toBe(0);
});

test("changing the Slide by hand restarts the 3 s countdown", () => {
  const slider = createSlider({ count: 3, autoplay: true });

  vi.advanceTimersByTime(2000);
  slider.goTo(2);
  vi.advanceTimersByTime(2999);
  expect(slider.index).toBe(2);
  vi.advanceTimersByTime(1);
  expect(slider.index).toBe(0);
});

test("without autoplay the Slide changes only by hand", () => {
  const slider = createSlider({ count: 2, autoplay: false });

  vi.advanceTimersByTime(30_000);
  expect(slider.index).toBe(0);
});

test("a pause stops the countdown and resuming finishes the time left", () => {
  const slider = createSlider({ count: 2, autoplay: true });

  vi.advanceTimersByTime(1000);
  slider.pause("press");
  vi.advanceTimersByTime(10_000);
  expect(slider.index).toBe(0);

  slider.resume("press");
  vi.advanceTimersByTime(1999);
  expect(slider.index).toBe(0);
  vi.advanceTimersByTime(1);
  expect(slider.index).toBe(1);
});

test("autoplay comes back only once every reason to pause is gone", () => {
  const slider = createSlider({ count: 2, autoplay: true });

  slider.pause("press");
  slider.pause("hidden");
  slider.resume("press");
  vi.advanceTimersByTime(10_000);
  expect(slider.index).toBe(0);

  slider.resume("hidden");
  vi.advanceTimersByTime(3000);
  expect(slider.index).toBe(1);
});

test("a Slide changed during a pause gets the full 3 s after resuming", () => {
  const slider = createSlider({ count: 3, autoplay: true });

  vi.advanceTimersByTime(2500);
  slider.pause("hidden");
  slider.next();
  slider.resume("hidden");
  vi.advanceTimersByTime(2999);
  expect(slider.index).toBe(1);
  vi.advanceTimersByTime(1);
  expect(slider.index).toBe(2);
});

test("the Slider reports when autoplay stops and starts, once per transition", () => {
  const states: boolean[] = [];
  const slider = createSlider({
    count: 2,
    autoplay: true,
    onPlayingChange: (playing) => states.push(playing),
  });

  expect(slider.playing).toBe(true);
  slider.pause("press");
  slider.pause("hidden");
  slider.resume("press");
  expect(slider.playing).toBe(false);
  slider.resume("hidden");

  expect(slider.playing).toBe(true);
  expect(states).toEqual([false, true]);
});

test("without autoplay the Slider never plays", () => {
  const states: boolean[] = [];
  const slider = createSlider({
    count: 2,
    autoplay: false,
    onPlayingChange: (playing) => states.push(playing),
  });

  slider.pause("press");
  slider.resume("press");

  expect(slider.playing).toBe(false);
  expect(states).toEqual([]);
});
