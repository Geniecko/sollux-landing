// @vitest-environment happy-dom
import type { DetachedWindowAPI } from "happy-dom";
import { beforeEach, expect, test } from "vitest";
import { initMobileMenu } from "./mobile-menu";

declare const happyDOM: DetachedWindowAPI;

let toggle: HTMLButtonElement;
let dialog: HTMLDialogElement;

beforeEach(() => {
  document.body.innerHTML = `
    <button type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <dialog id="menu">
      <button type="button" data-menu-close>Zamknij</button>
      <a href="#">Lampy</a>
      <input type="search" />
    </dialog>
  `;
  toggle = document.querySelector("button")!;
  dialog = document.querySelector("dialog")!;
  initMobileMenu(toggle, dialog, "(min-width: 80rem)");
});

test("the hamburger opens the panel and marks itself expanded", () => {
  toggle.click();

  expect(dialog.open).toBe(true);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
});

function expectClosedWithFocusOnToggle() {
  expect(dialog.open).toBe(false);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(toggle);
}

test("the close button closes the panel and returns focus to the hamburger", () => {
  toggle.click();
  dialog.querySelector<HTMLButtonElement>("[data-menu-close]")!.click();

  expectClosedWithFocusOnToggle();
});

test("the panel's close event, which Esc fires, resets the hamburger and focuses it", () => {
  toggle.click();
  dialog.querySelector("input")!.focus();
  // happy-dom has no native Esc handling for modal dialogs; the browser closes the dialog itself.
  dialog.close();

  expectClosedWithFocusOnToggle();
});

test("following a link closes the panel", () => {
  toggle.click();
  dialog.querySelector("a")!.click();

  expectClosedWithFocusOnToggle();
});

test("growing the window to the desktop layout closes the panel", () => {
  happyDOM.setViewport({ width: 1024 });
  toggle.click();
  happyDOM.setViewport({ width: 1280 });

  expect(dialog.open).toBe(false);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});
