'use client';

import { useLayoutEffect } from 'react';

// Saved reading progress loads after the page lands on #books and resizes the content above it.
// Chromium keeps the shelf in place. WebKit does not, so land again unless the reader has moved.
export function BookChoiceAnchor() {
  useLayoutEffect(() => {
    const shelf = document.getElementById('books');
    if (window.location.hash !== '#books' || !shelf) return;
    const page = document.documentElement;
    const atShelf = () => {
      const landing = parseFloat(getComputedStyle(shelf).scrollMarginTop) + (parseFloat(getComputedStyle(page).scrollPaddingTop) || 0);
      const distance = shelf.getBoundingClientRect().top - landing;
      // A short page can end before the shelf reaches its usual place.
      const atEnd = window.scrollY + window.innerHeight >= page.scrollHeight - 1;
      return Math.abs(distance) <= 1 || distance > 0 && atEnd;
    };
    let height = document.body.offsetHeight;
    let landed = atShelf();
    // A shorter page can move the scroll position before the observer runs. That is not the reader.
    const moved = () => { if (document.body.offsetHeight === height) landed = atShelf(); };
    const observer = new ResizeObserver(() => {
      height = document.body.offsetHeight;
      if (landed && window.location.hash === '#books') shelf.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    observer.observe(document.body);
    window.addEventListener('scroll', moved, { passive: true });
    return () => { observer.disconnect(); window.removeEventListener('scroll', moved); };
  }, []);
  return null;
}
