// npm run shelf:samples [number of books] [port]
// Fills a temporary folder with invented books and opens the shelf with them, to look at its layout.
// The texts say that they are samples. Nothing here reads a private book or writes into the repository.
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { penName } from '../site/config/rights.ts';
import type { BookFile, Names, SharedNames } from '../site/content/shelf-file.ts';

type Sample = Pick<BookFile, 'title' | 'line' | 'category'> & {
  tags: string[]; zh?: number; en?: number; finished?: boolean;
  more?: Partial<Pick<BookFile, 'series' | 'origin' | 'credit' | 'note'>>;
};
const title = (zh?: string, en?: string): Names => ({ ...(zh ? { zh } : {}), ...(en ? { en } : {}) });

// The first twelve show each case that a card or a filter has to handle.
const chosen: Sample[] = [
  { title: title('雨停之前先别回家', 'Stay Until the Rain Stops'), line: title('便利店的伞卖完了，人也都没走。', 'The shop ran out of umbrellas. Nobody left.'), category: 'short-stories', tags: ['everyday-life', 'convenience-store'], zh: 1, en: 1, finished: true },
  { title: title('把冰箱重新排一遍'), line: title('先处理昨天，再处理上个月。'), category: 'essays', tags: ['everyday-life', 'fridge'], zh: 12, finished: true },
  { title: title('重生之我在公司修打印机'), line: title('第三次醒来，卡纸的还是那一台。'), category: 'novels', tags: ['work-life', 'science-fiction', 'printer'], zh: 8 },
  { title: title(undefined, 'Oh.'), line: title(undefined, 'A very short reply, and everything it did not say.'), category: 'short-stories', tags: ['everyday-life', 'messages'], en: 1, finished: true },
  { title: title('半页纸'), line: title('只写了半页，剩下的半页留着。'), category: 'essays', tags: ['everyday-life'], zh: 1, finished: true },
  { title: title('飞船晚点四十年', 'The Spaceship Is Forty Years Late'), line: title('广播说，请各位旅客再等一等。', 'Passengers are kindly asked to wait a little longer.'), category: 'novels', tags: ['science-fiction', 'waiting', 'ship'], zh: 24, en: 3, more: { series: { id: 'late-ships', place: 1 } } },
  { title: title('飞船晚点四十一年'), line: title('这一次，乘客也没有来。'), category: 'novels', tags: ['science-fiction', 'waiting', 'ship'], zh: 5, more: { series: { id: 'late-ships', place: 2 } } },
  { title: title('月球上没有周一'), line: title('请假条只写了一行：今天在月球。'), category: 'novels', tags: ['science-fiction', 'work-life', 'day-off'], zh: 16, finished: true },
  { title: title('末班地铁多了一站'), line: title('报站的声音停了一下，念出一个线路图上没有的名字。'), category: 'novels', tags: ['science-fiction', 'mystery', 'underground', 'waiting'], zh: 3 },
  { title: title('周末在冰箱里过冬'), line: title('温度调到四度，刚好够想一件事。'), category: 'short-stories', tags: ['fantasy', 'fridge', 'day-off'], zh: 1, finished: true },
  { title: title('一只猫接手了我的工作交接文档，并且逐条写下了它的反对意见'), line: title('第十七条：这里应该有一个罐头。'), category: 'essays', tags: ['work-life', 'cat'], zh: 1, finished: true },
  { title: title('雾里开来一辆空车', 'An Empty Car Comes Out of the Fog'), line: title('车门开了，没有人下来。', 'The door opened and nobody got out.'), category: 'novels', tags: ['mystery', 'underground'], zh: 11, en: 11, finished: true,
    more: { origin: 'translation', credit: { zh: '译自一本并不存在的样书', en: 'Translated from a sample book that does not exist' }, note: { zh: '样书提示：结尾有一场很大的雾。' } } },
];

const places = ['楼下', '九楼', '隔壁', '车站', '会议室', '洗衣店', '天台', '海边', '电梯里', '旧书店', '便利店', '窗台上', '停车场'];
const events = ['有人在搬钢琴', '下了一整天的雪', '剩最后一块饼干', '丢了一把钥匙', '多出一扇门', '没有人说话', '来了一只猫', '灯一直亮着', '住着一位邮差', '正在开一场很长的会', '停了三分钟的电', '有一台不肯关机的电脑', '藏着去年的夏天', '寄来一封退信', '走失了一个星期三', '种了十二棵葱'];
const topics = ['science-fiction', 'mystery', 'fantasy', 'history', 'romance', 'work-life', 'everyday-life'];
const freeTags = ['cat', 'waiting', 'fridge', 'printer', 'day-off', 'messages', 'underground'];

function invented(index: number): Sample {
  const at = places[index % places.length], what = events[index % events.length], kind = index % 5;
  return {
    title: title(at + what), line: title(`说起来有点奇怪，${at}${what}。`), category: kind < 2 ? 'novels' : kind < 4 ? 'short-stories' : 'essays',
    tags: [topics[index * 3 % topics.length], ...(index % 4 ? [freeTags[index % freeTags.length]] : [])],
    zh: kind < 2 ? 2 + index % 9 : 1, finished: kind > 1 || index % 3 === 0,
  };
}

const names = (rows: Record<string, [zh: string, en: string]>): SharedNames => Object.fromEntries(Object.entries(rows).map(([id, [zh, en]]) => [id, { zh, en }]));
const tags = names({
  cat: ['猫', 'Cats'], waiting: ['等待', 'Waiting'], ship: ['飞船', 'Spaceships'], fridge: ['冰箱', 'Fridges'], printer: ['打印机', 'Printers'],
  'day-off': ['请假', 'Days off'], messages: ['消息', 'Messages'], underground: ['地铁', 'Underground'], 'convenience-store': ['便利店', 'Convenience stores'],
});

const text = {
  zh: (chapter: number, length: number) => `# 第 ${chapter} 段样稿\n\n` + Array.from({ length }, (_, i) =>
    `这是样书的第 ${i + 1} 段。它只用来看版式，不是一本真的书，写到哪里算哪里，读者可以随时合上它去吃饭。`).join('\n\n') + '\n',
  en: (chapter: number, length: number) => `# Sample text ${chapter}\n\n` + Array.from({ length }, (_, i) =>
    `This is paragraph ${i + 1} of a sample book. It only shows the layout, it is not a real book, and you may close it at any time.`).join('\n\n') + '\n',
};

/** Writes the first `count` sample books into a new folder of its own. */
export function writeSamples(folder: string, count: number) {
  mkdirSync(folder, { recursive: true });
  writeFileSync(path.join(folder, 'tags.json'), JSON.stringify(tags, null, 2));
  writeFileSync(path.join(folder, 'series.json'), JSON.stringify(names({ 'late-ships': ['晚点的飞船', 'Late ships'] }), null, 2));
  for (let index = 0; index < count; index++) {
    const { zh = 0, en = 0, finished = false, more, ...book } = chosen[index] ?? invented(index);
    const home = path.join(folder, 'sample-' + String(index + 1).padStart(3, '0'));
    const file: BookFile = {
      ...book, ...more, original: zh ? 'zh' : 'en', finished: zh && en ? { zh: finished, en: finished && en >= zh } : finished,
      // Both parts, and one book that the author picked.
      authorPart: index % 3 ? 'support' : 'lead', ...index === 2 ? { hot: true } : {},
      rights: { licence: 'all-rights-reserved', author: { ...penName }, year: 2026 },
    };
    for (const [locale, chapters] of [['zh', zh], ['en', en]] as const) {
      if (!chapters) continue;
      mkdirSync(path.join(home, locale), { recursive: true });
      for (let chapter = 1; chapter <= chapters; chapter++) {
        writeFileSync(path.join(home, locale, String(chapter).padStart(2, '0') + '.md'), text[locale](chapter, 4 + (index * 7 + chapter) % 40));
      }
    }
    writeFileSync(path.join(home, 'book.json'), JSON.stringify(file, null, 2));
  }
}

if (import.meta.main) {
  const [count = '12', port = '4401'] = process.argv.slice(2);
  if (!/^[1-9]\d{0,2}$/.test(count)) throw new Error('How many books? npm run shelf:samples 12');
  const folder = path.join(tmpdir(), `now-that-ai-is-here-samples-${count}-${port}`);
  // Only this command writes here, so an earlier set can go.
  rmSync(folder, { recursive: true, force: true });
  writeSamples(folder, Number(count));
  console.log(`${count} invented books. The shelf: http://127.0.0.1:${port}/zh/shelf/`);
  const preview = spawn(process.execPath, ['scripts/shelf.ts', 'preview', port], {
    cwd: fileURLToPath(new URL('../', import.meta.url)), stdio: 'inherit', env: { ...process.env, SHELF_DRAFTS: folder },
  });
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => preview.kill(signal));
  preview.on('exit', code => {
    rmSync(folder, { recursive: true, force: true });
    process.exitCode = code ?? 0;
  });
}
