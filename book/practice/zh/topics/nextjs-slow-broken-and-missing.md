---
name: 慢了、断了、找不到：三种坏法，三种说法
line: 片商那台机器断了一晚上，连我们自己几点放电影，客人都看不到。
need: 写过服务器组件，用过 Suspense，会开 Git 分支、提交
time: 约 60 分钟
out: 一页别人断了也照样能看的介绍页，和四个新测试
where: alley-cinema
checked: 2026-12-30
---
## 讲解

下午两点开会，一点半，你跑到楼下打印店取东西。

一共三样：一盒名片，一张海报，一本装订好的册子。名片早就在架子上，海报还要印三分钟，装订机今天卡住了。

老板有两种做法。

一种是等。海报印好了，再去看册子，册子订不了，他就把名片也放回架子上，说，今天没有办好。

另一种是先把名片递给你。

### 有什么，先给什么

网页也常常这样等着。一页菜谱，菜名和做法都是自己的，早就有了，偏要等别人那边的评论来齐，才一起送出去。评论来得慢，肉在锅里，人对着一张白纸。

`<Suspense>` 说的就是“这一样后面来，先留个位置”。位置上写一句“海报还在印”，你就知道不是忘了。

要紧的是把它包在哪里。三样一起包住，还是要一起等。只包住海报，别的先拿走。

### 一样坏了，只坏这一样

```js
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const poster = async () => { await wait(30); return '海报印好了'; };
const booklet = async () => { await wait(10); throw new Error('装订机卡住了'); };

const allTogether = async () => console.log('名片', await poster(), await booklet());
await allTogether().catch(() => console.log('什么都没拿到'));

console.log('名片');
await Promise.all([
  poster().then(console.log),
  booklet().catch(() => '册子今天订不了').then(console.log),
]);
```

打印出来：

```text
什么都没拿到
名片
册子今天订不了
海报印好了
```

装订机会卡，这件事想得到，就在册子旁边说一句，别的照旧。

想不到的呢？比如整条街停电了。那就在门口挂一块牌子，写上“我们这边出了点事”，留一个号码。在 Next.js 里，这块牌子是 `error.tsx`。牌子上不写哪根电线断了，那是给修的人看的，写在自己的本子里，用同一个号码对上。

还有一种最难受：打电话去催纸，那头接了，不说话。没有断，也没有好。所以要自己定一个数，等到几秒，就当它断了。

### 没有，和坏了，不是一回事

有人进来，要配钥匙。

正常的老板马上说，这里不配钥匙。他就走了，去别家。

可是有的店员手比脑子快，先撕了一张单子给他，上面印着“已办好”，转身去找机器，才想起来店里没有，再回来说对不起。话是说了，单子也给出去了。

网页的这张单子，叫**状态码**，是送出去的第一样东西。先送了 200，后面再写“没有这一页”，客人看得懂，看状态码的那些机器看不懂，它们记下来的是：有，一切正常。

所以“有没有”这件事，要在开口以前就想好。

## 主题 · 慢了、断了、找不到：三种坏法，三种说法

### 开始前问

1. 你的网站要等别人的接口吗？那边断过没有，断的时候页面是什么样？
2. 做过这一组前面的主题吗，`alley-cinema` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`alley-cinema` 是巷尾电影院的网站，电影院、片子和人都是编的。片子的介绍不在我们这里，每次打开都去问片商那台机器。今天的票：

```text
CIN-19  片商那边一出事，我们也跟着没了

小棠（前台）：昨晚片商那台机器断了，客人打电话来问几点放，说网页打不开。
我说墙上写着呢，他说他在家。

小棠：平时也慢，点开要白五六秒，有人以为坏了，关掉了。

小周：海报上印错了一个数，扫出来是 /films/99，写着“出错了，请重试”，我重试了一晚上。

做完的样子：
- 片名、时间、票价马上就有，介绍后到
- 片商断了，或者接了不说话，别的照样在，介绍那里说一声
- 没有的片子，就说没有，状态码是 404
- 我们自己出了错，客人看不到细节，但是报得出一个编号
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-cinema` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-19.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-19';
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

put('lib/films.ts', `export type Film = { id: number; title: string; when: string; price: number };

// 这个星期放什么，是我们自己定的，写在自己这里
export const films: Film[] = [
  { id: 1, title: '借来的雨伞', when: '星期五 19:30', price: 45 },
  { id: 2, title: '夜班公交', when: '星期六 21:00', price: 45 },
];
`);
put('lib/partner.ts', `import 'server-only';

// 介绍在片商那边，每次打开都去问。他们那台机器，快的时候很快，慢的时候五秒，还常常断
export async function askAbout(id: number) {
  const url = (process.env.PARTNER_URL ?? 'http://localhost:4100') + '/about/' + id;
  const res = await fetch(url);
  if (!res.ok) throw new Error('片商那边回了 ' + res.status + '，问的是 ' + url);
  return res.text();
}
`);
put('app/page.tsx', `import Link from 'next/link';
import { films } from '@/lib/films';

export default function Home() {
  return (
    <main>
      <h1>巷尾电影院</h1>
      <ul>{films.map((film) => <li key={film.id}><Link href={'/films/' + film.id}>{film.title}</Link>，{film.when}</li>)}</ul>
    </main>
  );
}
`);
put('app/films/[id]/page.tsx', `import { films } from '@/lib/films';
import { askAbout } from '@/lib/partner';

// 不写这一行，开发的时候会一直说这一页太慢，先关掉
export const instant = false;

export default async function FilmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const film = films.find((f) => f.id === Number(id))!;
  const about = await askAbout(Number(id));
  return (
    <main>
      <h1>{film.title}</h1>
      <p>{film.when}，一张 {film.price} 元</p>
      <p>{about}</p>
    </main>
  );
}
`);
put('scripts/partner.mjs', `// 扮片商那边的机器，开着别关：
//   npm run partner            好好的
//   npm run partner slow       等五秒才说
//   npm run partner broken     断了，问什么都是 500
//   npm run partner silent     接了电话，不说话
import { createServer } from 'node:http';

const mood = process.argv[2] ?? 'fine';
const about = { 1: '下雨天借出去一把伞，第二年春天才还回来。', 2: '末班车上只剩一个乘客，司机多开了一站。' };

createServer((req, res) => {
  const id = req.url.split('/').pop();
  console.log('来问 ' + id + ' 号');
  if (mood === 'silent') return;
  if (mood === 'broken') return void res.writeHead(500).end('坏了');
  setTimeout(() => {
    if (!about[id]) return void res.writeHead(404).end('没有');
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end(about[id]);
  }, mood === 'slow' ? 5000 : 0);
}).listen(4100, () => console.log('片商那边开着，今天：' + mood));
`);
put('scripts/look.mjs', `// 像浏览器那样打开一页，说说第几秒看到了什么：npm run look /films/1
const path = process.argv[2] ?? '/films/1';
const start = Date.now();
const res = await fetch('http://localhost:3000' + path);
console.log('状态码 ' + res.status);
const words = (html) => html.replace(/<(script|style|head)[\\s\\S]*?<\\/\\1>/g, '').replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim();
const text = new TextDecoder();
for await (const part of res.body) {
  const seen = words(text.decode(part, { stream: true }));
  if (/[一-鿿]/.test(seen)) console.log(((Date.now() - start) / 1000).toFixed(1) + ' 秒  ' + seen);
}
console.log(((Date.now() - start) / 1000).toFixed(1) + ' 秒  送完了');
`);
change('package.json', '"test":', '"partner": "node scripts/partner.mjs",\n    "look": "node scripts/look.mjs",\n    "test":');
put('test/partner.ts', `import { once } from 'node:events';
import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

// 测试里的片商，想让它怎么答就怎么答
export async function openPartner() {
  const partner = { url: '', answer: (res: ServerResponse) => { res.end('一把伞的故事'); } };
  const server = createServer((_req, res) => partner.answer(res)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  // 电话没挂，也不耽误测试收工
  server.unref();
  server.on('connection', (socket) => socket.unref());
  partner.url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  return partner;
}
`);
put('test/film.test.ts', `import assert from 'node:assert/strict';
import { before, beforeEach, test } from 'node:test';
import { openPartner } from './partner.ts';
import { openSite } from './site.ts';

let url = '';
let partner: Awaited<ReturnType<typeof openPartner>>;
before(async () => {
  partner = await openPartner();
  url = await openSite({ PARTNER_URL: partner.url });
});
beforeEach(() => { partner.answer = (res) => { res.end('一把伞的故事'); }; });

test('片名、时间和介绍都看得到', async () => {
  const page = await (await fetch(url + '/films/1')).text();
  for (const word of ['借来的雨伞', '星期五 19:30', '一把伞的故事']) assert.ok(page.includes(word), '没有' + word);
});
`);
commit('阿杰', '2026-12-12', '每部片子有自己的一页，介绍从片商那边拿');
console.log('好了，进去看看：cd alley-cinema，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-19.mjs`。没有 `alley-cinema`，它就造一个；已经有的，它在里面另起一条分支 `cin-19`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-cinema`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 380 MB 左右。`npm test` 会先打包，再把打好的开起来问，要等十几秒，应该 1 个全绿。

要开三个终端，都在 `alley-cinema` 里。第一个扮片商，开着别关：

```text
npm run partner            好好的
npm run partner slow       等五秒才说
npm run partner broken     断了，问什么都是 500
npm run partner silent     接了电话，不说话
```

换一种，先按 Ctrl + C，再开。第二个先 `npm run build`，再 `npm start`。第三个用来看，它会说第几秒看到了什么：

```text
npm run look /films/1
npm run look /films/99
```

也可以用浏览器打开 http://localhost:3000 。

### 跳过小题

1. （第 1 步）介绍还没有来，为什么片名也看不到？
2. （第 2 步）片商断了，该用 `error.tsx`，还是就在介绍那里说一声？
3. （第 3 步）页面上写着“没有这一页”，状态码是 200，有什么不好？

### 学完能做到

- 只让慢的那一块后到，别的马上就有。
- 分得清想得到的坏、想不到的坏和没有，各用各的说法。
- 给别人的机器定一个最多等几秒，断了、不说话都不拖累自己。

### 不讲

重试几次、隔多久（看“超时、限流和重试”）、把介绍存起来少问几次（看“存着的会旧，不存的会慢：一页里分开放”）、出错了怎么自动告诉值班的人、`global-error.tsx`。

### 依据

[Next.js：处理错误](https://nextjs.org/docs/app/getting-started/error-handling)、[loading 和状态码](https://nextjs.org/docs/app/api-reference/file-conventions/loading)、[error.tsx](https://nextjs.org/docs/app/api-reference/file-conventions/error)、[notFound](https://nextjs.org/docs/app/api-reference/functions/not-found)、[proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)、[MDN：AbortSignal.timeout](https://developer.mozilla.org/docs/Web/API/AbortSignal/timeout_static)

写这个主题的时候用的是 Next.js 16。跟装的版本一致的文档在 `node_modules/next/dist/docs` 里，拿不准先看那里。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 四种片商各开一次，用 `look` 看 `/films/1` 和 `/films/99`，记下第几秒看到什么、状态码是多少 | 填出一张小表；说得出为什么断了也是 200 |
| 2 | 开分支 `fix-19`。先写三个测试：慢、断、不说话。再让片名马上出来，介绍后到，最多等八秒，断了说一声，可以再问一次 | 三个测试从红到绿；`slow` 的时候一秒以内看到时间 |
| 3 | 再写一个测试：没有的片子，第一个来问的人就拿到 404。先用 `notFound()`，连着问两次看看，再加 `proxy.ts` | 测试 5 个全绿；`look /films/99` 第一次就是 404 |
| 4 | 加 `app/error.tsx`，故意弄出一个想不到的错，看客人看到什么，在记录里找到同一个编号；写合并说明，回阿杰的评论 | 页面上的编号和终端里的 `digest` 对得上；故意弄的错已经拿掉 |

### 每步怎么带（只给 AI 看）

`make-cin-19.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先别改。三种坏法混在一起报上来，先分开看。
- 小表大概是：好的时候，马上全有；`slow`，五秒以前什么都没有，五秒一起来；`broken`，一个字也没有；`silent`，一直等（请他等十几秒就按 Ctrl + C）。`/films/99` 也什么都没有，因为片商回了 404，我们当成断了。
- 状态码全是 200。要是有个机器每分钟来看一眼网站好不好，它昨晚会说，一切正常。
- 提示：① `page.tsx` 里，`await` 有几个，排在哪里？ ② 阿杰写的 `export const instant = false` 关掉了什么？它是一句提醒，不是毛病本身。 ③ `find(…)!` 那个叹号，替谁打了包票？
- 过关前问：昨晚断了的是片商，为什么我们的放映时间也没有了？
- 参考答案：写在同一个函数里，介绍那一句抛了错，后面整张页面都没有做。

**第 2 步**
- 先讲：先写三个测试。旧代码上，“不说话”那个要等十二秒才红，正常。
- 测试里收到一点看一点，所以知道“第几秒看到时间”。`test/partner.ts` 里的片商，想让它怎么答就怎么答。
- 必讲：把介绍搬进自己的组件 `About`，外面包 `<Suspense>`，别的留在外面。片子是我们自己定的，用 `generateStaticParams` 把有哪几部说清楚，壳在打包的时候就做好。`instant = false` 那一行可以删了。
- 断了是想得到的事，就在 `About` 里接住：自己记一笔 `console.error`，给客人一句话。话里说清楚不影响什么。
- 接住之前，先 `await connection()`，意思是有人打开的时候才去问。少了它，打包的时候会刷出一串 `HANGING_PROMISE_REJECTION`：打包时本来会自己停在那次 `fetch`，停的办法就是抛一个错，被我们的 `catch` 当成片商断了。
- `AbortSignal.timeout(8000)`，八秒是我们定的。平时五秒，定三秒就天天说拿不到。
- 提示：① `<Suspense>` 包在哪里，哪里才后到。 ② “再问一次”用 `router.refresh()`，不要整页重新打开。 ③ 三个终端都重新开过没有？改完要重新 `npm run build`。
- 过关前问：“介绍暂时拿不到”，要不要写上片商的名字和网址？
- 参考答案：不写。客人帮不上忙，那个网址也不该给外面的人看。写在自己的记录里。

**第 3 步**
- 先讲：没有和断了，对客人来说差很多。断了可以等等再来，没有就别等了。
- 先只在页面里加 `if (!film) notFound()`，加一个 `app/not-found.tsx`。重新打包，`look /films/99` 连着问两次。写这个主题的时候，第一次是 200，第二次才是 404。
- 必讲：做好的壳先送出去，状态码就跟着定了，等认出来没有这部片，已经改不了。问过一次，它记住了这个号没有，第二次才来得及。海报上印错一个数，扫的人都算第一个还是第二个，说不准，机器也会挨个试没见过的号。
- `proxy.ts` 在页面以前跑，只看号在不在我们自己的单子里，不在就转到一个没有的地址，直接 404。这里可以这么做，是因为单子就在手边，一眼看完；要去问数据库的，就不该放在这里。
- 页面里的 `notFound()` 留着，外面那一层哪天漏了，还有它。
- 提示：① 测试每次都是新开的网站，所以 99 一定是第一次。 ② `matcher` 写 `/films/:id`。
- 过关前问：两次状态码不一样，只看浏览器，看得出来吗？
- 参考答案：看不出来，两次页面上写的都一样。要看状态码，用 `look`，或者开发者工具里的 Network。

**第 4 步**
- 先讲：剩下的，是想不到的。`app/error.tsx` 是门口那块牌子，它必须是客户端组件。
- 故意弄错：把 `About` 里的 `.catch(…)` 先拿掉，片商开 `broken`，重新打包，打开 `/films/1`。片名、时间全被换成了牌子，客人看到一个编号，终端里 `digest` 是同一个。片商开好，按“再试一次”，回来了。看完把 `.catch(…)` 放回去。
- 必讲：打好的网站，服务器组件里抛的错，不会把原话给浏览器，只给编号。开发的时候看得到原话，别拿开发时的样子去判断客人看到什么。
- 你扮阿杰，留一条：“弄这么多文件干什么？整个页面包一个 `try/catch`，出什么事都写‘暂时看不了，晚点再来’，一次搞定。”
- 必讲：对了一半。别让客人看到一片白，这个想法是对的。可是 `notFound()` 也是靠抛错做到的，包在里面就被一起接住了，`/films/99` 会永远写着“晚点再来”，小周又要试一晚上。我们自己写错了，也会变成“晚点再来”，没有人知道该修。他可以真的包一次，用 `look` 看一眼再拿掉（先把 `proxy.ts` 也挪开，不然走不到页面）。
- 过关前问：回小棠的时候，请她以后接到电话多问一句什么？
- 参考答案：问那个编号，再问大概几点。有编号，就能在记录里找到那一次。

### 跳过小题的答案（只给 AI 看）

1. 整张页面排在同一个 `await` 后面，介绍不来，后面一个字都不会做。
2. 在介绍那里说一声。`error.tsx` 会把整一页都换掉，片名和时间也没有了；它留给想不到的错。
3. 看状态码的机器以为一切正常：搜索引擎、每分钟来看一眼的检查、统计，都会记错。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`lib/partner.ts`：

```ts
import 'server-only';

// 介绍在片商那边，每次打开都去问。他们那台机器，快的时候很快，慢的时候五秒，还常常断
export async function askAbout(id: number) {
  const url = (process.env.PARTNER_URL ?? 'http://localhost:4100') + '/about/' + id;
  // 最多等八秒。八秒还不说话，就当它断了
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error('片商那边回了 ' + res.status + '，问的是 ' + url);
  return res.text();
}
```

`app/films/[id]/page.tsx`：

```tsx
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { films } from '@/lib/films';
import { askAbout } from '@/lib/partner';
import { TryAgain } from '@/app/try-again';

// 有哪几部片，打包的时候就知道，每一页的壳先做好
export const generateStaticParams = () => films.map((film) => ({ id: String(film.id) }));

async function About({ id }: { id: number }) {
  // 有人打开的时候才去问，打包的时候不问
  await connection();
  const about = await askAbout(id).catch((error) => {
    console.error(error);
    return null;
  });
  if (about === null) return <p>介绍暂时拿不到，不影响买票。<TryAgain /></p>;
  return <p>{about}</p>;
}

export default async function FilmPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const film = films.find((f) => String(f.id) === id);
  if (!film) notFound();
  return (
    <main>
      <h1>{film.title}</h1>
      <p>{film.when}，一张 {film.price} 元</p>
      <Suspense fallback={<p>正在问片商要介绍……</p>}><About id={film.id} /></Suspense>
    </main>
  );
}
```

`app/try-again.tsx`：

```tsx
'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

export function TryAgain() {
  const router = useRouter();
  const [waiting, start] = useTransition();
  return <button disabled={waiting} onClick={() => start(() => router.refresh())}>{waiting ? '正在问……' : '再问一次'}</button>;
}
```

`app/not-found.tsx`：

```tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <h1>没有这一页</h1>
      <p>片子可能放完了，也可能网址抄错了一个数。<Link href="/">看看这个星期放什么</Link></p>
    </main>
  );
}
```

`app/error.tsx`：

```tsx
'use client';

export default function Oops({ error, retry }: { error: unknown; retry: () => void }) {
  const number = error instanceof Error && 'digest' in error ? String(error.digest) : '没有';
  return (
    <main>
      <h1>我们这边出错了</h1>
      <p>不是你的问题。可以<button onClick={() => retry()}>再试一次</button>，还是不行，告诉前台这个编号：{number}</p>
    </main>
  );
}
```

`proxy.ts`：

```ts
import { type NextRequest, NextResponse } from 'next/server';
import { films } from './lib/films';

// 没有这部片，在开口说话以前就认出来，状态码才来得及写 404
export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split('/')[2];
  if (!films.some((film) => String(film.id) === id)) return NextResponse.rewrite(new URL('/not-here', request.url));
}

export const config = { matcher: '/films/:id' };
```

`test/film.test.ts` 后面加上：

```ts
// 一边收一边看，等到了这句话，就说等了多久。十二秒还没等到，就不等了
async function waitFor(path: string, word: string) {
  const start = Date.now();
  const text = new TextDecoder();
  let page = '';
  try {
    const res = await fetch(url + path, { signal: AbortSignal.timeout(12_000) });
    for await (const part of res.body!) {
      page += text.decode(part, { stream: true });
      if (page.includes(word)) return Date.now() - start;
    }
  } catch { /* 不等了 */ }
  return Infinity;
}

test('片商要想两秒，片名和时间不用等它', async () => {
  partner.answer = (res) => { setTimeout(() => res.end('一把伞的故事'), 2000); };
  assert.ok((await waitFor('/films/1', '星期五 19:30')) < 1000, '等了片商才看到时间');
  assert.ok((await waitFor('/films/1', '一把伞的故事')) < 5000, '介绍一直没有来');
});

test('片商断了，别的照样在，也说一声介绍拿不到', async () => {
  partner.answer = (res) => { res.writeHead(500).end('坏了'); };
  const page = await (await fetch(url + '/films/1')).text();
  assert.ok(page.includes('星期五 19:30'), '时间没有了');
  assert.ok(page.includes('介绍暂时拿不到'), '没有说一声');
  assert.ok(!page.includes(partner.url), '片商的地址给客人看到了');
});

test('片商接了不说话，不会一直等下去', async () => {
  partner.answer = () => {};
  assert.ok((await waitFor('/films/1', '介绍暂时拿不到')) < 10_000, '等得太久');
});

test('没有这部片，第一个来问的人就听到没有，状态码是 404', async () => {
  const res = await fetch(url + '/films/99');
  assert.equal(res.status, 404);
  assert.ok((await res.text()).includes('没有这一页'), '没有说没有');
});
```

回阿杰：“不让客人看到一片白，这一点我留下了，就是 `error.tsx`。不过没有整个包起来：包起来，没有的片子也会写‘晚点再来’，我们自己写错了也看不出来。所以片商断了在介绍那里说，没有的片子说没有，剩下的才归那块牌子。”

### 常见错误（只给 AI 看）

- `<Suspense>` 包住整页，白五秒变成“正在加载”五秒。
- 接住了错，自己也没有记一笔，片商断了三天没有人知道。
- 用 `error.message` 告诉客人哪里错了。开发时有字，打好以后是另一句话。
- 等待的时间定得比平时还短，天天“拿不到”。
- 只看页面上写了 404，没有看状态码。

### 讲清楚

1. 用一分钟讲给小棠听：片商那边又断了，现在我们的网页会是什么样？
2. 英文试一句：How do you decide between a local error message, an error page and a 404?

答案要点（只给 AI 看）：

1. 片名、几点放、多少钱都在，只有介绍那一块写着暂时拿不到，可以再问一次；扫错的号会直接说没有这一页。不说“流式传输”也讲得通。
2. If I can expect the failure, like a partner's API being down, I catch it right there, log it, set a timeout, and keep the rest of the page. If it's something I didn't expect, I let it reach the error page, which shows an ID that matches the server log and no details. If the thing doesn't exist, that's a 404, and I check it before the response starts, because once streaming begins the status is already 200.

### 下一个主题

阿杰把网站搬到了店里那台机器上。它还在找他自己电脑上的片商。
