import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '../../config/i18n.ts';
import type { CoverTitle } from '../../content/shelf-cover.ts';
import { isOngoing, rowEdition, type MatchReason, type RowEdition, type ShelfList, type ShelfRow } from '../../content/shelf-list.ts';
import { authorPartText, languageMark, lengthText, shelfStatus } from '../../content/shelf-text.ts';
import { BookCover } from './book-cover.tsx';
import { ShelfMark } from './shelf-mark.tsx';

/** How each title is set, on its drawn cover and beside it. The server splits the words and knows the font. */
export type CoverTitles = Record<string, Partial<Record<Locale, CoverTitle>>>;
export type ShelfNames = Pick<ShelfList, 'locale' | 'categories' | 'tags' | 'series'>;

/** The parts of the search inside a text. A text that a small letter makes longer or shorter stays unmarked. */
function Marked({ text, parts = [] }: { text: string; parts?: readonly string[] }) {
  const lower = text.toLowerCase(), wanted = parts.filter(Boolean);
  if (!wanted.length || lower.length !== text.length) return text;
  const pieces: ReactNode[] = [];
  let at = 0;
  while (at < text.length) {
    const next = wanted.map(part => ({ start: lower.indexOf(part, at), part })).filter(({ start }) => start >= 0)
      .sort((a, b) => a.start - b.start || b.part.length - a.part.length)[0];
    if (!next) break;
    const end = next.start + next.part.length;
    pieces.push(text.slice(at, next.start), <mark key={next.start}>{text.slice(next.start, end)}</mark>);
    at = end;
  }
  return <>{pieces}{text.slice(at)}</>;
}

/** 连载中, the kind of book and its length, with the languages at the end of the same line. */
export function BookFacts({ row, edition, names, language = true, reasons = [], onlyKind }: {
  row: Pick<ShelfRow, 'category' | 'editions'>; edition: RowEdition; names: ShelfNames; language?: boolean; reasons?: readonly MatchReason[]; onlyKind?: boolean;
}) {
  const { locale } = names, mark = language ? languageMark(row, edition, locale) : null;
  const category = row.category && names.categories[row.category];
  const also = reasons.filter(({ field }) => field === 'tag' || field === 'series');
  return <p className="shelf-facts" data-ongoing={isOngoing(edition) || undefined}>
    <span>
      {isOngoing(edition) && <><b className="shelf-ongoing">{shelfStatus[locale].ongoing}</b>{' '}</>}
      <span className="shelf-length">
        {category && <Marked text={category} parts={reasons.find(({ field }) => field === 'category')?.matched} />}
        {!onlyKind && (category ? ' · ' : '') + lengthText(edition, row.category, locale)}
      </span>
      {also.map(({ text, matched }) => <span key={text}> <Marked text={text} parts={matched} /></span>)}
    </span>
    {mark && <span className="shelf-language"><span aria-hidden="true">{mark.mark}</span><span className="visually-hidden">{mark.name}</span></span>}
  </p>;
}

/** Under every book: whose ideas it holds. The foot of the shelf says what the two words mean. */
export const AuthorPart = ({ row: { authorPart }, locale }: { row: Pick<ShelfRow, 'authorPart'>; locale: Locale }) =>
  authorPart && <p className="shelf-part">{authorPartText[locale][authorPart]}</p>;

type BookProps = { row: ShelfRow; names: ShelfNames; titles: CoverTitles; language?: Locale; level?: 'h2' | 'h3'; reasons?: readonly MatchReason[] };

/** One link for a book: its title. The style sheet stretches it over the cover and the lines below. */
export function BookTitle({ row, names, titles, language, level: Heading = 'h2', reasons = [] }: BookProps) {
  const edition = rowEdition(row, names.locale, language), title = titles[row.id]?.[edition.language];
  const foreign = edition.language !== names.locale ? edition.language : undefined;
  return <Heading className="shelf-title" data-reading-font={title?.readingFont}>
    <Link prefetch={false} href={edition.home} data-book={row.id} hrefLang={foreign} lang={foreign}>
      <Marked text={edition.title} parts={reasons.find(({ field, text }) => field === 'title' && text === edition.title)?.matched} />
    </Link>
  </Heading>;
}

/** A book standing on the ledge, with its title and facts below. */
export function StandingBook({ line = false, eager, ...props }: BookProps & { line?: boolean; eager?: boolean }) {
  const { row, names, titles, language, reasons = [] } = props;
  const edition = rowEdition(row, names.locale, language);
  return <>
    <span className="shelf-standing"><ShelfMark row={row} edition={edition} locale={names.locale} /><BookCover book={{ id: row.id, author: edition.author, cover: edition.cover }}
      title={titles[row.id]?.[edition.language] ?? null} eager={eager} /></span>
    <BookTitle {...props} />
    {line && edition.line && <p className="shelf-line" lang={edition.language !== names.locale ? edition.language : undefined}>
      <Marked text={edition.line} parts={reasons.find(({ field, text }) => field === 'line' && text === edition.line)?.matched} />
    </p>}
    <BookFacts row={row} edition={edition} names={names} reasons={reasons} />
    <AuthorPart row={row} locale={names.locale} />
  </>;
}

/** Books to go on with: a small cover beside the title and the book's line. */
export function BooksBeside({ id, title, readingFont, books, level = 'h3', more, ...rest }: {
  id: string; title: string; /** The heading font lacks a character of this title. */ readingFont?: boolean; more?: ReactNode;
  names: ShelfNames; titles: CoverTitles; level?: 'h2' | 'h3';
  /** `mark` is why the book is here: its place in the series, or the tags in common. */
  books: readonly { book: ShelfRow; mark?: string }[];
}) {
  if (!books.length) return null;
  const { names, titles } = rest;
  return <section className="shelf-beside" aria-labelledby={id} data-books={books.length}>
    <div className="shelf-beside-opening"><h2 id={id} data-reading-font={readingFont}>{title}</h2>{more}</div>
    <ul>{books.map(({ book: row, mark }) => {
      const edition = rowEdition(row, names.locale);
      const foreign = edition.language !== names.locale, language = foreign && languageMark(row, edition, names.locale);
      return <li key={row.id}>
        <span className="shelf-small-cover"><BookCover book={{ id: row.id, author: edition.author, cover: edition.cover }} title={titles[row.id]?.[edition.language] ?? null} /></span>
        <div>
          <BookTitle row={row} level={level} {...rest} />
          {(mark || language || isOngoing(edition)) && <p className="shelf-facts">
            {isOngoing(edition) && <b className="shelf-ongoing">{shelfStatus[names.locale].ongoing}</b>}
            {mark && <span>{mark}</span>}
            {language && <span className="shelf-language"><span aria-hidden="true">{language.mark}</span><span className="visually-hidden">{language.name}</span></span>}
          </p>}
          {edition.line && <p className="shelf-line" lang={foreign ? edition.language : undefined}>{edition.line}</p>}
        </div>
      </li>;
    })}</ul>
  </section>;
}
