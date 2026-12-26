'use client';

import Link from 'next/link';
import type { PracticePlace } from '../../content/practice.ts';
import { useResume } from '../practice/practice-controls.tsx';
import { PrimaryLink } from '../ui/primary-link.tsx';
import { useSteadyLink } from '../ui/use-steady-link.ts';

const id = 'practice-next';

/** Under the six directions: how it works for a newcomer, or the topic a returning reader goes on with. */
export function PracticeNextStep({ places, guide }: { places: readonly PracticePlace[]; guide: string }) {
  const { last, next: place } = useResume(places);
  const { href, label } = useSteadyLink(id, place ? { href: place.href, label: '接着来' } : { href: guide, label: '先看怎么用' });
  return <>
    {place && <p className="landing-place">
      <small>{place === last ? '上次做到' : '接下来'} · {place.place}</small><strong>{place.title}</strong>
    </p>}
    <div className="landing-actions">
      <PrimaryLink id={id} href={href} label={href === place?.href ? label + ' · ' + place.title : undefined}>{label}</PrimaryLink>
      <Link prefetch={false} className="landing-more" href="/zh/practice/">所有清单 <span aria-hidden="true">›</span></Link>
    </div>
  </>;
}
