'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { resumeCard } from '../../styled-system/recipes/resume-card.js';
import { followLight } from './follow-light.ts';

type Place = { action?: string; place: string; title: string; note?: string | null; picture?: ReactNode };

/** The words and arrow on a glass card. The caller supplies the link around them. */
export function PlaceCardBody({ action, place, title, note, picture }: Place) {
  return <>
    {picture && <span className="resume-picture" aria-hidden="true">{picture}</span>}
    <span className="resume-text">
      <span className="resume-place">{action && <><b>{action}</b> · </>}{place.replace(/第 (\d+) /g, '第\u00a0$1\u00a0')}</span>
      <strong>{title}</strong>
      {note && <span className="resume-note">{note}</span>}
    </span>
    <span className="resume-go" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </span>
  </>;
}

/** One place to go next. The whole card is the link. */
export function PlaceCard({ href, ...place }: Place & { href: string }) {
  return <Link prefetch={false} className={resumeCard()} href={href} onPointerMove={followLight}><PlaceCardBody {...place} /></Link>;
}
