'use client';

import Link from 'next/link';
import { bookCatalog, bookScope, inCatalogue, readingRoot, type BookId, type CatalogueId, type ShelfFacts } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { getMessages, type Locale } from '../../config/i18n.ts';
import type { FormerChapters, ReadingLocator } from '../../reading-progress/model.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { RecoveredSectionLink, useLastPosition, WithdrawnPlace } from './continue-reading.tsx';
import { useLatestReading } from './latest-reading.ts';
import { followLight } from '../ui/follow-light.ts';
import { placeLabel, ReadingLink, resumeNote } from './resume-card.tsx';
import { BookOutline, OutlineButton, useBookOutline, type OutlineRow } from './book-outline.tsx';

type Item = { id: BookId; home?: string | null; chapters: ReadingLocator[]; former?: FormerChapters };
export type ShelfItem = { id: CatalogueId; home: string | null; chapters: ReadingLocator[]; outline?: OutlineRow[] };
type Props = { item: ShelfItem; locale: Locale };
const local = (href: string) => withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH);

/** Where a book's links lead: its opening, or the place this device saved. */
export function usePlace({ item, locale }: { item: Item; locale: Locale }) {
  const zh = locale === 'zh';
  const saved = useLastPosition(locale, zh ? item.chapters : [], zh ? [] : item.chapters, [], item.id, item.former);
  const label = placeLabel(item, locale, saved?.chapter);
  const last = (zh ? '上次读到 · ' : 'Last read · ') + label;
  const copy = getMessages(locale).continueReading;
  const start = item.chapters[0].href;
  // Compare the full destination. A section in the preface is distinct from its start.
  const resume = saved?.href === start ? null : saved;
  const action = saved?.stale ? copy.restart : saved ? zh ? '继续阅读' : 'Continue' : zh ? '开始阅读' : 'Start reading';
  const startLabel = resume ? zh ? '从头读' : 'Start again' : action;
  return { saved, label, last, fallback: saved?.stale ? copy.fallback : null, action, start, resume, startLabel };
}

export function BookEntry({ item, locale, quote, scope, shelf }: {
  item: Item; locale: Locale; quote: string; scope: string; shelf?: ShelfFacts;
}) {
  const { saved, label, action, start, resume, startLabel } = usePlace({ item, locale });
  const zh = locale === 'zh';
  const card = saved && { book: item.id, locale, saved, place: label, note: resumeNote(saved, locale) };
  const title = inCatalogue(item.id) ? bookCatalog[item.id].editions[locale].title : shelf!.title;
  return <header className="entry-hero" data-resume={!!saved}>
    {inCatalogue(item.id) ? <div className="entry-cover"><ReaderBookCover book={item.id} locale={locale} eager alt={title} /></div>
      : shelf!.cover && <div className="entry-cover"><ReaderBookCover src={shelf!.cover} eager alt={title} /></div>}
    <div className="entry-intro">
      <small>{shelf ? shelf.author : item.id === 'guide' ? '制作指南 · 中文' : zh ? '第二册 · 十辑' : 'Volume II · Ten parts'}</small>
      <h1>{item.id === 'life' && zh ? title.split(/(?<=，)/).map(part => <span key={part}>{part}</span>) : title}</h1>
    </div>
    <div className="entry-next">
      {!saved && <blockquote>{quote}</blockquote>}
      <div className="entry-buttons">
        <ReadingLink key={resume ? 'resume' : 'opening'} className="entry-primary" locale={locale} href={local(saved?.href ?? start)}
          onClick={saved?.onContinue} label={action} card={card} />
        <Link key="contents" prefetch={false} href={readingRoot(item.id, locale)}>{zh ? '目录' : 'Contents'}</Link>
        {resume && <ReadingLink key="opening" locale={locale} href={local(start)} label={startLabel} />}
      </div>
      <RecoveredSectionLink locale={locale} result={saved} />
      {item.former && <WithdrawnPlace bookId={item.id} locale={locale} former={item.former} />}
      <small>{scope}</small>
    </div>
  </header>;
}

/** Says when the saved place is not exactly where the reader stopped. */
export function PlaceNotices({ locale, saved, fallback }: Pick<ReturnType<typeof usePlace>, 'saved' | 'fallback'> & { locale: Locale }) {
  return <>
    {saved?.nearby && <small>{locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off'}</small>}
    {fallback && <small>{fallback}</small>}
  </>;
}

export function EditionActions({ item, locale }: Props) {
  const { saved, last, fallback, action, start, resume, startLabel } = usePlace({ item, locale });
  const title = bookCatalog[item.id].editions[locale].title;
  return <>
    {saved && <small className="entry-place">{last}</small>}
    <PlaceNotices locale={locale} saved={saved} fallback={fallback} />
    <div className="entry-actions" data-resume={!!resume}>
      {/* Keep a focused start link pointing to the opening when saved progress arrives. */}
      {resume && <a href={local(resume.href)} onClick={resume.onContinue} onPointerMove={followLight} aria-label={action + ' · ' + title}>{action}</a>}
      <a href={local(start)} onClick={resume ? undefined : saved?.onContinue} onPointerMove={followLight} aria-label={startLabel + ' · ' + title}>{startLabel}</a>
    </div>
    <RecoveredSectionLink locale={locale} result={saved} />
  </>;
}

export function LatestReading({ items, locale }: { items: ShelfItem[]; locale: Locale }) {
  const latest = useLatestReading(items.filter(item => item.home), locale);
  if (!latest) return null;
  const { id, saved, book, label } = latest;
  return <ReadingLink key={id + saved.href} locale={locale} href={local(saved.href)} onClick={saved.onContinue}
    card={{ book: id, locale, saved, place: book + ' · ' + label, cover: true }} />;
}

const hints = {
  work: 'You clicked Enrol. Will your name be on the roll tomorrow?',
  life: 'Why did it take me so long to notice that little bump on the cat?',
  guide: 'When the agents hand you three homepages, who gets to choose?',
};

/** The English bookshelf. The Chinese one is the reading section of the landing page. */
export function ShelfCards({ items }: { items: ShelfItem[] }) {
  const outline = useBookOutline();
  return <nav id="books" className="entry-list" aria-label="Three books">
    <LatestReading items={items} locale="en" />
    <ul>{items.map(item => {
      const title = bookCatalog[item.id].editions.en.title;
      const open = outline.shown === item.id;
      return <li key={item.id} data-edition={item.id} aria-label={title} onKeyDown={outline.closeOnEscape(item.id)}>
        <ReaderBookCover book={item.id} locale="en" />
        <div>
          <small>{bookScope(item.id, 'en')}</small>
          <h2>{item.home ? <Link prefetch={false} href={item.home}>{title}</Link> : title}</h2>
          <blockquote>{hints[item.id]}</blockquote>
          {item.home && <div className="shelf-actions">
            <EditionActions item={item} locale="en" />
            {!!item.outline?.length && <OutlineButton id={item.id} locale="en" open={open} onClick={outline.toggle(item.id)} />}
          </div>}
        </div>
        {!!item.outline?.length && <BookOutline id={item.id} locale="en" rows={item.outline} open={open} onClose={() => outline.close(item.id)} />}
      </li>;
    })}</ul>
  </nav>;
}
