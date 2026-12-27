import assert from 'node:assert/strict';
import test from 'node:test';
import { alternateLocalePath, defaultLocale, getMessages } from '../site/config/i18n.ts';
import { chapterManifest } from '../site/content/manifest.ts';

test('localized book identity and English catalog labels preserve the separate edition identities', () => {
  assert.equal(getMessages('en').description, "Stories from the system behind the code you didn't write");
  assert.equal(getMessages('zh').description, 'AI 写的代码背后，那套系统的故事');
  assert.equal(getMessages('en').title, 'AI Wrote It. It Runs. Then What?');
  assert.equal(getMessages('zh').title, 'AI 写完了，能跑，然后呢？');
  assert.deepEqual(Object.keys(getMessages('en').chapterLabels), ['opening', 'G01', 'F01', 'P810']);
  for (const chapter of chapterManifest) {
    assert.equal(chapter.locale, 'zh');
    const englishLabel = getMessages('en').chapterLabels[chapter.id];
    if (englishLabel) assert.doesNotMatch(englishLabel, /\p{Script=Han}/u);
    assert.equal(getMessages('zh').chapterLabels[chapter.id] ?? chapter.title, chapter.title);
  }
});

test('availability reflects a public count without importing the source manifest into shared messages', () => {
  assert.match(getMessages('en').availableNotice(chapterManifest.length), /^51 pieces in each language[.]$/);
  assert.match(getMessages('zh').availableNotice(chapterManifest.length), /中文完整版 · 共 51 篇可阅读/);
  assert.equal(getMessages('en').chapterLabels.F01, 'How the Browser Builds a Page');
});

test('English is default and unknown languages are rejected', () => {
  assert.equal(defaultLocale, 'en');
  assert.equal(getMessages().lang, 'en');
  assert.equal(getMessages('zh').lang, 'zh-CN');
  assert.throws(() => Reflect.apply(getMessages, undefined, ['fr']), /Unsupported locale/);
});

test('language switching preserves the current page without doubling the deployment prefix', () => {
  const cases = [
    ['/', 'en', '', '/zh/'],
    ['/read/', 'en', '', '/zh/read/'],
    ['/zh/', 'zh', '', '/'],
    ['/zh/read/', 'zh', '', '/read/'],
    // The old bookshelf addresses show the home page, so the switch leads to the other home page.
    ['/books/', 'en', '', '/zh/'],
    ['/zh/books/', 'zh', '', '/'],
    ['/now-that-ai-is-here/zh/books/', 'zh', '/now-that-ai-is-here', '/'],
    ['/books/ai-wrote-it/', 'en', '', '/zh/books/ai-wrote-it/'],
    ['/zh/books/ai-wrote-it/', 'zh', '', '/books/ai-wrote-it/'],
    ['/zh/books/everyday-life/', 'zh', '', '/books/everyday-life/'],
    // Practice has no English edition yet, so the switch leads to the English home page.
    ['/zh/practice/', 'zh', '', '/'],
    ['/now-that-ai-is-here/zh/practice/git-and-github/', 'zh', '/now-that-ai-is-here', '/'],
    ['/now-that-ai-is-here/', 'en', '/now-that-ai-is-here', '/zh/'],
    ['/now-that-ai-is-here/zh/', 'zh', '/now-that-ai-is-here', '/'],
    ['/now-that-ai-is-here/read/', 'en', '/now-that-ai-is-here', '/zh/read/'],
    ['/now-that-ai-is-here/zh/read/', 'zh', '/now-that-ai-is-here', '/read/'],
  ] as const;
  for (const [pathname, locale, basePath, expected] of cases) {
    assert.equal(alternateLocalePath(pathname, locale, basePath), expected);
  }
});

test('both locale accent groups name all six independent choices', () => {
  assert.deepEqual([getMessages('en').systemTheme, getMessages('en').dayTheme, getMessages('en').nightTheme], ['System', 'Light', 'Dark']);
  assert.deepEqual([getMessages('zh').dayTheme, getMessages('zh').nightTheme], ['浅色', '深色']);
  for (const locale of ['en', 'zh'] as const) {
    const m = getMessages(locale);
    assert.ok(m.accentColor.trim());
    assert.deepEqual(Object.keys(m.accentNames), ['blue', 'green', 'purple', 'orange', 'rose', 'graphite']);
    assert.equal(new Set(Object.values(m.accentNames)).size, 6);
    for (const label of Object.values(m.accentNames)) assert.ok(label.trim());
  }
});
