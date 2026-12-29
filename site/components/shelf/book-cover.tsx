import type { ReactNode } from 'react';
import { coverArt, coverSize, columnMiddle, titleTop, type CoverTitle } from '../../content/shelf-cover.ts';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { bookCover } from '../../styled-system/recipes/book-cover.js';

export type CoverBook = { id: string; author: string; cover: string | null };

// The middle of a line of Chinese lies this far above its baseline, and of a line of English a little less.
const chineseMiddle = .38, englishMiddle = .33;

function TitleLines({ title: { place, size, leading, lines, readingFont } }: { title: CoverTitle }) {
  const step = size * leading;
  if (place === 'columns') return <g className="cover-title" fontSize={size} textAnchor="middle" data-reading-font={readingFont}>
    {lines.map((line, column) => {
      const characters = [...line];
      // Each character gets its own place: browsers disagree about the distance in upright text.
      return <text key={column} x={characters.map(() => columnMiddle(size, column).toFixed(1)).join(' ')}
        y={characters.map((_, i) => (titleTop + step * (i + .5) + size * chineseMiddle).toFixed(1)).join(' ')}>{line}</text>;
    })}
  </g>;
  const top = place === 'top' ? titleTop : 285.6 - lines.length * step;
  const chinese = leading > 1.2, middle = chinese ? chineseMiddle : englishMiddle;
  // English quotes are narrow only in text that says it is English, on a Chinese page too.
  return <g className="cover-title" lang={chinese ? undefined : 'en'} fontSize={size} data-reading-font={readingFont}>
    {lines.map((line, i) => <text key={i} x={24} y={(top + step * (i + .5) + size * middle).toFixed(1)}>{line}</text>)}
  </g>;
}

/**
 * The front of a shelf book: its own picture, or one drawn from its ID with the title set on top.
 * The title always stands beside it as text, so the drawing itself is silent for a screen reader.
 */
export function BookCover({ book, title, eager, children }: { book: CoverBook; title: CoverTitle | null; eager?: boolean; children?: ReactNode }) {
  if (book.cover || !title) return <span className={bookCover()}>{book.cover && <ReaderBookCover src={book.cover} eager={eager} />}{children}</span>;
  const { ground, ink, shapes } = coverArt(book.id, title);
  return <span className={bookCover()}>
    <svg viewBox={`0 0 ${coverSize.width} ${coverSize.height}`} aria-hidden="true" fill={ink}>
      <path d={`M0 0h${coverSize.width}v${coverSize.height}H0z`} fill={ground} />
      {shapes.map(({ d, colour, line, round, dash, opacity }, i) => <path key={i} d={d} opacity={opacity}
        {...line ? { fill: 'none', stroke: colour, strokeWidth: Math.round(line * 10) / 10, strokeLinecap: round ? 'round' : undefined, strokeDasharray: dash } : { fill: colour }} />)}
      <TitleLines title={title} />
      <text className="cover-author" x="24" y="315.6" fontSize="11.5">{book.author}</text>
    </svg>
    {children}
  </span>;
}
