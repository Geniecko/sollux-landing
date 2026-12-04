export function initMobileMenu(
  toggle: HTMLButtonElement,
  dialog: HTMLDialogElement,
  desktopQuery: string,
): void {
  toggle.addEventListener("click", () => {
    dialog.showModal();
    toggle.setAttribute("aria-expanded", "true");
  });

  dialog.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("a[href], [data-menu-close]")) dialog.close();
  });

  matchMedia(desktopQuery).addEventListener("change", (event) => {
    if (event.matches) dialog.close();
  });

  dialog.addEventListener("close", () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  });
}
