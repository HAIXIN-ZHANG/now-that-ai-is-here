---
name: 表单和服务器动作：客人填什么，都先别信
line: 四十五块的票，有人用一块钱买走了八张。
need: 写过 React 表单，知道服务器组件是什么，会开 Git 分支、提交
time: 约 60 分钟
out: 一张骗不过的买票表单，和四个新测试
where: alley-cinema
checked: 2026-12-30
---
## 讲解

超市里有一台自助秤。

把苹果放上去，按一下苹果的图，吐出一张标签，自己贴在袋子上。

有个人放上去的是车厘子，按的是土豆。

到了收银台，阿姨拎起袋子，看了看标签，又看了看袋子，什么也没说，重新称了一遍。

### 标签是客人贴的

网页上的表单，也是交到客人手里的一台秤。

比如寄快递。网页上让你自己填多重，格子旁边写着“最多二十公斤”，填二十一，它就不让你往下走。可是整张网页都在客人的电脑上，他可以改，也可以不用你的网页，自己写一张交上来。上面写着半公斤，寄来的是一箱书。

这句提醒不是没有用。手滑多按了一个零，当场就告诉他，不用等。它是秤旁边那张“请选对品种”的纸条，拦得住粗心的，拦不住存心的。

真正算数的，是收银台。快递员接过箱子，不看单子，先放到自己的秤上。寄到哪里，只有客人知道，要问他；有多重，不用他说。

### 收银台在哪里

以前做一个表单，要写一个接口，再写一段 `fetch`，两头对着名字。

在 Next.js 里，可以写一个函数，文件最上面写 `'use server'`，然后直接交给表单：`<form action={buy}>`。看起来像在网页里调用了自己的一个函数，叫**服务器动作**。

看起来像，其实不是。打包的时候，网页里只留下一个编号，点下去，还是向服务器发了一次请求。能发这个请求的，不只有你的网页。所以这个函数的第一行，跟任何一个接口的第一行一样，都站在收银台后面。

### 最后一个西瓜

水果区只剩一个西瓜。

两个人同时伸手，都问店员：“还有吗？”店员看了一眼，说有。对着两个人，都说了有。

```js
let melons = 1;
const pause = () => new Promise((done) => setTimeout(done, 10));

const lookThenWait = async (who) => {
  if (melons < 1) return who + '没买到';
  await pause();
  melons -= 1;
  return who + '买到了';
};
const inOneGo = async (who) => {
  if (melons < 1) return who + '没买到';
  melons -= 1;
  await pause();
  return who + '买到了';
};

console.log((await Promise.all([lookThenWait('甲'), lookThenWait('乙')])).join('，'), '剩', melons);
melons = 1;
console.log((await Promise.all([inOneGo('甲'), inOneGo('乙')])).join('，'), '剩', melons);
```

打印出来：

```text
甲买到了，乙买到了 剩 -1
甲买到了，乙没买到 剩 0
```

看够不够，和拿走，中间不能停。停了一下，别人就走进来了。一行 `await`，就是停了一下。

### 说人话

买不成，要告诉他为什么。“出错了”等于没说，“西瓜只剩半个了”，他就知道可以改要半个。

他写过的名字也别给他清掉。排了半天队，收银台说标签不对，请重新称，没有人会把他整辆购物车也推走。

买成了，页面上还写着原来那个数，也不行。自己刚抱走一个，回头一看，牌子上一个没少，他会怀疑到底买到了没有。所以动作做完，请网页重新看一眼。

那袋车厘子后来放在了收银台边上。他说算了，不要了。

## 主题 · 表单和服务器动作：客人填什么，都先别信

### 开始前问

1. 以前做表单，数据是怎么交给后端的？
2. 做过这一组前面的主题吗，`alley-cinema` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`alley-cinema` 是巷尾电影院的网站，电影院、电影和人都是编的，买票也不真的付钱。今晚放出来十二个位子，一张四十五元。今天的票：

```text
CIN-13  有人一块钱买了一张票

小棠（前台）：李先生拿着八张票的截图来，说一共付了八块钱。
还有一张更怪，买了负三张，我们倒欠他一百三十五块。
昨晚十二个位子，来了十五个人，手机上都写着“买到了”。

阿杰：表单上写了最多八张，也写了必须填啊，我自己试过，填错了根本交不上去。

做完的样子：
- 单价我们说了算
- 张数、名字不对的，说清楚哪里不对，填过的还在
- 十二个位子，最多卖十二个，同时来多少人都一样
- 买完，上面写的“还有几个”跟着变
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `alley-cinema` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-cin-13.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-cinema';
const branch = 'cin-13';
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

put('test/form.ts', `// 不开浏览器，也不靠网页上的脚本，像一个最普通的表单那样交上去
const unquote = (text: string) => text.replaceAll('&quot;', '"').replaceAll('&amp;', '&');
type Who = { cookie?: string; sendAs?: string };

// cookie 是谁打开的网页，sendAs 是谁交的表单，不写就是同一个人
export async function post(url: string, fields: Record<string, string>, { cookie = '', sendAs = cookie }: Who = {}) {
  const page = await (await fetch(url, { headers: { Cookie: cookie } })).text();
  const html = /<form[\\s\\S]*?<\\/form>/.exec(page)?.[0] ?? '';
  const form = new FormData();
  for (const [input] of html.matchAll(/<input[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(input)?.[1];
    if (name) form.set(unquote(name), unquote(/value="([^"]*)"/.exec(input)?.[1] ?? ''));
  }
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return fetch(url, { method: 'POST', body: form, redirect: 'manual', headers: { Origin: new URL(url).origin, Cookie: sendAs } });
}

// 服务器回的那句话，和网页一起送回来，夹在脚本里
export async function submit(url: string, fields: Record<string, string>, who: Who = {}) {
  const found = /push\\(\\[2,([\\s\\S]*?)\\]\\)<\\/script>/.exec(await (await post(url, fields, who)).text());
  return found ? JSON.parse(found[1])[0] : null;
}
`);

put('lib/tickets.ts', `import 'server-only';
import { readFile, writeFile } from 'node:fs/promises';

export type Ticket = { name: string; count: number; paid: number };

const file = () => process.env.TICKETS_FILE ?? 'data/tickets.json';

// 今晚一共放出来十二个位子，卖掉的都记在一个文件里
export const seats = 12;

export async function sold(): Promise<Ticket[]> {
  return JSON.parse(await readFile(/* turbopackIgnore: true */ file(), 'utf8').catch(() => '[]'));
}

export async function save(ticket: Ticket) {
  const all = await sold();
  await writeFile(file(), JSON.stringify([...all, ticket], null, 2) + '\\n');
}
`);
put('app/actions.ts', `'use server';

import { save } from '@/lib/tickets';

export async function buy(_before: string, form: FormData) {
  const name = String(form.get('name'));
  const count = Number(form.get('count'));
  const paid = Number(form.get('price')) * count;
  await save({ name, count, paid });
  return '买到了，' + count + ' 张，一共 ' + paid + ' 元';
}
`);
put('app/buy-form.tsx', `'use client';

import { useActionState } from 'react';
import { buy } from './actions';

export function BuyForm({ price }: { price: number }) {
  const [says, action] = useActionState(buy, '');
  return (
    <form action={action}>
      <input type="hidden" name="price" value={price} />
      <p><label>怎么称呼 <input name="name" required /></label></p>
      <p><label>几张 <input name="count" type="number" min={1} max={8} required defaultValue={1} /></label></p>
      <p><button>买票</button></p>
      <p role="status">{says}</p>
    </form>
  );
}
`);
put('app/page.tsx', `import { connection } from 'next/server';
import { Suspense } from 'react';
import { seats, sold } from '@/lib/tickets';
import { BuyForm } from './buy-form';

async function Left() {
  await connection();
  const gone = (await sold()).reduce((sum, ticket) => sum + ticket.count, 0);
  return <p>还有 {seats - gone} 个位子</p>;
}

export default function Home() {
  return (
    <main>
      <h1>今晚放《借来的雨伞》</h1>
      <Suspense fallback={<p>正在数位子……</p>}><Left /></Suspense>
      <p>一张 45 元，一次最多八张。</p>
      <BuyForm price={45} />
    </main>
  );
}
`);
put('scripts/cheat.mjs', `// 不用网页，直接把表单交上去，写什么都行：
//   npm run cheat -- 李先生 8 1      名字、几张、单价
import { submit } from '../test/form.ts';

const [name = '李先生', count = '8', price = '1'] = process.argv.slice(2);
const answer = await submit('http://localhost:3000', { name, count, price });
console.log(typeof answer === 'string' ? answer : (answer?.says ?? '网站没有说话'));
const page = (await (await fetch('http://localhost:3000')).text()).replaceAll('<!-- -->', '');
console.log(/还有 -?[\\d.]+ 个位子/.exec(page)?.[0] ?? '看不到还有几个位子');
`);
change('package.json', '"test":', '"cheat": "node scripts/cheat.mjs",\n    "test":');
put('test/buy.test.ts', `import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, beforeEach, test } from 'node:test';
import { submit } from './form.ts';
import { openSite } from './site.ts';

const file = join(mkdtempSync(join(tmpdir(), 'alley-cinema-')), 'tickets.json');
const tickets = (): { name: string; count: number; paid: number }[] => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []);

let url = '';
before(async () => { url = await openSite({ TICKETS_FILE: file }); });
beforeEach(() => rmSync(file, { force: true }));

test('买两张，说买到了，记下九十元', async () => {
  assert.match(JSON.stringify(await submit(url, { name: '小周', count: '2' })), /买到了/);
  assert.deepEqual(tickets(), [{ name: '小周', count: 2, paid: 90 }]);
});
`);
commit('阿杰', '2026-12-08', '网上可以买票了');
mkdirSync(at('data'), { recursive: true });
writeFileSync(at('data/tickets.json'), '[]\n');
console.log('好了，进去看看：cd alley-cinema，现在在 ' + branch + ' 分支上');
```

运行 `node make-cin-13.mjs`。没有 `alley-cinema`，它就造一个；已经有的，它在里面另起一条分支 `cin-13`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的网站还开着，先停掉。

然后 `cd alley-cinema`，`npm install`，要联网，不花钱，装好在 Mac 上量过，是 380 MB 左右。`npm test` 会先打包，再把打好的开起来问，要等十几秒，应该 1 个全绿。

先 `npm run build`，再 `npm start` 开着，打开 http://localhost:3000 。另开一个终端，也在 `alley-cinema` 里，可以不用网页，直接把表单交上去：

```text
npm run cheat -- 李先生 8 1      名字、几张、单价
```

卖掉的票记在 `data/tickets.json` 里。想从头来，把里面改成 `[]`。这个小工具只对着自己电脑上的练习用，别拿去试别人的网站。

### 跳过小题

1. （第 1 步）表单上写了 `max={8}`，为什么还能买一百张？
2. （第 2 步）单价藏在 `type="hidden"` 里，客人看不见，还有什么问题？
3. （第 3 步）先看够不够，再记下来，为什么还是卖多了？

### 学完能做到

- 说得出服务器动作其实是一次谁都能发的请求。
- 在服务器上重新算单价、检查张数，说清楚哪里不对，填过的不丢。
- 让同时来的人不会把位子卖超，买完页面上的数跟着变。

### 不讲

登录（下一个主题）、真的付款和重复提交（看“付一次钱，只收一次”）、放进数据库怎么写（看“事务：要么都成，要么都不成”）、用 Zod 写检查、关掉浏览器脚本也能用。

### 依据

[Next.js：表单](https://nextjs.org/docs/app/guides/forms)、[Next.js：服务器动作](https://nextjs.org/docs/app/guides/server-actions)、[Next.js：数据安全](https://nextjs.org/docs/app/guides/data-security)、[refresh](https://nextjs.org/docs/app/api-reference/functions/refresh)、[React：useActionState](https://react.dev/reference/react/useActionState)

写这个主题的时候用的是 Next.js 16。跟装的版本一致的文档在 `node_modules/next/dist/docs` 里，拿不准先看那里。

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开着网站，用网页买两张，再用 `cheat` 买出票上那三种怪事。看看 `data/tickets.json` | 三种都做出来了，说得出每一种是哪一行放过去的 |
| 2 | 开分支 `fix-13`。先写三个测试，再改动作和表单：单价自己拿，张数和名字先检查，填过的留着 | 三个测试从红到绿；`cheat` 用一块钱买八张，记下的是 360 元 |
| 3 | 再写一个测试，十个人同时各买两张。把“看够不够”和“记下来”放进一个中间不停的函数 | 六个人买到，四个人看到还有 0 个位子；测试 5 个全绿 |
| 4 | 买完让上面的数跟着变，在网页上走一遍；写合并说明，回阿杰的评论 | 网页上买八张，十二变成四，不用自己刷新 |

### 每步怎么带（只给 AI 看）

`make-cin-13.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：阿杰说得没错，用他的网页确实填不进去。可是没有人规定一定要用他的网页。
- 三种怪事：`cheat -- 李先生 8 1` 付了 8 元；`cheat -- 李先生 -3 45` 付了 -135 元；`cheat -- 李先生 100 45` 以后还有 -93 个位子（从空的 `[]` 开始，三样照顺序做）。
- 再请他在浏览器里试一次：开发者工具里找到那个 `hidden` 的 `input`，把 45 改成 1，买一张。
- 提示：① `actions.ts` 里，`price` 是从哪里来的？ ② `Number('')` 是多少？ ③ 用网页买完以后，看看“还有几个位子”变了没有。
- 过关前问：把 `actions.ts` 里那个函数改个名字，别人就找不到了吗？
- 参考答案：找得到。打开网页，编号就在表单里，照着交就行。

**第 2 步**
- 先讲：客人只需要告诉我们两件事，名字和张数。别的都从自己这边拿。
- 测试用 `test/form.ts` 里的 `submit`，它像最普通的表单那样交上去，返回动作说的那句话。
- 必讲：动作原来只回一句话，现在回一个对象：`says` 说什么，`name` 和 `count` 是他刚才填的。表单里用 `defaultValue` 填回去。买成了就清空。
- 张数用 `/^[1-8]$/` 看整个字符串，`0`、`-3`、`1.5`、`9`、空着、“两张”，一次全挡住。用 `Number` 再比大小也行，要记得小数和 `NaN`。
- 表单上的 `required` 和 `max` 留着，粗心的人当场就知道。
- 提示：① 单价放在 `lib/tickets.ts`，页面和动作都从那里拿。 ② `hidden` 那一行可以整行删掉。 ③ `'use server'` 的文件只能往外给异步函数，类型可以。
- 过关前问：以后有学生票，单价要不要让表单告诉我们？
- 参考答案：让他说“学生票”，不让他说多少钱。是哪一种票，由他选；这种票多少钱，由我们查；是不是学生，进门的时候看证件。

**第 3 步**
- 先讲：先写测试，十个人同时来，每人两张，应该正好六个人买到。
- 旧代码上，十个人都会看到“买到了”，而且文件里往往还不到十条：大家同时读，同时写，后写的把先写的盖掉了。
- 必讲：读文件、算一算、写文件，三步放进一个普通函数 `sell`，用同步的 `readFileSync` 和 `writeFileSync`，中间没有 `await`。Node 一次只跑一件事，没有停下来，别人就插不进来。
- 这只在一台服务器、一个进程的时候管用。真的网站放在数据库里，用一句带条件的更新，或者一个事务，让数据库来保证。请他自己说出这一点。
- 提示：① 把 `await` 都圈出来，每一个都是一扇门。 ② 不够的时候，告诉他还有几个。 ③ 请他在中间故意加一个 `await`，看测试变红，再拿掉。
- 过关前问：页面上写着还有四个，他买四张，却说不够了，是不是出错了？
- 参考答案：不是。页面是他打开那一刻的，填表的时候别人买走了。所以要好好说现在还有几个，不要只说失败。

**第 4 步**
- 先讲：用网页买八张，买到了，上面还写着十二个。动作只回了一句话，网页别的地方不会自己重画。
- 必讲：动作里喊一声 `refresh()`，从 `next/cache` 拿。新的网页内容会跟着那句话一起回来，不用再发一次请求。没买到也要喊，数字很可能就是这时候变的。
- 要是位子那一块像上一个主题的片子那样存着，要用的是 `updateTag`。
- 按钮在等的时候按不动，用 `useActionState` 给的第三样东西。它防的是手快，真的付钱的时候还要在服务器上防重复。
- 你扮阿杰，留一条：“那表单上的 `required` 和 `max` 可以删了吧？服务器都查了，写两遍还容易对不上。”
- 必讲：对了一半。写两遍，确实会对不上，哪天改成最多六张，就要改两处。可是删掉了，每个手滑的人都要等一个来回才知道。留着，把八这个数放在一个地方，两边都用它。
- 过关前问：小棠那边已经卖出去的那几张怪票，怎么办？
- 参考答案：代码管不了。列一张单子给她：哪几张、付了多少、差多少，由她和老板决定认不认。十五个人的那一场，先想想多出来的三位坐哪里。

### 跳过小题的答案（只给 AI 看）

1. 那是浏览器替你看的。不用这个网页，直接把请求发过来，就没有人看了。
2. 看不见不等于改不了，它就写在网页里，交上来是多少就是多少。
3. 看的时候够，记的时候别人已经先记了。中间停了一下，就不能算数。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`lib/tickets.ts`：

```ts
import 'server-only';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export type Ticket = { name: string; count: number; paid: number };

const file = () => process.env.TICKETS_FILE ?? 'data/tickets.json';

// 今晚一共放出来十二个位子，一张 45 元，卖掉的都记在一个文件里
const seats = 12;
export const price = 45;

const sold = (): Ticket[] => (existsSync(/* turbopackIgnore: true */ file()) ? JSON.parse(readFileSync(/* turbopackIgnore: true */ file(), 'utf8')) : []);

export const left = () => seats - sold().reduce((sum, ticket) => sum + ticket.count, 0);

// 看够不够，和记下来，中间不停，别人插不进来
export function sell(name: string, count: number): Ticket | null {
  if (count > left()) return null;
  const ticket = { name, count, paid: price * count };
  writeFileSync(file(), JSON.stringify([...sold(), ticket], null, 2) + '\n');
  return ticket;
}
```

`app/actions.ts`：

```ts
'use server';

import { refresh } from 'next/cache';
import { left, sell } from '@/lib/tickets';

export type Answer = { says: string; name: string; count: string };

export async function buy(_before: Answer, form: FormData): Promise<Answer> {
  const name = String(form.get('name') ?? '').trim();
  const count = String(form.get('count') ?? '');
  const no = (says: string) => ({ says, name, count });

  if (!name || name.length > 20) return no('怎么称呼？写一到二十个字');
  if (!/^[1-8]$/.test(count)) return no('一次可以买一到八张');

  const ticket = sell(name, Number(count));
  // 不管买没买到，位子的数都可能变了，请网页重新看一眼
  refresh();
  if (!ticket) return no('不够了，现在还有 ' + left() + ' 个位子');
  return { says: '买到了，' + ticket.count + ' 张，一共 ' + ticket.paid + ' 元', name: '', count: '1' };
}
```

`app/buy-form.tsx`：

```tsx
'use client';

import { useActionState } from 'react';
import { buy } from './actions';

export function BuyForm() {
  const [answer, action, waiting] = useActionState(buy, { says: '', name: '', count: '1' });
  return (
    <form action={action}>
      <p><label>怎么称呼 <input name="name" required maxLength={20} defaultValue={answer.name} /></label></p>
      <p><label>几张 <input name="count" type="number" min={1} max={8} required defaultValue={answer.count} /></label></p>
      <p><button disabled={waiting}>{waiting ? '正在买……' : '买票'}</button></p>
      <p role="status">{answer.says}</p>
    </form>
  );
}
```

`app/page.tsx`：

```tsx
import { connection } from 'next/server';
import { Suspense } from 'react';
import { left, price } from '@/lib/tickets';
import { BuyForm } from './buy-form';

async function Left() {
  await connection();
  return <p>还有 {left()} 个位子</p>;
}

export default function Home() {
  return (
    <main>
      <h1>今晚放《借来的雨伞》</h1>
      <Suspense fallback={<p>正在数位子……</p>}><Left /></Suspense>
      <p>一张 {price} 元，一次最多八张。</p>
      <BuyForm />
    </main>
  );
}
```

`test/buy.test.ts` 后面加上：

```ts
test('单价是我们定的，表单上写多少都不算', async () => {
  await submit(url, { name: '李先生', count: '8', price: '1' });
  assert.deepEqual(tickets().map((ticket) => ticket.paid), [360]);
});

test('张数不对的，名字空着的，说清楚，一张也不卖', async () => {
  for (const count of ['0', '-3', '1.5', '9', '100', '', '两张']) {
    const answer = await submit(url, { name: '小周', count });
    assert.match(answer?.says ?? '', /一到八张/, '写了 ' + count);
  }
  assert.match((await submit(url, { name: '  ', count: '2' }))?.says ?? '', /怎么称呼/);
  assert.deepEqual(tickets(), []);
});

test('填错了，填过的还在', async () => {
  const answer = await submit(url, { name: '王阿姨', count: '9' });
  assert.deepEqual([answer?.name, answer?.count], ['王阿姨', '9']);
});

test('十个人同时买两张，十二个位子只卖给六个人', async () => {
  const answers = await Promise.all(Array.from({ length: 10 }, (_, i) => submit(url, { name: '客人' + i, count: '2' })));
  assert.equal(answers.filter((answer) => JSON.stringify(answer).includes('买到了')).length, 6);
  assert.equal(tickets().length, 6);
});
```

回阿杰：“两处对不上，这个担心是对的，我把‘最多八张’记进单子，挪到一个地方。不过表单上那两样先留着，填错了当场就知道，不用等一个来回。服务器上那几行，是给不用我们网页的人准备的。”

### 常见错误（只给 AI 看）

- 单价还是从表单拿，只是多加一句“跟 45 对一下”。直接不收它，更简单。
- 只挡住大于八的，忘了零、负数和小数。
- 出错的时候抛异常，整页变成报错的样子，填过的全没了。
- 在动作里先 `await` 数一遍，再 `await` 写进去。
- 买完用 `window.location.reload()`，那句“买到了”也一起没了。

### 讲清楚

1. 用一分钟讲给小棠听：一块钱是怎么买到票的，现在为什么买不到了？
2. 英文试一句：Is a Server Action safe to call with whatever the form sends?

答案要点（只给 AI 看）：

1. 以前票价写在客人手里那张单子上，他改成一块，我们照着收；现在单子上只有名字和张数，多少钱我们自己查，够不够也由我们数。不说“服务器动作”也讲得通。
2. No. It looks like a local function, but it's a POST endpoint that anyone can call with any values. So I take only what the user should decide, look up the price myself, validate the rest, and check the stock and write the sale in one step so two buyers can't take the same seat. The limits on the form are there to help people, not to protect the server.

### 下一个主题

李先生想看看自己买过的票，把网址最后的 2 改成了 3。出来的是王阿姨的。
