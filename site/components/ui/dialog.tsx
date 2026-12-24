import type { ComponentPropsWithRef } from 'react';

type DialogProps = ComponentPropsWithRef<'dialog'> & {
  // For a dialog that animates out. It then answers Escape and outside clicks, and must call close() itself.
  onDismiss?: () => void;
  // False where a drag can end outside, so that letting go does not close the dialog.
  outsideCloses?: boolean;
};

/**
 * The native modal dialog, closed by Escape and, by default, a click outside its box.
 * Owners open it and choose where focus goes, because each one returns to a different place.
 */
export function Dialog({ onDismiss, outsideCloses = true, onClick, onCancel, ...props }: DialogProps) {
  return <dialog {...props}
    onCancel={event => {
      onCancel?.(event);
      if (onDismiss && !event.defaultPrevented) { event.preventDefault(); onDismiss(); }
    }}
    onClick={event => {
      if (event.target !== event.currentTarget) { onClick?.(event); return; }
      if (!outsideCloses) return;
      // A click on the backdrop and one on the dialog's own padding have the same target.
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) return;
      if (onDismiss) onDismiss();
      else event.currentTarget.close();
    }} />;
}
