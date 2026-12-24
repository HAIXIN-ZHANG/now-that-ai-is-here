/** Closes a <details> menu when the reader presses elsewhere or opens a popover. Returns the cleanup. */
export function dismissDetails(menu: HTMLDetailsElement) {
  function outside(event: PointerEvent) {
    if (!menu.open || !(event.target instanceof Element) || menu.contains(event.target)) return;
    // Leave focus to the pressed control. Otherwise it would fall back to the page.
    const needsReturn = menu.contains(document.activeElement) &&
      !event.target.closest('a, button, input, select, textarea, summary, [tabindex]');
    menu.open = false;
    if (needsReturn) menu.querySelector('summary')?.focus({ preventScroll: true });
  }
  function overlay(event: Event) {
    if ((event as ToggleEvent).newState === 'open' && event.target instanceof Element &&
      menu.open && !menu.contains(event.target)) menu.open = false;
  }
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('beforetoggle', overlay, true);
  return () => {
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('beforetoggle', overlay, true);
  };
}
