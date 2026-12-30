import { shelfName, shelfPath } from '../site/config/shelf-section.ts';

export type ShelfEntry = { label: string; leads: boolean; named: boolean; visible: boolean };

const escapeName = (name: string) => name.replaceAll('&', '&amp;');
// The name as a label of its own, or before a dot or a bar, as a title has it.
const named = new RegExp(`>\\s*(?:${Object.values(shelfName).map(escapeName).join('|')})\\s*(?:<|[·|])`);

/** Whether an element says the shelf's name as a label. Words in a sentence do not count: 随便写 is also an ordinary phrase. */
export const namesShelf = (html: string) => named.test(html);

/** Every link that leads to the shelf, and every link or button that carries its name, hidden ones too. */
export function shelfEntries(html: string, page: string, basePath = ''): ShelfEntry[] {
  const base = new URL(basePath + '/' + page.replace(/index\.html$/, ''), 'https://static.invalid');
  const shelf = basePath + shelfPath;
  return [...html.matchAll(/<(a|button|summary)\b([^>]*)>([\s\S]*?)<\/\1>/g)].flatMap(([whole, , tag, content]) => {
    const attribute = (name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
    const href = attribute('href')?.replaceAll('&amp;', '&');
    const target = href && URL.canParse(href, base) ? new URL(href, base) : undefined;
    const leads = !!target && ((target.pathname + '/').startsWith(shelf) || target.hash.startsWith('#shelf'));
    const names = namesShelf(whole) || namesShelf(`>${attribute('aria-label') ?? ''}<`);
    if (!leads && !names) return [];
    const visible = !/\shidden(?:[\s=]|$)/.test(tag) && attribute('aria-hidden') !== 'true';
    return [{ label: content.replace(/<[^>]*>/g, '').trim() || href || '', leads, named: names, visible }];
  });
}
