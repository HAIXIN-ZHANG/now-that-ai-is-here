import type { ShelfNotice } from './shelf-books.ts';

type Notice = Pick<ShelfNotice, 'locale' | 'route' | 'chapter' | 'book' | 'to'>;

/** The few words an old address shows. None of them repeats anything from a withdrawn text. */
export function noticeText({ locale, chapter, book, to }: Notice) {
  const zh = locale === 'zh';
  const name = !chapter ? zh ? '序' : 'The preface' : zh ? `第 ${chapter} 章` : `Chapter ${chapter}`;
  const link = {
    chapter: to.title!, book: zh ? `回到《${book.title}》` : `Go to ${book.title}`,
    'other-language': zh ? '这本书有英文版' : 'This book is available in Chinese', home: zh ? '回到首页' : 'Go to the home page',
  }[to.kind];
  if (to.kind === 'chapter') return { heading: zh ? `${name}换了编号` : `${name} has a new number`, text: zh ? '内容还在，请从这里继续读：' : 'The text is still here:', link };
  return chapter === null
    ? { heading: zh ? '这本书已撤下' : 'This book is no longer available', text: zh ? '它的正文不能再读了。' : 'Its text can no longer be read here.', link }
    : { heading: zh ? `${name}已撤下` : `${name} is no longer available`, text: zh ? '这一章的正文不能再读了。你存过的位置和书签不会丢。' : 'Its text can no longer be read here. Your saved place and bookmarks are kept.', link };
}

/** The browser tab. A withdrawn book has two such pages, and two tabs must not read the same. */
export function noticeTitle(notice: Notice) {
  const contents = notice.chapter === null && notice.route.endsWith('/read/') ? notice.locale === 'zh' ? '目录 · ' : 'Contents · ' : '';
  return contents + noticeText(notice).heading + ' | ' + notice.book.title;
}
