'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../../config/i18n.ts';

export type ContentsPart = { id: string; /** As its heading has it: 第一部分 · 一个页面连着什么. */ title: string };

/** The parts of a book beside its chapters. The part being looked at is marked, and the page's title returns once it has scrolled away. */
export function ContentsParts({ parts, locale, title, map }: { parts: readonly ContentsPart[]; locale: Locale; title: string; map?: ReactNode }) {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string>();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      // A part counts from the moment its heading stands where a link to it would put it.
      const reached = parts.filter(({ id }) => document.getElementById(id)!.getBoundingClientRect().top < 160);
      setCurrent((reached.at(-1) ?? parts[0]).id);
      setScrolled(nav.current!.previousElementSibling!.getBoundingClientRect().bottom < 72);
    };
    const soon = () => { frame ||= requestAnimationFrame(look); };
    look();
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', soon);
      window.removeEventListener('resize', soon);
    };
  }, [parts]);
  // A long list in a low window scrolls inside itself, so keep the marked part in sight.
  useEffect(() => {
    const item = nav.current?.querySelector<HTMLElement>('[aria-current]'), list = item?.closest('ul');
    if (item && list) list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  }, [current]);
  return <nav ref={nav} className="contents-parts" aria-label={locale === 'zh' ? '按部分跳转' : 'Jump to a part'}>
    <div className="contents-again" data-shown={scrolled}><b aria-hidden="true">{title}</b>{map}</div>
    <ul>{parts.map(({ id, title }) => {
      const [label, ...name] = title.split(' · ');
      return <li key={id}><a href={'#' + id} aria-current={id === current || undefined}><small>{label}</small> <span>{name.join(' · ')}</span></a></li>;
    })}</ul>
  </nav>;
}
