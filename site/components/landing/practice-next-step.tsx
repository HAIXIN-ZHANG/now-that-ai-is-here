'use client';

import { practiceWords, type PracticeLocale } from '../../config/practice-words.ts';
import type { PracticePlace } from '../../content/practice.ts';
import { useResume } from '../practice/practice-controls.tsx';
import { PrimaryLink } from '../ui/primary-link.tsx';
import { useHeldStart } from '../ui/use-held-start.ts';
import { TextLink } from '../ui/text-link.tsx';

const id = 'practice-next';

/** Under the six directions: how it works for a newcomer, or the topic a returning reader goes on with. */
export function PracticeNextStep({ places, guide, locale = 'zh' }: { locale?: PracticeLocale; places: readonly PracticePlace[]; guide: string }) {
  const words = practiceWords[locale].home;
  const { last, next } = useResume(places);
  const place = useHeldStart(id, guide, next) ? undefined : next;
  return <>
    {place && <p className="landing-place">
      <small>{place === last ? words.last(place.place) : words.next(place.place)}</small><strong>{place.title}</strong>
    </p>}
    <div className="landing-actions">
      <PrimaryLink opening id={id} href={place?.href ?? guide} label={place && words.resumeTopic(place.title)}>{place ? (locale === 'zh' ? '接着来' : 'Carry on') : words.guide}</PrimaryLink>
      <TextLink className="landing-more" href={locale === 'zh' ? '/zh/practice/' : '/practice/'}>{words.all} <span aria-hidden="true">›</span></TextLink>
    </div>
  </>;
}
