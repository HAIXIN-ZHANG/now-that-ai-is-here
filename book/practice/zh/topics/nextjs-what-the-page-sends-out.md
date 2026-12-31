---
name: 网页送出去了什么：哪些代码在服务器上跑
line: 片商要几成，客人在网页源代码里看得一清二楚。
need: 写过 React 组件，用过 useState 和 props，会开 Git 分支、提交
time: 约 50 分钟
out: 一个只把该送的送出去的页面，和两个会替你翻包裹的测试
where: alley-cinema
checked: 2026-12-30
---
## 讲解

朋友过生日，在另一个城市。你打算寄一个箱子过去。

蛋糕在家烤好，切好，整个放进去。他打开就能吃，用不着烤箱，也用不着看菜谱。

气球就不行了。吹好的气球寄不了，你得寄瘪的，再放一个打气筒，让他自己在那边吹。

### 蛋糕和气球

一个网页也是这样寄出去的。

有些东西，在服务器上做好就行：片名、介绍、一张价目表。算好了，送过去的是结果，做的过程留在家里。在 Next.js 里，`app` 文件夹下的组件，不特别说，就是这一种，叫**服务器组件**。

有些东西要到了对方手里才动得起来：点一下加一，拉一下展开。这种组件连代码带打气筒，都得寄过去。文件最上面写一行 `'use client'`，说的就是这个，叫**客户端组件**。

名字容易让人想岔。`'use client'` 不是“只在浏览器里跑”。寄之前，你在家也会先吹一次，拍张照放在箱子最上面，他一打开先看见照片，再慢慢吹。服务器也会先跑它一次，把第一眼的样子写进网页，到了浏览器再跑一次，按钮才会动。

所以它的意思是：**这个文件，要寄出去。**

### 一不小心寄多了

箱子好大，你图省事，把厨房台面上的东西一把全扫进去了。

外婆的菜谱也在里面，背面写着，糖只放一半，别告诉别人。

`'use client'` 写在一个大文件上，就是这么一扫。这个文件引用了谁，谁也跟着进箱子。还有一条路更不起眼：服务器组件把一整个对象递给客户端组件，对象里有什么，也都写在网页里寄出去，用没用到都一样。

```js
const cake = { name: '柠檬蛋糕', slices: 8, secret: '糖只放一半' };
console.log(JSON.stringify(cake));

const { name, slices } = cake;
console.log(JSON.stringify({ name, slices }));
```

打印出来：

```text
{"name":"柠檬蛋糕","slices":8,"secret":"糖只放一半"}
{"name":"柠檬蛋糕","slices":8}
```

他没往箱子底下翻，不等于里面没有。网页上没显示的，按“查看网页源代码”就看得到。

### 只寄打气筒

那就分开装。整张桌子留在家里做，要吹的那几个气球，单独包成一小包。

一页里往往只有一两处会动，`'use client'` 就写在那一两处的小文件上，别的照旧。递给它们的东西，一样一样挑，要名字就给名字，要单价就给单价。

要是一段能收起来的介绍呢？会动的只是那个开关。介绍可以在服务器上写好，当作 `children` 塞进去，开关只管开和关，里面装的什么，它不用知道。

### 贴一张条

菜谱上可以贴一张条：不许出门。

在一个文件最上面写 `import 'server-only'`，以后谁在客户端组件里引用它，打包的时候就停下来，说是哪个文件引用的。

不过条子只贴在菜谱上。你要是把那句“糖只放一半”抄在贺卡里，条子拦不住。所以寄之前，还是把箱子打开看一眼。

朋友收到了，打电话来，说蛋糕很好吃，就是好像不太甜。

## 主题 · 网页送出去了什么：哪些代码在服务器上跑

### 开始前问

1. 用过 Next.js 吗？没用过也可以，会写 React 组件就行。
2. `'use client'` 见过吗？你觉得它是什么意思？先说，不用对。
3. 用的是 Mac 还是 Windows？

### 起始代码

`alley-cinema` 是巷尾电影院的网站，电影院、电影和人都是编的。阿杰写了第一版，只有一页：今晚放什么，算一算几张票多少钱。今天的票：

```text
CIN-04  不该看到的，客人看到了

小棠（前台）：昨晚一位客人来包场，开口就说“我知道你们最低能让到二十八块”。
他说网页里写着，我翻来翻去没找到。他还知道片商要几成。

做完的样子：
- 和片商怎么分账、最低能让到多少，客人怎么翻都翻不到
- 页面长得一样，两个按钮和算钱照样能用
- 下次谁再放进去，有东西会拦住
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-cinema` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-04.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-04';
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
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-cinema')) stop('这里的 alley-cinema 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-cinema 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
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
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
.next/
next-env.d.ts
*.tsbuildinfo
.env
data/
`);
put('README.md', `# alley-cinema

巷尾电影院的网站。只有一个厅，六十个位子。

- \`npm install\`，然后 \`npm run dev\`，用浏览器打开 http://localhost:3000
- \`npm test\` 会先 \`npm run build\`，再把打好的网站开起来问，要等十几秒
`);
put('package.json', JSON.stringify({
  name: 'alley-cinema', private: true, type: 'module',
  scripts: { dev: 'next dev', build: 'next build', start: 'next start', test: 'next build && node --test "test/*.test.ts"' },
  dependencies: { next: '^16.4.6', react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: { '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0', typescript: '^6.0.3' },
}, null, 2) + '\n');
put('tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], strict: true, noEmit: true, esModuleInterop: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true, isolatedModules: true, jsx: 'react-jsx', incremental: true,
    allowImportingTsExtensions: true, allowJs: true, plugins: [{ name: 'next' }], paths: { '@/*': ['./*'] },
  },
  include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts', '.next/dev/types/**/*.ts'],
  exclude: ['node_modules'],
}, null, 2) + '\n');
put('next.config.ts', `import type { NextConfig } from 'next';

const config: NextConfig = {
  // 用 AI 工具开 npm run dev 的时候，别自己多写一个 AGENTS.md
  agentRules: false,
};
export default config;
`);
put('app/layout.tsx', `import type { ReactNode } from 'react';

export const metadata = { title: '巷尾电影院' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body style={{ fontFamily: 'system-ui', maxWidth: 640, margin: '2rem auto', padding: '0 1rem', lineHeight: 1.7 }}>{children}</body>
    </html>
  );
}
`);
put('test/site.ts', `import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

// 把打好的网站开在一个空着的端口上，测试完关掉
export async function openSite(env: Record<string, string> = {}) {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address() as { port: number };
  probe.close();
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], { stdio: 'ignore', env: { ...process.env, ...env } });
  child.unref();
  process.on('exit', () => { child.kill(); });
  const url = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 100; i += 1) {
    if (await fetch(url).then(() => true, () => false)) return url;
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('网站没有开起来');
}
`);

put('lib/film.ts', `export type Film = { title: string; minutes: number; about: string; deal: string };

export const tonight: Film = {
  title: '借来的雨伞',
  minutes: 96,
  about: '一把伞，在一条街上借来借去，最后回到第一个人手上。那天没有下雨。',
  deal: '片商要四成六，一月十二日以后可以换片',
};
`);
put('lib/prices.ts', `// ask 是墙上贴的价钱，least 是包场最低能让到多少，前台自己知道就好
export const prices = {
  weekday: { name: '平日', ask: 45, least: 28 },
  weekend: { name: '周末', ask: 60, least: 37 },
};
export type Day = keyof typeof prices;
`);
put('app/page.tsx', `import { tonight } from '@/lib/film';
import { FilmView } from './film-view';

export default function Home() {
  console.log('page.tsx 在跑');
  return <FilmView film={tonight} />;
}
`);
put('app/film-view.tsx', `'use client';

import { useState } from 'react';
import type { Film } from '@/lib/film';
import { type Day, prices } from '@/lib/prices';

export function FilmView({ film }: { film: Film }) {
  const [day, setDay] = useState<Day>('weekday');
  const [count, setCount] = useState(1);
  const [open, setOpen] = useState(false);
  console.log('film-view.tsx 在跑');

  return (
    <main>
      <h1>今晚放《{film.title}》</h1>
      <p>{film.minutes} 分钟</p>
      <button onClick={() => setOpen(!open)}>{open ? '收起' : '讲什么的'}</button>
      {open && <p>{film.about}</p>}
      <h2>算一算</h2>
      <p>
        {(Object.keys(prices) as Day[]).map((d) => (
          <label key={d}><input type="radio" name="day" checked={d === day} onChange={() => setDay(d)} />{prices[d].name} </label>
        ))}
      </p>
      <p>
        <button onClick={() => setCount(Math.max(1, count - 1))}>少一张</button> {count} 张 <button onClick={() => setCount(count + 1)}>多一张</button>
      </p>
      <p>一共 <output>{prices[day].ask * count}</output> 元</p>
      <h2>怎么来</h2>
      <p>菜市场后门往里走，第二个路灯右边。楼梯很窄，请慢一点。</p>
    </main>
  );
}
`);
put('test/tonight.test.ts', `import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { openSite } from './site.ts';

let url = '';
before(async () => { url = await openSite(); });

test('今晚的页面上有片名和多长', async () => {
  const html = await (await fetch(url)).text();
  assert.match(html, /借来的雨伞/);
  assert.match(html, /96/);
});
`);
commit('阿杰', '2026-11-24', '今晚放什么，可以算一算多少钱');
console.log('好了，进去看看：cd alley-cinema，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-04.mjs`。没有 `alley-cinema`，它就造一个；已经有的，它在里面另起一条分支 `cin-04`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-cinema`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 380 MB 左右。`npm test` 会先把网站打包，再把打好的开起来问，要等十几秒，应该 1 个全绿。

平时改代码用 `npm run dev`，打开 http://localhost:3000 。要看真正寄出去的是什么，先停掉它，用 `npm run build`，再 `npm start`，地址一样。

### 跳过小题

1. （第 1 步）写了 `'use client'` 的组件，服务器上还会跑吗？
2. （第 1 步）网页上没有显示 `film.deal`，客人是从哪里看到的？
3. （第 4 步）`import 'server-only'` 拦得住什么，拦不住什么？

### 学完能做到

- 指着一个组件，说得出它在哪里跑，代码会不会送到浏览器。
- 把 `'use client'` 收到会动的那一小块，递过去的东西一样一样挑。
- 用测试和 `server-only` 看着，不让不该送的送出去。

### 不讲

去哪里取数据、放多久（下一个主题）、表单、登录以后谁能看什么、怎么把脚本变小、`'use server'`。

### 依据

[Next.js：服务器组件和客户端组件](https://nextjs.org/docs/app/getting-started/server-and-client-components)、[Next.js：两边的界线](https://nextjs.org/docs/app/guides/server-and-client-boundary)、[Next.js：数据安全](https://nextjs.org/docs/app/guides/data-security)、[React：use client](https://react.dev/reference/rsc/use-client)

写这个主题的时候用的是 Next.js 16。装好以后，跟这个版本一致的文档也在 `node_modules/next/dist/docs` 里，拿不准就先看那里，别凭记忆。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打包，开起来，在网页源代码和脚本里把那两样找出来。再看两句 `console.log` 各在哪里出现 | 说得出两样各是从哪条路出去的 |
| 2 | 开分支 `fix-04`，写两个测试：把客人拿得到的全拿一遍，里面不许有那两样 | 在旧代码上，两个新的都是红的，原来那个是绿的 |
| 3 | 拆开 `film-view.tsx`：会动的留成两个小的客户端组件，其余搬回 `page.tsx` | 测试 3 个全绿，页面和按钮跟原来一样 |
| 4 | 给 `lib` 里两个文件加上 `server-only`，故意引用一次看它拦；写下合并说明，回阿杰的评论 | 引用了就打不了包，还原以后测试 3 个全绿 |

### 每步怎么带（只给 AI 看）

`make-cin-04.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：小棠翻来翻去没找到，因为她看的是页面。我们看寄出去的东西。
- 找第一样：打开网页，右键“查看网页源代码”，搜“四成六”。在最下面的一段 `<script>` 里，整个 `film` 都在。这是**递过去**的：`page.tsx` 把整个对象当作 `film` 递给了客户端组件。
- 找第二样：源代码里搜 `least` 搜不到。打开开发者工具的 Network，刷新，在所有脚本里搜 `least:28`（Chrome 里 Mac 按 Command + Option + F，Windows 按 Ctrl + Shift + F）。它在打包好的脚本里。这是**引用**进去的：`film-view.tsx` 引用了 `lib/prices.ts`。
- 两句 `console.log`：用 `npm run dev` 看。终端里两句都有。浏览器的 Console 里，`film-view.tsx` 那句是浏览器自己打的；`page.tsx` 那句前面有一个灰色的小标签，那是开发的时候 Next.js 把服务器的话抄一份过来给你看，不是浏览器跑的。用 `npm start` 再看，浏览器里就只剩 `film-view.tsx` 了。
- 提示：① 先搜片名，看看它在源代码里出现几次。 ② `film-view.tsx` 第一行写着什么？它引用了谁？ ③ “讲什么的”没点开的时候，介绍在不在源代码里？
- 过关前问：把 `{film.deal}` 从页面上删掉，有用吗？
- 参考答案：页面上本来就没有写它。只要整个对象还递过去，它就在。

**第 2 步**
- 先讲：先写测试，免得改完靠眼睛找。客人拿得到的有三样：网页、点链接换页时拿的那份数据、网页用到的每一个脚本。
- 必讲：换页的那份数据，请求的时候带上 `RSC: 1` 就拿得到。脚本的地址从前两样里找，都在 `/_next/static/` 下面，一个一个拿回来，接成一长串，再找不该有的字。
- 请他用 `assert.ok(!all.includes(…), '一句话')`，不要用 `doesNotMatch`，不然红的时候会把整个网页打在屏幕上。
- 第二个测试也要认一样该在的，例如“平日”，不然哪天那一块整个不见了，测试也是绿的。
- 过关前问：为什么不直接数 `'use client'` 有几个？
- 参考答案：数的是写法。客人关心的是拿到了什么，换一种写法漏出去，数不出来。

**第 3 步**
- 先讲：从上到下问，这一块会动吗？片名、多长、怎么来，都不会动。会动的只有两处：展开介绍，算钱。
- `more.tsx`：只管开和关，介绍当作 `children` 递进去，还是在 `page.tsx` 里写。
- `calculator.tsx`：不再引用 `lib/prices.ts`，改成收一个 `days`，每天只有名字和单价，`page.tsx` 里挑好了再递。
- 提示：① 先把整段搬回 `page.tsx`，看它报什么错，报错的那几行就是会动的。 ② 函数递不过去，按钮按下去做什么，写在客户端组件自己里面。 ③ 红的那个测试在说哪一样？
- 做完用 `npm run dev` 点一遍：周末两张应该是 120 元。
- 请他看看脚本小了多少。这一页太小，只差几百个字节，几乎没有变，所以这次的理由是不该送的不送，不是变快。页面大了，两样都算数。
- 过关前问：介绍收起来的时候，还在不在寄出去的东西里？
- 参考答案：在。收起来只是没画出来。介绍本来就给人看，没关系；不能给人看的，不能靠收起来。

**第 4 步**
- 先讲：改好了，下个月别人又会一把扫进去。
- 必讲：`lib/film.ts` 和 `lib/prices.ts` 第一行各写 `import 'server-only';`，不用另外装，Next.js 自己认得。再到 `calculator.tsx` 里引用一次 `lib/prices.ts`，`npm run build` 会停下来，写着是谁引用的。看完还原。
- 只引用类型（`import type`）没关系，类型不会进脚本。
- 你扮阿杰，留一条：“有了 `server-only`，那两个测试可以删了吧？反正再也漏不出去了。”
- 必讲：对了一半。引用这条路，它真的拦住了，而且比测试早。递过去这条路，它不管。请他在 `page.tsx` 里把 `days` 换成 `Object.values(prices)` 试一次：打包好好的，类型也不报错，只有测试是红的。
- 过关前问：回小棠的时候，除了说改好了，还要说什么？
- 参考答案：已经被人看过的，收不回来。二十八块这个数，和片商那几成，要不要换个说法、要不要跟片商打声招呼，请她和老板定。

### 跳过小题的答案（只给 AI 看）

1. 会。服务器先跑一次，写出第一眼的网页，到浏览器再跑一次，按钮才会动。
2. 整个 `film` 递给了客户端组件，递过去的都写在网页里。
3. 拦得住客户端组件引用这个文件；拦不住服务器组件把里面的内容递过去。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`film-view.tsx` 删掉。`app/page.tsx`：

```tsx
import { tonight } from '@/lib/film';
import { prices } from '@/lib/prices';
import { Calculator } from './calculator';
import { More } from './more';

export default function Home() {
  // 交给浏览器的，一样一样挑出来，不整个递过去
  const days = Object.values(prices).map(({ name, ask }) => ({ name, ask }));

  return (
    <main>
      <h1>今晚放《{tonight.title}》</h1>
      <p>{tonight.minutes} 分钟</p>
      <More label="讲什么的"><p>{tonight.about}</p></More>
      <h2>算一算</h2>
      <Calculator days={days} />
      <h2>怎么来</h2>
      <p>菜市场后门往里走，第二个路灯右边。楼梯很窄，请慢一点。</p>
    </main>
  );
}
```

`app/more.tsx`：

```tsx
'use client';

import { type ReactNode, useState } from 'react';

export function More({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(!open)}>{open ? '收起' : label}</button>
      {open && children}
    </>
  );
}
```

`app/calculator.tsx`：

```tsx
'use client';

import { useState } from 'react';

export function Calculator({ days }: { days: { name: string; ask: number }[] }) {
  const [day, setDay] = useState(0);
  const [count, setCount] = useState(1);
  return (
    <>
      <p>
        {days.map(({ name }, i) => (
          <label key={name}><input type="radio" name="day" checked={i === day} onChange={() => setDay(i)} />{name} </label>
        ))}
      </p>
      <p>
        <button onClick={() => setCount(Math.max(1, count - 1))}>少一张</button> {count} 张 <button onClick={() => setCount(count + 1)}>多一张</button>
      </p>
      <p>一共 <output>{days[day].ask * count}</output> 元</p>
    </>
  );
}
```

`lib/film.ts` 和 `lib/prices.ts` 只在最上面加一行：

```ts
import 'server-only';
```

`test/tonight.test.ts` 后面加上：

```ts
// 网页、换页时拿的那份数据、网页用到的每一个脚本，都是客人拿得到的
async function everythingSent() {
  const html = await (await fetch(url)).text();
  const data = await (await fetch(url, { headers: { RSC: '1' } })).text();
  const names = [...new Set((html + data).match(/\/_next\/static\/[^"\\]+\.js/g))];
  const scripts = await Promise.all(names.map(async (name) => (await fetch(url + name)).text()));
  return [html, data, ...scripts].join('\n');
}

test('和片商怎么分账，客人拿不到', async () => {
  assert.ok(!(await everythingSent()).includes('四成六'), '分账的话在里面');
});

test('最低能让到多少，客人拿不到', async () => {
  const all = await everythingSent();
  assert.ok(all.includes('平日'), '价钱那一块不见了');
  assert.ok(!/least["'\\]*:/.test(all), '最低的价钱在里面');
});
```

回阿杰：“引用那条路，`server-only` 比测试拦得早，留着。不过它不管递过去的，我试了一下，把整个价目表递给算钱那一块，打包没有出声，只有测试红了。两样各看一条路，都留着吧。”

### 常见错误（只给 AI 看）

- 把 `film.deal` 改个名字，或者在客户端组件里删掉它，再送过去。
- 报错说 `useState` 只能在客户端用，就给 `page.tsx` 也写上 `'use client'`。
- 以为 `'use client'` 的文件在服务器上不会跑，在里面一上来就用 `window`。
- 只看 `npm run dev`，没有看打包好的。
- 测试只看网页，没有看脚本。

### 讲清楚

1. 用一分钟讲给小棠听：她翻不到，客人是怎么翻到的？现在为什么翻不到了？
2. 英文试一句：What does "use client" actually mean, and what can go wrong with it?

答案要点（只给 AI 看）：

1. 网页寄到客人那里，不止看得见的那些，后面还跟着一包东西，以前我们把整张底单也塞进去了；现在只挑要用的寄，还有两道检查，谁再塞进去就会拦住。不说“组件”也讲得通。
2. It marks a file whose code is sent to the browser, along with everything that file imports. It still runs once on the server for the first HTML. What goes wrong is sending too much: importing a module with private data, or passing a whole object as props when the page needs two fields. I keep client components small, pick the fields I pass, use server-only on private modules, and test what the browser actually receives.

### 下一个主题

网站上写着还有十二个位子。小棠站在门口，对着第六十一位客人笑。
