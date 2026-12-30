import Link from 'next/link';
import type { Locale } from '../../config/i18n.ts';
import { sectionName } from '../../config/site-sections.ts';
import { shelfName } from '../../config/shelf-section.ts';
import { updatesName, updatesPath } from '../../config/updates-address.ts';
import { byDay, homeUpdates } from '../../content/all-updates.ts';
import { shortMonth } from '../updates/update-text.tsx';
import { TextLink } from '../ui/text-link.tsx';

/** Read out as a date. The styles put the day on top. */
function Day({ date, locale }: { date: string; locale: Locale }) {
  const day = Number(date.slice(8));
  return <time dateTime={date}>{locale === 'zh' ? <><span>{shortMonth(date, 'zh')}</span><b>{day}</b><span className="visually-hidden">日</span></>
    : <><b>{day}</b> <span>{shortMonth(date, 'en')}</span></>}</time>;
}

type Row = ReturnType<typeof homeUpdates>[number];

/** Where it is and, for a checklist, what happened. The English page has mostly books, so a row from elsewhere brings the name of its section. */
function placeOf({ section, place, kind }: Row, locale: Locale) {
  const name = locale === 'en' ? [] : [section === 'shelf' ? shelfName.zh : sectionName(section, 'zh')];
  return [...name, ...place, ...section === 'practice' && kind ? [kind] : []].join(' · ');
}

/** The newest rows of the table of all updates, day by day, and the way to the rest. */
export function LatestUpdates({ locale }: { locale: Locale }) {
  return <>
    <ol className="landing-updates">{byDay(homeUpdates(locale)).map(({ date, rows }) => <li key={date} data-arrive="">
      <Day date={date} locale={locale} />
      <ul>{rows.map(row => <li key={row.href}><Link prefetch={false} href={row.href}>
        <div>
          <h3 data-reading-font={row.readingFont}>{row.name}</h3>
          <small>{placeOf(row, locale)}</small>
          {/* A sentence the author wrote for this page. Quoted and counted changes stay in the table. */}
          {locale === 'zh' && !row.kind && row.detail && <p>{row.detail}</p>}
        </div>
        <svg className="landing-arrow" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link></li>)}</ul>
    </li>)}</ol>
    <div className="landing-actions"><TextLink className="landing-more" href={updatesPath(locale)}>{updatesName[locale]} <span aria-hidden="true">›</span></TextLink></div>
  </>;
}
