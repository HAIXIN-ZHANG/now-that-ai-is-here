'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import type { Banner } from '../../content/home-page.ts';
import { withBasePath } from '../../config/deployment.ts';
import { BareButton } from '../ui/bare-button.tsx';

export type BannerGroup = { id: 'read' | 'practice' | 'shelf'; name: string; banners: (Banner & { brush?: boolean; picture: ReactNode })[] };

/** The marble under the chosen name. */
function Marble() {
  return <svg className="home-marble" viewBox="0 0 22 22" aria-hidden="true">
    <defs><radialGradient id="home-marble" cx=".34" cy=".28" r=".8"><stop offset="0" /><stop offset=".45" /><stop offset="1" /></radialGradient></defs>
    <circle cx="11" cy="11" r="11" /><path d="M4 9.2C6 5.6 16 5.6 18 9.2" />
  </svg>;
}

/** One row of banners. A finger or a trackpad slides it. Two arrows are there for a mouse. */
function BannerRow({ id, name, banners }: BannerGroup) {
  const list = useRef<HTMLUListElement>(null);
  const edge = () => {
    const row = list.current!, place = Math.abs(row.scrollLeft), end = row.scrollWidth - row.clientWidth;
    row.parentElement!.dataset.more = [place > 8 && 'before', place < end - 8 && 'after'].filter(Boolean).join(' ');
  };
  // Also when this row is chosen, which gives it a width.
  useEffect(() => {
    const watch = new ResizeObserver(edge);
    watch.observe(list.current!);
    return () => watch.disconnect();
  }, []);
  const slide = (way: 1 | -1) => () => list.current?.scrollBy({ left: way * (list.current.querySelector('li')?.offsetWidth ?? 0), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return <div className="home-banners" data-of={id} role="group" aria-label={name} data-more="after">
    <ul ref={list} onScroll={edge}>{banners.map(({ id, look, href, over, lines, action, brush, picture }) =>
      <li key={id}><a className="home-banner" data-look={look} data-brush={brush || undefined} href={withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH)} draggable={false}>
        <small>{over}</small>
        <strong>{lines.map(line => <span key={line}>{line}</span>)}</strong>
        <b>{action}</b>
        {picture}
      </a></li>)}</ul>
    {/* The Tab key goes from banner to banner, and the row follows it. The names are for a screen reader and for voice control. */}
    {([['before', -1, '往前翻'], ['after', 1, '往后翻']] as const).map(([side, way, label]) => <BareButton key={side} className="home-slide" data-side={side} tabIndex={-1} aria-label={label} onClick={slide(way)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24"><path d={way > 0 ? 'm9 5 7 7-7 7' : 'm15 5-7 7 7 7'} /></svg>
    </BareButton>)}
  </div>;
}

/**
 * The headline is also the choice of what the banners show. The choice is a set of radio buttons, so the keyboard, the browser's
 * Back and a page without JavaScript all work by themselves, and the styles follow the checked one.
 */
export function HomeOpening({ groups, children }: { groups: readonly BannerGroup[]; children: ReactNode }) {
  const opening = useRef<HTMLElement>(null);
  useEffect(() => {
    // A picture in a row that is not shown would wait for the reader's choice. It loads once the page itself is done.
    const load = () => opening.current?.querySelectorAll<HTMLImageElement>('.home-banners img[loading="lazy"]').forEach(image => { image.loading = 'eager'; });
    if (document.readyState === 'complete') return load();
    addEventListener('load', load, { once: true });
    return () => removeEventListener('load', load);
  }, []);
  return <section ref={opening} className="landing-opening">
    <div className="home-head">
      <h1>既然 AI 已经来了，</h1>
      {/* Banners slide in only after a choice, so an opened page stands still. */}
      <fieldset className="home-tabs" onChange={() => { opening.current!.dataset.chosen = ''; }}>
        <legend className="visually-hidden">先看哪一栏</legend>
        {groups.map(({ id, name }, i) => <label key={id} data-of={id}>
          <input type="radio" name="home-section" value={id} defaultChecked={!i} /><span>{name}</span>
        </label>)}
        <Marble />
      </fieldset>
      {children}
    </div>
    {groups.map(group => <BannerRow key={group.id} {...group} />)}
  </section>;
}
