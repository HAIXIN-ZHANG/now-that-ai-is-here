'use client';

import { useLayoutEffect } from 'react';

const placeKey = 'vctwShelfPlace';
const inputs = ['wheel', 'pointerdown', 'touchstart', 'keydown'];
// Above the shelf the page's own offset matters. From the shelf down, the distance to the shelf does.
type Place = { y: number } | { fromShelf: number };

// Saved reading progress loads after the page lands on #books and resizes the content above it.
// Chromium mostly keeps the reader's place. WebKit does not, so put it back: the shelf on a fresh
// visit, or the last place in this history entry after a reload or Back.
export function BookChoiceAnchor() {
  useLayoutEffect(() => {
    const shelf = document.getElementById('books');
    if (window.location.hash !== '#books' || !shelf) return;
    const page = document.documentElement;
    const { pathname } = window.location;
    const onEntry = () => window.location.hash === '#books' && window.location.pathname === pathname;
    const top = () => shelf.getBoundingClientRect().top;
    const landing = () => parseFloat(getComputedStyle(shelf).scrollMarginTop) + (parseFloat(getComputedStyle(page).scrollPaddingTop) || 0);
    const atShelf = () => {
      const distance = top() - landing();
      // A short page can end before the shelf reaches its usual place.
      const atEnd = window.scrollY + window.innerHeight >= page.scrollHeight - 1;
      return Math.abs(distance) <= 1 || distance > 0 && atEnd;
    };

    const place: Place | undefined = window.history.state?.[placeKey];
    let returning = Boolean(place);
    let landed = returning || atShelf();
    let height = document.body.offsetHeight;
    let timer = 0;

    const land = () => {
      if (!landed || !onEntry()) return;
      if (!returning || !place) return shelf.scrollIntoView({ block: 'start', behavior: 'instant' });
      const distance = 'y' in place ? place.y - window.scrollY : top() - place.fromShelf;
      if (Math.abs(distance) >= 1) window.scrollBy({ top: distance, behavior: 'instant' });
    };
    const remember = () => {
      window.clearTimeout(timer);
      if (returning || !onEntry()) return;
      const next: Place = top() > landing() + 1 && !atShelf() ? { y: window.scrollY } : { fromShelf: top() };
      try { window.history.replaceState({ ...window.history.state, [placeKey]: next }, ''); } catch { /* Keep native history usable. */ }
    };
    const moved = () => {
      // A shorter page can move the scroll position before the observer runs. That is not the reader.
      if (document.body.offsetHeight !== height) return;
      // The browser can restore its own, older offset late.
      if (returning) return land();
      landed = atShelf();
      window.clearTimeout(timer);
      timer = window.setTimeout(remember, 100);
    };
    // A link inside the site replaces this page without a pagehide, sooner than the delayed save.
    const leaving = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href]')) remember();
    };
    const settle = () => {
      if (!returning) return;
      returning = false;
      landed = atShelf();
      for (const type of inputs) window.removeEventListener(type, settle, true);
    };

    const observer = new ResizeObserver(() => { height = document.body.offsetHeight; land(); });
    observer.observe(document.body);
    window.addEventListener('scroll', moved, { passive: true });
    window.addEventListener('pagehide', remember);
    // Capture runs before the router handles the click.
    window.addEventListener('click', leaving, true);
    if (returning) for (const type of inputs) window.addEventListener(type, settle, { capture: true, passive: true });
    const settled = window.setTimeout(settle, 1000);
    land();
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(settled);
      window.removeEventListener('scroll', moved);
      window.removeEventListener('pagehide', remember);
      window.removeEventListener('click', leaving, true);
      for (const type of inputs) window.removeEventListener(type, settle, true);
    };
  }, []);
  return null;
}
