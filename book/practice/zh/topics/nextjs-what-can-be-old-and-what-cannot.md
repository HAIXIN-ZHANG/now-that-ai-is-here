---
name: 存着的会旧，不存的会慢：一页里分开放
line: 网站上写着还有十二个位子，门口已经满了。
need: 写过 React 组件和 async 函数，大概知道服务器组件是什么，会开 Git 分支、提交
time: 约 60 分钟
out: 一页里，片名一下就到，位子每次都是新的，五个新测试看着
where: alley-cinema
checked: 2026-12-30
---
## 讲解

楼下早餐店门口有一块黑板。

老板每天早上写一遍：豆浆三块，油条两块，茶叶蛋还有八个。

写了半年，他烦了。豆浆又没有涨价，天天擦了写，写了擦。有一天他买了一罐白漆，从头到尾描了一遍，晾干，真好看。

第二天中午，有人进来要茶叶蛋。没有了。可是黑板上写着还有八个。

第三天，还是八个。

### 油漆和粉笔

豆浆那一行，用漆是对的，看一眼就有，不用问。

茶叶蛋那一行，得用粉笔。

网页上的每一样东西，都可以问一句：**旧多久没关系？** 店名旧一年也没事。豆浆的价钱，旧一个钟头，多半没有人吵架。茶叶蛋旧十分钟，就有人白跑一趟。

答不一样，就不能刷同一罐漆。毛病常常出在这里，一整页一起存，跟着最不怕旧的那一样走。

### 问一次要多久

那全用粉笔呢？

存着的好处是不用问。厨房远，问一次要半分钟，每来一个人都跑一趟，后面就排起队了。

```js
let eggs = 8;
let asked = 0;
let saved = null;
const board = (minute) => {
  if (saved && minute - saved.at < 60) return saved.eggs;
  asked += 1;
  saved = { eggs, at: minute };
  return saved.eggs;
};

console.log('八点整：', board(0));
eggs = 0;
console.log('八点半：', board(30));
console.log('九点零五：', board(65));
console.log('去厨房问了', asked, '次');
```

打印出来：

```text
八点整： 8
八点半： 8
九点零五： 0
去厨房问了 2 次
```

来了三个人，问了两次，中间那个人看到的是旧的。省下的那一次，就是拿他换的。

在 Next.js 里，要存的那个组件，第一行写 `'use cache'`，再用 `cacheLife` 说存多久。没有写的，就是每次去问。

### 先把豆浆端上来

茶叶蛋要去厨房问，难道让客人站着，连黑板都不给看？

先给他看漆的那几行，茶叶蛋后面写着“正在数”。数好了，再补上去。

网页也可以这样一段一段来。会慢的那一块，用 `<Suspense>` 包起来，说好等的时候写什么。别的先到，它后到，还是同一次打开，用不着浏览器再发一次请求。

### 涨价那天

有一天豆浆真的涨价了。

漆能管一个钟头，可是老板不想等一个钟头，有人会拿着三块钱来。他得自己走到门口，把那一行擦掉。

存着的东西也可以贴个名字，这叫**标签**。改价钱的人喊一声名字，存着的那一份就作废，下一个来看的人，拿到新的。

两样都要有。喊一声，是马上就要新的。一个钟头，是哪天忘了喊，也不会旧到明年去。

后来黑板上半截是漆，下半截是粉笔。最底下还有一行小字，也是漆的：茶叶蛋以里面为准。

## 主题 · 存着的会旧，不存的会慢：一页里分开放

### 开始前问

1. 你见过页面上的数是旧的吗？后来知道是哪里存着吗？
2. 做过这一组前面的主题吗，`alley-cinema` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`alley-cinema` 是巷尾电影院的网站，电影院、电影和人都是编的。片子和位子都在票房那台老电脑里，问它什么，都要想大半秒。这里用一个文件扮它，不用另外开什么。今天的票：

```text
CIN-09  位子早就卖完了，网站上还写着有

小棠（前台）：礼拜五来了六十一个人，第六十一位说网站上写着还有十二个位子。
我刷新了好几次，一直是十二。

阿杰：首页原来每次要等一秒多，我上礼拜把它存起来了，现在一下就出来。

老板：快是很好的。但是位子要对。还有，我改了介绍，过了一天都没变。

做完的样子：
- 位子每次打开都是票房现在的数
- 片名还是一下就出来，票房不会每次都被问片子
- 改了介绍，说一声，下一个人看到的就是新的
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-cinema` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-09.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-09';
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
  // 没说要存的，每次现做；要存的，自己写明
  cacheComponents: true,
  // 跟上面那一样是一套，不写会一直提醒
  partialPrefetching: true,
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

put('lib/booth.ts', `import 'server-only';
import { appendFile, readFile } from 'node:fs/promises';

export type Film = { title: string; minutes: number; about: string };

// 票房那台老电脑，问什么都要想大半秒。这里用一个文件扮它，问过什么记在旁边的 .log 里
const file = () => process.env.BOOTH_FILE ?? 'data/booth.json';
async function ask(what: 'film' | 'seats') {
  await appendFile(file() + '.log', what + '\\n');
  await new Promise((done) => setTimeout(done, 600));
  return JSON.parse(await readFile(/* turbopackIgnore: true */ file(), 'utf8')) as { film: Film; seats: number };
}

export const askFilm = async () => (await ask('film')).film;
export const askSeats = async () => (await ask('seats')).seats;
`);
put('app/page.tsx', `import { Suspense } from 'react';
import { askFilm, askSeats } from '@/lib/booth';

async function Tonight() {
  const film = await askFilm();
  const seats = await askSeats();
  return (
    <>
      <h1>今晚放《{film.title}》</h1>
      <p>{film.minutes} 分钟。{film.about}</p>
      <p>还有 {seats} 个位子</p>
    </>
  );
}

export default function Home() {
  return (
    <main>
      <Suspense fallback={<p>正在问票房……</p>}><Tonight /></Suspense>
      <p>菜市场后门往里走，第二个路灯右边。</p>
    </main>
  );
}
`);
put('scripts/booth.mjs', `// 扮票房的人动那台老电脑：
//   npm run booth sell 5              卖掉五张
//   npm run booth about "新的介绍"     改介绍，再告诉网站一声
//   npm run booth asked               从上次看到现在，网站来问过几次
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const file = 'data/booth.json';
const log = file + '.log';
const [what, value] = process.argv.slice(2);
const booth = JSON.parse(readFileSync(file, 'utf8'));
const save = () => writeFileSync(file, JSON.stringify(booth, null, 2) + '\\n');

if (what === 'sell') {
  booth.seats = Math.max(0, booth.seats - Number(value));
  save();
  console.log('票房这边还有 ' + booth.seats + ' 个位子');
}
if (what === 'about') {
  booth.film.about = value;
  save();
  const res = await fetch('http://localhost:3000/api/film-changed', { method: 'POST', headers: { 'X-Word': process.env.BOOTH_WORD } }).catch(() => null);
  console.log('改好了。告诉网站：' + (res ? res.status : '没有开着'));
}
if (what === 'asked') {
  const lines = existsSync(log) ? readFileSync(log, 'utf8').trim().split('\\n') : [];
  rmSync(log, { force: true });
  console.log('问片子 ' + lines.filter((l) => l === 'film').length + ' 次，问位子 ' + lines.filter((l) => l === 'seats').length + ' 次');
}
`);
put('scripts/look.mjs', `// 像浏览器那样打开一次，说说什么时候看到什么
const began = Date.now();
const res = await fetch('http://localhost:3000');
const seen = new Set();
let text = '';
for await (const part of res.body.pipeThrough(new TextDecoderStream())) {
  text += part;
  for (const [name, found] of [['片名', /今晚放/], ['位子', /还有 (?:<!-- -->)?\\d+/]]) {
    if (found.test(text) && !seen.has(name)) {
      seen.add(name);
      console.log(name + '：' + (Date.now() - began) + ' 毫秒');
    }
  }
}
console.log('网页上写着：还有 ' + /还有 (?:<!-- -->)?(\\d+)/.exec(text)?.[1] + ' 个位子');
`);
change('package.json', '"test":', '"booth": "node --env-file=.env scripts/booth.mjs",\n    "look": "node scripts/look.mjs",\n    "test":');
put('.env.example', '# 票房和网站说好的暗号\nBOOTH_WORD=\n');
put('test/tonight.test.ts', `import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { openSite } from './site.ts';

// 测试用自己的一台票房电脑，不动 data 里的那台
const file = join(mkdtempSync(join(tmpdir(), 'alley-cinema-')), 'booth.json');
const booth = { film: { title: '借来的雨伞', minutes: 96, about: '一把伞的事。' }, seats: 12 };
const save = () => writeFileSync(file, JSON.stringify(booth));
const asked = (what: string) => (existsSync(file + '.log') ? readFileSync(file + '.log', 'utf8').split('\\n').filter((l) => l === what).length : 0);

let url = '';
const look = async () => (await (await fetch(url)).text()).replaceAll('<!-- -->', '');
before(async () => {
  save();
  url = await openSite({ BOOTH_FILE: file, BOOTH_WORD: 'anhao-anhao' });
});

test('今晚的页面上有片名', async () => {
  assert.ok((await look()).includes('借来的雨伞'));
});
`);
commit('阿杰', '2026-12-01', '今晚放什么，还有几个位子，都问票房');
change('app/page.tsx', "import { Suspense } from 'react';\n", "import { cacheLife } from 'next/cache';\n");
change('app/page.tsx', 'async function Tonight() {\n', "async function Tonight() {\n  'use cache';\n  cacheLife('days');\n");
change('app/page.tsx', '<Suspense fallback={<p>正在问票房……</p>}><Tonight /></Suspense>', '<Tonight />');
commit('阿杰', '2026-12-03', '首页太慢，存起来', '原来每次要等一秒多，现在一下就出来。');
mkdirSync(at('data'), { recursive: true });
writeFileSync(at('data/booth.json'), JSON.stringify({ film: { title: '借来的雨伞', minutes: 96, about: '一把伞，在一条街上借来借去，最后回到第一个人手上。' }, seats: 12 }, null, 2) + '\n');
const env = existsSync(at('.env')) ? readFileSync(at('.env'), 'utf8') : '';
if (!env.includes('BOOTH_WORD=')) writeFileSync(at('.env'), env + 'BOOTH_WORD=anhao-anhao\n');
console.log('好了，进去看看：cd alley-cinema，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-09.mjs`。没有 `alley-cinema`，它就造一个；已经有的，它在里面另起一条分支 `cin-09`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-cinema`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 380 MB 左右。`npm test` 会先打包，再把打好的开起来问，要等十几秒，应该 1 个全绿。

这个主题都在打好的网站上看，`npm run dev` 存东西的样子不一样：先 `npm run build`，再 `npm start` 开着，每次改完代码，停掉，重新来一遍。另开一个终端，也在 `alley-cinema` 里：

```text
npm run look                    打开一次，说说片名和位子各是什么时候到的
npm run booth sell 5            票房卖掉五张
npm run booth about "新的介绍"   票房改介绍，再告诉网站一声
npm run booth asked             从上次看到现在，网站来问过几次
```

`.env` 里是票房和网站说好的暗号，脚本写好了，也是编的。

### 跳过小题

1. （第 1 步）客人刷新了好几次，为什么一直是十二？
2. （第 2 步）把 `'use cache'` 删掉，位子就对了，为什么不这么做？
3. （第 3 步）已经写了存一个小时，为什么还要票房来说一声？

### 学完能做到

- 对着一页，说得出每一样能旧多久，分开存。
- 用 `<Suspense>` 让快的先到，慢的后到。
- 改了数据，让存着的那一份马上作废。

### 不讲

下单的时候位子还够不够（下一个主题）、按人存、几台服务器怎么一起存（看“Redis 和缓存：存什么，什么时候过期”）、浏览器自己存的那一层。

### 依据

[Next.js：存起来](https://nextjs.org/docs/app/getting-started/caching)、[Next.js：让它变新](https://nextjs.org/docs/app/getting-started/revalidating)、[cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife)、[revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag)、[connection](https://nextjs.org/docs/app/api-reference/functions/connection)

写这个主题的时候用的是 Next.js 16，`next.config.ts` 里开着 `cacheComponents`，新建的项目默认就是这样。老一些的项目没有开，写法不同，是 `revalidate` 和 `fetch` 的选项，要问的还是同样两句：能旧多久，谁来说它旧了。跟装的版本一致的文档在 `node_modules/next/dist/docs` 里，拿不准先看那里。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打包，开起来，`look` 一次，卖掉十二张，再 `look` 一次。看阿杰那两次提交，把两种都量一遍 | 说得出存以前、存以后各要多少毫秒，位子对不对 |
| 2 | 开分支 `fix-09`。先写三个测试，再把一页拆成片子和位子两块，一块存，一块不存 | 片名几十毫秒就到，位子六百多毫秒到，数是对的；打开五次，片子问 0 次，位子问 5 次 |
| 3 | 给片子贴上标签，加 `POST /api/film-changed`，票房来说一声就作废，先对暗号 | 改了介绍，下一次 `look` 以前打开就是新的；暗号不对回 401；测试 6 个全绿 |
| 4 | 列一张表：这一页上每一样能旧多久，旧了谁会不高兴；写合并说明，回阿杰的评论 | 表里至少四样，每样有一个时间和一个理由 |

### 每步怎么带（只给 AI 看）

`make-cin-09.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。各人电脑快慢不同，毫秒数对不上没关系，看差多少倍。

**第 1 步**
- 先讲：先别改，两种样子都量一遍，才知道阿杰省下的是什么。
- 现在：片名和位子几十毫秒一起到，可是卖掉十二张以后还写着十二。打包的时候网站自己问过票房，先敲一次 `npm run booth asked`，把那几次清掉。再多开几次网页，再敲一次，两样都是 0 次：客人来看，根本没有问到票房。
- 阿杰以前那版，拿回来打包再量：`git restore --source ":/都问票房" app/page.tsx`，冒号和斜线的意思是“提交说明里有这几个字的那一次”。两样都要一秒多，因为先问片子、再问位子，一样大半秒。量完 `git restore app/page.tsx`。
- 提示：① `'use cache'` 写在哪个函数里？它包住了哪几样？ ② 打包的时候那张表，`/` 前面是空心圆，说的是整页在打包的时候就做好了。 ③ 存了几天？
- 过关前问：小棠刷新的是浏览器，旧的那一份在哪里？
- 参考答案：在服务器这边，打包的时候就做好了，每个人拿到的都是同一份，刷新多少次都一样。

**第 2 步**
- 先讲：先问每一样能旧多久。片子一个礼拜才换，位子现在就要。
- 三个测试：卖掉五张以后，再打开是七；打开五次，片子问 0 次，位子正好 5 次；四百毫秒以内，先来的那一段里就有片名。前两个在旧代码上是红的，第三个本来就是绿的，它管的是待会儿别改慢了。
- 测试用自己的一个文件当票房，`BOOTH_FILE` 已经接好了，改 `booth` 再 `save()` 就行。
- 拆成 `Film` 和 `Seats` 两个组件。`Film` 里 `'use cache'` 和 `cacheLife('hours')`。`Seats` 不存，外面包 `<Suspense>`。
- 提示：① 只把两行存的删掉，打包会停下来，读它写的三条办法，选哪一条？ ② 等的时候写什么？写“正在问票房”，不要写一个数。 ③ 位子问了 10 次，不是 5 次？看下一条。
- 问了 10 次：Next.js 除了给这一位客人做网页，还会先准备一份能提前做好的，`Seats` 也跟着跑了一遍，打包的时候也去问过。在它第一行写 `await connection()`，意思是等真的有人来了，再往下走，就正好 5 次。
- 过关前问：要是哪天一秒钟有一百个人打开呢？
- 参考答案：那时候位子存一秒也说得过去，票房一秒最多被每台服务器问一次。能旧一秒，是商量出来的，不是忘出来的。

**第 3 步**
- 先讲：存一个小时，老板改了介绍，最多还要等一个小时。
- 必讲：`cacheTag('film')` 贴名字，`app/api/film-changed/route.ts` 里喊 `revalidateTag('film', { expire: 0 })`。第二个参数常见的是 `'max'`，意思是旧的再给一次，后台去拿新的，下一位才看到。老板要的是下一位就是新的，所以用 `{ expire: 0 }`。两种都请他试一次，用测试看。
- 测试里要连着改两次。只改一次，写 `'max'` 不一定红：电脑闲的时候常常是绿的，几个打包一起跑的时候也见过它红。
- 这个地址谁都敲得到，先对暗号，不对回 401。没有配暗号也要回 401，不能放进来。
- 提示：① `npm run booth about` 打印出来的那个数就是网站回的状态。 ② 暗号从 `process.env.BOOTH_WORD` 拿。 ③ 不要用 `revalidatePath('/')`，它也行，可是片子要是在三个页面上都有，就要喊三次。
- 过关前问：没有暗号，有人天天来敲这个地址，会出什么事？
- 参考答案：不会漏什么东西，可是存的全白存了，每次都要去问票房，等于替他把网站变慢。

**第 4 步**
- 先讲：代码改好了，把想法写下来，下次加东西的人照着填一行。
- 表里可以有：店名和怎么来（换了才改）、片名和介绍（一小时，说一声马上）、位子（现在）、票价（一小时，还是说一声？请他自己定）。
- 你扮阿杰，留一条：“已经写了 `cacheLife('hours')`，一个小时自己会新，那个 `film-changed` 就不用了吧？少一个地址，少一个暗号。”
- 必讲：对了一半。自己会新，这是真的，少一样东西也确实少一份操心。可是老板改完就想看到，换片那天，一个小时里来的人都看错片子。反过来也一样：票房喊的时候，网站要是正好停着，那一声就丢了（请他停掉网站试一次 `npm run booth about`），这时候靠的就是一个小时。两样各补一头。
- 过关前问：客人看到还有三个位子，点进去买的时候，一定还有三个吗？
- 参考答案：不一定。看到的那一刻是对的，填表的两分钟里可能被别人买走。真正算数的，是收下订单的那一下。

### 跳过小题的答案（只给 AI 看）

1. 整页在打包的时候就做好了，存在服务器上，刷新拿到的还是那一份。
2. 每次都要等票房想一秒多，片名也跟着慢；现在这个写法，打包都打不过去。
3. 最多要等一个小时。说一声，下一个人就看到新的。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`app/page.tsx`：

```tsx
import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { askFilm, askSeats } from '@/lib/booth';

// 一个星期才换一次，存着。换了，票房会来说一声
async function Film() {
  'use cache';
  cacheLife('hours');
  cacheTag('film');
  const film = await askFilm();
  return (
    <>
      <h1>今晚放《{film.title}》</h1>
      <p>{film.minutes} 分钟。{film.about}</p>
    </>
  );
}

// 随时在变，等真的有人来了，再去问
async function Seats() {
  await connection();
  return <p>还有 {await askSeats()} 个位子</p>;
}

export default function Home() {
  return (
    <main>
      <Film />
      <Suspense fallback={<p>还有几个位子，正在问票房……</p>}><Seats /></Suspense>
      <p>菜市场后门往里走，第二个路灯右边。</p>
    </main>
  );
}
```

`app/api/film-changed/route.ts`：

```ts
import { revalidateTag } from 'next/cache';

// 票房改了片子，来说一声
export async function POST(request: Request) {
  const word = process.env.BOOTH_WORD;
  if (!word || request.headers.get('X-Word') !== word) return new Response(null, { status: 401 });
  // expire: 0 是说旧的一次也别再给，下一个人等一下新的
  revalidateTag('film', { expire: 0 });
  return new Response(null, { status: 204 });
}
```

`test/tonight.test.ts` 后面加上：

```ts
test('卖掉五张，再打开就是新的数', async () => {
  await look();
  booth.seats = 7;
  save();
  assert.ok((await look()).includes('还有 7 个位子'), '不是 7 个');
});

test('打开五次，位子问五次，片子不用再问', async () => {
  const before = { film: asked('film'), seats: asked('seats') };
  for (let i = 0; i < 5; i += 1) await look();
  assert.deepEqual({ film: asked('film') - before.film, seats: asked('seats') - before.seats }, { film: 0, seats: 5 });
});

test('不等票房想完，先把片名给客人看', async () => {
  const began = Date.now();
  const first = (await (await fetch(url)).body!.getReader().read()).value;
  assert.ok(new TextDecoder().decode(first).includes('借来的雨伞'), '先来的那一段里没有片名');
  assert.ok(Date.now() - began < 400, '等了 ' + (Date.now() - began) + ' 毫秒');
});

const tell = async (word: string) => (await fetch(url + '/api/film-changed', { method: 'POST', headers: { 'X-Word': word } })).status;

test('票房改了介绍，说一声，下一次打开就是新的', async () => {
  for (const about of ['伞找到了。', '伞又丢了。']) {
    booth.film.about = about;
    save();
    assert.equal(await tell('anhao-anhao'), 204);
    assert.ok((await look()).includes(about), '还是旧的，不是：' + about);
  }
});

test('暗号不对的，不理', async () => {
  booth.film.about = '不该出现的。';
  save();
  assert.equal(await tell('suibian'), 401);
  assert.ok(!(await look()).includes('不该出现'), '谁来说都信');
});
```

回阿杰：“一个小时自己会新，留着，票房喊的那一声要是丢了，就靠它。可是换片那天，等一个小时就有人看错片子，所以那个地址也留着。暗号就一行，我写在 `.env.example` 里了。”

### 常见错误（只给 AI 看）

- 把存的时间从几天改成一分钟，整页还是一起存。快慢好像都行了，位子还是会错。
- 等的时候先写一个旧的数，数变了，客人以为看花了。
- 把 `await askSeats()` 写在外面，再递给 `<Suspense>` 里的组件，还是整页一起等。
- 在 `npm run dev` 里看存得对不对。
- 写了标签，没有人去喊；或者喊的名字拼得不一样，也不会报错。

### 讲清楚

1. 用一分钟讲给小棠听：她为什么刷新也没有用，现在为什么片名先出来，位子慢半拍？
2. 英文试一句：How do you decide what to cache on a page, and how do you keep it from going stale?

答案要点（只给 AI 看）：

1. 以前整页是提前印好的，刷新拿到的还是同一张；现在片子那几行是印好的，位子是你打开那一下才去问票房，所以慢半拍，但是是真的。不说“缓存”也讲得通。
2. For each piece of data I ask how old it can be before someone gets hurt. The film details change weekly, so I cache them for an hour and give them a tag, and the system that changes them expires that tag. Seats must be current, so I don't cache them; I stream them in behind a fallback, so the rest of the page isn't held up. The timer is my safety net if a notification gets lost.

### 下一个主题

一位客人按一块钱一张，买走了八张票。网站说，价钱是他自己填的。
