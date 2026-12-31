'use client';

import type { PointerEvent } from 'react';
import type { CatalogueId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { coverPassage } from './cover-passage.tsx';

// Measure the stationary wrapper. Measuring the rotating image would feed its
// changing bounding box back into the next pointer event.
export function TiltingCover({ book, locale }: { book: CatalogueId; locale: Locale }) {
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
  return <div className="tilting-cover" style={coverPassage(book)} aria-hidden="true" onPointerMove={follow} onPointerDown={follow}
    onPointerLeave={reset} onPointerCancel={reset} onPointerUp={event => {
      if (event.pointerType !== 'mouse') reset(event);
    }}>
    <div>
      <ReaderBookCover book={book} locale={locale} eager />
    </div>
  </div>;
}
