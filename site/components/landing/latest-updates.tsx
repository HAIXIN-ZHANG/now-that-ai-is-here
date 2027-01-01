import Link from 'next/link';
import { updatesName, updatesPath } from '../../config/updates-address.ts';
import { byDay, homeUpdates } from '../../content/all-updates.ts';
import { shortMonth } from '../updates/update-text.tsx';
import { TextLink } from '../ui/text-link.tsx';

/** The newest rows of the table of all updates, day by day, and the way to the rest. Each says where it is and, for a checklist, what happened. */
export function LatestUpdates() {
  return <>
    <ol className="landing-updates">{byDay(homeUpdates('en')).map(({ date, rows }) => <li key={date} data-arrive="">
      {/* Read out as a date. The styles put the day on top. */}
      <time dateTime={date}><b>{Number(date.slice(8))}</b> <span>{shortMonth(date, 'en')}</span></time>
      <ul>{rows.map(row => <li key={row.href}><Link prefetch={false} href={row.href}>
        <div>
          <h3 data-reading-font={row.readingFont}>{row.name}</h3>
          <small>{[...row.place, ...row.section === 'practice' && row.kind ? [row.kind] : []].join(' · ')}</small>
        </div>
        <svg className="landing-arrow" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link></li>)}</ul>
    </li>)}</ol>
    <div className="landing-actions"><TextLink href={updatesPath('en')}>{updatesName.en} <span aria-hidden="true">›</span></TextLink></div>
  </>;
}
