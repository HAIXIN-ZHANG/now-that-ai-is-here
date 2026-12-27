import { useEffect, type RefObject } from 'react';

/**
 * Lets each part marked data-arrive rise into place the first time it scrolls into view.
 * Only parts still below the window are held back, so nothing the reader can already see moves.
 */
export function useSectionArrival(sections: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!sections.current || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const waiting = [...sections.current.querySelectorAll<HTMLElement>('[data-arrive]')]
      .filter(part => part.getBoundingClientRect().top > window.innerHeight);
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.arrive = 'arrived';
        observer.unobserve(target);
      }
      // Parts above the window count as reached, so a jump past them leaves nothing waiting.
    }, { rootMargin: '100000px 0px -8% 0px' });
    for (const part of waiting) {
      part.dataset.arrive = 'waiting';
      observer.observe(part);
    }
    return () => {
      observer.disconnect();
      for (const part of waiting) part.dataset.arrive = '';
    };
  }, [sections]);
}
