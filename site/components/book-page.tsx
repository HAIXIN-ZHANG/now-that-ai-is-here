import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import type { Locale } from '../config/i18n.ts';
import { inHeadingFont } from '../content/heading-font.ts';

/** The languages a book can be read in, as the line above its title says them. */
export const bookLanguages = (locale: Locale, both: boolean) =>
  both ? locale === 'zh' ? '中英' : 'English · 中文' : locale === 'zh' ? '中文' : 'English';

// A long title breaks between its phrases first, and inside one only when that phrase is wider than the page.
function phrases(title: string, locale: Locale) {
  const parts = title.split(locale === 'zh' ? /(?<=，)/ : /(?<=[.?]) /);
  return parts.map((part, index) => <Fragment key={part}>{index > 0 && locale === 'en' && ' '}<span>{part}</span></Fragment>);
}

/** Every book's own page: the cover beside its words, then what belongs to it. Accepted design: Figma 1289:2576 and 1289:2002. */
export function BookPage({ locale, back, cover, facts, title, readingFont = !inHeadingFont(title), line, details, start, about, children }: {
  locale: Locale; back: ReactNode; cover: ReactNode; facts: ReactNode; title: string; readingFont?: boolean; line?: string | null; details?: ReactNode;
  start: ReactNode; about?: ReactNode; /** What takes the full width below. */ children?: ReactNode;
}) {
  return <div className="book-body">
    <nav className="book-back" aria-label={locale === 'zh' ? '返回' : 'Back'}>{back}</nav>
    <div className="book-hero">
      <div className="book-front">{cover}</div>
      <div className="book-text">
        <p className="book-facts">{facts}</p>
        <h1 id="book-title" data-reading-font={readingFont || undefined}>{phrases(title, locale)}</h1>
        {line && <blockquote>{line}</blockquote>}
        {details}
        <div className="book-actions" id="start-reading">{start}</div>
        {about}
      </div>
    </div>
    {children}
  </div>;
}

/** Links that take a whole line each. */
export function BookRows({ rows }: { rows: readonly { href: string; name: string }[] }) {
  return <ul className="book-rows">{rows.map(({ href, name }) =>
    <li key={href}><Link prefetch={false} href={href}>{name} <span aria-hidden="true">›</span></Link></li>)}</ul>;
}
