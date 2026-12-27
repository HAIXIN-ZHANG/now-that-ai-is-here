import { BackLink } from './ui/back-link.tsx';
import { UpdateLog } from './reading/update-log.tsx';
import { publishedLog } from '../content/published-log.ts';
import { SeriesPage } from './series-page.tsx';
import { pageColumn } from '../styled-system/recipes/page-column.js';
import { chapterRows } from '../styled-system/recipes/chapter-rows.js';
import { VolumeTwoDownload } from './series-footer.tsx';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache, Fragment } from 'react';
import { bookCatalog, hasEdition, inCatalogue, openEdition, readingRoot, type BookId } from '../config/books.ts';
import { bookSelectionPath, getMessages, localePath, type Locale } from '../config/i18n.ts';
import { shelfName, shelfPath } from '../config/shelf-section.ts';
import { readingMetadata, updatesText } from '../config/page-metadata.ts';
import { chapterOpening } from '../content/chapter-display.ts';
import { openingText } from '../content/page-descriptions.ts';
import { previewRoot, workKnownIssues, readPreviewFile, type PreviewEntry } from '../content/preview-books.ts';
import { editionChapters, isShelfEdition, readerEditions, shelfNotices, type ReaderEdition, type ShelfNotice } from '../content/shelf-books.ts';
import { chapterNumber } from '../content/manifest.ts';
import { chapterData, contentsData, pageData } from '../content/structured-data.ts';
import { StructuredData } from './structured-data.tsx';
import { readingLocator } from '../content/reading-locator.ts';
import { ShelfNoticePage, shelfNoticeMetadata } from './shelf-notice.tsx';
import { PreviewEntryPage, entryMetadata } from './preview-entry.tsx';
import { ShelfBookPage } from './shelf/shelf-book-page.tsx';
import { ReaderLandingHeader } from './reader-landing-header.tsx';
import { ChapterNavigation, type ChapterNavigationGroup } from './reading/chapter-navigation.tsx';
import { ChapterOpener } from './reading/chapter-opener.tsx';
import { ChapterPagination, chapterEndNext } from './reading/chapter-pagination.tsx';
import { ContinueReading } from './reading/continue-reading.tsx';
import { MarkdownContent } from './reading/markdown-content.tsx';
import { PassageLanding } from './reading/chapter-media.tsx';
import { PassageSelectionReport } from './reading/passage-selection-report.tsx';
import { ReaderLayout } from './reading/reader-layout.tsx';
import { ReadingProgress } from './reading/reading-progress.tsx';
import { SectionLinkActions } from './reading/section-link-actions.tsx';
import { directoryLayout } from '../styled-system/recipes/directory-layout.js';
import { directoryPage } from '../styled-system/recipes/directory-page.js';
import { readerFooter } from '../styled-system/recipes/reader-footer.js';
import { notePage } from '../styled-system/recipes/note-page.js';
import { chapterProse } from '../styled-system/recipes/chapter-prose.js';
import { adaptationNote } from '../styled-system/recipes/adaptation-note.js';

type PreviewPage = { locale: Locale; bookId: BookId; edition?: ReaderEdition; row?: PreviewEntry; route: string; notice?: ShelfNotice };
const pages = cache((locale: Locale) => {
  const all: PreviewPage[] = [{ locale, bookId: 'work', route: previewRoot('work', locale) + 'known-issues/' }];
  for (const edition of readerEditions().filter(item => item.locale === locale)) {
    const { bookId } = edition;
    const root = readingRoot(bookId, locale);
    // Volume II's entrance has a route file of its own.
    if (bookId !== 'life') all.push({ locale, bookId, edition, route: previewRoot(bookId, locale) });
    all.push({ locale, bookId, edition, route: root });
    for (const row of edition.entries) if (row.source) {
      all.push({ locale, bookId, edition, row, route: root + row.slug + '/' });
    }
    for (const row of edition.about) {
      all.push({ locale, bookId, edition, row, route: previewRoot(bookId, locale) + row.slug + '/' });
    }
  }
  all.push(...shelfNotices().filter(item => item.locale === locale).map(notice => ({ locale, bookId: notice.bookId, route: notice.route, notice })));
  // The dated log covers the catalogue. A shelf book has no notes and no log of its own.
  for (const bookId of new Set(all.map(item => item.bookId).filter(inCatalogue))) {
    all.push({ locale, bookId, route: publishedLog({ bookId, locale }).route });
  }
  return all;
});

export function previewPaths(locale: Locale) {
  return pages(locale).map(({ route }) => ({ reading: route.slice(localePath(locale, 'books/').length, -1).split('/') }));
}

function findPage(locale: Locale, reading: string[]) {
  const route = localePath(locale, 'books/' + reading.join('/') + '/');
  const page = pages(locale).find(item => item.route === route);
  if (!page) notFound();
  return page;
}

const isEntrance = ({ bookId, locale, route }: PreviewPage) => route === previewRoot(bookId, locale);

function alternate({ bookId, locale, route }: PreviewPage) {
  const other = locale === 'zh' ? 'en' : 'zh';
  const target = locale === 'zh' ? route.slice(3) : '/zh' + route;
  // A shelf book can have more chapters in one language than in the other.
  if (inCatalogue(bookId) ? !hasEdition(bookId, other) : !pages(other).some(item => item.route === target && !item.notice)) return;
  return target;
}

/** The book's name, author and entrance, whether the catalogue or the shelf holds it. */
function bookOf({ bookId, locale, edition }: PreviewPage) {
  if (!inCatalogue(bookId)) {
    if (!edition || !isShelfEdition(edition)) throw new Error('Missing shelf edition');
    return { ...edition.shelf, home: previewRoot(bookId, locale) };
  }
  const { editions, rights } = bookCatalog[bookId];
  return { title: editions[locale].title, author: rights.author[locale], home: openEdition(bookId, locale).home, cover: undefined };
}

function about({ row, locale }: PreviewPage) {
  if (!row) return workKnownIssues(locale);
  if (!row.source || !row.sha256 || !row.source.startsWith('about/')) throw new Error('Missing edition note');
  const note = readPreviewFile(row.source, row.sha256);
  if (note.title !== row.title) throw new Error('Edition heading mismatch');
  return note;
}

export function previewMetadata(locale: Locale, reading: string[]) {
  const page = findPage(locale, reading);
  if (page.notice) return shelfNoticeMetadata(page.notice);
  const { route, bookId, row, edition } = page;
  const { title: book, cover } = bookOf(page);
  if (isEntrance(page) && edition) {
    if (!isShelfEdition(edition)) return entryMetadata(locale, edition.bookId);
    return readingMetadata(locale, bookId, { kind: 'home', route, title: book, cover, alternate: alternate(page),
      description: edition.line ?? openingText(editionChapters(edition)[0].tree, locale) ?? book });
  }
  const chapter = row && edition?.entries.includes(row);
  if (route.endsWith('/updates/')) return readingMetadata(locale, bookId, {
    kind: 'companion', route, title: publishedLog(page).title + ' | ' + book, description: book + ' · ' + updatesText[locale], alternate: alternate(page),
  });
  const directory = edition && !row;
  const text = directory ? undefined : chapter ? editionChapters(edition!).find(item => item.entry.slug === row.slug)! : about(page);
  const title = text?.title ?? (locale === 'zh' ? '目录' : 'Contents');
  const description = text ? openingText(text.tree, locale) ?? title
    : book + (locale === 'zh' ? ' · 目录与篇目' : (edition && isShelfEdition(edition) ? ' · Contents' : ' · Contents and essays'));
  return readingMetadata(locale, bookId, {
    route, cover, title: title + ' | ' + book, description, alternate: alternate(page),
    ...(chapter ? { kind: 'chapter' as const, chapterId: row.slug } : { kind: directory ? 'directory' as const : 'companion' as const }),
  });
}

function Footer({ page }: { page: PreviewPage }) {
  const { locale, bookId, edition } = page;
  const zh = locale === 'zh';
  const other = alternate(page);
  const root = previewRoot(bookId, locale);
  const messages = getMessages(locale);
  const { title, author } = bookOf(page);
  const notes = inCatalogue(bookId);
  return <footer className={readerFooter()} aria-label={zh ? '关于本书' : 'About the book'}>
    <p>{title} · {author}</p>
    <nav aria-label={zh ? '页尾链接' : 'Footer links'}>
      <Link href={readingRoot(bookId, locale)}>{bookId === 'work' ? messages.contents : zh ? '目录' : 'Contents'}</Link>
      {edition && notes && <Link href={root + 'about/'}>{zh ? '关于这一版' : 'About this edition'}</Link>}
      {notes && <Link href={root + 'known-issues/'}>{zh ? '已知问题' : 'Known issues'}</Link>}
      {other && <Link href={other} hrefLang={zh ? 'en' : 'zh'}>{zh ? 'English' : '中文'}</Link>}
      {/* A shelf reader goes back to the shelf. It is a Chinese page, so an English reader keeps the home page too. */}
      {(notes || !zh) && <Link href={bookSelectionPath(locale)}>{messages.books}</Link>}
      {!notes && <Link href={shelfPath} hrefLang="zh">{zh ? shelfName.zh : shelfName.en + ' · 中文'}</Link>}
    </nav>
  </footer>;
}

// Keep the original order, including unavailable slots between readable chapters.
function groups(edition: ReaderEdition, current?: string): ChapterNavigationGroup[] {
  const { bookId, locale } = edition;
  const result: ChapterNavigationGroup[] = [];
  for (const row of edition.entries) {
    const id = row.source ? row.partTitle ?? row.kind : 'reserved';
    let group = result.at(-1);
    if (group?.id !== id) {
      group = { id, title: row.partTitle ?? (id === 'reserved' ? '后续篇目' : !isShelfEdition(edition) ? row.label : locale === 'zh' ? '正文' : 'Chapters'), chapters: [] };
      result.push(group);
    }
    const title = (row.number === null ? (!row.source && row.label ? row.label + ' · ' : '') : row.label + ' · ') + row.title;
    const entry = row.source ? { id: row.slug, title, availability: current === row.slug ? (locale === 'zh' ? '正在读' : 'Reading now') : row.draft ? '初稿' : '', status: 'available' as const,
      href: readingRoot(bookId, locale) + row.slug + '/', current: current === row.slug }
      : { id: row.slug, title, availability: '写作中', status: 'planned' as const };
    group.chapters = [...group.chapters, entry];
  }
  return result;
}

/** What only a shelf book has: whether its last chapter ends it, and the numbers of chapters that moved or were withdrawn. */
function shelfState(edition?: ReaderEdition) {
  const { finished, former = {} } = edition && isShelfEdition(edition) ? edition : {};
  return { finished, moves: Object.keys(former).length ? { former } : {} };
}

export function PreviewReader({ locale, reading }: { locale: Locale; reading: string[] }) {
  const page = findPage(locale, reading);
  if (page.notice) return <ShelfNoticePage notice={page.notice} />;
  const { bookId, edition, row } = page;
  const zh = locale === 'zh';
  const other = alternate(page);
  const { title: bookTitle, home: bookHome } = bookOf(page);
  const shelf = edition && isShelfEdition(edition) ? { ...edition.shelf, alternate: other } : undefined;
  const { finished, moves } = shelfState(edition);
  if (isEntrance(page) && edition) {
    if (!isShelfEdition(edition)) return <PreviewEntryPage locale={locale} current={edition.bookId} />;
    return <ShelfBookPage edition={edition} alternate={other} />;
  }
  const log = page.route.endsWith('/updates/');
  const header = <ReaderLandingHeader locale={locale} directory bookId={bookId}
    language={other ? { href: other, label: zh ? 'English' : '中文' } : undefined} />;
  if (log && inCatalogue(bookId)) return <SeriesPage className={directoryPage()} locale={locale} bookId={bookId}>
    <StructuredData data={pageData(bookId, locale, { name: publishedLog({ bookId, locale }).title, route: page.route })} />
    {header}<UpdateLog bookId={bookId} locale={locale} />
  </SeriesPage>;
  const contents = zh ? '目录' : 'Contents';
  if (!edition || (row && edition.about.includes(row))) {
    const note = about(page);
    const sharing = { chapterId: row?.slug ?? 'known-issues', bookId, locale, chapterTitle: note.title,
      sourceHash: note.sha256, publicPath: page.route };
    return <SeriesPage className={directoryPage()} locale={locale} bookId={bookId}>
      <StructuredData data={pageData(bookId, locale, { name: note.title, route: page.route })} />
      {header}
      <div className={pageColumn() + ' ' + notePage()}>
        <BackLink href={bookHome}>{bookTitle}</BackLink>
        <article className={chapterProse()} data-source-sha256={note.sha256}>
          {note.tree.children.map((node, index) => <Fragment key={index}>
            <MarkdownContent node={node} sharing={sharing} />
            {index === 0 && bookId === 'life' && row?.slug === 'about' && <VolumeTwoDownload locale={locale} />}
          </Fragment>)}
        </article>
        <SectionLinkActions chapterEnd={{ note: true }} headingId={note.headingIds[0]} headingTitle={note.title} context={sharing} />
      </div>
    </SeriesPage>;
  }
  const book = editionChapters(edition);
  const locators = book.map(readingLocator);
  const continuation = <ContinueReading locale={locale} bookId={bookId}
    chapters={zh ? locators : []} english={zh ? [] : locators} compact={!!row} {...moves} />;
  const navigation = groups(edition, row?.slug);
  if (!row) return <SeriesPage className={directoryPage()} locale={locale} bookId={bookId} shelf={shelf}>
    <StructuredData data={contentsData(bookId, locale, { name: contents, route: page.route },
      book.map(chapter => ({ ...chapter, route: page.route + chapter.entry.slug + '/' })))} />
    {header}
    <div className={directoryLayout() + ' ' + pageColumn()} data-edition={locale}>
      <section className="reading-index" aria-labelledby="contents-title">
        <BackLink href={bookHome}>{edition.title}</BackLink>
        <h1 id="contents-title">{contents}</h1>
        {edition.notice && <p>{edition.notice}</p>}
        {continuation}
        <div className="directory-chapters">{navigation.map(group => <section key={group.id}>
          <h2>{group.title}</h2>
          <ol className={'available-chapters ' + chapterRows()}>{group.chapters.map(item => {
            const { number, label, title } = edition.entries.find(entry => entry.slug === item.id)!;
            return <li key={item.id}>
              {item.href && number !== null && <span className="directory-chapter-number" aria-hidden="true">{number}</span>}
              {item.href ? <Link href={item.href} prefetch={false}>
                {number !== null && <span className="visually-hidden">{label} · </span>}
                <span className="directory-chapter-title">{title}</span>
                {item.availability && <span className="directory-chapter-state">{item.availability}</span>}
              </Link>
                : <p aria-disabled="true">{item.title} · {item.availability}</p>}
            </li>;
          })}</ol>
        </section>)}</div>
      </section>
    </div>
  </SeriesPage>;
  const chapter = book.find(item => item.entry.slug === row.slug);
  if (!chapter) notFound();
  const chapters = book.map(item => item.entry);
  const opening = chapterOpening(chapter);
  const sharing = { chapterId: row.slug, bookId, ...(shelf ? { bookTitle } : {}), locale, chapterNumber: chapterNumber(chapter.entry), chapterTitle: row.title,
    sourceHash: chapter.entry.sha256, publicPath: page.route };
  return <main className="shell main" id="main" tabIndex={-1}><StructuredData data={chapterData(chapter, page.route, locale, row.draft)} /><ReaderLayout locale={locale} chapter={{ bookId, ...(shelf ? { bookTitle, ...moves } : {}), title: row.title, sourceHash: chapter.entry.sha256,
    language: other ? { href: other, english: 'full' } : undefined,
    next: chapterEndNext(locale, chapter.entry, chapters, book) }}
    continuation={continuation} footer={<Footer page={page} />}
    navigation={<ChapterNavigation groups={navigation} label={contents} />}
    outline={null} bookInfo={<Link className="book-overview" href={readingRoot(bookId, locale)}>{contents}</Link>}>
    <article className={chapterProse()} data-chapter-id={row.slug} data-source-sha256={chapter.entry.sha256}>
      <PassageLanding />
      <PassageSelectionReport context={sharing} />
      <ReadingProgress bookId={bookId} locale={locale} chapter={readingLocator(chapter)} />
      <ChapterOpener chapter={chapter} opening={opening} sharing={sharing} partTitle={shelf ? null : row.partTitle ?? row.label} />
      {row.draft && <aside className={adaptationNote()}>初稿 · 作者修订中</aside>}
      {row.kind === 'opening' && edition.notice && <aside className={adaptationNote()}>{edition.notice}</aside>}
      {chapter.tree.children.map((block, i) => block !== opening.title && <MarkdownContent key={i} node={block} sharing={sharing} />)}
    </article>
    <ChapterPagination locale={locale} chapter={chapter.entry} chapters={chapters} bodies={book} source={chapter} bookTitle={shelf && bookTitle} finished={finished} />
  </ReaderLayout></main>;
}
