import { readingNavigation } from '../../styled-system/recipes/reading-navigation.js';

export type OutlineItem = { id: string; title: string; level: 2 | 3 | 4 };

export function OnThisPage({ label, headings, currentId }: { label: string; headings: readonly OutlineItem[]; currentId?: string }) {
  return <nav aria-label={label} className={readingNavigation()}>
    <p className="reading-nav__heading">{label}</p>
    <ol className="reading-nav__list">{headings.map(heading => <li key={heading.id} data-level={heading.level} className="reading-nav__item">
      <a className="reading-nav__link" href={`#${encodeURIComponent(heading.id)}`} aria-current={currentId === heading.id ? 'location' : undefined}>{heading.title}</a>
    </li>)}</ol>
  </nav>;
}
