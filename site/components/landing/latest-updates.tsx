import Link from 'next/link';
import { bookShortName } from '../../config/books.ts';
import { publishedLog } from '../../content/published-log.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';

/** The newest entry of each book's own log, newest first. There is no page that joins the three logs. */
export function LatestUpdates() {
  const logs = (['work', 'life', 'guide'] as const).map(bookId => {
    const { route, days } = publishedLog({ bookId, locale: 'zh' });
    if (!days.length) throw new Error('No published update for ' + bookId);
    return { bookId, route, name: bookShortName(bookId, 'zh'), date: days[0].date, update: days[0].updates[0] };
  });
  const rows = [...logs].sort((a, b) => Date.parse(b.update.changedAt) - Date.parse(a.update.changedAt));
  return <>
    <ol className="landing-updates">{rows.map(({ bookId, name, date, update }) => {
      const [, month, day] = date.split('-').map(Number);
      return <li key={bookId} data-arrive=""><Link prefetch={false} href={update.href}>
        {/* Read out as a date. The styles put the day on top. */}
        <time dateTime={date}><span>{month} 月</span><b>{day}</b><span className="visually-hidden">日</span></time>
        <ReaderBookCover book={bookId} locale="zh" />
        <div>
          <small>{name}{update.number && ` · 第 ${update.number} ${bookId === 'life' ? '篇' : '章'}`}</small>
          <h3>{update.title}</h3>
          <p>{update.sentence}</p>
        </div>
        <span className="landing-arrow" aria-hidden="true">→</span>
      </Link></li>;
    })}</ol>
    <div className="landing-actions" data-links="logs">{logs.map(({ bookId, route, name }) =>
      <Link key={bookId} prefetch={false} className="landing-more" href={route}>{name}更新</Link>)}</div>
  </>;
}
