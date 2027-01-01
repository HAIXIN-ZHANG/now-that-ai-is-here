'use client';

import { ButtonLink } from 'paperglass';
import { withBasePath } from '../../config/deployment.ts';
import type { Locale } from '../../config/i18n.ts';
import { RecoveredSectionLink } from '../reading/continue-reading.tsx';
import { PlaceNotices, usePlace, type ShelfItem } from '../reading/shelf-cards.tsx';
import { useHeldStart } from '../ui/use-held-start.ts';

/** The one way into a book: its opening, or the saved place. `quiet` is words alone, where three stand side by side. */
export function StartReading({ item, title, locale, quiet }: { item: ShelfItem; title: string; locale: Locale; quiet?: boolean }) {
  const { saved: place, fallback, action, start } = usePlace({ item, locale });
  const id = 'start-' + item.id;
  const held = useHeldStart(id, start, place);
  const saved = held ? null : place, label = held ? locale === 'zh' ? '开始阅读' : 'Start reading' : action;
  const link = {
    id, href: withBasePath(saved?.href ?? start, process.env.NEXT_PUBLIC_BASE_PATH), hrefLang: locale, onClick: saved?.onContinue, 'aria-label': label + ' · ' + title,
  };
  return <>
    <PlaceNotices locale={locale} saved={saved} fallback={held ? null : fallback} />
    <RecoveredSectionLink locale={locale} result={saved} />
    {quiet ? <a {...link} className="landing-primary home-start">{label}</a> : <ButtonLink {...link} size="lg" className="landing-primary">{label}</ButtonLink>}
  </>;
}
