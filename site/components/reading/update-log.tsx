import Link from 'next/link';
import { bookShortName, type CatalogueId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { updatesName, updatesPath } from '../../config/updates-address.ts';
import { publishedLog } from '../../content/published-log.ts';
import { updateLog } from '../../styled-system/recipes/update-log.js';
import { BackLink } from '../ui/back-link.tsx';

export function UpdateLog({ bookId, locale }: { bookId: CatalogueId; locale: Locale }) {
  const { days, title, sha256 } = publishedLog({ bookId, locale });
  const zh = locale === 'zh';
  const unit = bookId === 'life' ? (zh ? '篇' : 'Essay') : (zh ? '章' : 'Chapter');
  const format = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
  return <article className={updateLog()} data-source-sha256={sha256}>
    <BackLink href={updatesPath(locale)}>{updatesName[locale]}</BackLink>
    <p>{bookShortName(bookId, locale)}</p>
    <h1>{title}</h1>
    {!days.length && <p className="update-empty">{zh ? '还没有更新' : 'No updates yet'}</p>}
    {days.map(({ date, updates }) => {
      const [y, m, d] = date.split('-');
      return <section key={date}>
        <h2><time dateTime={date}>{zh ? y + ' 年 ' + Number(m) + ' 月 ' + Number(d) + ' 日' : format.format(Date.parse(date))}</time></h2>
        {updates.map(({ href, title, number, sentence }, i) => <div key={i}>
          <h3><Link href={href}>{number !== null && (zh ? '第 ' + number + ' ' + unit + ' · ' : unit + ' ' + number + ' · ')}{title}</Link></h3>
          <p>{sentence}</p>
        </div>)}
      </section>;
    })}
  </article>;
}
