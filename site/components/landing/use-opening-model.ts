import { useEffect, type RefObject } from 'react';
import { swingTowards, type Swing } from './spring.ts';

/** A model in the pixels of its still and its large sheet. A sheet stacks 16 frames, from closed to open. */
export const modelFrame = { width: 560, height: 504 } as const;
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
 * Opens a direction's model while the reader points at it, reaches it with the keyboard or presses it.
 * The frames load only near the model and only when motion is welcome. Without them the still image remains.
 */
export function useOpeningModel(link: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>, source: string) {
  useEffect(() => {
    const target = link.current, surface = canvas.current, pen = surface?.getContext('2d');
    if (!target || !surface || !pen || !('IntersectionObserver' in window)) return;
    const sheet = new Image(), events = new AbortController(), { signal } = events;
    const player = sheetPlayer(surface, pen, sheet);
    let ready = false, wanted = false, pointed = false, seen = false, settling: number | undefined;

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
    near.observe(target);
    arrival.observe(surface);

    target.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') moveTo(pointed = true); }, { signal });
    target.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') moveTo(true); }, { signal });
    target.addEventListener('pointerleave', () => { pointed = false; moveTo(target.matches(':focus-visible')); }, { signal });
    target.addEventListener('focus', () => { if (target.matches(':focus-visible')) moveTo(true); }, { signal });
    target.addEventListener('blur', () => moveTo(pointed), { signal });
    matchMedia(calm).addEventListener('change', event => { if (event.matches) player.showStill(); }, { signal });
    return () => {
      events.abort();
      near.disconnect();
      arrival.disconnect();
      window.clearTimeout(settling);
      player.showStill();
    };
  }, [link, canvas, source]);
}
