/** Copies text and reports whether it worked. Call it from a click or key press. */
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* Try the older way below. */ }
  return copyWithSelection(text);
}

// Some in-app browsers block the Clipboard API but still copy a selected field.
function copyWithSelection(text: string): boolean {
  const focused = document.activeElement;
  const selection = document.getSelection();
  const ranges = Array.from({ length: selection?.rangeCount ?? 0 }, (_, index) => selection!.getRangeAt(index));
  const field = document.createElement('textarea');
  field.value = text;
  // Read-only keeps the phone keyboard closed.
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  // A modal dialog makes everything outside it inert, so the field has to go inside.
  const dialog = focused?.closest('dialog[open]') ?? [...document.querySelectorAll('dialog[open]')].at(-1);
  (dialog ?? document.body).append(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    // Give back the reader's selection and focus. The passage menu closes when its selection goes.
    if (ranges.length) {
      selection!.removeAllRanges();
      ranges.forEach(range => selection!.addRange(range));
    }
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  }
}
