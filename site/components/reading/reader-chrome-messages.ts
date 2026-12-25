import type { BookId } from '../../config/books.ts';
import type { Locale } from '../../config/i18n.ts';

const chinese = {
  chapter: (number: number) => `第 ${number} 章`,
  essay: (number: number) => `第 ${number} 篇`,
  nextStop: '路线下一站', nextChapter: '继续读', nextOverview: '继续读',
  nearby: '附近章节', contents: '目录', contentsRead: (percent: number) => `目录，已读 ${percent}%`,
  done: '完成', pin: '固定', tools: '阅读工具', showTools: '显示阅读工具',
  expandTools: (percent: number) => `展开阅读工具 · ${percent}%`,
  settings: '阅读设置', settingsTitle: '阅读设置',
  save: '保存当前书签', saveHint: '保存此处', remove: '移除当前书签', removeHint: '移除当前书签', undo: '撤销',
};

const english: typeof chinese = {
  chapter: number => `Chapter ${number}`,
  essay: number => `Essay ${number}`,
  nextStop: 'Next stop', nextChapter: 'Continue reading', nextOverview: 'Read overview',
  nearby: 'Nearby chapters', contents: 'Contents', contentsRead: percent => `Contents, ${percent}% read`,
  done: 'Done', pin: 'Pin', tools: 'Reading tools', showTools: 'Show reading tools',
  expandTools: percent => `Expand reading tools · ${percent}%`,
  settings: 'Settings', settingsTitle: 'Text settings',
  save: 'Save current bookmark', saveHint: 'Save here', remove: 'Remove current bookmark', removeHint: 'Remove bookmark', undo: 'Undo',
};

export const chromeMessages = (locale: Locale) => locale === 'zh' ? chinese : english;

export function numberedPlace(bookId: BookId, locale: Locale, number: number | undefined) {
  if (number === undefined) return undefined;
  const messages = chromeMessages(locale);
  return bookId === 'life' ? messages.essay(number) : messages.chapter(number);
}
