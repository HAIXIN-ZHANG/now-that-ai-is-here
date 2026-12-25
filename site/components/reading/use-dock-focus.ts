import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type RefObject } from 'react';
import { readMobile } from './use-reader-media.ts';

export type ContentsMode = 'wide' | 'sheet' | 'native';
type ElementRef = RefObject<HTMLElement | null>;

// After a touch closes a sheet, its opener must not keep a keyboard focus ring.
export function useTouchReturnFocus(dockShell: ElementRef, phone: boolean) {
  useEffect(() => {
    const shell = dockShell.current;
    if (!phone || !shell) return;
    let touched: HTMLDialogElement | null = null;
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      touched = null;
    }
    function pointer(event: PointerEvent) {
      reset();
      if (event.pointerType === 'touch' && event.target instanceof Element) {
        touched = event.target.closest<HTMLDialogElement>('dialog[open]');
      }
    }
    function close(event: Event) {
      const panel = touched;
      if (!panel || event.target !== panel) return;
      touched = null;
      // WebKit can give a touch-restored opener a keyboard ring. Both native
      // close and the later React close handler may focus it. Wait for both.
      frame = requestAnimationFrame(() => {
        const active = document.activeElement;
        if (!panel.open && active instanceof HTMLElement && active.getAttribute('aria-controls') === panel.id) active.blur();
      });
    }
    shell.addEventListener('pointerdown', pointer, true);
    shell.addEventListener('keydown', reset, true);
    shell.addEventListener('close', close, true);
    return () => {
      reset();
      shell.removeEventListener('pointerdown', pointer, true);
      shell.removeEventListener('keydown', reset, true);
      shell.removeEventListener('close', close, true);
    };
  }, [dockShell, phone]);
}

function leftControl(event: FocusEvent<HTMLElement>) {
  return Boolean(event.relatedTarget && event.relatedTarget !== document.body && !event.currentTarget.contains(event.relatedTarget));
}

// The contents and settings controls change form with the screen width. This keeps keyboard
// focus on whichever form replaces the one the reader was using.
export function useDockFocus({ contentsControl, settingsControl, mobile, wide }: {
  contentsControl: ElementRef; settingsControl: ElementRef; mobile: boolean; wide: boolean;
}) {
  const hadContentsFocus = useRef(false);
  const hadSettingsFocus = useRef(false);
  const [keepNativeContents, setKeepNativeContents] = useState(false);
  const contentsMode: ContentsMode = wide ? 'wide' : mobile && !keepNativeContents ? 'sheet' : 'native';

  useLayoutEffect(() => {
    // Preserve a disclosure the reader opened using native HTML while scripts loaded.
    const details = contentsControl.current?.querySelector('details');
    hadContentsFocus.current = contentsControl.current?.contains(document.activeElement) ?? false;
    if (readMobile() && (details?.open || hadContentsFocus.current)) setKeepNativeContents(true);
    function releaseContentsFocus(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!contentsControl.current?.contains(event.target)) {
        hadContentsFocus.current = false;
        setKeepNativeContents(false);
      }
      if (!settingsControl.current?.contains(event.target)) hadSettingsFocus.current = false;
    }
    document.addEventListener('pointerdown', releaseContentsFocus, { capture: true, passive: true });
    return () => document.removeEventListener('pointerdown', releaseContentsFocus, true);
  }, [contentsControl, settingsControl]);

  useLayoutEffect(() => {
    const control = contentsControl.current;
    if (control && hadContentsFocus.current && document.activeElement === document.body) {
      control.querySelector<HTMLElement>('.reader-dock-action')?.focus({ preventScroll: true });
    }
  }, [contentsControl, contentsMode]);

  useLayoutEffect(() => {
    if (hadSettingsFocus.current && document.activeElement === document.body) {
      settingsControl.current?.querySelector<HTMLElement>('.reader-dock-action')?.focus({ preventScroll: true });
    }
  }, [mobile, settingsControl]);

  return {
    contentsMode,
    contentsFocus: {
      onFocusCapture: () => { hadContentsFocus.current = true; },
      onBlurCapture: (event: FocusEvent<HTMLElement>) => {
        if (!leftControl(event)) return;
        hadContentsFocus.current = false;
        setKeepNativeContents(false);
      },
    },
    settingsFocus: {
      onFocusCapture: () => { hadSettingsFocus.current = true; },
      onBlurCapture: (event: FocusEvent<HTMLElement>) => { if (leftControl(event)) hadSettingsFocus.current = false; },
    },
  };
}
