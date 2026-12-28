import { withBasePath } from '../config/deployment.ts';
import type { SiteSection } from '../config/site-sections.ts';
import { sectionLinks } from '../styled-system/recipes/section-links.js';

export type SectionLink = Omit<SiteSection, 'id' | 'panel'> & { id: string };

/** The attributes of a link to a section. Leaving English is a new document, so it is a plain link. */
export const sectionTarget = ({ href, chinese }: SectionLink) =>
  ({ href: withBasePath(href, process.env.NEXT_PUBLIC_BASE_PATH), hrefLang: chinese ? 'zh-CN' : undefined });

/** What a row says: the name, a line about it, and either an arrow or the language it is in. */
export function SectionName({ section: { name, line, chinese } }: { section: SectionLink }) {
  return <>
    <span><strong>{name}</strong>{line && <span className="section-line">{line}</span>}</span>
    {chinese ? <span className="section-language">Open in Chinese <span aria-hidden="true">›</span></span>
      : <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3.5 10h13m-5-5 5 5-5 5" /></svg>}
  </>;
}

/** The way into every section, from a page or a search that has nothing to show. */
export function SectionLinks({ label, sections }: { label: string; sections: readonly SectionLink[] }) {
  return <nav className={sectionLinks()} aria-label={label}>
    {sections.map(section => <a key={section.id} {...sectionTarget(section)}><SectionName section={section} /></a>)}
  </nav>;
}
