'use client';

import Link from 'next/link';
import { useLayoutEffect, useRef } from 'react';

type Line = { book: string; chapter: string; lines: readonly string[]; href: string };

// The reader's own calendar day, before the first paint. Without JavaScript the first line stays.
const choose = `(e=>{const d=new Date();e.dataset.day=Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)%e.children.length})(document.currentScript.previousElementSibling)`;

/** One line from the books, another one each day. */
export function LineOfTheDay({ lines }: { lines: readonly Line[] }) {
  const all = useRef<HTMLDivElement>(null);
  // A page reached by a link inside the site does not run the script above.
  useLayoutEffect(() => {
    const now = new Date();
    all.current!.dataset.day = String(Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000) % lines.length);
  }, [lines.length]);
  return <section className="home-line" aria-labelledby="home-line-title">
    <h2 id="home-line-title" data-reading-font="true">今天这一句</h2>
    <div ref={all} data-day="0" suppressHydrationWarning>{lines.map(({ book, chapter, lines, href }, i) => <figure key={lines[0]} data-line={i}>
      <blockquote>{lines.map(line => <span key={line}>{line}</span>)}</blockquote>
      <figcaption>《{book}》，<Link prefetch={false} href={href}>{chapter}</Link></figcaption>
    </figure>)}</div>
    <script dangerouslySetInnerHTML={{ __html: choose }} />
  </section>;
}
