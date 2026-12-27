// WebKit does not focus a tapped button, so focus moved into a panel afterwards
// matches :focus-visible and draws a keyboard ring. Record how the reader last
// acted. The styles hide the ring after a pointer; focus itself is unchanged.
// A link opens a new page, which may move focus to the reader's place. The tab
// remembers a key press, so only a page opened from the keyboard starts with a ring.
const slot = 'vctw.keyboard';

// Serialized into the page head, so it can use nothing from outside itself.
function watchPointerFocus(key: string) {
  const root = document.documentElement;
  try {
    if (!sessionStorage.getItem(key)) root.dataset.pointer = '';
  } catch { /* Without storage, a new page shows the ring. */ }
  addEventListener('pointerdown', () => {
    root.dataset.pointer = '';
    try { sessionStorage.removeItem(key); } catch { /* Optional storage. */ }
  }, true);
  addEventListener('keydown', event => {
    const target = event.target as HTMLElement;
    if (/^(Shift|Control|Alt|Meta)$/.test(event.key)) return;
    // Typing in a field, including on a phone's own keyboard, is not navigation.
    if (/^(INPUT|TEXTAREA)$/.test(target.tagName) && !/^(Tab|Arrow|Escape|Page)/.test(event.key)) return;
    delete root.dataset.pointer;
    try { sessionStorage.setItem(key, '1'); } catch { /* Optional storage. */ }
  }, true);
}

export function getPointerFocus() {
  return `(${watchPointerFocus.toString()})(${JSON.stringify(slot)});`;
}
