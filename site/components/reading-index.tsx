import { VolumeOneDownload } from './volume-one-download.tsx';
import type { ReactNode } from 'react';
import type { Locale } from '../config/i18n.ts';
import Link from 'next/link';
import { volumePart, volumePartPath } from '../config/volume-map-paths.ts';
import { site } from '../config/site.ts';
import { getMessages, localePath } from '../config/i18n.ts';
import { getBook, getRevisedBook, getReaderEnglishBook, type ReadingBook } from '../content/book.ts';
import { englishAvailability, englishEditionCounts, englishReadingRange, englishStatus, hasEnglishEdition, revisedEnglish } from '../content/english-edition.ts';
import { chapterNumber, chapterPath } from '../content/manifest.ts';
import { readingParts } from '../content/reading-parts.ts';
import { chineseDestinations } from '../styled-system/recipes/chinese-destinations.js';
import { ChapterNavigation } from './reading/chapter-navigation.tsx';
import { homeContent } from './home-content.ts';
import { readingLocator } from '../content/reading-locator.ts';
import { ContinueReading } from './reading/continue-reading.tsx';
import { BrowserShortReadingLink } from './reading/browser-short-reading.tsx';
import { directoryLayout } from '../styled-system/recipes/directory-layout.js';
import { chineseOriginals } from '../styled-system/recipes/chinese-originals.js';

export async function ReadingIndex({ locale, mapLink, localChapters }: {
  locale: Locale; mapLink?: ReactNode; localChapters?: ReadingBook;
}) {
  const english = locale === 'en' ? (await getReaderEnglishBook()).map(readingLocator) : [];
  const messages = getMessages(locale);
  const copy = homeContent[locale];
  const chapters = locale === 'en' ? await getRevisedBook() : localChapters ?? await getBook();
  const groups = readingParts(chapters.map(chapter => chapter.entry).filter(entry => locale === 'zh' || hasEnglishEdition(entry.id)), locale);
  const availability = englishEditionCounts(chapters.map(chapter => chapter.entry));
  const closing = chapters.find(chapter => chapter.entry.part === 9);
  return (
    <div className={directoryLayout()} data-edition={locale}>
      {locale === 'en' && <aside className="directory-sidebar home-sidebar">
        <ChapterNavigation label={copy.navigation} showAvailability={false} groups={[{
          id: 'book', title: copy.book, chapters: [
            { id: 'overview', title: copy.overview, availability: '', status: 'available', href: localePath(locale) },
            { id: 'directory', title: messages.contents, availability: '', status: 'available', href: localePath(locale, 'read/'), current: true },
          ],
        }]} />
      </aside>}
      <section className="reading-index" aria-labelledby="contents-title">
        {locale === 'en' ? <>
          <p className="eyebrow">{copy.book}</p>
          <h1 id="contents-title">{messages.directory.title}</h1>
          {mapLink}
        </> : <div className="v4-contents-heading">
          <h1 id="contents-title">目录</h1>
          {mapLink}
        </div>}
        <p className="availability-note">{messages.availableNotice(chapters.length)}</p>
        {locale === 'en' && <p>Available in English: {englishReadingRange(availability)}.
          {availability.overview > 0 && ' Overviews link to the full chapters in Chinese.'}</p>}
        <ContinueReading locale={locale} english={english} chapters={locale === 'en' ? [] : chapters.map(readingLocator)} />
        <nav className="directory-jumps" aria-label={locale === 'zh' ? '按部分跳转' : 'Jump to a part'}>
          {groups.filter(part => /^part-[1-8]$/.test(part.id)).map(part =>
            <a key={part.id} href={'#' + part.id} aria-label={part.title}>{part.title.split(' · ')[0]}</a>)}
        </nav>
        <section className="directory-chapters home-chapters" aria-labelledby="directory-available">
          <h2 id="directory-available" className={locale === 'zh' ? 'visually-hidden' : undefined}>{locale === 'en' ? 'In English' : messages.directory.available}</h2>
          <p id="directory-availability" className="visually-hidden">{locale === 'en' ? 'English editions' : messages.chineseEdition}</p>
          {groups.map(part => {
            const number = volumePart(Number(part.id.slice(5)));
            const opener = number && (locale === 'en' || localChapters) ? volumePartPath(number, locale) : undefined;
            return <section key={part.id} aria-labelledby={part.id}>
            <h3 id={part.id}>{opener ? <Link prefetch={false} href={opener}>{part.title}</Link> : part.title}</h3>
            <ol className="available-chapters" start={part.entries[0].order}>{part.entries.map(chapter => <li key={chapter.id}>
              <span className="directory-chapter-number" aria-hidden="true">{chapterNumber(chapter)}</span>
              <div>
                <Link prefetch={false} href={chapterPath(chapter, locale)} hrefLang={locale} aria-describedby="directory-availability">
                  {chapterNumber(chapter) !== undefined && <span className="visually-hidden">
                    {locale === 'en' ? 'Chapter ' + chapterNumber(chapter) + ' · ' : '第 ' + chapterNumber(chapter) + ' 章 · '}
                  </span>}
                  <span className="directory-chapter-title" lang={locale === 'en' && !revisedEnglish(chapter.id) && !messages.chapterLabels[chapter.id] ? 'zh-CN' : undefined}>
                    {locale === 'zh' && chapter.localPreview ? chapter.title : revisedEnglish(chapter.id)?.title ?? messages.chapterLabels[chapter.id] ?? chapter.title}
                  </span>
                  {locale === 'en' ? <span className="directory-chapter-language" data-english-availability={englishAvailability(chapter.id)}
                    aria-label={englishStatus(chapter.id)}>
                    {englishAvailability(chapter.id) === 'overview' ? 'Overview' : 'Full text'}
                  </span>
                    : null}
                </Link>
                {!chapter.localPreview && messages.chapterBenefits[chapter.id] ? <p>{messages.chapterBenefits[chapter.id]}</p> : null}
              </div>
            </li>)}</ol>
            {locale === 'zh' && part.id === 'part-9' && closing ? <ul className="closing-sections">
              {closing.headings.filter(heading => heading.level === 2).map(heading => <li key={heading.id}>
                <Link prefetch={false} href={chapterPath(closing.entry) + '#' + encodeURIComponent(heading.id)}>{heading.title}</Link>
              </li>)}
            </ul> : null}
          </section>; })}
        </section>
        {locale === 'en' && availability.unavailable > 0 && <details className={chineseOriginals()}>
          <summary>More chapters in Chinese ({availability.unavailable})</summary>
          <ul className={chineseDestinations()}>
            {chapters.filter(({ entry }) => !hasEnglishEdition(entry.id)).map(({ entry, title }) =>
              <li key={entry.id}><Link prefetch={false} href={chapterPath(entry, 'zh')} hrefLang="zh" lang="zh-CN">
                {chapterNumber(entry) ? `第 ${chapterNumber(entry)} 章 · ` : ''}{title}
              </Link></li>)}
          </ul>
        </details>}
        <p><BrowserShortReadingLink locale={locale} trial /></p>
        {locale === 'en' && <VolumeOneDownload locale="en" />}
        <a className="text-link" href={site.issues}>{messages.suggest} <span aria-hidden="true">↗</span></a>
      </section>
    </div>
  );
}
