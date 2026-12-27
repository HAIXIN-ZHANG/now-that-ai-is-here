import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';

const messages = {
  en: {
    title: 'Search chapters', close: 'Close', clear: 'Clear search', placeholder: 'Search chapters…',
    scope: 'Search language: English · Published English text only', ready: 'Search published chapters', hint: 'Type a word or phrase.',
    loading: 'Preparing search…', empty: 'No matching published content', fewer: 'Try fewer words, or clear your search.',
    failed: 'Search is unavailable', retryHint: 'Your query is retained. Try again or browse available chapters.', retry: 'Try again',
    unavailable: 'No English chapter text is available to search yet.', browse: 'Browse English chapters',
    results: 'matches · English chapters', chapterResult: 'Chapter', sectionResult: 'Section',
  },
  zh: {
    title: '搜索章节', close: '关闭', clear: '清除搜索', placeholder: '搜索章节…',
    scope: '搜索语言：中文 · 只搜索已公开正文', ready: '搜索已提供的章节', hint: '输入词语或短语。',
    loading: '正在准备搜索…', empty: '没有匹配的公开内容', fewer: '试试更少的词语，或清除搜索。',
    failed: '搜索暂时不可用', retryHint: '已保留搜索内容。请重试，或查看可阅读章节。', retry: '重试',
    unavailable: '目前没有可搜索的英文正文。', browse: '查看可阅读章节', results: '条匹配 · 中文完整版', chapterResult: '章节入口', sectionResult: '小节',
  },
} satisfies Record<Locale, Record<string, string>>;

export function searchMessages(locale: Locale, bookId: BookId = 'work') {
  const shared = messages[locale];
  if (bookId === 'work') return shared;
  if (locale === 'en' && bookId !== 'life') return {
    ...shared, scope: 'Search scope: this book', ready: 'Search this book', empty: 'No matches in this book',
    unavailable: 'No text is available to search yet.', results: 'matches · This book',
    retryHint: 'Your query is retained. Try again or open the contents.', browse: 'Open contents',
  };
  if (locale === 'en') return {
    ...shared, title: 'Search essays', placeholder: 'Search essays…',
    scope: 'Search scope: English essays in this book', ready: 'Search this book',
    empty: 'No matching essays', unavailable: 'No essays are available to search yet.',
    retryHint: 'Your query is retained. Try again or open the contents.', browse: 'Open contents',
    results: 'matches · English essays', chapterResult: 'Essay',
  };
  const noun = bookId === 'life' ? '篇目' : '章节';
  return {
    ...shared, title: '搜索' + noun, placeholder: '搜索' + noun + '…',
    scope: '搜索范围：本书中文正文', ready: '搜索本书', empty: '本书中没有匹配的内容',
    unavailable: '目前没有可搜索的正文。', results: '条匹配 · 本书中文正文',
    retryHint: '已保留搜索内容。请重试，或打开目录。', browse: '打开目录', chapterResult: noun,
  };
}
