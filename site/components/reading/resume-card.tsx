'use client';

import type { SyntheticEvent } from 'react';
import { inCatalogue, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { resumeCard } from '../../styled-system/recipes/resume-card.js';
import { ReaderBookCover } from '../reader-book-cover.tsx';
import { followLight } from '../ui/follow-light.ts';
import { PlaceCardBody } from '../ui/place-card.tsx';

type Saved = { chapter: ReadingLocator; heading?: { title: string }; stale: boolean; nearby: boolean; recovered?: unknown };

// A shelf chapter is addressed by its number, and the last one published need not be the end.
function shelfPlace(chapters: readonly ReadingLocator[], locale: Locale, { chapterId } = chapters[0]) {
  const zh = locale === 'zh';
  const number = Number(chapterId);
  return !number ? zh ? '序' : 'Preface' : chapters.length === 1 ? zh ? '正文' : 'Text' : zh ? `第 ${number} 章` : `Chapter ${number}`;
}

export function placeLabel(item: { id: BookId; chapters: readonly ReadingLocator[] }, locale: Locale, chapter?: ReadingLocator) {
  const zh = locale === 'zh';
  if (!inCatalogue(item.id)) return shelfPlace(item.chapters, locale, chapter);
  const number = chapter && item.chapters.indexOf(chapter);
  return number && number !== item.chapters.length - 1
    ? zh ? '第 ' + number + (item.id === 'life' ? ' 篇' : ' 章')
      : (item.id === 'life' ? 'Essay ' : 'Chapter ') + number
    : number ? (zh ? '尾声' : item.id === 'work' ? 'Closing' : 'Afterword') : (zh ? '序' : 'Preface');
}

/** What the card says under the chapter title: a changed text first, then the nearest known place. */
export function resumeNote(saved: Saved, locale: Locale) {
  if (saved.stale) return saved.recovered
    ? locale === 'zh' ? '本章已更新。' : 'This chapter has been revised.'
    : getMessages(locale).continueReading.fallback;
  if (saved.nearby) return locale === 'zh' ? '回到上次读到的附近' : 'Resume near where you left off';
  return saved.heading && saved.heading.title !== saved.chapter.title ? saved.heading.title : null;
}

export type ResumeCardContent = {
  book: BookId; locale: Locale; saved: Saved; place: string; note?: string | null; cover?: boolean;
};

/**
 * One native link in both states: a capsule button before the first visit, the glass card once a place is saved.
 * Keeping the element lets a reader who focused the button before hydration keep that focus.
 */
export function ReadingLink({ href, locale, label, className, onClick, card }: {
  href: string; locale: Locale; label?: string; className?: string;
  onClick?: (event: SyntheticEvent) => void; card?: ResumeCardContent | false | null;
}) {
  if (!card) return <a className={className} href={href} hrefLang={locale} onClick={onClick} onPointerMove={followLight}>{label}</a>;
  const { book, saved, place, note, cover } = card;
  const action = saved.stale ? getMessages(locale).continueReading.restart : locale === 'zh' ? '接着读' : 'Continue';
  return <a className={resumeCard()} href={href} hrefLang={locale} onClick={onClick} onPointerMove={followLight}>
    {cover && inCatalogue(book) && <ReaderBookCover book={book} locale={locale} eager />}
    <PlaceCardBody action={action} place={place} title={saved.chapter.title} note={note} />
  </a>;
}
