import { useEffect, type RefObject } from 'react';
import { modelFrame } from './practice-picture.tsx';
import { swingTowards, type Swing } from './spring.ts';

// A sheet stacks these from closed to open.
const frames = 16;

// Six large sheets take 108 MB once decoded. Models are smaller on a phone, and its sheets take 45 MB.
const phone = '(max-width: 767px)';
const calm = '(prefers-reduced-motion: reduce)';
function motionAllowed() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !matchMedia(calm).matches && !connection?.saveData;
}

/** Plays a sheet of frames on a canvas. Until it draws, the still image under the canvas stays in view. */
function sheetPlayer(canvas: HTMLCanvasElement, pen: CanvasRenderingContext2D, sheet: HTMLImageElement) {
  const { width, height } = modelFrame;
  let swing: Swing = { at: 0, speed: 0 }, goal = 0, last = 0, request = 0;
  function draw() {
    const frame = Math.round(Math.min(1, Math.max(0, swing.at)) * (frames - 1));
    pen.clearRect(0, 0, width, height);
    const size = sheet.naturalHeight / frames;
    pen.drawImage(sheet, 0, frame * size, sheet.naturalWidth, size, 0, 0, width, height);
    canvas.parentElement!.dataset.playing = '';
  }
  function step(now: number) {
    swing = swingTowards(swing, goal, (now - last) / 1000);
    last = now;
    draw();
    const settled = swing.at === goal && !swing.speed;
    request = settled ? 0 : requestAnimationFrame(step);
    // The still is the closed frame at its sharpest.
    if (settled && !goal) delete canvas.parentElement!.dataset.playing;
  }
  return {
    showOpen() { swing = { at: 1, speed: 0 }; goal = 1; draw(); },
    moveTo(next: number) {
      goal = next;
      if (request || swing.at === goal) return;
      last = performance.now();
      request = requestAnimationFrame(step);
    },
    showStill() {
      cancelAnimationFrame(request);
      request = 0;
      swing = { at: 0, speed: 0 };
      delete canvas.parentElement!.dataset.playing;
    },
  };
}

/**
 * Opens a direction's model while the reader points at the link or list item it stands in, reaches it with the keyboard or presses it.
 * The frames load only near the model and only when motion is welcome. Without them the still image remains.
 */
export function useOpeningModel(canvas: RefObject<HTMLCanvasElement | null>, source: string) {
  useEffect(() => {
    const surface = canvas.current, target = surface?.closest('a, li'), pen = surface?.getContext('2d');
    if (!target || !surface || !pen || !('IntersectionObserver' in window)) return;
    const sheet = new Image(), events = new AbortController(), { signal } = events;
    const player = sheetPlayer(surface, pen, sheet);
    let ready = false, wanted = false, pointed = false, seen = false, settling: number | undefined;

    const keyboardIsHere = () => target.matches(':focus-visible, :has(:focus-visible)');
    const moveTo = (open: boolean) => {
      wanted = open;
      if (ready && motionAllowed()) player.moveTo(open ? 1 : 0);
    };
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !motionAllowed()) return;
      near.disconnect();
      sheet.src = matchMedia(phone).matches ? source.replace('.webp', '-phone.webp') : source;
      sheet.decode().then(() => {
        if (signal.aborted || !motionAllowed()) return;
        ready = true;
        // Only a model the reader has not seen yet may start open. It settles closed when it arrives.
        if (!seen) player.showOpen();
        else if (wanted) player.moveTo(1);
      }).catch(() => { /* The still image says the same thing. */ });
    }, { rootMargin: '300px 0px' });
    const arrival = new IntersectionObserver(([entry]) => {
      seen ||= entry.isIntersecting;
      if (entry.intersectionRatio < 0.55) return;
      arrival.disconnect();
      settling = window.setTimeout(() => { if (!wanted) moveTo(false); }, 420);
    }, { threshold: [0, 0.55] });
    near.observe(surface); // Where the picture is hidden, nothing loads.
    arrival.observe(surface);

    const on = (type: string, act: (mouse: boolean) => void) =>
      target.addEventListener(type, event => act((event as PointerEvent).pointerType === 'mouse'), { signal });
    on('pointerenter', mouse => { if (mouse) moveTo(pointed = true); });
    on('pointerdown', mouse => { if (!mouse) moveTo(true); });
    on('pointerleave', () => { pointed = false; moveTo(keyboardIsHere()); });
    on('focusin', () => { if (keyboardIsHere()) moveTo(true); });
    on('focusout', () => moveTo(pointed));
    matchMedia(calm).addEventListener('change', event => { if (event.matches) player.showStill(); }, { signal });
    return () => {
      events.abort();
      near.disconnect();
      arrival.disconnect();
      window.clearTimeout(settling);
      player.showStill();
    };
  }, [canvas, source]);
}
