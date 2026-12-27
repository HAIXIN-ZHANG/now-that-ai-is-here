'use client';

import Link from 'next/link';
import type { PracticePlace } from '../../content/practice.ts';
import { useResume } from '../practice/practice-controls.tsx';
import { PrimaryLink } from '../ui/primary-link.tsx';
import { useHeldStart } from '../ui/use-held-start.ts';

const id = 'practice-next';

/** Under the six directions: how it works for a newcomer, or the topic a returning reader goes on with. */
export function PracticeNextStep({ places, guide }: { places: readonly PracticePlace[]; guide: string }) {
  const { last, next } = useResume(places);
  const place = useHeldStart(id, guide, next) ? undefined : next;
  return <>
    {place && <p className="landing-place">
      <small>{place === last ? '上次做到' : '接下来'} · {place.place}</small><strong>{place.title}</strong>
    </p>}
    <div className="landing-actions">
      <PrimaryLink id={id} href={place?.href ?? guide} label={place && '接着来 · ' + place.title}>{place ? '接着来' : '先看怎么用'}</PrimaryLink>
      <Link prefetch={false} className="landing-more" href="/zh/practice/">所有清单 <span aria-hidden="true">›</span></Link>
    </div>
  </>;
}
