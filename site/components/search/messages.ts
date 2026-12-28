import type { Locale } from '../../config/i18n.ts';

const chinese = {
  /** `name` is what a screen reader hears. The shelf has a field of its own, for its books only. */
  title: '搜索', name: '搜索全站', close: '关闭', clear: '清空搜索', placeholder: '输入词语或短语。', scope: '仅搜中文',
  loading: '正在准备搜索…', rest: '其他部分还在准备…',
  failed: '已保留搜索内容。请重试，或打开目录。', failedHere: '已保留搜索内容。请重试，或选一个栏目。',
  missing: (parts: string) => `${parts}暂时搜不了。`, noneElsewhere: (parts: string, words: string) => `${parts}暂时搜不了，其余部分没有“${words}”。`,
  retry: '重试', contents: '打开目录',
  sections: '网站的栏目', none: (words: string) => `没有找到“${words}”`,
  results: (count: number) => `找到 ${count} 条`, more: (count: number) => `再看 ${count} 条`,
  select: '选择', open: '打开',
  start: '开始阅读', passage: '跳到原文', list: '看这份清单', project: '从第 1 版开始',
};

const english: typeof chinese = {
  title: 'Search', name: 'Search the whole site', close: 'Close', clear: 'Clear search', placeholder: 'Type a word or phrase', scope: 'English only',
  loading: 'Preparing search…', rest: 'Still preparing the rest…',
  failed: 'Your words are kept. Try again, or open the contents.', failedHere: 'Your words are kept. Try again, or choose a section.',
  missing: parts => `${parts} cannot be searched right now.`, noneElsewhere: (parts, words) => `${parts} cannot be searched right now, and the rest has no “${words}”.`,
  retry: 'Try again', contents: 'Open contents',
  sections: 'Sections of this site', none: words => `No results for “${words}” in English`,
  results: count => count === 1 ? '1 result' : `${count} results`, more: count => `Show ${count} more`,
  select: 'Select', open: 'Open',
  start: 'Start reading', passage: 'Go to passage', list: 'Open this checklist', project: 'Start with version 1',
};

export const searchMessages = (locale: Locale) => locale === 'zh' ? chinese : english;
