import Link from 'next/link';
import type { Locale } from '../../config/i18n.ts';
import { bookLogs, homeUpdates } from '../../content/home-updates.ts';
import { rowEdition } from '../../content/shelf-list.ts';
import { PracticePicture } from '../practice/practice-picture.tsx';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { BookCover } from '../shelf/book-cover.tsx';
import { coverTitles } from '../shelf/cover-titles.ts';

type Picture = ReturnType<typeof homeUpdates>[number]['picture'];

function UpdatePicture({ picture, locale }: { picture: Picture; locale: Locale }) {
  if ('book' in picture) return <ReaderBookCover book={picture.book} locale={locale} />;
  if ('model' in picture) return <PracticePicture model={picture.model} />;
  const { id } = picture.shelf, { author, cover, language } = rowEdition(picture.shelf, locale);
  return <BookCover book={{ id, author, cover }} title={coverTitles([picture.shelf])[id][language] ?? null} />;
}

/** Read out as a date. The styles put the day on top. */
function Day({ date, locale }: { date: string; locale: Locale }) {
  const [, month, day] = date.split('-').map(Number);
  return <time dateTime={date}>{locale === 'zh' ? <><span>{month} 月</span><b>{day}</b><span className="visually-hidden">日</span></>
    : <><b>{day}</b> <span>{new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(Date.parse(date))}</span></>}</time>;
}

/** The newest change in each section, and the way to each book's own log. */
export function LatestUpdates({ locale }: { locale: Locale }) {
  return <>
    <ol className="landing-updates">{homeUpdates(locale).map(({ date, href, place, title, note, picture, readingFont }) =>
      <li key={href} data-arrive=""><Link prefetch={false} href={href}>
        <Day date={date} locale={locale} />
        <span className="landing-update-picture" aria-hidden="true"><UpdatePicture picture={picture} locale={locale} /></span>
        <div>
          <small>{place}</small>
          <h3 data-reading-font={readingFont}>{title}</h3>
          {note && <p>{note}</p>}
        </div>
        <svg className="landing-arrow" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link></li>)}</ol>
    <div className="landing-actions" data-links="logs">{bookLogs(locale).map(({ id, route, name }) =>
      <Link key={id} prefetch={false} className="landing-more" href={route}>{locale === 'zh' ? name + '更新' : name + ' updates'}</Link>)}</div>
  </>;
}
