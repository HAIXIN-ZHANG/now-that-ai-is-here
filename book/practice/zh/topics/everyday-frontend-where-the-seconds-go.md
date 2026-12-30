---
name: 页面慢在哪：先量出是哪一段，再动手
line: 自己电脑上一眨眼就开了，李先生在公交车上等了十几秒。
need: 写过 React 组件，会开 Git 分支、提交；电脑上有 Chrome
time: 约 60 分钟
out: 一页在慢网络上也很快、不会跳的网页，和改之前改之后的数字
where: alley-screens
checked: 2026-12-31
---
## 讲解

请朋友来家里吃火锅，说好六点。

他六点到了，坐下，等到七点多，才吃上第一口。

他说，你家的火太小了。

你去买了一个大火的炉子。下一次，还是等到七点。

### 一个钟头不是一样东西

等，是好几段接在一起的。开门，出去买菜，把水烧开，端上桌。换炉子，只有烧水那一段会短。

网页也是这样。客人等的那几秒里，有等第一份网页回来的，有浏览器还不知道要拿什么的，有东西在路上的，有最后画出来的。只看一共几秒，每个人都会说是自己最熟的那一段。

```js
const dinner = { 开门: 2, 才想起来去买菜: 38, 水烧开: 15, 端上桌: 3 };
const total = Object.values(dinner).reduce((a, b) => a + b);
const [name, minutes] = Object.entries(dinner).sort((a, b) => b[1] - a[1])[0];

console.log('一共 ' + total + ' 分钟');
console.log('最长的一段：' + name + '，' + minutes + ' 分钟');
console.log('炉子快一倍，还要 ' + (total - dinner.水烧开 / 2) + ' 分钟');
```

打印出来：

```text
一共 58 分钟
最长的一段：才想起来去买菜，38 分钟
炉子快一倍，还要 50.5 分钟
```

炉子没有买错，只是买早了。

### 什么时候算到了

门开了，不算。桌上摆了筷子，也不算。锅端上来了，朋友才觉得，今天这顿饭开始了。

网页也挑了这样一个时刻：看得见的地方，最大的那一块，图或者一段字，画出来了。它叫 LCP，2.5 秒以内算好。

还有一样，说的不是快慢。朋友刚伸出筷子，你说等一下，把整张桌子往旁边挪了半尺，好再放一盘菜。他夹了个空。

网页也会这样，正要按下去，上面忽然多出一行字，按到了别的东西。跳了多少，记成一个数，叫 CLS，0.1 以内算好。

第三样叫 INP，是按下去以后，多久才有反应，200 毫秒以内算好。这一样，没有人来按，就量不出来。

### 在谁家量

你自己在家吃火锅，从来不用等。菜在冰箱里，锅在手边。

自己电脑上打开自己写的网页，也是这样，东西都在同一台机器里，路上那几段，差不多都是零。所以要扮成客人，用慢一点的手机，慢一点的网络，走一遍。Lighthouse 做的就是这件事。

它扮的只是一位客人。真的客人有的在山里，有的手机是六年前的，要知道他们等了多久，还得在他们那里量。

后来朋友又来了。这次菜买得早，他进门，锅已经在桌上冒气。

他没有说快。他说，你家的菜真新鲜。

## 主题 · 页面慢在哪：先量出是哪一段，再动手

### 开始前问

1. 平时觉得网页慢，都是怎么查的？打开过浏览器里的“网络”那一栏吗？
2. 电脑上有 Chrome 吗？量的时候要用它，会在后台自己开、自己关。
3. 用的是 Mac 还是 Windows？

### 起始代码

`alley-screens` 是巷尾电影院门厅的那块屏，手机上也能打开。上一个主题的文件夹要是还在，换个地方放，这里会新做一个。电影院、片子和人都是编的，海报是脚本画的。今天的票：

```text
CIN-34  今晚放什么，手机上要等很久

李先生：在公交车上想看看今晚放什么，标题出来了，下面空着，等了十几秒，
海报才一点一点下来。

小棠（前台）：我正要点片子，上面忽然多出一行黄的，说下雨可以借伞，点歪了。

老板：我手机上不慢啊。（他坐在路由器旁边）

阿杰：我电脑上也是一下就开了。图片我还特地加了 loading="lazy"，
都说加了会快。

做完的样子：
- 扮成普通手机、慢网络来量，最大的那一块 2.5 秒左右
- 打开以后，东西不再跳
- 大屏上的海报还是清楚的
- 合并说明里有改之前和改之后的数字，还有怎么量的
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-screens` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-34.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-screens';
const branch = 'cin-34';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\n什么都没动');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', '我']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-screens')) stop('这里的 alley-screens 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-screens 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
  git(['switch', '-q', '--orphan', branch]);
}

const names = [];
const put = (name, text) => {
  mkdirSync(dirname(at(name)), { recursive: true });
  writeFileSync(at(name), text);
  names.push(name);
};
const change = (name, from, to) => put(name, readFileSync(at(name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+08:00';
  const email = { 阿杰: 'jie', 小棠: 'tang' }[who] ?? 'practice';
  if (names.length) git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
*.tsbuildinfo
.env
`);
put('package.json', JSON.stringify({
  name: 'alley-screens', private: true, type: 'module',
  scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview', check: 'tsc', test: 'vite build --logLevel warn && node --test "test/*.test.ts"' },
  dependencies: { react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: {
    '@tailwindcss/vite': '^4.3.5', '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0',
    tailwindcss: '^4.3.5', typescript: '^6.0.3', vite: '^8.4.6',
  },
}, null, 2) + '\n');
put('tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], types: ['node', 'vite/client'], strict: true, noEmit: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', isolatedModules: true, jsx: 'react-jsx', allowImportingTsExtensions: true,
  },
  include: ['src', 'test', 'vite.config.ts'],
}, null, 2) + '\n');
put('vite.config.ts', `import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
});
`);
const html = (title, entry) => `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/${entry}.tsx"></script>
  </body>
</html>
`;
put('index.html', html('今晚放什么 · 巷尾电影院', 'lobby-main'));
const main = (name) => `import { createRoot } from 'react-dom/client';
import './app.css';
import { ${name} } from './${name}.tsx';

createRoot(document.getElementById('root')!).render(<${name} />);
`;
put('src/lobby-main.tsx', main('Lobby'));

put('README.md', `# alley-screens

巷尾电影院的门厅大屏，客人看今晚放什么

\`npm install\`，然后 \`npm run dev\`，打开它说的网址
`);
put('test/look.ts', `import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// 把一块屏画成 HTML，不开浏览器
export async function draw(name: 'Lobby') {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  try {
    return renderToStaticMarkup(createElement((await vite.ssrLoadModule('/src/' + name + '.tsx'))[name]));
  } finally {
    await vite.close();
  }
}
`);
change('package.json', '"check":', '"measure": "node scripts/measure.mjs",\n    "poster": "node scripts/poster.mjs",\n    "check":');
change('package.json', '"tailwindcss":', '"lighthouse": "^13.9.1",\n    "tailwindcss":');
put('.gitignore', readFileSync(at('.gitignore'), 'utf8') + 'reports/\n');
put('src/app.css', `@import "tailwindcss";

@theme {
  --color-brand: #1d4ed8;
}
`);
put('public/films.json', JSON.stringify([
  { id: 1, title: '借来的雨伞', when: '14:00', left: 31 },
  { id: 2, title: '第二个路灯', when: '19:30', left: 12 },
  { id: 3, title: '夜班公交', when: '22:15', left: 6 },
], null, 2) + '\n');
put('public/notice.json', '{ "says": "今天下雨，门口有伞可以借，看完还回来就行。" }\n');
put('src/films.ts', `export type Film = { id: number; title: string; when: string; left: number };
`);
put('src/Lobby.tsx', `import { useEffect, useState } from 'react';
import type { Film } from './films.ts';

export function Lobby() {
  const [films, setFilms] = useState<Film[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    fetch('/films.json').then((res) => res.json()).then(setFilms);
    // 通知在另一台机器上，总是慢一点
    setTimeout(() => fetch('/notice.json').then((res) => res.json()).then((data) => setNotice(data.says)), 1200);
  }, []);

  if (films.length === 0) return <p className="p-6">正在拿……</p>;
  return (
    <main className="mx-auto max-w-5xl p-6">
      {notice && <p className="mb-4 rounded-lg bg-amber-100 p-4 text-amber-900">{notice}</p>}
      <h1 className="text-3xl font-bold">今晚放什么</h1>
      <img className="mt-4 w-full rounded-xl" src="/poster.png" alt="《第二个路灯》的海报，下着雨，路灯亮着" loading="lazy" />
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-4">
            <h2 className="text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{film.when}，还有 {film.left} 个位子</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('scripts/poster.mjs', `// 画一张海报，下着雨，路灯亮着：npm run poster 800，就画一张 800 宽的 public/poster-800.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const width = Number(process.argv[2] ?? 2400);
const height = Math.round((width * 9) / 16);
let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const rows = Buffer.alloc((width * 3 + 1) * height);
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const [u, v] = [x / width, y / height];
    const lamp = Math.exp(-((u - 0.68) ** 2 * 3 + (v - 0.3) ** 2) * 14);
    const rain = Math.sin((u * 1.6 + v * 0.25) * 260) > 0.93 ? 14 : 0;
    const grain = (random() - 0.5) * 3 * (width / 2400) ** 3; // 缩小了，颗粒也跟着淡掉
    const at = y * (width * 3 + 1) + 1 + x * 3;
    [18 + 220 * lamp, 24 + 170 * lamp, 48 + 60 * lamp + 20 * v].forEach((color, i) => { rows[at + i] = Math.max(0, Math.min(255, color + rain + grain)); });
  }
}
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
const head = Buffer.alloc(13);
head.writeUInt32BE(width, 0);
head.writeUInt32BE(height, 4);
head.set([8, 2, 0, 0, 0], 8);
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
const name = process.argv[2] ? 'poster-' + width + '.png' : 'poster.png';
mkdirSync('public', { recursive: true });
writeFileSync('public/' + name, png);
console.log('public/' + name + '，' + width + ' × ' + height + '，' + Math.round(png.length / 1024) + ' KB');
`);
put('scripts/measure.mjs', `// 先 npm run build。它自己把打好的网站开起来，扮一台普通手机、普通的手机网络，量三次，取中间那次
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const site = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore' });
process.on('exit', () => site.kill());
for (let i = 0; i < 50 && !(await fetch('http://localhost:4173').catch(() => null)); i += 1) await new Promise((done) => setTimeout(done, 100));

mkdirSync('reports', { recursive: true });
const seconds = (ms) => (ms / 1000).toFixed(1) + ' 秒';
const runs = [];
for (const n of [1, 2, 3]) {
  // 真的把网络放慢来量；报告只写在 reports 里，不往外发
  execFileSync(process.execPath, ['node_modules/lighthouse/cli/index.js', 'http://localhost:4173/', '--quiet', '--no-enable-error-reporting', '--only-categories=performance',
    '--throttling-method=devtools', '--chrome-flags=--headless=new', '--output=json', '--output=html', '--output-path=reports/' + n], { stdio: ['ignore', 'ignore', 'inherit'] });
  const { audits } = JSON.parse(readFileSync('reports/' + n + '.report.json', 'utf8'));
  const parts = audits['lcp-breakdown-insight'].details.items.flatMap((item) => item.items ?? []).map((item) => item.duration);
  const run = { lcp: audits['largest-contentful-paint'].numericValue, cls: audits['cumulative-layout-shift'].numericValue, parts };
  runs.push(run);
  console.log('第 ' + n + ' 次  最大的那一块 ' + seconds(run.lcp) + '，跳动 ' + run.cls.toFixed(2));
}
const middle = runs.sort((a, b) => a.lcp - b.lcp)[1];
console.log('中间那次  最大的那一块 ' + seconds(middle.lcp) + '（2.5 秒以内算好），跳动 ' + middle.cls.toFixed(2) + '（0.1 以内算好）');
if (middle.parts.length === 4) {
  const [page, idle, load, paint] = middle.parts.map(seconds);
  console.log('这几秒花在：等网页 ' + page + '，还没去拿图 ' + idle + '，拿图 ' + load + '，画出来 ' + paint);
}
process.exit(0);
`);
put('test/look.test.ts', `import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('今晚的三部片子都在', () => {
  assert.equal(JSON.parse(readFileSync('dist/films.json', 'utf8')).length, 3);
});
`);
execFileSync(process.execPath, ['scripts/poster.mjs'], { cwd: root, stdio: 'ignore' });
names.push('public/poster.png');
commit('阿杰', '2026-12-22', '门厅放上今晚的海报，下雨天有通知');
console.log('好了，进去看看：cd ' + root + '，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-34.mjs`。没有 `alley-screens`，它就造一个；已经有的，它在里面另起一条分支 `cin-34`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-screens`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 180 MB 左右，大半是 Lighthouse。`npm test` 应该 1 个全绿。

`npm run build`，再 `npm run measure`，它会把打好的网站开起来，量三次，十几秒到一两分钟，网页越慢，量得越久。报告只存在自己电脑上的 `reports` 里，不往外发。

### 跳过小题

1. （第 1 步）`npm run dev` 开着的那个网址，为什么不拿来量？
2. （第 2 步）换成小图以后，还有一秒多，浏览器根本没有在拿图，它在等什么？
3. （第 3 步）`<img>` 上写了宽和高，图还没有到，网页为什么就不跳了？

### 学完能做到

- 说得出 LCP、CLS、INP 各在说什么，多少算好。
- 把“慢”拆成四段，先改最长的一段，改一处量一次。
- 让最要紧的图早一点开始拿，给晚到的东西先留好位子。

### 不讲

服务器回得慢（看“慢了、断了、找不到：三种坏法，三种说法”）、程序太大要拆开、WebP 和 AVIF 怎么转、字体、把量网页放进自动检查。

### 依据

[Web Vitals](https://web.dev/articles/vitals)、[让最大的那一块早点出来](https://web.dev/articles/optimize-lcp)、[让网页不跳](https://web.dev/articles/optimize-cls)、[先说好要哪张图](https://web.dev/articles/preload-responsive-images)、[自己量的和客人那里量的](https://web.dev/articles/lab-and-field-data-differences)、[Lighthouse 怎么放慢网络](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md)

写这个主题的时候用的是 Lighthouse 13。正文里的秒数，是在一台 Mac 上量的，你量到的会不一样，看的是改前改后差多少，和哪一段最长。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | `npm run build`，`npm run measure`，记下总数和四段；打开 `reports/2.report.html` 看一眼 | 说得出最长的是哪一段，先改什么 |
| 2 | 开分支 `fix-34`。做两张小一点的海报，让手机拿小的，大屏拿大的；再量 | 拿图那一段短下来；大屏拿到的还是 1600 宽的 |
| 3 | 写三个测试，再改：海报不等接口，位子留好，在 `index.html` 里先说好要哪张；再量 | 测试 4 个全绿；“还没去拿图”接近 0 |
| 4 | 给通知和三部片子留好位子；再量，在浏览器里看一遍；写合并说明，回阿杰的评论 | 跳动是 0 或者很接近；说明里有前后的数字 |

### 每步怎么带（只给 AI 看）

`make-cin-34.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

写主题的时候量到的，只用来对照，不要当成他的结果：

| 做到哪里 | 最大的那一块 | 还没去拿图 | 拿图 | 跳动 |
|---|---|---|---|---|
| 没有改 | 19.0 秒 | 1.7 秒 | 16.8 秒 | 0.21 |
| 第 2 步以后 | 3.8 秒 | 1.6 秒 | 1.6 秒 | 0.21 |
| 第 3 步以后 | 2.5 秒 | 0.0 秒 | 1.9 秒 | 0.08 |
| 第 4 步以后 | 2.5 秒 | 0.0 秒 | 1.9 秒 | 0.00 |

**第 1 步**
- 先讲：什么都还没有改，先量。没有改之前的数字，改完就说不清有没有用。
- 四段是：等网页、还没去拿图、拿图、画出来。先请他自己说最长的是哪一段，再说打算改什么。
- 量三次取中间那次，因为每次都会差一点。量的时候别同时跑别的重活。
- 提示：① `public` 里那张海报有多大，多少 KB？ ② 手机的屏幕有多宽？ ③ 阿杰和老板说不慢，他们说的是假话吗？
- 过关前问：报告里还有一个总分，要不要拿它当目标？
- 参考答案：看一眼可以。分数是几样东西合起来的，看不出是哪一段慢，客人也不会感觉到分数。票上写的是秒数和不跳，就盯这两样。

**第 2 步**
- 先讲：先改最长的一段，一次只改一样，改完就量。
- `npm run poster 800`，`npm run poster 1600`，在 `public` 里多出两张。原来那张 2400 宽，不再用，删掉。
- `srcSet` 写有哪几张、各多宽，`sizes` 写图在网页上占多宽，由浏览器去挑。`sizes` 量着写：手机上是整个宽度减去两边的空，大屏上最宽是 61rem。
- 必讲：很多手机的一个点，是两三个小点拼的，所以 375 宽的手机，拿 800 的那张刚好，不是浪费。
- 提示：① 在浏览器里看 `img` 的 `currentSrc`，就知道拿了哪张。 ② 先看小屏再拉宽，它会换成大的；反过来，大的已经有了，常常就不换了。
- 过关前问：还剩三四秒，现在最长的是哪几段？
- 参考答案：拿图和“还没去拿图”差不多长了。再把图弄小，只能省前一段。

**第 3 步**
- 先讲：标题早就能画了，海报也早就知道是哪张，都在等 `films.json`。先写三个会红的测试。
- `test/look.ts` 里的 `draw` 只画第一下，接口还没有回来，正好用来看一开始有什么。
- 要改的有三处。组件里：不再整页等 `films`，海报直接画；去掉 `loading="lazy"`；写上 `width`、`height` 和 `fetchPriority="high"`。`index.html` 里：加一行 `<link rel="preload" as="image">`，`imagesrcset`、`imagesizes` 和组件里一个字都不差。
- 必讲：这个网页的内容，要等 JavaScript 到了才画得出来。`index.html` 里先说好，浏览器读到那一行就可以去拿，不用等。试过把那一行去掉，“还没去拿图”又变回 1.0 秒。
- 必讲：两边写得不一样，可能会拿两张不同的图，白拿一张。第三个测试看的就是这个。
- 提示：① `width={1600} height={900}` 说的是比例，真正多大还是 CSS 说了算，要配上 `h-auto`。 ② `loading="lazy"` 不是坏东西，是给下面看不见的图用的。
- 过关前问：拿图那一段，从 1.6 秒变成了 1.9 秒，是不是改坏了？
- 参考答案：没有。现在它跟 JavaScript 同时在路上，分着用一条网络，自己那一段长了一点，可是出发早了，总的短了。所以每一段都要看，最后看总数。

**第 4 步**
- 先讲：秒数够了，还有小棠那一条。请他先说，现在还有哪两样东西是晚到的。
- 通知：一开始就把那一块画出来，写“正在看今天的通知……”，用 `min-h` 留够两行的高度。片子：先摆三个一样高的空位。
- 位子留多高，要在手机上看真的那句话占几行，不要猜。
- 必讲：没有通知的日子，也不能把那一块收掉，收掉一样会跳。可以写一句平常的话，这个问老板。
- 在浏览器里看：375 宽和大屏各一遍，刷新的时候盯着片子那几行，看它们动不动。
- 你扮阿杰，留一条：“`fetchPriority="high"` 这么好用，那我把所有图都加上，全都快。”
- 必讲：对了一半，它确实让海报先走。可是网络就那么宽，每一张都说自己最急，就等于没有说。留给最大的那一张。
- 过关前问：量出来是 2.5 秒，能不能跟李先生说，以后你打开就是 2.5 秒？
- 参考答案：不能。这是一台扮出来的手机，用来比改前改后。李先生那里几秒，要在真的客人的浏览器里量，看四个人里有三个能不能在 2.5 秒以内。INP 更是只有真的有人按，才量得到。

### 跳过小题的答案（只给 AI 看）

1. 开发时的文件没有打包压缩，还多了改代码用的东西，跟客人拿到的不是一份，要量打好的。
2. 等 JavaScript 到，跑起来，再等 `films.json` 回来，才画出 `<img>`；图上还写着 `lazy`，要排好版，确定看得见才去拿。
3. 浏览器从宽和高知道了比例，图没有到，就先按这个比例空出一块。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/Lobby.tsx`：

```tsx
import { useEffect, useState } from 'react';
import type { Film } from './films.ts';

// 还没有拿到的时候，先摆三个一样高的空位
const waiting: Film[] = [1, 2, 3].map((id) => ({ id, title: '……', when: '……', left: 0 }));

export function Lobby() {
  const [films, setFilms] = useState(waiting);
  const [notice, setNotice] = useState('正在看今天的通知……');
  useEffect(() => {
    fetch('/films.json').then((res) => res.json()).then(setFilms);
    // 通知在另一台机器上，总是慢一点
    setTimeout(() => fetch('/notice.json').then((res) => res.json()).then((data) => setNotice(data.says)), 1200);
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <p className="mb-4 min-h-20 rounded-lg bg-amber-100 p-4 text-amber-900 sm:min-h-14">{notice}</p>
      <h1 className="text-3xl font-bold">今晚放什么</h1>
      <img
        className="mt-4 h-auto w-full rounded-xl"
        src="/poster-1600.png"
        srcSet="/poster-800.png 800w, /poster-1600.png 1600w"
        sizes="(min-width: 64rem) 61rem, calc(100vw - 3rem)"
        width={1600}
        height={900}
        fetchPriority="high"
        alt="《第二个路灯》的海报，下着雨，路灯亮着"
      />
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-4">
            <h2 className="text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{films === waiting ? '正在拿……' : `${film.when}，还有 ${film.left} 个位子`}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="preload" as="image" imagesrcset="/poster-800.png 800w, /poster-1600.png 1600w" imagesizes="(min-width: 64rem) 61rem, calc(100vw - 3rem)" fetchpriority="high" />
    <title>今晚放什么 · 巷尾电影院</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/lobby-main.tsx"></script>
  </body>
</html>
```

`test/look.test.ts`：

```ts
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { draw } from './look.ts';

test('今晚的三部片子都在', () => {
  assert.equal(JSON.parse(readFileSync('dist/films.json', 'utf8')).length, 3);
});

// 接口还没有回来的时候，网页上那张海报
const poster = async () => /<img[^>]*>/.exec(await draw('Lobby'))?.[0] ?? '';

test('不用等接口，海报一开始就在，位子也留好了', async () => {
  const img = await poster();
  assert.ok(img, '一开始没有海报');
  assert.match(img, / width="\d+"/);
  assert.match(img, / height="\d+"/);
  assert.ok(!img.includes('loading="lazy"'), '最要紧的一张，不能等');
});

test('手机拿到的海报，不超过 200 KB', async () => {
  const small = /srcSet="([^ ]+) /i.exec(await poster())?.[1] ?? /src="([^"]+)"/.exec(await poster())?.[1] ?? '/poster.png';
  assert.ok(statSync('dist' + small).size < 200 * 1024, small + ' 太大');
});

test('index.html 里先说好要哪张，和网页上用的一样', async () => {
  const preload = /<link rel="preload" as="image"[^>]*>/.exec(readFileSync('dist/index.html', 'utf8'))?.[0] ?? '';
  const of = (tag: string, name: string) => new RegExp(name + '="([^"]*)"', 'i').exec(tag)?.[1];
  assert.ok(of(preload, 'imagesrcset'), '没有先说');
  assert.equal(of(preload, 'imagesrcset'), of(await poster(), 'srcset'));
  assert.equal(of(preload, 'imagesizes'), of(await poster(), 'sizes'));
});
```

`public` 里有 `poster-800.png` 和 `poster-1600.png`，没有 `poster.png`。`reports` 不提交。

回阿杰：“海报加了，是有用的。别的图先不加，都说最急，就没有谁急了。`lazy` 也不是错的，等下面放了演员照片，就轮到它。”

### 常见错误（只给 AI 看）

- 在自己电脑上刷新几下，觉得快了，就写“已优化”。
- 一次改五样，数字好了，不知道是哪一样的功劳。
- 最上面、最大的那张图写着 `loading="lazy"`。
- 只盯着总分，分数上去了，小棠还是点歪。
- 自己另外开着一个网站，正好占着 4173，量的就是那一个。先关掉再量。
- 拿 Lighthouse 平常的算法和这里的数字比。它平常是先快快地打开一遍，再算出慢网络上要多久；这里的脚本是真的把网络放慢。两种都可以，不要混着比。

### 讲清楚

1. 用一分钟讲给老板听：你手机上不慢，为什么还要改？
2. 英文试一句：How would you find out why a page feels slow?

答案要点（只给 AI 看）：

1. 老板坐在路由器旁边，李先生在公交车上，网络不一样。扮成慢网络量，原来要等十几秒，几乎都在等一张很大的海报；换成合适的大小，再早点去拿，就只要两三秒了。数字拿量到的说，不说术语也讲得通。
2. I'd measure first, on the production build with a slow network and a slower CPU, because it always feels fast on my own machine. Lighthouse gives me LCP and layout shift, and I break LCP into parts to see whether we're waiting for the server, for the browser to discover the image, or for the download. I fix the longest part, measure again, and then check real-user data, because one simulated phone isn't our customers.

### 下一个主题

“前端天天用的”这几个主题到这里。海报现在下来得很快，李先生看清了，说，原来路灯是亮着的。
