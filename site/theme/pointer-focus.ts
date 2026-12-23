// WebKit does not focus a tapped button, so focus moved into a panel afterwards
// matches :focus-visible and draws a keyboard ring. Record how the reader last
// acted. The styles hide the ring after a pointer; focus itself is unchanged.
function watchPointerFocus() {
  const root = document.documentElement;
  addEventListener('pointerdown', () => { root.dataset.pointer = ''; }, true);
  addEventListener('keydown', event => {
    const target = event.target as HTMLElement;
    if (/^(Shift|Control|Alt|Meta)$/.test(event.key)) return;
    // Typing in a field, including on a phone's own keyboard, is not navigation.
    if (/^(INPUT|TEXTAREA)$/.test(target.tagName) && !/^(Tab|Arrow|Escape|Page)/.test(event.key)) return;
    delete root.dataset.pointer;
  }, true);
}

export function getPointerFocus() {
  return `(${watchPointerFocus.toString()})();`;
}
