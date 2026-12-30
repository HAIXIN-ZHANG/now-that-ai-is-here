'use client';

import type { ReactNode, SyntheticEvent } from 'react';
import { inCatalogue, type BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';
import { getMessages } from '../../config/i18n.ts';
import type { ReadingLocator } from '../../reading-progress/model.ts';
import { resumeCard } from '../../styled-system/recipes/resume-card.js';
import { PlaceCardBody } from '../ui/place-card.tsx';

type Saved = { chapter: ReadingLocator; heading?: { title: string }; stale: boolean; nearby: boolean; recovered?: unknown };

// A shelf chapter states its own number, and the last one published need not be the end.
function shelfPlace(chapters: readonly ReadingLocator[], locale: Locale, { chapterId, number } = chapters[0]) {
  const zh = locale === 'zh';
  return number ? zh ? `第 ${number} 章` : `Chapter ${number}` : Number(chapterId) ? zh ? '正文' : 'Text' : zh ? '序' : 'Preface';
}

export function placeLabel(item: { id: BookId; chapters: readonly ReadingLocator[] }, locale: Locale, chapter?: ReadingLocator) {
  const zh = locale === 'zh';
  if (!inCatalogue(item.id)) return shelfPlace(item.chapters, locale, chapter);
  const at = chapter && item.chapters.indexOf(chapter), middle = at && at !== item.chapters.length - 1;
  // An essay added later has no number, and those after it keep theirs.
  if (middle && chapter.number === null) return zh ? '新添的一篇' : 'A newer essay';
  const number = middle ? chapter.number ?? at : at;
  return middle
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
  saved: Saved; place: string; /** The chapter's own title when left out. */ title?: string; note?: string | null; picture?: ReactNode;
};

/**
 * One native link in both states: a capsule button before the first visit, the glass card once a place is saved.
 * Keeping the element lets a reader who focused the button before hydration keep that focus.
 */
export function ReadingLink({ href, locale, label, className, onClick, card }: {
  href: string; locale: Locale; label?: string; className?: string;
  onClick?: (event: SyntheticEvent) => void; card?: ResumeCardContent | false | null;
}) {
  if (!card) return <a className={className} href={href} hrefLang={locale} onClick={onClick}>{label}</a>;
  const { saved, place, title = saved.chapter.title, note, picture } = card;
  const action = saved.stale ? getMessages(locale).continueReading.restart : locale === 'zh' ? '接着读' : 'Continue';
  return <a className={resumeCard()} href={href} hrefLang={locale} onClick={onClick}>
    <PlaceCardBody picture={picture} action={action} place={place} title={title} note={note} />
  </a>;
}
