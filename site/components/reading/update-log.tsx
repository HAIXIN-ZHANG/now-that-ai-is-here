import Link from 'next/link';
import type { ReaderScope } from '../../config/reader-scope.ts';
import { publishedLog } from '../../content/published-log.ts';
import { updateLog } from '../../styled-system/recipes/update-log.js';

export function UpdateLog({ bookId, locale }: ReaderScope) {
  const { days, title, sha256 } = publishedLog({ bookId, locale });
  const zh = locale === 'zh';
  const book = { work: zh ? '第一册' : 'Volume I', life: zh ? '第二册' : 'Volume II', guide: '制作指南' };
  const unit = bookId === 'life' ? (zh ? '篇' : 'Essay') : (zh ? '章' : 'Chapter');
  const format = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
  return <article className={updateLog()} data-source-sha256={sha256}>
    <p>{book[bookId]}</p>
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
