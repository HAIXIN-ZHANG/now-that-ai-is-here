import { englishPracticeOpen } from '../site/config/published.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadParts, partNames, searchedBooks, searchParts, type SearchPart } from '../site/components/search/load-search.ts';
import { markMatches, searchKey, siteSearch } from '../site/components/search/site-search.ts';
import { hasEdition, type ShelfId } from '../site/config/books.ts';
import { shelfIsOpen } from '../site/config/shelf-open.ts';
import { bookAt, sectionAt, siteSections, type SectionId } from '../site/config/site-sections.ts';
import { getReaderEnglishBook, getRevisedBook } from '../site/content/book.ts';
import { buildSearchIndex } from '../site/content/build-search-index.ts';
import { buildExplanationIndex, buildSiteIndex } from '../site/content/build-site-index.ts';
import { canonicalTopicPath, listPath, practiceEditions, practiceLists, practicePaths, practiceProject, practiceTopic, writtenTopics } from '../site/content/practice.ts';
import { previewChapters, previewEditions } from '../site/content/preview-books.ts';
import type { ShelfList } from '../site/content/shelf-list.ts';
import { readExplanationIndex, readSiteIndex, type SiteEntry } from '../site/content/site-index.ts';

const guideInEnglish = hasEdition('guide', 'en');
const all: SectionId[] = ['books', 'practice', 'shelf'];
const emptyShelf: ShelfList = { locale: 'zh', books: [], categories: {}, tags: {}, series: {}, topics: [] };
const editions = previewEditions();
async function searchIn(locale: 'zh' | 'en', first: 'work' | 'life' | 'guide' = 'work') {
  const books = await Promise.all(searchedBooks(first, locale).map(async id => id === 'work'
    ? buildSearchIndex(await (locale === 'zh' ? getRevisedBook() : getReaderEnglishBook()), locale)
    : buildSearchIndex(previewChapters(editions.find(item => item.bookId === id && item.locale === locale)!), locale, id)));
  return siteSearch(locale, buildSiteIndex(locale, emptyShelf), books, buildExplanationIndex(locale));
}
const chinese = await searchIn('zh'), english = await searchIn('en');

test('every written checklist, path and topic is found by its title, before anything that only mentions it', () => {
  const written = practiceLists.filter(writtenTopics);
  const titles = [
    { title: '课程报名系统', href: '/zh/practice/course-signup/' },
    ...practicePaths.filter(path => path.lists.some(slug => written.some(list => list.slug === slug))).map(path => ({ title: path.name, href: listPath(path.slug) })),
    ...written.map(list => ({ title: list.name, href: listPath(list.slug) })),
    ...written.flatMap(list => list.topics.flatMap(({ id }) => practiceTopic(id) ? [{ title: practiceTopic(id)!.name, href: canonicalTopicPath(list, id) }] : [])),
  ];
  for (const { title, href } of titles) {
    const [group] = chinese(title, ['practice', 'books']);
    assert.equal(group.section, 'practice', title);
    const same = group.rows.filter(row => row.title === title);
    assert.ok(same.some(row => row.href === href), title);
    assert.equal(group.rows[0].title, title);
  }
});

test('a checklist is found by its line and its steps, and an unwritten one is not found at all', () => {
  const list = practiceLists.find(writtenTopics)!, id = list.topics.find(topic => practiceTopic(topic.id))!.id, topic = practiceTopic(id)!;
  for (const words of [topic.line, ...topic.steps]) {
    assert.ok(chinese(words, ['practice'])[0]?.rows.some(row => row.href === canonicalTopicPath(list, id)), words);
  }
  const index = buildSiteIndex('zh', emptyShelf), known = new Set([...practiceLists, practiceProject].flatMap(item => item.topics).map(({ id: key }) => key).filter(key => practiceTopic(key)));
  assert.equal(new Set(index.entries.filter(entry => entry.kind === 'topic').map(entry => entry.title)).size,
    new Set([...known].map(key => practiceTopic(key)!.name)).size);
  for (const unwritten of practiceLists.filter(item => !writtenTopics(item))) {
    assert.ok(!index.entries.some(entry => entry.href === listPath(unwritten.slug) || entry.words.includes(unwritten.name)), unwritten.slug);
  }
});

test('an explanation is found by its words and its code, once for each topic, at the heading above them', () => {
  const put = '/zh/practice/course-signup/signup-page-put-it-together/';
  const [story] = chinese('借伞', ['practice'])[0].rows;
  assert.deepEqual([story.title, story.href], [practiceTopic('signup-page-put-it-together')!.name, put + '#' + encodeURIComponent('问三个地方得到三个答案')]);
  assert.match(story.excerpt, /借伞名单/);
  assert.ok(story.preview.some(text => text.includes('借伞名单')));
  const [headed] = chinese('让第二个人来借一次', ['practice'])[0].rows;
  assert.deepEqual([headed.href, headed.excerpt], [put + '#' + encodeURIComponent('让第二个人来借一次'), '让第二个人来借一次']);
  // A line of code is found too, and the text before the first heading leads to the start of the text.
  assert.equal(chinese('JSON.stringify(loans)', ['practice'])[0].rows[0].href, put + '#' + encodeURIComponent('让第二个人来借一次'));
  assert.equal(chinese('还剩最后一把公用伞', ['practice'])[0].rows[0].href, put + '#text');
  if (englishPracticeOpen) assert.ok(english('umbrella', ['practice'])[0].rows.length);
  for (const search of englishPracticeOpen ? [chinese, english] : [chinese]) {
    const topics = search('hours.js', ['practice'])[0].rows.map(row => row.href.split('#')[0]);
    assert.ok(topics.length);
    assert.equal(new Set(topics).size, topics.length);
  }
  // A topic that is found by its title keeps its one row.
  assert.equal(chinese(practiceTopic('signup-page-put-it-together')!.name, ['practice'])[0].rows.filter(row => row.href.startsWith(put)).length, 1);
});

// A long line shared with the prompt was copied from it. The index has no Markdown and no indent, so only letters and digits
// are compared. Two kinds of line are not copied words: one that any example starts with (a whole import, or the opening line
// of `App`), and an indented line without Chinese inside a code block, which is how the language or the library is written.
const anyExample = /^(import (.+ from )?(['"])[^'"]+\3;?|from [\w.]+ import [\w, ]+|export default function App\(\) \{)$/;
const onlyCode = /^\s+[^\p{Script=Han}]+$/u;
const lettersOf = (line: string) => line.replace(/^\s*(-|\d+\.) /, '').replace(/[^\p{L}\p{N}]+/gu, '');
function copiedLines(lines: string[], prompt: string) {
  let fenced = false;
  const asked = new Set(prompt.split('\n').filter(line => {
    if (/^\s*```/.test(line)) fenced = !fenced;
    return line.trim().length > 30 && !anyExample.test(line) && !(fenced && onlyCode.test(line));
  }).map(lettersOf));
  return lines.filter(line => !anyExample.test(line) && asked.has(lettersOf(line)));
}

test('the explanations of every written topic are there once, at the canonical address, without the prompt', () => {
  for (const locale of ['zh', 'en'] as const) {
    const { lists, project, topic, canonicalTopicPath: canonical, open } = practiceEditions[locale], index = buildExplanationIndex(locale);
    const explained = new Map([project, ...lists].flatMap(list => list.topics.flatMap(({ id }) => open && topic(id)?.text ? [[canonical(list, id), topic(id)!] as const] : [])));
    assert.deepEqual(index.topics.map(item => item.href).sort(), [...explained.keys()].sort());
    for (const { href, sections } of index.topics) {
      const { text, prompt } = explained.get(href)!;
      assert.deepEqual(sections.filter(({ title }) => title).map(({ id, title }) => ({ id, title })), text!.headings);
      assert.deepEqual(copiedLines(sections.flatMap(({ lines }) => lines), prompt), [], href + ' has words of its prompt');
    }
    assert.deepEqual(readExplanationIndex(JSON.parse(JSON.stringify(index)), locale), index);
    assert.throws(() => readExplanationIndex(index, locale === 'zh' ? 'en' : 'zh'));
  }
  // A task, a row of a table and a line of code with its words are found, as the index has them. An import is not.
  const start = ["import { useState } from 'react';", 'export default function App() {'];
  const copied = ['先讲：一定先请他写下猜的，再点一次 left 旁边的按钮，看看页面上写的到底是几。', '2 刷新页面，先点五秒后提醒我，马上点两次报名 说得出页面是几，提醒又是几，为什么',
    '<button onClick={remindLater}>五秒后提醒我</button>'];
  const asked = ['- 先讲：一定先请他写下猜的，再点一次 `left` 旁边的按钮，看看页面上写的到底是几。', '| 2 | 刷新页面，先点五秒后提醒我，马上点两次报名 | 说得出页面是几，提醒又是几，为什么 |',
    '      <button onClick={remindLater}>五秒后提醒我</button>', ...start].join('\n');
  assert.deepEqual(copiedLines([...start, ...copied], asked), copied);
  // An indented answer in English is copied words. The same indent inside a code block is code.
  const answer = 'The server sends a cookie and the browser returns it.';
  assert.deepEqual(copiedLines([answer], '  ' + answer), [answer]);
  assert.deepEqual(copiedLines([answer], '```js\n  ' + answer + '\n```'), []);
  const index = buildExplanationIndex('zh'), [topic] = index.topics;
  for (const wrong of [null, { ...index, version: 2 }, { ...index, topics: [{ ...topic, href: 'javascript:alert(1)' }] }, { ...index, topics: [{ ...topic, sections: [{ id: 'a', title: 'b' }] }] }]) {
    assert.throws(() => readExplanationIndex(wrong, 'zh'));
  }
});

test('results stand in the order of the sections given, and a better match comes first in each', () => {
  for (const order of [['books', 'practice'], ['practice', 'books']] as SectionId[][]) {
    assert.deepEqual(chinese('数据库', order).map(group => group.section), order);
  }
  for (const group of chinese('页面', all)) {
    for (const [i, row] of group.rows.entries()) assert.ok(!i || group.rows[i - 1].rank >= row.rank, row.title);
    assert.equal(new Set(group.rows.map(row => row.href)).size, group.rows.length);
  }
  assert.deepEqual(chinese('   ', all), []);
  assert.deepEqual(chinese('潜水艇', all), []);
});

test('books keep their chapters, sections and paragraphs, in one language only', async () => {
  for (const [locale, search, word, number] of [['zh', chinese, '浏览器', '第 2 章'], ['en', english, 'browser', 'Chapter 2']] as const) {
    const [{ rows }] = search(word, ['books']);
    for (const row of rows) assert.equal(row.href.startsWith('/zh/'), locale === 'zh');
    const passage = rows.find(row => row.href.includes('#passage-'))!;
    assert.match(passage.href, /\?section=[^#]+#passage-[a-f0-9]{24}/);
    assert.ok(markMatches(passage.preview[0], word, passage.whole).some(part => part.matched));
    const [first] = search(number, ['books'])[0].rows;
    assert.equal(first.kind, 'chapter');
    assert.match(first.href, /\/read\/browser-foundations\/$/);
    assert.ok(first.preview[0], 'a chapter shows how it begins');
    // The chapter's own title leads to the chapter.
    assert.deepEqual([search(first.title, ['books'])[0].rows[0].href], [first.href]);
  }
  for (const [word, pattern] of [['Lin', /\blin\b/i], ['cat', /\bcat\b/i]] as const) {
    // A chapter's title may match by the beginning of a longer word, such as Link, and comes before any section.
    const first = english(word, ['books'])[0].rows.find(row => row.kind === 'section')!;
    assert.match([first.title, ...first.preview].join(' '), pattern);
  }
  assert.ok(english('brows', ['books'])[0].rows.length, 'the beginning of a word is enough');
  assert.deepEqual(english('课程报名系统', all), [], 'English search offers no Chinese checklist');
});

test('the book a reader is in comes first among equal matches', async () => {
  assert.deepEqual(searchedBooks('life', 'zh'), ['life', 'work', 'guide']);
  assert.deepEqual(searchedBooks('work', 'en'), ['work', 'life', ...guideInEnglish ? ['guide'] : []]);
  assert.deepEqual(searchedBooks('guide', 'en'), guideInEnglish ? ['guide', 'work', 'life'] : ['work', 'life'], 'an edition that does not exist is not asked for');
  assert.deepEqual(searchedBooks('a-shelf-book' as ShelfId, 'zh'), ['a-shelf-book', 'work', 'life', 'guide']);
  const search = await searchIn('zh', 'life'), [{ rows }] = search('时间', ['books']);
  assert.ok(rows.some(row => row.href.startsWith('/zh/read/')));
  const top = rows.filter(row => row.rank === rows[0].rank), other = top.findIndex(row => !row.href.startsWith('/zh/books/everyday-life/'));
  assert.ok(other === -1 || top.slice(other).every(row => !row.href.startsWith('/zh/books/everyday-life/')));
});

test('a page asks for its own scope first, and one file that fails is asked for again without the others', async t => {
  assert.deepEqual(searchParts('zh', 'life'), ['life', 'site', 'explanations', 'work', 'guide']);
  assert.deepEqual(searchParts('zh'), ['site', 'explanations', 'work', 'life', 'guide']);
  assert.deepEqual(searchParts('zh', 'a-shelf-book' as ShelfId), ['a-shelf-book', 'site', 'explanations', 'work', 'life', 'guide']);
  assert.deepEqual(searchParts('en', 'guide'), [...guideInEnglish ? ['guide'] : [], ...shelfIsOpen || englishPracticeOpen ? ['site'] : [], ...englishPracticeOpen ? ['explanations'] : [], 'work', 'life']);
  assert.equal(partNames(['explanations', 'life'], 'zh'), '动手做的讲解和第二册');
  assert.doesNotMatch(partNames(['site', 'explanations'], 'zh'), /讲解/, 'the whole section is missing');
  const asked: string[] = [], files: Record<string, unknown> = {
    'site-zh.json': buildSiteIndex('zh', emptyShelf), 'explanations-zh.json': buildExplanationIndex('zh'), 'zh.json': buildSearchIndex(await getRevisedBook(), 'zh'), 'life-zh.json': { version: 0 },
  };
  t.mock.method(globalThis, 'fetch', async (url: string) => {
    const file = url.split('/').at(-1)!;
    asked.push(file);
    return Object.hasOwn(files, file) ? Response.json(files[file]) : new Response('', { status: 404 });
  });
  const load = async () => {
    const seen: [SearchPart, boolean][] = [];
    await loadParts(searchParts('zh'), 'zh', (part, index) => { seen.push([part, Boolean(index)]); });
    return seen;
  };
  const first = await load();
  assert.deepEqual([first[0], new Map(first)], [['site', true], new Map([['site', true], ['explanations', true], ['work', true], ['life', false], ['guide', false]])]);
  assert.equal(asked.shift(), 'site-zh.json');
  assert.deepEqual(asked.splice(0).sort(), ['explanations-zh.json', 'guide-zh.json', 'life-zh.json', 'zh.json']);
  await load();
  assert.deepEqual(asked.sort(), ['guide-zh.json', 'life-zh.json'], 'what is loaded stays loaded');
});

const shelfBook = { section: 'shelf', kind: 'book', title: '半页纸', line: '只写了半页。', place: '随笔 · 中文', words: ['日常'], href: '/zh/books/half-a-page/' } satisfies SiteEntry;
test('a shelf book is found by title, line and tag, and only while the shelf is a section', () => {
  const search = siteSearch('zh', { version: 1, locale: 'zh', entries: [shelfBook] }, []);
  for (const words of ['半页纸', '只写了', '日常']) assert.equal(search(words, all)[0].rows[0].href, shelfBook.href);
  assert.deepEqual(search('半页纸', ['books', 'practice']), []);
});

test('the shelf is not mentioned anywhere until it has a published book', () => {
  for (const locale of ['zh', 'en'] as const) {
    const sections = siteSections(locale);
    assert.deepEqual(sections.map(section => section.id), shelfIsOpen ? all : ['books', 'practice']);
    if (shelfIsOpen) continue;
    assert.doesNotMatch(JSON.stringify([sections, buildSiteIndex(locale)]), /随便写|Fiction|"shelf"/);
  }
  // The practice link reflects the available edition.
  const practice = siteSections('en')[1];
  assert.deepEqual([practice.href, practice.chinese, practice.line], englishPracticeOpen
    ? ['/practice/', false, 'Small jobs, done by you, with your own AI to talk you through them.']
    : ['/zh/practice/', true, 'No English edition yet']);
  const entries = buildSiteIndex('en', { ...emptyShelf, locale: 'en' }).entries;
  assert.ok(entries.every(entry => entry.section === 'practice' && entry.href.startsWith('/practice/')));
  assert.equal(entries.length > 0, englishPracticeOpen);
});

test('a page leads with its own section and an address with its own book', () => {
  for (const [path, section, book] of [
    ['/zh/', undefined, undefined], ['/', undefined, undefined], ['/zh/nowhere/', undefined, undefined],
    ['/zh/read/nowhere/', 'books', 'work'], ['/read/nowhere/', 'books', 'work'],
    ['/zh/books/everyday-life/', 'books', 'life'], ['/books/everyday-life/read/nowhere/', 'books', 'life'],
    ['/zh/books/production-guide/read/', 'books', 'guide'], ['/books/production-guide/', 'books', 'guide'],
    ['/zh/practice/html/', 'practice', undefined], ['/zh/shelf/', 'shelf', undefined], ['/books/some-story/read/01/', 'shelf', undefined],
  ] as const) {
    assert.equal(sectionAt(path), section, path);
    assert.equal(bookAt(path), book, path);
  }
  assert.equal(siteSections('zh', 'practice')[0].id, 'practice');
  assert.equal(siteSections('zh', 'practice')[1].id, 'books');
});

test('a site index with a strange address, section or language is refused', () => {
  const index = buildSiteIndex('zh', emptyShelf), [entry] = index.entries;
  assert.deepEqual(readSiteIndex(JSON.parse(JSON.stringify(index)), 'zh'), index);
  for (const wrong of [null, {}, { ...index, version: 2 }, { ...index, entries: [{ ...entry, href: 'javascript:alert(1)' }] },
    { ...index, entries: [{ ...entry, href: '//elsewhere.example/' }] }, { ...index, entries: [{ ...entry, section: 'toString' }] },
    { ...index, entries: [{ ...entry, words: 'steps' }] }]) assert.throws(() => readSiteIndex(wrong, 'zh'));
  assert.throws(() => readSiteIndex(index, 'en'));
});

test('keys choose, open and close, and belong to the input method while it composes', () => {
  assert.deepEqual(searchKey({ key: 'ArrowDown' }, 0, 3), { action: 'select', active: 1 });
  assert.deepEqual(searchKey({ key: 'ArrowDown' }, 2, 3), { action: 'select', active: 2 });
  assert.deepEqual(searchKey({ key: 'ArrowUp' }, 0, 3), { action: 'select', active: 0 });
  assert.deepEqual(searchKey({ key: 'Enter' }, 0, 3), { action: 'open' });
  assert.deepEqual(searchKey({ key: 'Escape' }, -1, 0), { action: 'close' });
  assert.equal(searchKey({ key: 'Enter' }, -1, 3), undefined);
  for (const key of ['ArrowDown', 'Enter', 'Tab']) assert.equal(searchKey({ key }, -1, 0), undefined);
  for (const key of ['Escape', 'Enter', 'ArrowDown']) {
    assert.equal(searchKey({ key, isComposing: true }, 0, 3), undefined);
    assert.equal(searchKey({ key, keyCode: 229 }, 0, 3), undefined);
  }
});
