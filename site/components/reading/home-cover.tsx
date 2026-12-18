'use client';

import type { PointerEvent } from 'react';
import type { Locale } from '../../config/i18n.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';

// Measure the stationary wrapper. Measuring the rotating image would feed its
// changing bounding box back into the next pointer event.
export function HomeCover({ locale, compact }: { locale: Locale; compact: boolean }) {
  if (compact) return <ReaderBookCover book="work" locale={locale} className="v4-cover v4-cover-compact" eager />;
  function follow(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const surface = event.currentTarget;
    const box = surface.getBoundingClientRect();
    const clamp = (value: number) => Math.max(-1, Math.min(1, value * 2 - 1));
    const x = clamp((event.clientX - box.left) / box.width);
    const y = clamp((event.clientY - box.top) / box.height);
    surface.dataset.turning = 'true';
    surface.style.setProperty('--cover-yaw', x * 23 + 'deg');
    surface.style.setProperty('--cover-pitch', y * -13 + 'deg');
    surface.style.setProperty('--cover-glint', 50 + x * 45 + '%');
  }
  function reset(event: PointerEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.turning;
  }
  return <div className="v4-home-cover" aria-hidden="true" onPointerMove={follow} onPointerDown={follow}
    onPointerLeave={reset} onPointerCancel={reset} onPointerUp={event => {
      if (event.pointerType !== 'mouse') reset(event);
    }}>
    <div className="v4-cover-plane">
      <ReaderBookCover book="work" locale={locale} className="v4-cover" eager />
    </div>
  </div>;
}
