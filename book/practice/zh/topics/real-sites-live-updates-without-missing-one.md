---
name: 不用刷新，修到哪儿了自己会来
line: 那句“加二十块，行吗”，他一直没看到。
need: 写过 Express 接口和一两个测试，写过一点网页上的 JavaScript，会开 Git 分支、提交
time: 约 50 分钟
out: 一条断了会自己接上、不漏也不重的线，和四个新测试
where: repair-shop
checked: 2026-12-30
---
## 讲解

朋友在来的路上，你在家等。

“到哪了？”“刚出门。”

过一分钟，“到哪了？”“……刚出门。”

再过一分钟你又要问，他先回了：“到了叫你。”

### 问，还是等他叫

隔一会儿问一次，叫**轮询**。它笨，可是老实，断了网，下一次再问就是，什么都不用另外记。

坏处是大半都白问。一分钟问一次，他路上走四十分钟，三十九次都是“还没”。问得越勤，白问的越多；问得少，人家在楼下站了五分钟你才知道。

要是三五分钟晚一点也没人在意，就问吧，别的都不用学了。

等他叫，是另一种。电话打通了不挂，他一有话说，你马上听见。网页上有一种现成的做法，叫**服务器推送事件**（Server-Sent Events，SSE）：网页连上来，服务器一直不把这次回答说完，有新的就往里加一句。

### 过隧道

电话不挂，就会遇到隧道。

“……我跟你说，昨天那只狗——”

喂？喂？

过了二十秒，声音回来了：“……所以现在它住在我家。”

谁住在你家？中间那段没了，他不知道你没听见，你也不知道自己漏了什么。手机锁屏、电梯、换个网络，都是隧道。

补上的办法，两个人打电话的时候都会：“你说到狗，后面没听见。”他就从狗那里接着说，前面的不用重来。

程序要这么说，得先给每句话一个号。你听到了几号，回来的时候报上去，他把后面的补给你：

```js
const said = ['刚出门', '看见一只狗', '它跟着我', '它现在住我家'].map((text, i) => ({ n: i + 1, text }));
const after = (last) => said.filter((one) => one.n > last).map((one) => one.text);

console.log(after(2));
console.log(after(0).length);
```

打印出来：

```text
[ '它跟着我', '它现在住我家' ]
4
```

浏览器替你做了一半：断了，它自己会再连；你每句带了号，它会把最后听到的那个号一起报上来。另一半在服务器上，要真的去翻，把后面的补上。

头一次打来的，一句也没听过，那就是零号以后的全部。这么一来，连补都不用另外写了。

### 他挂了，你还在说

还有一种难为情。他早就挂了，你还举着电话，讲得正高兴。

服务器也会。网页关掉了，它那头没有收拾，还给一个空的座位留着一份，来一个留一个，一天下来，满屋子空椅子，都算着人。有人来，就要想好他走的时候做什么。

### 要不要换成对讲机

SSE 只有一头说，另一头听。要是两头都抢着说，比如一起改一张图、聊天、打牌，那就用 WebSocket。它不是更快，是能两头说；断了重连、补上漏的，都得自己写。

楼下有人喊你的名字。你探头一看，他站在路灯底下，旁边坐着一只狗。

## 主题 · 不用刷新，修到哪儿了自己会来

### 开始前问

1. 你用过哪个网页，不用刷新自己会变？
2. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的。客人打开自己的单子，看得到老秦说修到哪儿了。小禾上个礼拜把“每秒问一次”改成了“连着等”。今天的票：

```text
FIX-27  客人看不到老秦说的话

阿宁（前台）：老秦问李先生，换灯座要加二十块，行不行。等了一天没回。
李先生说他一直开着网页，前一句和后一句都有，就是没有这一句。刷新一下，又有了。

老秦：半夜关了店，那个数还说有 37 个网页连着。谁啊？

做完的样子：
- 锁了屏再打开，漏的自己补上，看过的不重复
- 网页关了，那个数就少一个
```

日志里还有一句：

```text
MaxListenersExceededWarning: Possible EventEmitter memory leak detected. 11 repair-2 listeners added to [EventEmitter].
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-27.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-27';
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
  { id: 1, who: '小周', thing: '收音机', updates: [{ n: 1, text: '收到了' }, { n: 2, text: '修好了，来拿吧' }] },
  { id: 2, who: '李先生', thing: '台灯', updates: [{ n: 1, text: '收到了' }] },
], null, 2) + '\n');
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';

// updates 是老秦说的话，一句一个号，从 1 往上数
export type Update = { n: number; text: string };
export type Repair = { id: number; who: string; thing: string; updates: Update[] };

export function openStore(file: string) {
  const all = (): Repair[] => JSON.parse(readFileSync(file, 'utf8'));
  return {
    find: (id: number) => all().find((r) => r.id === id),
    say(id: number, text: string) {
      const list = all();
      const { updates } = list.find((r) => r.id === id)!;
      const update = { n: updates.length + 1, text };
      updates.push(update);
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
      return update;
    },
  };
}
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.').listen(4000, '127.0.0.1', () => console.log('开了：' + url + '/?id=2'));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder 里要有 data
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs/:id', (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (!repair) return res.status(404).json({ error: '没有这张单子' });
    res.json(repair);
  });

  // 老秦说一句
  app.post('/api/repairs/:id/updates', (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: '没有这张单子' });
    const update = store.say(id, String(req.body.text));
    res.status(201).json(update);
  });

  return app;
}
`);
put('src/app.test.ts', `import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { createApp } from './app.ts';

async function open(t: { after(fn: () => void): void }) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([
    { id: 1, who: '甲', thing: '伞', updates: [{ n: 1, text: '收到了' }] },
  ]));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  return {
    url,
    say: (text: string) => fetch(url + '/api/repairs/1/updates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) }),
    read: async (path: string) => (await fetch(url + path)).json(),
  };
}

test('老秦说一句，单子上多一句', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.say('在等零件')).status, 201);
  const { updates } = await shop.read('/api/repairs/1');
  assert.deepEqual(updates.map((u: { text: string }) => u.text), ['收到了', '在等零件']);
});
`);
put('public/index.html', `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>半日修理铺</title>
</head>
<body>
  <h1 id="title">半日修理铺</h1>
  <p id="says" role="status"></p>
  <ol id="updates"></ol>
  <script type="module">
    const id = new URLSearchParams(location.search).get('id') ?? 2;
    const path = '/api/repairs/' + id;
    const add = ({ text }) => {
      const li = document.createElement('li');
      li.textContent = text;
      document.querySelector('#updates').append(li);
    };

    const show = async () => {
      const repair = await (await fetch(path)).json();
      document.querySelector('#title').textContent = repair.who + '的' + repair.thing;
      document.querySelector('#updates').replaceChildren();
      repair.updates.forEach(add);
    };
    await show();
    setInterval(show, 1000);
  </script>
</body>
</html>
`);
commit('小禾', '2026-10-08', '客人看得到修到哪儿了', '网页每秒来问一次。');

change('src/app.ts', "import { join } from 'node:path';\n", "import { EventEmitter } from 'node:events';\nimport { join } from 'node:path';\n");
change('src/app.ts', "  app.use(express.static(", "  const bell = new EventEmitter();\n\n  app.use(express.static(");
change('src/app.ts', "    res.status(201).json(update);\n", "    bell.emit('repair-' + id, update);\n    res.status(201).json(update);\n");
change('src/app.ts', '  return app;', `  // 网页连着这里不断开，老秦一说话就送过去
  app.get('/api/repairs/:id/live', (req, res) => {
    const id = Number(req.params.id);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    res.flushHeaders();
    bell.on('repair-' + id, (update) => {
      res.write('data: ' + JSON.stringify(update) + '\\n\\n');
    });
  });

  // 现在有几个网页连着
  app.get('/api/health', (req, res) => {
    const watching = bell.eventNames().reduce((sum, name) => sum + bell.listenerCount(name), 0);
    res.json({ watching });
  });

  return app;`);
change('public/index.html', "    setInterval(show, 1000);\n", "    new EventSource(path + '/live').onmessage = (e) => add(JSON.parse(e.data));\n");
change('src/app.test.ts', /$/, `
// 扮一个网页，连上，听一会儿，断开，说说听到了哪几句
async function listen(url: string, during: () => Promise<unknown>, headers = {}) {
  const phone = new AbortController();
  const res = await fetch(url + '/api/repairs/1/live', { headers, signal: phone.signal });
  let heard = '';
  const reading = (async () => {
    for await (const chunk of res.body!.pipeThrough(new TextDecoderStream())) heard += chunk;
  })().catch(() => {});
  await during();
  await wait(50);
  phone.abort();
  await reading;
  return [...heard.matchAll(/^data: (.*)$/gm)].map((m) => JSON.parse(m[1]).text);
}

test('开着网页，老秦说的马上到', async (t) => {
  const shop = await open(t);
  const heard = await listen(shop.url, () => shop.say('在等零件'));
  assert.ok(heard.includes('在等零件'));
});
`);
put('scripts/say.mjs', `// 老秦说一句：npm run say 2 在等零件
const [id, text] = process.argv.slice(2);
const res = await fetch('http://127.0.0.1:4000/api/repairs/' + id + '/updates', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text }),
});
console.log(res.status, await res.text());
`);
put('scripts/phone.mjs', `// 扮一部手机：看着 2 号单子，中间锁一次屏，再打开。断了重连的办法和浏览器一样
import { setTimeout as wait } from 'node:timers/promises';

const url = 'http://127.0.0.1:4000/api';
const watching = async () => (await (await fetch(url + '/health')).json()).watching;
const say = async (text) => {
  await fetch(url + '/repairs/2/updates', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
  console.log('老秦说：' + text);
  await wait(300);
};

let lastId;
async function connect() {
  const phone = new AbortController();
  const res = await fetch(url + '/repairs/2/live', { headers: lastId ? { 'Last-Event-ID': lastId } : {}, signal: phone.signal });
  (async () => {
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      for (const [, field, value] of chunk.matchAll(/^(id|data): (.*)$/gm)) {
        if (field === 'id') lastId = value;
        else console.log('    手机上：' + JSON.parse(value).text);
      }
    }
  })().catch(() => {});
  await wait(300);
  return () => phone.abort();
}

console.log('先前有 ' + (await watching()) + ' 个网页连着');
let lock = await connect();
await say('拆开看了，线断了');
lock();
console.log('（锁屏）');
await wait(300);
await say('要换一个灯座，加二十块，行吗');
console.log('（打开）');
lock = await connect();
await say('换好了');
lock();
await wait(300);
console.log('走了以后，还有 ' + (await watching()) + ' 个网页连着');
`);
change('package.json', '"test":', '"say": "node scripts/say.mjs",\n    "phone": "node scripts/phone.mjs",\n    "test":');
commit('小禾', '2026-10-12', '不每秒问一次了，改成连着等', '一个网页开一天，要问八万六千四百次，大半都是“没有新的”。');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-27.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-27`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，`npm install`，要联网，不花钱。`npm test` 应该 2 个全绿。`npm start` 开着，用浏览器打开打出来的地址，看得到李先生的台灯。另开一个终端，也在 `repair-shop` 里：

```text
npm run say 2 在等零件      老秦对 2 号单子说一句
npm run phone              扮一部手机：听着，锁屏，再打开
```

有几个网页连着，看 `http://127.0.0.1:4000/api/health`。

### 跳过小题

1. （第 1 步）手机断开的那几秒，老秦说的话去了哪里？
2. （第 2 步）浏览器自己会重连，为什么还会漏？
3. （第 4 步）什么时候，隔一会儿问一次就够了？

### 学完能做到

- 说得出轮询、SSE 和 WebSocket 各在什么时候用。
- 给每句话一个号，断了再来，从漏的地方接着说。
- 网页走了，服务器跟着收拾。

### 不讲

自己写 WebSocket、网页关着时手机上的推送、几台服务器之间怎么传话、登录（现在谁都看得到别人的单子，看“谁能改这条数据”）。

### 依据

[MDN：使用服务器推送事件](https://developer.mozilla.org/zh-CN/docs/Web/API/Server-sent_events/Using_server-sent_events)、[HTML 标准：Last-Event-ID](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header)、[Node.js：EventEmitter](https://nodejs.org/api/events.html)、[MDN：WebSocket](https://developer.mozilla.org/zh-CN/docs/Web/API/WebSocket)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑一次 `npm run phone`，看它漏了哪一句；多跑几次，看连着的数 | 说得出漏的那句去了哪里，和数字为什么只涨不跌 |
| 2 | 开分支 `fix-27-live`。每句带上号，连上来先把没听过的补齐。测试先红 | `npm run phone` 三句都看得到，每句一遍；网页开着，停掉服务器再开，也不漏不重 |
| 3 | 网页走了就收拾；没有这张单子的，不让它连着；很久没话说，也出一声 | 跑完 `npm run phone`，数字是 0；测试 6 个全绿 |
| 4 | 回小禾的评论，再写一张小表：三种做法，这个铺子各在哪儿用得上 | 说得出换成 WebSocket 会多什么、补不上什么 |

### 每步怎么带（只给 AI 看）

`make-fix-27.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先跑，不看代码。屏幕上“老秦说”有三句，“手机上”只有两句，漏的正是加二十块那句。
- 必讲：服务器只在说话的那一刻，把话交给当时连着的人。那一刻没有连着，这句就不会再来。它存在单子里，所以刷新一下看得到。
- 数字：每连一次就加一个听的人，走了没有减。跑五次多十个，到了第十一个，Node 就提醒了一句。
- 提示：① 在 `app.ts` 里找 `bell.on`，再找找有没有对应的 `off`。 ② 翻一翻小禾 10 月 12 日为什么改。
- 过关前问：以前每秒问一次的时候，会不会漏？
- 参考答案：不会，每次都把整张单子拿回来。换成新的做法，这个好处要自己补上。

**第 2 步**
- 先讲：单子上每句话本来就有号 `n`，送的时候没带上而已。
- 必讲：一条是 `id: 号`，换行，`data: 内容`，再空一行。浏览器记得最后一个 `id`，重连的时候放在请求头 `Last-Event-ID` 里。
- 服务器记住这条线说到几号，来一次铃，就把后面的全送过去，再往后挪。头一次来，从零开始。
- 网页那头：原来先取一遍整张单子，再连上来，两步中间也会漏。既然从零开始会全送，列表就只听这条线的，不用再取一遍。
- 提示：① 测试里带 `Last-Event-ID: 2`，应该先听到第三句。 ② 每句出现了两遍？看看网页是不是还在自己取。 ③ 真的浏览器也试一次：网页开着，停掉服务器，再开，说一句。几秒后它自己会回来，不用刷新。
- 过关前问：号能不能用时间来代替？
- 参考答案：不稳。同一刻可能有两句，两台机器的钟也不一样。号只要一直往上数，就分得清先后。

**第 3 步**
- 必讲：`res.on('close')` 里做两件事，`bell.off`，停掉计时器。没有这张单子，直接回 404，浏览器收到以后就不再连了。
- 每十五秒写一行冒号开头的话，浏览器不理它，可是中间的机器知道这条线还有人用。
- 提示：① `off` 要用和 `on` 同一个函数，写成两个长得一样的箭头函数，去不掉。 ② 测试里断开以后，等一小会儿再数。
- 过关前问：把 `setMaxListeners` 调大，那句提醒就没了，行不行？
- 参考答案：没声音了，人还是只增不减。真有很多人同时看一张单子，数字才值得调。

**第 4 步**
- 你扮小禾：“干脆换成 WebSocket 吧，那个快，漏话的事也就没了。以后客人还能直接在上面回‘行’。”
- 必讲：他对了一半。客人要在上面来回聊，两头都说，WebSocket 是合适的。可是漏话它也一样漏，断了还得自己写重连；这里差的是号，不是线。快慢在这里也分不出来，老秦一天才说三句。
- 客人回一个“行”，用普通的请求送过来就够了，不一定要两头都连着。
- 小表的样子：隔一分钟问一次，适合晚一会儿没关系的，例如总共有几张单子在排队；SSE，适合单子上的这几句；WebSocket，适合老秦和客人来回说话。
- 提示：① 先认对的那半。 ② 把 `npm run phone` 前后两次的样子贴给他。 ③ 换线以前，先问要做的事是一头说还是两头说。
- 过关前问：一位客人开了八个标签页，会怎样？
- 参考答案：用老的 HTTP/1.1，浏览器对同一个网站大约只开六条线，后面的会一直等。换成 HTTP/2 就宽多了，MDN 那页写着，请他自己去找。

### 跳过小题的答案（只给 AI 看）

1. 存在单子里，可是没有人再送一遍。
2. 它只负责重新连上，漏了什么，要看号，由服务器来补。
3. 晚几分钟没有人在意，或者东西很少变，问的人也不多。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/app.ts` 里，说话的地方改成 `bell.emit('repair-' + id);`，只响铃，不带话。连着的那一段：

```ts
  // 网页连着这里不断开。每句带着自己的号，断了再来，浏览器会说听到了几号
  app.get('/api/repairs/:id/live', (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: '没有这张单子' });
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    res.flushHeaders();
    let last = Number(req.get('Last-Event-ID') ?? 0);
    const send = () => {
      for (const update of store.find(id)!.updates.filter((u) => u.n > last)) {
        res.write('id: ' + update.n + '\ndata: ' + JSON.stringify(update) + '\n\n');
        last = update.n;
      }
    };
    // 很久没有话说，也出一声，免得中间的机器以为这条线没人用
    const beat = setInterval(() => res.write(': 还在\n\n'), 15_000);
    bell.on('repair-' + id, send);
    res.on('close', () => {
      bell.off('repair-' + id, send);
      clearInterval(beat);
    });
    send();
  });
```

`public/index.html` 从取单子到最后：

```js
const repair = await (await fetch(path)).json();
document.querySelector('#title').textContent = repair.who + '的' + repair.thing;

const says = document.querySelector('#says');
const live = new EventSource(path + '/live');
live.onmessage = (e) => add(JSON.parse(e.data));
live.onopen = () => (says.textContent = '');
live.onerror = () => (says.textContent = '断了，正在重新连');
```

`src/app.test.ts` 最后多出来的：

```ts
test('断开的时候说的，连回来补上，听过的不再说', async (t) => {
  const shop = await open(t);
  await shop.say('在等零件');
  await shop.say('零件到了');
  const heard = await listen(shop.url, () => shop.say('修好了'), { 'Last-Event-ID': '2' });
  assert.deepEqual(heard, ['零件到了', '修好了']);
});

test('头一次来，从第一句开始', async (t) => {
  const shop = await open(t);
  assert.deepEqual(await listen(shop.url, async () => {}), ['收到了']);
});

test('网页走了，就不再算它', async (t) => {
  const shop = await open(t);
  await listen(shop.url, async () => {});
  await wait(50);
  assert.equal((await shop.read('/api/health')).watching, 0);
});

test('没有这张单子，不让它一直连着', async (t) => {
  const shop = await open(t);
  const res = await fetch(shop.url + '/api/repairs/9/live');
  await res.body?.cancel();
  assert.equal(res.status, 404);
});
```

回小禾：“客人要在上面聊天的那天，我赞成换。漏话跟用哪种线没关系，WebSocket 断的那几秒也一样收不到。现在每句带了号，断了再来会补上，`npm run phone` 你跑一下就看得到。那句‘加二十块’李先生已经看到了。”

### 常见错误（只给 AI 看）

- 看见漏了，就改回每秒问一次。
- 重连以后把全部再送一遍，网页上每句都有两遍。
- 只在 `onerror` 里自己再新建一个 `EventSource`，浏览器也在重连，变成两条线。
- `off` 的时候新写了一个函数，等于没有去掉。
- 忘了空一行，浏览器一直不触发。

### 讲清楚

1. 用一分钟讲给老秦听：李先生为什么没看到那一句，以后还会不会？
2. 英文试一句：A page needs live updates. How do you decide between polling, server-sent events and WebSocket?

答案要点（只给 AI 看）：

1. 他锁屏的那几秒，话说出去没人听，也没人记得要补；现在每句有号，他回来会说听到了几号，后面的补给他。
2. If a delay of a minute is fine, I poll, because it's simple and it recovers by itself. If only the server needs to talk, I use server-sent events, because the browser reconnects and sends the last event id, so I can fill in what was missed. I use WebSocket when both sides need to talk a lot. Whatever I choose, I number the messages and clean up when a client leaves.

### 下一个主题

礼拜一早上，老秦手机上那一页是空的。小禾看了一眼：“请求是 200 啊。”
