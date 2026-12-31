---
name: 出了错，别等客人打电话来说
line: 日志里第一天就有。一天二百多条提醒，没有人看。
need: 写过 Express 接口和一两个测试，看得懂网页里的一小段 JavaScript，会开 Git 分支、提交
time: 约 60 分钟
out: 一个会归类、会挑时候提醒、不留客人电话的错误记录，和五个新测试
where: repair-shop
checked: 2026-12-30
---
## 讲解

楼下养了一条狗，谁上楼它都叫。

送外卖的叫，送快递的叫，你自己下班回来，也叫。头两天，一叫就有人开门看。到了第二个礼拜，它叫它的，大家炒大家的菜。

有天半夜，它叫了二十分钟。

第二天早上，三楼的自行车没了。

### 不叫不行，全叫也不行

客人那边出了错，多半不会告诉你。他关掉网页，换一家。等他肯打电话来，已经是第三天，前面还有几个没打的。

所以错要自己送回来，网页上的也要，服务器上的也要，一个都不丢。记下来，越全越好。

可是记下来，和把人叫起来，是两件事。每条都响一声，到第二天，手机就被静音了。响了二百次的提醒，和没有响，结果一样。

### 先归归类

二百条，其实没有二百件事。

```js
const heard = ['302 的外卖', '501 的外卖', '302 的快递', '204 的外卖', '窗台上有个人'];
const kinds = new Map();

for (const one of heard) {
  const kind = one.replace(/\d+/, '#');
  kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
}
for (const [kind, n] of kinds) console.log(n, kind);
```

打印出来：

```text
3 # 的外卖
1 # 的快递
1 窗台上有个人
```

门牌号盖住，外卖就是外卖。五声叫，三件事，其中一件你马上会站起来。

程序的错也这么归，会变的数字盖住，再看出在哪个文件，两样都一样，就算一种。一种只占一行，后面写着来过几次，头一次是哪天，最近一次是哪天。

归得太粗，两件事混成一件；太细，又回到二百条。先粗后细，看着不对再分。

### 什么时候才叫

头一回见的，叫一声。以前没有，今天有了，多半是刚换上去的新东西惹的。

见过的，忽然变多，再叫一声，然后闭嘴一个小时，让人去看。

其他的，记着，不出声。每个礼拜找一天，把单子从头看一遍，修的修，不用管的写明白为什么不用管。

次数多的不一定要紧。外卖一天来三十回，窗台上的那个人，只来一回。

### 门口那本登记簿

有的小区，门口放一本登记簿，谁来都写，姓名，电话，找几楼。写得很全，摊开放着，翻一翻，整栋楼的电话都有了。

错误记录很容易写成这样。地址后面拖着电话，出错的那句话里夹着邮箱，全都顺手存下来，再发到每个人的手机上。

修东西用不着这些。要知道的是哪种错、在哪儿、从哪一版开始。电话和邮箱，存进去以前就换掉。

后来那条狗换了主人，新主人教了它半年。

现在它不怎么叫了。它一叫，整栋楼的灯都亮。

## 主题 · 出了错，别等客人打电话来说

### 开始前问

1. 你做的东西上线以后出错，你是怎么知道的？
2. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的，电话也是。网页上出了错，会送到我们的 `POST /api/errors`，再提醒到几个人的手机上，这里只写进 `data/alerts.log`。今天的票：

```text
FIX-36  打不开，三天了

王阿姨打电话来：我的单子三天前就打不开了，一直写着“正在打开”。

阿宁（前台）：我翻了一下提醒，第一天就有。可是一天二百多条，
我礼拜二就把它静音了。老秦也静音了。

阿宁：还有，提醒里怎么有客人的电话？

做完的样子：
- 王阿姨的单子打得开
- 再出一种新的错，当天就有人知道，而且不会被别的淹掉
- 记录和提醒里没有客人的电话和邮箱
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-36.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-36';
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
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# repair-shop')) stop('这里的 repair-shop 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('repair-shop 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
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
  const email = { 小禾: 'he' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
.env
public/uploads/
data/photos/
data/*.log
data/events.json
data/errors.json
data/sms-company.json
`);
put('README.md', `# repair-shop

半日修理铺的网站：客人交单子，老秦修，修好了来拿。

要 Node.js 22.18 以上。npm install，再 npm start，打开终端里打出来的地址。

测试：npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.ts",
    "test": "node --test \\"src/*.test.ts\\""
  },
  "dependencies": {
    "express": "^5.3.0"
  }
}
`);

put('data/repairs.json', JSON.stringify([
  { id: 1, who: '小周', thing: '收音机', quote: { price: 6000, by: '老秦' }, phone: '0400 000 011' },
  { id: 2, who: '李先生', thing: '台灯', quote: { price: 12800, by: '老秦' }, phone: '0400 000 012' },
  { id: 3, who: '王阿姨', thing: '水壶', quote: null, phone: null },
], null, 2) + '\n');
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.').listen(4000, '127.0.0.1', () => console.log('开了：' + url + '/?id=2'));
`);
put('src/app.ts', `import express from 'express';
import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// 还没报价，quote 就是 null。price 的单位是分
type Repair = { id: number; who: string; thing: string; quote: { price: number; by: string } | null; phone: string | null };

// folder 里要有 data
export function createApp(folder: string) {
  const app = express();
  const find = (id: string) => (JSON.parse(readFileSync(join(folder, 'data/repairs.json'), 'utf8')) as Repair[]).find((r) => r.id === Number(id));
  // 真的会发到我们几个人的手机上，这里只写进文件
  const alert = (text: string) => appendFileSync(join(folder, 'data/alerts.log'), text + '\\n');

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs/:id', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: '没有这张单子' });
    res.json({ who: repair.who, thing: repair.thing, quote: repair.quote });
  });

  // 取东西的时候给前台看的卡片
  app.get('/api/repairs/:id/card', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: '没有这张单子' });
    res.json({ text: repair.thing + '，电话尾号 ' + repair.phone!.slice(-3) });
  });

  // 网页上出了错，送到这里
  app.post('/api/errors', (req, res) => {
    alert('网页出错 ' + JSON.stringify(req.body));
    res.status(204).end();
  });

  return app;
}
`);
put('src/app.test.ts', `import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createApp } from './app.ts';

async function open(t: { after(fn: () => void): void }) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([
    { id: 1, who: '甲', thing: '伞', quote: null, phone: null },
  ]));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  const log = join(folder, 'data/alerts.log');
  return {
    url,
    report: (body: object) => fetch(url + '/api/errors', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    alerts: () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\\n') : []),
  };
}

const broken = (n: number) => ({
  message: 'Cannot open repair ' + n,
  stack: 'Error\\n    at http://shop.example/page.js:3:7',
  url: 'http://shop.example/?id=' + n + '&phone=0400000019',
  version: 'v7',
});

test('网页出错，会提醒我们', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.report(broken(1))).status, 204);
  assert.equal(shop.alerts().length, 1);
});
`);
put('public/index.html', `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="version" content="v7" />
  <title>半日修理铺</title>
  <script>
    const version = document.querySelector('meta[name=version]').content;
    const report = (error) => fetch('/api/errors', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: String(error?.message ?? error), stack: error?.stack, url: location.href, version }),
    }).catch(() => {});
    addEventListener('error', (e) => report(e.error ?? e.message));
    addEventListener('unhandledrejection', (e) => report(e.reason));
  </script>
</head>
<body>
  <h1>我的单子</h1>
  <p id="repair">正在打开</p>
  <script>
    async function show() {
      const repair = await (await fetch('/api/repairs/' + (new URLSearchParams(location.search).get('id') ?? 2))).json();
      document.querySelector('#repair').textContent = repair.who + '，' + repair.thing + '，' + (repair.quote ? (repair.quote.price / 100).toFixed(2) + ' 元' : '还没报价');
    }
    show();
  </script>
</body>
</html>
`);
commit('小禾', '2026-10-26', '网页上出了错，我们也能知道', '出一次提醒一次，一个都不漏。');

change('public/index.html', "(repair.quote ? (repair.quote.price / 100).toFixed(2) + ' 元' : '还没报价')", "(repair.quote.price / 100).toFixed(2) + ' 元，' + repair.quote.by + '报的'");
put('scripts/bad-day.mjs', `// 把上个礼拜五那天收到的错，再送一遍：npm run bad-day
const send = (error) => fetch('http://127.0.0.1:4000/api/errors', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(error),
});
const page = 'http://shop.example/';
const stack = (file) => 'Error\\n    at ' + page + file + ':12:9';
const day = [];
for (let i = 0; i < 180; i++) {
  day.push({ message: 'ResizeObserver loop completed with undelivered notifications.', stack: stack('board.js'), url: page + '?id=' + (i % 3), version: 'v' + (5 + (i % 3)) });
}
for (let i = 0; i < 40; i++) {
  day.push({ message: 'Failed to fetch /api/repairs/' + i, stack: stack('page.js'), url: page + '?id=' + i + '&phone=0400 000 0' + (10 + i), version: 'v7' });
}
for (let i = 0; i < 6; i++) {
  day.splice(30 * (i + 1), 0, { message: "Cannot read properties of null (reading 'price')", stack: stack('page.js'), url: page + '?id=3', version: 'v7' });
}
for (const error of day) await send(error);
console.log('送了 ' + day.length + ' 个');
`);
change('package.json', '"test":', '"bad-day": "node scripts/bad-day.mjs",\n    "test":');
commit('小禾', '2026-11-02', '报价后面写上是谁报的');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-36.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-36`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，`npm install`，要联网，不花钱。`npm test` 应该 1 个全绿。`npm start` 开着，用浏览器打开打出来的地址，是李先生的单子；`/?id=3` 是王阿姨的。

另开一个终端，也在 `repair-shop` 里，敲 `npm run bad-day`，会把上个星期五那天的错重新送一遍，然后看 `data/alerts.log`。

### 跳过小题

1. （第 1 步）每个错都提醒了，为什么还是没有人知道？
2. （第 2 步）归类的时候，为什么要把数字盖住？
3. （第 3 步）来过二百次的错，是不是一定比来过一次的要紧？

### 学完能做到

- 把网页上和服务器上的错收到一处，同一种归成一行。
- 定出什么时候提醒人，并用测试守住。
- 存进去以前，把电话和邮箱换掉。

### 不讲

接 Sentry 那样的现成服务（归类、提醒、去掉个人信息，它们也是这几件事）、压缩过的代码怎么对回原来的行、手机通知怎么发、整套监控。

### 依据

[MDN：unhandledrejection](https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event)、[MDN：window 的 error 事件](https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event)、[Express：错误处理](https://expressjs.com/en/guide/error-handling.html)、[Google SRE：什么值得叫醒人](https://sre.google/sre-book/monitoring-distributed-systems/)、[OWASP：日志里不该有什么](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑 `npm run bad-day`，从 `data/alerts.log` 里把王阿姨那种错找出来，计一下时。再打开 `/?id=3`，找到是哪次提交弄坏的 | 说得出一共几条、几种，她那种有几条，从哪一版开始 |
| 2 | 开分支 `fix-36-errors`，写 `src/errors.ts`：同一种错归成一条，电话和邮箱换掉。`GET /api/errors` 看得到有哪几种 | 再跑一遍，226 条变成 3 种；搜 `0400`，一个也没有 |
| 3 | 定规矩：新的提醒一次；十分钟里来了 20 次，再提醒一次，然后安静一小时。服务器自己的错也送进来 | 从空的记录再跑一遍，提醒是 5 条，王阿姨那种在里面；测试 6 个全绿 |
| 4 | 把她的单子修好；回小禾的评论；写两行，每个星期谁来看这张单子 | `/?id=3` 写着“还没报价”；评论里分得清记和叫 |

### 每步怎么带（只给 AI 看）

`make-fix-36.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。他手上要是有真的错误记录，别让他贴来，里面多半有客人的东西。

**第 1 步**
- 先讲：先不修，先当一回阿宁，看看从二百多条里找出来要多久。
- 必讲：一共 226 条，三种。`ResizeObserver` 那种 180 条，是浏览器说来不及排版，多半不碍事；`Failed to fetch` 40 条，网不好；`Cannot read properties of null (reading 'price')` 6 条，是王阿姨。
- `git log -p` 看 11 月 2 日那次，为了在报价后面写上是谁报的，把“还没报价”那一问删掉了。她那张正好还没报价。
- 提示：① 看 `version`，她那种只有 `v7`。 ② 同一个错，在自己浏览器的 Console 里也看得到。 ③ 把 `data/alerts.log` 删掉再重来，数起来清楚。
- 过关前问：把 `ResizeObserver` 那种直接丢掉，不就好了？
- 参考答案：今天是好了一点，可是网络那 40 条还在，下个月又有新的吵。要改的是什么时候叫人。

**第 2 步**
- 先讲：先写测试。来三次，单号不一样，电话不一样，应该算一种。
- 必讲：
  - 归类看两样：那句话，还有出在哪个文件。话里的数字换成 `#`，文件只要路径，不要问号后面的。
  - 每种存着：来过几次，头一次，最近一次，在哪几版见过。
  - 换掉电话和邮箱，放在归类前面，存的和提醒的都是换过的。整个网址也不送了，网页那头就去掉。
  - 先换长串的号码，再把剩下的数字换成 `#`，反过来就认不出电话了。
- 提示：① `stack` 里第一个网址就是出事的文件。 ② 送来的东西什么样都可能，先变成字，再截短。 ③ 重开服务器，记录还在吗？
- 过关前问：这个地址谁都能送，有人故意送一万种，怎么办？
- 参考答案：限制种类的总数，或者一个地方来的太快就不收。这次没做，要写进说明。

**第 3 步**
- 先讲：先问，手机响了，拿起来的人要做什么？没有事可做的，就不该响。
- 重跑以前，先停服务器，把 `data/errors.json` 和 `data/alerts.log` 都删掉，再开。第 2 步留下的记录里，这三种都见过了，它记得，就不出声，这正是对的；那时候的记录也还没有存最近几次的时间，新的代码读到会报错。
- 必讲：
  - 判断写成一个普通的函数，时间从外面给，测试才不用真的等十分钟。
  - 数最近的时间，超过十分钟的扔掉；响过以后，记一个“到几点以前别出声”。
  - 服务器的错，在 Express 最后面接住，四个参数一个都不能少。客人只看到一句人话，细节留给自己。
  - 试一下 `http://127.0.0.1:4000/api/repairs/3/card`，王阿姨没留电话，这里也坏了，以前没有人知道。
- 提示：① 二十次和一小时，是先定一个试试，写成看得见的数，以后好改。 ② 送来的 JSON 是坏的，那是对方的错，回 400，不用记。 ③ 五条提醒是哪五条，念一遍。
- 过关前问：如果提醒那一头坏了，发不出去呢？
- 参考答案：记录还在，所以每个星期看一遍不能省。再要紧一点的，可以让提醒每天报一次平安，没报，就是它坏了。

**第 4 步**
- 修：没有 `quote` 就写“还没报价”。卡片那个坏的，修不修由他，至少开一张票。
- 你扮小禾：“归类我没意见，提醒还是一条一条来吧。漏掉一条怎么办？那天要不是有人静音，第一天就看到了。”
- 必讲：对了一半。一条都不该漏，所以每条都还记着，次数也数着。可是阿宁和老秦都是因为一条一条来才静音的；二百多条里的六条，叫了和没叫一样。
- 提示：① 先认对的那半。 ② 把 226 和 5 两个数给他看，再说王阿姨那条排在第几。 ③ 问他，哪一种情形他担心会漏，写成一个测试。
- 两行的样子：每个星期一上午，阿宁打开 `/api/errors`，新的和变多的各开一张票；不用管的，写上为什么。
- 过关前问：修好了的错，下个月又来了，现在会不会提醒？
- 参考答案：不会，它已经见过了。可以加一个“修好了”的记号，再来就当新的。先说得出这个洞，再决定要不要补。

### 跳过小题的答案（只给 AI 看）

1. 太多了，大家都静音了。
2. 单号、行号每次都不一样，不盖住，同一种会变成很多种。
3. 不一定。要看碍了谁的事，那一次也许是有人整张单子打不开。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/errors.ts`：

```ts
export type Report = { message?: unknown; stack?: unknown; version?: unknown };
export type Group = {
  message: string; where: string; count: number;
  first: string; last: string; versions: string[];
  recent: number[]; quietUntil: number;
};

const minute = 60_000;

// 邮箱和长串的号码换掉，剩下的短数字换成 #，同一种错才归得到一起
const clean = (text: unknown) =>
  String(text ?? '')
    .replace(/[\w.+-]+@[\w.-]+/g, '[邮箱]')
    .replace(/\d[\d -]{5,}\d/g, '[号码]')
    .replace(/\d+/g, '#')
    .slice(0, 200);

// 出在哪个文件：只要路径，不要问号后面的
const placeOf = (stack: unknown) => /(?:https?:\/\/[^/\s]+|file:\/\/\S*(?=\/src\/))([^\s:?)]*)/.exec(String(stack ?? ''))?.[1] || '不知道在哪';

// 记一次。要提醒人的时候，回一句话，不用就回 null
export function record(groups: Group[], report: Report, now: number): string | null {
  const message = clean(report.message);
  const where = placeOf(report.stack);
  const version = String(report.version ?? '').slice(0, 20);
  const time = new Date(now).toISOString();
  const name = message + '（' + where + '，' + version + '）';

  const group = groups.find((g) => g.message === message && g.where === where);
  if (!group) {
    groups.push({ message, where, count: 1, first: time, last: time, versions: [version], recent: [now], quietUntil: 0 });
    return '新的错：' + name;
  }
  group.count += 1;
  group.last = time;
  if (!group.versions.includes(version)) group.versions.push(version);
  group.recent = [...group.recent, now].filter((at) => at > now - 10 * minute).slice(-20);
  if (group.recent.length < 20 || now < group.quietUntil) return null;
  group.quietUntil = now + 60 * minute;
  return '变多了：' + name + '，十分钟里 20 次';
}
```

`src/app.ts`：

```ts
import express, { type ErrorRequestHandler } from 'express';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Group, record, type Report } from './errors.ts';

// 还没报价，quote 就是 null。price 的单位是分
type Repair = { id: number; who: string; thing: string; quote: { price: number; by: string } | null; phone: string | null };

// folder 里要有 data
export function createApp(folder: string) {
  const app = express();
  const find = (id: string) => (JSON.parse(readFileSync(join(folder, 'data/repairs.json'), 'utf8')) as Repair[]).find((r) => r.id === Number(id));
  // 真的会发到我们几个人的手机上，这里只写进文件
  const alert = (text: string) => appendFileSync(join(folder, 'data/alerts.log'), text + '\n');

  const file = join(folder, 'data/errors.json');
  const groups: Group[] = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  const keep = (report: Report) => {
    const say = record(groups, report, Date.now());
    writeFileSync(file, JSON.stringify(groups, null, 2) + '\n');
    if (say) alert(say);
  };

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs/:id', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: '没有这张单子' });
    res.json({ who: repair.who, thing: repair.thing, quote: repair.quote });
  });

  // 取东西的时候给前台看的卡片
  app.get('/api/repairs/:id/card', (req, res) => {
    const repair = find(req.params.id);
    if (!repair) return res.status(404).json({ error: '没有这张单子' });
    res.json({ text: repair.thing + '，电话尾号 ' + repair.phone!.slice(-3) });
  });

  // 网页上出了错，送到这里
  app.post('/api/errors', (req, res) => {
    keep(req.body ?? {});
    res.status(204).end();
  });

  // 有哪几种错，最近的在前面
  app.get('/api/errors', (req, res) => {
    res.json(groups.toSorted((a, b) => b.last.localeCompare(a.last)).map(({ recent, quietUntil, ...group }) => group));
  });

  // 服务器自己出的错，也记在一起。细节不告诉客人
  const onError: ErrorRequestHandler = (error, req, res, next) => {
    console.error(error);
    if (res.headersSent) return next(error);
    if (error.status && error.status < 500) return res.status(error.status).json({ error: '这个请求看不懂' });
    keep({ message: error.message, stack: error.stack, version: '服务器' });
    res.status(500).json({ error: '我们这边出了点错，已经记下来了' });
  };
  app.use(onError);

  return app;
}
```

`public/index.html`：送的时候去掉 `url: location.href`；报价那里先问 `repair.quote`，没有就写“还没报价”。`src/errors.test.ts`：

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Group, record } from './errors.ts';

const minute = 60_000;
const error = { message: '连不上', stack: 'Error\n    at http://shop.example/page.js:3:7', version: 'v7' };

test('十分钟里来了二十次，再提醒一次，一个小时里不再说', () => {
  const groups: Group[] = [];
  const said = [];
  for (let i = 0; i < 40; i++) said.push(record(groups, error, i * 1000));
  assert.deepEqual(said.filter(Boolean), ['新的错：连不上（/page.js，v7）', '变多了：连不上（/page.js，v7），十分钟里 20 次']);
});

test('隔很久来一次，不算变多', () => {
  const groups: Group[] = [];
  const said = [];
  for (let i = 0; i < 40; i++) said.push(record(groups, error, i * 11 * minute));
  assert.equal(said.filter(Boolean).length, 1);
});
```

`src/app.test.ts` 的 `open` 多回一个 `groups: async () => (await fetch(url + '/api/errors')).json()`，最后加上：

```ts
test('同一种错来三次，算一种，提醒一次', async (t) => {
  const shop = await open(t);
  for (const n of [1, 22, 333]) await shop.report(broken(n));
  const groups = await shop.groups();
  assert.equal(groups.length, 1);
  assert.equal(groups[0].count, 3);
  assert.equal(shop.alerts().length, 1);
});

test('电话和邮箱不留下来', async (t) => {
  const shop = await open(t);
  await shop.report({ ...broken(1), message: '没有这位客人 wang@example.com，0400 000 019' });
  const kept = JSON.stringify(await shop.groups()) + shop.alerts().join();
  assert.doesNotMatch(kept, /wang@|0400/);
});

test('服务器自己的错，也记在一起', async (t) => {
  const shop = await open(t);
  const res = await fetch(shop.url + '/api/repairs/1/card');
  assert.equal(res.status, 500);
  assert.deepEqual(await res.json(), { error: '我们这边出了点错，已经记下来了' });
  assert.equal((await shop.groups()).length, 1);
});
```

回小禾：“一条都没漏，都记着，`/api/errors` 看得到每种来过几次。改的是什么时候叫人。同一天的 226 条，现在响 5 次，王阿姨那种是第三响。以前她那六条排在第 31、61、91……，我们都静音了，等于没有。你担心漏掉哪种，写给我，我加成测试。”

### 常见错误（只给 AI 看）

- 把吵的那种直接过滤掉，规矩没有改。
- 按整句话归类，单号不同就算不同的错。
- 只收网页上的，服务器自己的错还是只在终端里。
- 先存了原样的，再在提醒里去掉电话。
- 测试里真的等十分钟。
- 把错误的细节整段回给客人。

### 讲清楚

1. 用一分钟讲给老秦听：为什么以前响了二百次等于没响，现在什么时候会响？
2. 英文试一句：How do you find out about errors before your users tell you?

答案要点（只给 AI 看）：

1. 以前每个错都响，吵到大家都关了声音；现在一种错只算一件事，头一回见到响一次，忽然变多再响一次，其他的记着，每礼拜看一遍。不说“告警”“聚合”也讲得通。
2. I collect errors from both the browser and the server, and group them by message and location so one problem is one line. I alert on a new kind of error or a sudden increase, not on every event, because people mute noisy alerts. I remove personal details before storing anything, and I record the release version so I can see which change caused it.

### 下一个主题

错都看得到了。最近的一条说，算价钱的那个包有问题，要升一个大版本。
