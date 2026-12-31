import { bookCatalog } from '../../config/books.ts';
import { withBasePath } from '../../config/deployment.ts';
import { localePath, type Locale } from '../../config/i18n.ts';
import { watchPassages } from './passages.ts';
import { WatchPassages } from './watch-passages.tsx';

// Without support, without scripts or with reduced motion, the page changes at once.
const css = `@media (prefers-reduced-motion:no-preference) and (scripting:enabled){@view-transition{navigation:auto}
::view-transition{pointer-events:none}
::view-transition-group(*),::view-transition-old(root),::view-transition-new(root){animation-duration:300ms;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
::view-transition-new(book-words):only-child{animation-name:book-words-arrive;animation-duration:300ms}
@keyframes book-words-arrive{from{opacity:0;transform:translateY(8px)}}}`;

/** Stands on the home page and on the page of each of the three books. Figma page 29, LV · 04. */
export function CoverPassage({ locale }: { locale: Locale }) {
  const ends = [localePath(locale), ...Object.values(bookCatalog).map(book => book.editions[locale].home)]
    .map(path => withBasePath(path, process.env.NEXT_PUBLIC_BASE_PATH));
  return <>
    {/* With an address and a precedence React puts it in the head. The arriving page has to know it before its first frame. */}
    <style href="cover-passage" precedence="low">{css}</style>
    {/* In the page itself, because a reader can press Back before the app has started. */}
    <script dangerouslySetInnerHTML={{ __html: `(${watchPassages})(${JSON.stringify(ends)})` }} />
    <WatchPassages ends={ends} />
  </>;
}
