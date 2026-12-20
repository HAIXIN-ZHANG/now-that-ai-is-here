'use client';

import { useState, useSyncExternalStore } from 'react';
import { readingStore } from '../../reading-progress/store.ts';
import Link from 'next/link';
import { bookCatalog, readingRoot, type BookId } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { RecoveredSectionLink, useLastPosition } from './continue-reading.tsx';

export type ShelfItem = { id: BookId; home: string | null; chapters: ReadingLocator[]; outline?: { label: string; title: string; href: string; draft?: true }[] };
type Props = { item: ShelfItem; locale: Locale };
const local = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);

function shelfScope(id: BookId, locale: Locale, available: boolean) {
  const zh = locale === 'zh';
  if (id === 'life') return bookCatalog.life.editions[locale].status + (zh ? ' · 试读版' : ' · Beta');
  if (id === 'work') return zh ? '中英文全本' : 'Chinese and English';
  return available ? bookCatalog.guide.editions.zh.status : zh ? '写作中' : 'In progress · No English edition';
}

function usePlace({ item, locale }: Props) {
  const zh = locale === 'zh';
  const saved = useLastPosition(locale, zh ? item.chapters : [], zh ? [] : item.chapters, [], item.id);
  const label = placeLabel(item, locale, saved?.chapter);
  const last = (zh ? '上次读到 · ' : 'Last read · ') + label;
  const copy = getMessages(locale).continueReading;
  const start = item.chapters[0].href;
  // Compare the full destination. A section in the preface is distinct from its start.
  const resume = saved?.href === start ? null : saved;
  const action = saved?.stale ? copy.restart : saved ? zh ? '继续阅读' : 'Continue' : zh ? '开始阅读' : 'Start reading';
  const startLabel = resume ? zh ? '从头读' : 'Start again' : action;
  return { saved, last, fallback: saved?.stale ? copy.fallback : null, action, start, resume, startLabel };
}

function placeLabel(item: ShelfItem, locale: Locale, chapter?: ReadingLocator) {
  const zh = locale === 'zh';
  const number = chapter && item.chapters.indexOf(chapter);
  return number && number !== item.chapters.length - 1
    ? zh ? '第 ' + number + (item.id === 'life' ? ' 篇' : ' 章')
      : (item.id === 'life' ? 'Essay ' : 'Chapter ') + number
    : number ? (zh ? '尾声' : item.id === 'work' ? 'Closing' : 'Afterword') : (zh ? '序' : 'Preface');
}

export function BookEntry({ item, locale, quote }: Props & { quote: string }) {
  const { saved, last, fallback, action, start, resume, startLabel } = usePlace({ item, locale });
  const zh = locale === 'zh';
  const title = bookCatalog[item.id].editions[locale].title;
  return <header className="entry-hero" data-resume={!!saved}>
    <div className="entry-cover"><ReaderBookCover book={item.id} locale={locale} eager alt={title} /></div>
    <div className="entry-intro">
      <small>{item.id === 'guide' ? '制作指南 · 中文' : zh ? '第二册 · 十辑' : 'Volume II · Ten parts'}</small>
      <h1>{item.id === 'life' && zh ? title.split(/(?<=，)/).map(part => <span key={part}>{part}</span>) : title}</h1>
    </div>
    <div className="entry-next">
      {saved ? <div className="entry-last" id="last-read">
        <small>{last}</small>
        <strong>{saved.chapter.title}</strong>
        {saved.nearby && <small>{zh ? '回到上次读到的附近' : 'Resume near where you left off'}</small>}
        {fallback && <small>{fallback}</small>}
        <RecoveredSectionLink locale={locale} result={saved} />
      </div> : <blockquote>{quote}</blockquote>}
      <div className="entry-buttons">
        <a key={resume ? 'resume' : 'opening'} className="entry-primary" href={local(saved?.href ?? start)}
          onClick={saved?.onContinue} aria-describedby={saved ? 'last-read' : undefined}>
          {saved && !fallback && !zh ? 'Continue reading' : action}
        </a>
        <Link key="contents" prefetch={false} href={readingRoot(item.id, locale)}>{zh ? '目录' : 'Contents'}</Link>
        {resume && <a key="opening" href={local(start)}>{startLabel}</a>}
      </div>
      <small>{shelfScope(item.id, locale, true)}</small>
    </div>
  </header>;
}

export function EditionActions({ item, locale, inline = false }: Props & { inline?: boolean }) {
  const { saved, last, fallback, action, start, resume, startLabel } = usePlace({ item, locale });
  const title = bookCatalog[item.id].editions[locale].title;
  return <>
    {(!inline || saved) && <small>{saved ? last : shelfScope(item.id, locale, true)}</small>}
    {saved?.nearby && <small>{locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off'}</small>}
    {fallback && <small>{fallback}</small>}
    <div className="entry-actions">
      {/* Keep a focused start link pointing to the opening when saved progress arrives. */}
      {resume && <a href={local(resume.href)} onClick={resume.onContinue} aria-label={action + ' · ' + title}>{action}</a>}
      <a href={local(start)} onClick={resume ? undefined : saved?.onContinue} aria-label={startLabel + ' · ' + title}>{startLabel}</a>
    </div>
    <RecoveredSectionLink locale={locale} result={saved} />
  </>;
}

function useShelfPosition(items: ShelfItem[], locale: Locale, id: BookId) {
  const item = items.find(book => book.id === id && book.home);
  const chapters = item?.chapters ?? [];
  const store = readingStore(id, locale);
  const saved = useLastPosition(locale, locale === 'zh' ? chapters : [], locale === 'en' ? chapters : [], [], id);
  const readAt = useSyncExternalStore(store.subscribe, store.getReadAt, () => 0);
  return item && saved && !saved.stale ? { id, saved, readAt, label: placeLabel(item, locale, saved.chapter) } : null;
}

// Book order breaks ties, including legacy places with no activity timestamp.
// Opening an article or acknowledging a revision never changes the order.
export function LatestReading({ items, locale }: { items: ShelfItem[]; locale: Locale }) {
  const work = useShelfPosition(items, locale, 'work');
  const life = useShelfPosition(items, locale, 'life');
  const guide = useShelfPosition(items, locale, 'guide');
  const latest = [work, life, guide].filter(entry => entry !== null).sort((a, b) => b.readAt - a.readAt)[0];
  if (!latest) return null;
  const { id, saved } = latest;
  const book = locale === 'zh' ? { work: '第一册', life: '第二册', guide: '制作指南' }
    : { work: 'Volume I', life: 'Volume II', guide: 'Guide' };
  return <a key={id + saved.href} className="shelf-resume" href={local(saved.href)} onClick={saved.onContinue}>
    <span>{locale === 'zh' ? '接着读' : 'Continue'}</span>
    <small>{book[id]} · {latest.label}</small><strong>{saved.chapter.title}</strong><span aria-hidden="true">→</span>
  </a>;
}

export function ShelfCards({ items, locale, current }: { items: ShelfItem[]; locale: Locale; current?: BookId }) {
  const zh = locale === 'zh';
  const [expanded, setExpanded] = useState<BookId | null>(null);
  const hints = zh ? {
    work: '页面说「报名成功」，明天点名时，老师能找到你吗？',
    life: '猫身上多了个小疙瘩，我怎么今年才摸到？',
    guide: '三张首页摆在眼前，哪些事得自己拿主意？',
  } : {
    work: 'You clicked Enrol. Will your name be on the roll tomorrow?',
    life: 'Why did it take me so long to notice that little bump on the cat?',
    guide: 'When the agents hand you three homepages, who gets to choose?',
  };
  const scope = zh ? { work: '全本 49 章', life: '试读版 52 篇', guide: '序、19 章与尾声' }
    : { work: '49 chapters', life: '52 essays · Beta', guide: 'No English edition yet' };
  const books = zh ? { work: '第一册', life: '第二册', guide: '制作指南' }
    : { work: 'Volume I', life: 'Volume II', guide: 'Guide' };
  return <nav id="books" className={current ? 'entry-strip' : 'entry-list'} aria-label={zh ? '三本书' : 'Three books'}>
    {!current && <LatestReading items={items} locale={locale} />}
    <ul>{items.map(item => {
      const title = bookCatalog[item.id].editions[locale].title;
      const active = item.id === current;
      const outline = item.outline;
      const open = expanded === item.id;
      const panelId = 'outline-' + item.id;
      function close() {
        setExpanded(null);
        document.getElementById(panelId + '-button')?.focus();
      }
      return <li key={item.id} data-edition={item.id} aria-label={title} onKeyDown={event => {
        if (open && event.key === 'Escape') close();
      }}>
        <ReaderBookCover book={item.id} locale={locale} />
        <div>
          {!current && <small>{books[item.id]} · {scope[item.id]}</small>}
          <h2>{item.home ? <Link prefetch={false} href={item.home} aria-current={active ? 'page' : undefined}>{title}</Link> : title}</h2>
          {!current && <blockquote>{hints[item.id]}</blockquote>}
          {active ? <small>{zh ? '当前这本' : 'Current book'}</small> : item.home
            ? <div className="shelf-actions">
              <EditionActions item={item} locale={locale} inline={!current} />
              {!!outline?.length && <>
                <button id={panelId + '-button'} type="button" aria-expanded={open} aria-controls={panelId}
                  onClick={() => setExpanded(open ? null : item.id)}>
                  {zh ? '目录' : 'Contents'} <span aria-hidden="true">{open ? '−' : '+'}</span>
                </button>
                <noscript><a href={local(readingRoot(item.id, locale))}>{zh ? '目录' : 'Contents'}</a></noscript>
              </>}
            </div> : current && <small>{shelfScope(item.id, locale, false)}</small>}
        </div>
        {!!outline?.length && <div className="shelf-outline" id={panelId} hidden={!open}>
          <div>
            <small>{books[item.id]} · {item.id === 'guide' ? scope.guide : outline.length + (zh ? item.id === 'work' ? ' 个部分' : ' 辑' : ' parts')}</small>
            <button type="button" onClick={close}>{zh ? '收起' : 'Close'} <span aria-hidden="true">−</span></button>
          </div>
          <div>{outline.map(row => <Link prefetch={false} href={row.href} key={row.href}>
            <small>{row.label}</small>{row.title}
            {row.draft && <small className="chapter-edition">初稿</small>}
            <span aria-hidden="true">→</span>
          </Link>)}</div>
        </div>}
      </li>;
    })}</ul>
  </nav>;
}
