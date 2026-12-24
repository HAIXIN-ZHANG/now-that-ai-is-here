'use client';

import type { PointerEvent, SyntheticEvent } from 'react';
import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { resumeCard } from '../../styled-system/recipes/resume-card.js';
import { ReaderBookCover } from '../reader-book-cover.tsx';

type Saved = { chapter: ReadingLocator; heading?: { title: string }; stale: boolean; nearby: boolean; recovered?: unknown };

export function placeLabel(item: { id: BookId; chapters: readonly ReadingLocator[] }, locale: Locale, chapter?: ReadingLocator) {
  const zh = locale === 'zh';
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

/** Keeps the light on a glass card or a capsule button under the pointer. Touch never moves it. */
export function followLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch') return;
  const target = event.currentTarget, box = target.getBoundingClientRect();
  target.style.setProperty('--light-x', event.clientX - box.left + 'px');
  target.style.setProperty('--light-y', event.clientY - box.top + 'px');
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
  return <a className={resumeCard()} data-resume-book={book} href={href} hrefLang={locale} onClick={onClick} onPointerMove={followLight}>
    {cover && <ReaderBookCover book={book} locale={locale} eager />}
    <span className="resume-text">
      <span className="resume-place"><b>{action}</b> · {place}</span>
      <strong>{saved.chapter.title}</strong>
      {note && <span className="resume-note">{note}</span>}
    </span>
    <span className="resume-go" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </span>
  </a>;
}
