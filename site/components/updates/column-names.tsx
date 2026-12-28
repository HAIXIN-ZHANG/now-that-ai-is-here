'use client';

import { useEffect, useRef, useState } from 'react';

/** The names of the columns stay below the header. Once they do, the first one says which month is on screen. */
export function ColumnNames({ names, month }: { names: readonly string[]; month: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    // One pixel of the bar leaves the watched area exactly while it is held at its place.
    const top = Math.ceil(parseFloat(getComputedStyle(bar.current!).top) || 0) + 1;
    const watch = new IntersectionObserver(([entry]) => setStuck(entry.intersectionRatio < 1 && entry.boundingClientRect.top < top),
      { rootMargin: `-${top}px 0px 0px`, threshold: [0, 1] });
    watch.observe(bar.current!);
    return () => watch.disconnect();
  }, []);
  const [date, ...others] = names;
  return <div ref={bar} className="updates-columns" data-stuck={stuck || undefined} aria-hidden="true">
    <span>{stuck ? month : date}</span>{others.map(name => <span key={name}>{name}</span>)}
  </div>;
}
