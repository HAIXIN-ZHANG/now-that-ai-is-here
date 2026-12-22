import { withBasePath } from '../config/deployment.ts';
import { localePath, type Locale } from '../config/i18n.ts';
import { site } from '../config/site.ts';
import { seriesUpdates } from './published-log.ts';

const escapeXml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const publicUrl = (route: string) => new URL(withBasePath(route, site.publicBasePath), site.publicOrigin).href;

export function updatesFeed(locale: Locale) {
  const zh = locale === 'zh';
  const names = zh ? { work: '第一册', life: '第二册', guide: '制作指南' }
    : { work: 'Volume I', life: 'Volume II', guide: 'Production guide' };
  const entries = seriesUpdates(locale).map(({ bookId, title, href, eventId, changedAt, sentence }) => [
    '<item>',
    '<title>' + escapeXml(title.startsWith(names[bookId]) ? title : names[bookId] + ' · ' + title) + '</title>',
    '<link>' + escapeXml(publicUrl(href)) + '</link>',
    '<guid isPermaLink="false">' + site.id + '-' + locale + '-' + eventId + '</guid>',
    '<pubDate>' + new Date(changedAt).toUTCString() + '</pubDate>',
    '<description>' + escapeXml(sentence) + '</description>',
    '</item>',
  ].join(''));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    '<title>' + escapeXml(site.name[locale] + (zh ? ' · 最近更新' : ' · What’s new')) + '</title>',
    '<link>' + escapeXml(publicUrl(localePath(locale, 'books/'))) + '</link>',
    '<description>' + (zh ? '书稿修订与出版公告' : 'Book revisions and publication notes') + '</description>',
    '<language>' + (zh ? 'zh-CN' : 'en') + '</language>',
    ...entries,
    '</channel></rss>',
  ].join('\n');
}
