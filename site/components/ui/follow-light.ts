import type { PointerEvent } from 'react';

/** Keeps the light on a glass card or a capsule button under the pointer. Touch never moves it. */
export function followLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch') return;
  const target = event.currentTarget, box = target.getBoundingClientRect();
  target.style.setProperty('--light-x', event.clientX - box.left + 'px');
  target.style.setProperty('--light-y', event.clientY - box.top + 'px');
}
