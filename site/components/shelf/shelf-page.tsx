import { getMessages, localePath } from '../../config/i18n.ts';
import { readingMetadata } from '../../config/page-metadata.ts';
import { shelfName, shelfPath, shelfTitle } from '../../config/shelf-section.ts';
import { readingLocator } from '../../content/reading-locator.ts';
import { editionChapters, shelfEdition, shelfList } from '../../content/shelf-books.ts';
import { rowEdition, type ShelfRow } from '../../content/shelf-list.ts';
import { shelfData } from '../../content/structured-data.ts';
import { ReaderLandingHeader } from '../reader-landing-header.tsx';
import { SeriesPage } from '../series-page.tsx';
import { StructuredData } from '../structured-data.tsx';
import { shelfPage } from '../../styled-system/recipes/shelf-page.js';
import { ShelfBrowser } from './shelf-browser-later.tsx';
import { ShelfTitleFont } from './shelf-title-font.tsx';
import { coverTitles } from './cover-titles.ts';

const lines = {
  one: '书架刚搭好，先放一本。',
  some: '省下来的时间，有一些拿去写这些了。我随便写写，你随便看看。',
};

export const shelfMetadata = () => readingMetadata('zh', 'series', { kind: 'bookshelf', route: shelfPath, title: shelfTitle, description: lines.some });

function wayInto(row: ShelfRow) {
  const edition = shelfEdition(row.id, rowEdition(row, 'zh').language)!;
  return { id: row.id, chapters: editionChapters(edition).map(readingLocator), ...(Object.keys(edition.former).length ? { former: edition.former } : {}) };
}

/** The shelf 随便写. Accepted design: Figma page 1239:2, version 3. */
export function ShelfPage() {
  const list = shelfList('zh');
  const only = list.books.length === 1;
  return <SeriesPage className={shelfPage()} locale="zh" besideShelf>
    <ShelfTitleFont />
    <StructuredData data={shelfData()} />
    <ReaderLandingHeader locale="zh" shelf language={{ href: localePath('en'), label: getMessages('zh').switchLabel }} />
    <div className="shelf-body">
      <section className="shelf-opening">
        <h1>{shelfName.zh}</h1>
        <p>{lines[only ? 'one' : 'some'].split(/(?<=[，。])/).map(part => <span key={part}>{part}</span>)}</p>
      </section>
      <ShelfBrowser list={list} titles={coverTitles(list.books)} only={only ? wayInto(list.books[0]) : undefined} />
    </div>
  </SeriesPage>;
}
