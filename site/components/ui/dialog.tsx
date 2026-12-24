'use client';

import { useRef, type ComponentPropsWithRef, type MouseEvent } from 'react';

type DialogProps = ComponentPropsWithRef<'dialog'> & {
  // For a dialog that animates out. It then answers Escape and outside clicks, and must call close() itself.
  onDismiss?: () => void;
  // False where a drag can end outside, so that letting go does not close the dialog.
  outsideCloses?: boolean;
};

// The backdrop and the dialog's own padding give events the same target, so compare with its box.
function inBox(event: MouseEvent<HTMLDialogElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
}

/**
 * The native modal dialog, closed by Escape and, by default, a click outside its box.
 * Owners open it and choose where focus goes, because each one returns to a different place.
 */
export function Dialog({ onDismiss, outsideCloses = true, onClick, onCancel, onPointerDown, onPointerCancel, onDragStart, ...props }: DialogProps) {
  // Selecting text can start inside and end outside. The browser still reports that as a click on the dialog.
  const pressedInside = useRef(false);
  return <dialog {...props}
    onCancel={event => {
      onCancel?.(event);
      if (onDismiss && !event.defaultPrevented) { event.preventDefault(); onDismiss(); }
    }}
    onPointerDown={event => { pressedInside.current = inBox(event); onPointerDown?.(event); }}
    onPointerCancel={event => { pressedInside.current = false; onPointerCancel?.(event); }}
    // Dragging a link never becomes a click, and WebKit sends no pointer event when it ends.
    onDragStart={event => { pressedInside.current = false; onDragStart?.(event); }}
    onClick={event => {
      const startedInside = pressedInside.current;
      pressedInside.current = false;
      if (event.target !== event.currentTarget) { onClick?.(event); return; }
      if (!outsideCloses || startedInside || inBox(event)) return;
      if (onDismiss) onDismiss();
      else event.currentTarget.close();
    }} />;
}
