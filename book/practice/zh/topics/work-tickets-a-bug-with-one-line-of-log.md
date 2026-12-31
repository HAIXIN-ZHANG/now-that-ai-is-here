---
name: 只有一行日志的 bug
line: 两拨人都说订到了，两拨人都没说谎。
need: 会开 Git 分支、提交，看得懂一点 Express，写过一两个测试
time: 约 55 分钟
out: 一个修好的 bug、一个守着它的测试，和一段前台也看得懂的回话
where: room-desk
checked: 2026-12-30
---
## 讲解

下午三点，有人端着一杯奶茶走回来，说，不甜。

店员看了看杯子上的贴纸，五分糖，没有错。当着他的面又做了一杯，尝一口，甜的。

“我这儿好好的。”

两个人都没说谎。

### 挑两行，挨着看

机器不会替自己说话，它每做一杯，记一行：

```text
{"at":"06:02Z","from":"柜台","tea":"乌龙","sugar":5}
{"at":"06:05Z","from":"手机","tea":"乌龙","sugar":0.5}
{"at":"06:06Z","from":"柜台","tea":"红茶","sugar":3}
```

没有红字，在它看来，三杯都做成了。所以别在日志里找“错”，找两行：出了事的那一行，和没出事、又跟它最像的一行。挨在一起，一格一格地比。

时间差三分钟。茶一样。从哪儿来的，不一样。糖，不一样。

时间后面那个 `Z`，说的是世界标准时间，和店里墙上的钟差着八个钟头。没留意的话，会去翻早上六点的监控。

看到不一样，先别喊找到了，分三堆写下来：

- **知道的**：不甜的那杯是手机上点的，糖写着 0.5。
- **猜的**：机器把 0.5 当成了别的意思。
- **不知道的**：手机上点的，是不是杯杯都这样？

三堆混在一起说，猜的那句很快就会被人当成知道的传出去。

### 让它当着你的面，再坏一次

店员做的那杯是甜的，因为他站在柜台里。要坏，就得照着坏的那一行来，一个字也别替它改好：

```js
const makeTea = ({ from, sugar }) => console.log(from + '：' + '糖'.repeat(sugar) + '，好了');

makeTea({ from: '柜台', sugar: 5 });
makeTea({ from: '手机', sugar: 0.5 });
```

打印出来：

```text
柜台：糖糖糖糖糖，好了
手机：，好了
```

`repeat` 只认整数次，0.5 去掉小数，剩 0。它一个字也没抱怨。

能叫它再坏一次，刚才那句猜的，才算挪到了“知道的”那一堆。叫不出来，就是猜错了，或者还少看见一样东西，回去接着比那两行。

### 改之前，先要一个红的

把那一行写成一个测试，先跑，看着它红。然后才去改代码，改到它变绿。

倒过来也行，先改好，再补一个测试，一跑就是绿的。只是你不会知道，它是看住了，还是压根没在看。

### 认得的理一理，不认得的请回去

修这杯茶，最快的是一行：手机来的，乘以 10。客人满意了。下个月接了外卖平台，送来的是“50%”。

另一种是在门口立个规矩，糖只收 0 到 10 的整数，别的不收。规矩稳当，可是手机那头的人会看到一句“不行”，得有人告诉他为什么。

常常是两样一起用。认得出来是什么意思的，在门口理整齐了再放进来；认不出来的，别猜，说清楚不收。选哪种，要看站在门外的是谁，他看不看得懂你那句话。

### 桌上还排着七杯

机器修好了，店员松了口气，转过身，桌上贴着单子的空杯子还有七个。上面写着 0.5。

新的代码只管从现在起进门的，早就进来的，它不会回头去看。所以修完还有一趟，去存着的那些里数一数，还有几个是坏的。已经喝掉的，去道歉；还没做的，抢在前面改过来。真的数据，先留一份原样再动，也先说好由谁来动。

最后给那位客人重做了一杯，五分糖。

他说，好像又有点太甜了。

## 主题 · 只有一行日志的 bug

### 开始前问

1. 遇到过“我这儿好好的”吗？后来是怎么弄明白的？
2. 做过这一组的第一个主题吗，`room-desk` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`room-desk` 是慢半拍公司订会议室的小系统，公司和人都是编的。这张票是前台阿珍开的，小满补了几句：

```text
ROOM-19  大象门口站了两拨人

阿珍：4 月 9 日十点半，大象里坐着阿凯他们，周姐带着客人来了，说她也订了。
我查了，两个人都订上了，谁也没说谎。可是我自己在网页上订同一个时间，
它明明会说“已经订了”。

小满：那天的日志都在下面，人名没有记。正式名单我拷了一份给你，
data/copy.json，不进仓库。正式的那份只有我能动。

做完的样子：
- 说得出为什么会订上两次
- 不会再有第二次，有测试守着
- 名单里要是还有等着出事的，告诉我是哪一行
```

日志，`at` 末尾的 `Z` 是世界标准时间，公司的钟要加 8 小时：

```text
{"at":"2026-04-07T01:12:05.114Z","via":"page","room":"大象","start":"2026-04-09T10:00","end":"2026-04-09T11:00","status":201}
{"at":"2026-04-07T01:12:05.151Z","via":"page","room":"水母","start":"2026-04-09T10:00","end":"2026-04-09T10:30","status":201}
{"at":"2026-04-07T03:05:41.870Z","via":"page","room":"大象","start":"2026-04-09T10:30","end":"2026-04-09T11:30","status":409}
{"at":"2026-04-07T06:20:18.032Z","via":"page","room":"大象","start":"2026-04-09T11:00","end":"2026-04-09T12:00","status":201}
{"at":"2026-04-08T02:44:27.596Z","via":"tablet","room":"大象 ","start":"2026-04-09T10:30","end":"2026-04-09T11:30","status":201}
{"at":"2026-04-08T02:46:03.208Z","via":"tablet","room":"水母","start":"2026-04-09T10:00","end":"2026-04-09T11:00","status":409}
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `room-desk` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-room-19.mjs`，把下面这段原样存进去。先别细看：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-19';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\n什么都没动');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', '新来的']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('src/rules.ts'))) stop('这里的 room-desk 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('room-desk 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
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
  const email = who === '老顾' ? 'gu@example.com' : 'man@example.com';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('README.md', `# room-desk

慢半拍公司订会议室用的。

## 跑起来

要 Node.js 22.18 以上。

1. npm install
2. cp .env.example .env
3. npm start
4. 打开终端里打出来的那个地址

测试：npm test
`);
put('.gitignore', 'node_modules/\n.env\ndata/copy.json\n');
put('.env.example', 'PORT=4000\nROOM_DATA=data/sample.json\n');
put('package.json', `{
  "name": "room-desk",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node --env-file=.env src/server.ts",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.1.0"
  }
}
`);
put('data/sample.json', `[
  { "room": "大象", "who": "老顾", "start": "2026-03-02T10:00", "end": "2026-03-02T11:00" },
  { "room": "水母", "who": "小满", "start": "2026-03-02T14:00", "end": "2026-03-02T14:30" }
]
`);
put('src/rules.ts', `export type Booking = { room: string; who: string; start: string; end: string };

// 能订就回 null，不能订就回一句为什么
export function whyNot(wanted: Booking, booked: Booking[], now = new Date()): string | null {
  if (wanted.end <= wanted.start) return '结束要比开始晚';
  if (new Date(wanted.start) < now) return '这个时间已经过去了';
  const clash = booked.find((b) => b.room === wanted.room && wanted.start < b.end && b.start < wanted.end);
  return clash ? clash.who + '已经订了' : null;
}
`);
put('src/rules.test.ts', `import assert from 'node:assert/strict';
import test from 'node:test';
import { whyNot } from './rules.ts';

const booked = [{ room: '大象', who: '老顾', start: '2026-03-02T10:00', end: '2026-03-02T11:00' }];
const today = new Date('2026-02-20T09:00');

test('结束比开始早，不收', () => {
  const wanted = { room: '水母', who: '小满', start: '2026-03-02T15:00', end: '2026-03-02T14:00' };
  assert.equal(whyNot(wanted, booked, today), '结束要比开始晚');
});

test('同一间撞上了，不收', () => {
  const wanted = { room: '大象', who: '小满', start: '2026-03-02T10:30', end: '2026-03-02T11:30' };
  assert.equal(whyNot(wanted, booked, today), '老顾已经订了');
});

test('前一场结束就接上，可以', () => {
  const wanted = { room: '大象', who: '小满', start: '2026-03-02T11:00', end: '2026-03-02T12:00' };
  assert.equal(whyNot(wanted, booked, today), null);
});

test('已经过去的时间，不收', () => {
  const wanted = { room: '水母', who: '小满', start: '2025-01-06T10:00', end: '2025-01-06T11:00' };
  assert.equal(whyNot(wanted, booked, today), '这个时间已经过去了');
});
`);
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';
import type { Booking } from './rules.ts';

export const rooms = ['大象', '长颈鹿', '水母'];

const file = process.env.ROOM_DATA!;
const bookings: Booking[] = JSON.parse(readFileSync(file, 'utf8'));

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\\n');
}
`);
put('src/server.ts', `import express from 'express';
import { whyNot } from './rules.ts';
import { add, all, rooms } from './store.ts';

const app = express();
app.use(express.json());
app.use(express.static('public'));

app.get('/api/rooms', (req, res) => {
  res.json(rooms);
});

app.get('/api/bookings', (req, res) => {
  res.json(all());
});

app.post('/api/bookings', (req, res) => {
  const { room, who, start, end } = req.body;
  const no = whyNot({ room, who, start, end }, all());
  console.log(JSON.stringify({ at: new Date().toISOString(), room, start, end, status: no ? 409 : 201 }));
  if (no) {
    res.status(409).json({ error: no });
    return;
  }
  add({ room, who, start, end });
  res.status(201).json({ room, who, start, end });
});

const port = Number(process.env.PORT);
app.listen(port, '127.0.0.1', () => console.log('开了：http://127.0.0.1:' + port));
`);
put('public/index.html', `<!doctype html>
<html lang="zh-CN">
  <meta charset="utf-8" />
  <title>订会议室</title>
  <h1>订会议室</h1>
  <ul id="list"></ul>
  <form id="form">
    <label>哪一间 <select name="room" id="room"></select></label>
    <label>谁订 <input name="who" required /></label>
    <label>从 <input name="start" type="datetime-local" required /></label>
    <label>到 <input name="end" type="datetime-local" required /></label>
    <button>订</button>
  </form>
  <p id="say" role="status"></p>
  <script type="module">
    const find = (id) => document.querySelector('#' + id);
    const ask = async (path, options) => (await fetch(path, options)).json();
    const line = (text, tag) => Object.assign(document.createElement(tag), { textContent: text });

    async function show() {
      const list = await ask('/api/bookings');
      find('list').replaceChildren(...list.map((b) => line(b.room + '，' + b.start.replace('T', ' ') + ' 到 ' + b.end.slice(11) + '，' + b.who, 'li')));
    }

    find('form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const body = JSON.stringify(Object.fromEntries(new FormData(event.target)));
      const answer = await ask('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
      find('say').textContent = answer.error ?? '订好了';
      show();
    });

    find('room').replaceChildren(...(await ask('/api/rooms')).map((name) => line(name, 'option')));
    show();
  </script>
</html>
`);
commit('老顾', '2026-03-20', '到三月底为止的 room-desk');

change('src/server.ts', "  console.log(JSON.stringify({ at: new Date().toISOString(), room,", "  const via = req.get('X-From') ?? 'page';\n  console.log(JSON.stringify({ at: new Date().toISOString(), via, room,");
commit('小满', '2026-04-02', '前台的平板也能订了', '平板不走网页，直接发到 /api/bookings，带上 X-From: tablet。房间名是前台自己打的，平板上只看得到成了还是没成。');

// 正式名单的副本，不进仓库。最后两行的日子，是从今天往后算的
const later = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
put('data/copy.json', `[
  { "room": "大象", "who": "阿凯", "start": "2026-04-09T10:00", "end": "2026-04-09T11:00" },
  { "room": "水母", "who": "小满", "start": "2026-04-09T10:00", "end": "2026-04-09T10:30" },
  { "room": "大象", "who": "小满", "start": "2026-04-09T11:00", "end": "2026-04-09T12:00" },
  { "room": "大象 ", "who": "周姐", "start": "2026-04-09T10:30", "end": "2026-04-09T11:30" },
  { "room": "长颈鹿", "who": "阿凯", "start": "${later}T10:00", "end": "${later}T11:00" },
  { "room": "大象 ", "who": "周姐", "start": "${later}T14:00", "end": "${later}T15:00" }
]
`);
console.log('好了，进去看看：cd room-desk，现在在 ' + branch + ' 分支上');
```

运行 `node make-room-19.mjs`。没有 `room-desk`，它就造一个；已经有的，它在里面另起一条分支 `room-19`，从这张票开始，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd room-desk`，`npm install`，要联网，不花钱。没有 `.env` 的，敲 `cp .env.example .env`。打开 `.env`，把 `ROOM_DATA` 那行改成 `ROOM_DATA=data/copy.json`，再 `npm start`。

### 跳过小题

1. （第 2 步）网页上怎么试都是好的，能说没有 bug 吗？
2. （第 2 步）为什么要先看到测试变红，再去改代码？
3. （第 4 步）代码修好了，名单里原来的那几行会跟着变好吗？

### 学完能做到

- 从日志里挑出两行来比，分清知道的、猜的和不知道的。
- 照着日志让 bug 再出现一次，写成一个先红后绿的测试。
- 修完代码，再去查存着的数据里还有没有坏的。

### 不讲

日志怎么收集和搜索、两个人同一秒抢订、登录、平板那边的代码。

### 依据

[MDN：String.prototype.trim](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/String/trim)、[MDN：toISOString](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString)、[Node.js：测试](https://nodejs.org/api/test.html)、[curl：-d](https://curl.se/docs/manpage.html#-d)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不看代码，只看票和日志。挑出订上两次的那两行，挨着比，写下知道的、猜的、不知道的 | 指得出是哪两行，两行有哪几处不一样；三堆里各有至少一句 |
| 2 | 让它在自己电脑上再坏一次：先用网页试，再用下面那句 `curl` 照着日志发；然后开分支 `room-19-fix`，写一个测试，看着它红 | 网页上订不成第二次，`curl` 订得成，终端里多出一行 201；测试 4 绿 1 红 |
| 3 | 改代码。先说出两种改法各有什么不好，再选；改完跑测试，把第 2 步的 `curl` 再发一次 | 5 个全绿；同样的请求不会再订上第二次；发一个“大像”过去，回来的话看得懂 |
| 4 | 查 `data/copy.json`，还有哪几行是坏的，哪一行还没出事；试给自己看，再在副本里改好 | 找得到两行；改之前，那个时间在网页上还能再订一次，改之后说“周姐已经订了” |
| 5 | 写三样：给阿珍的两句话，PR 描述，回小满的一条评论 | 给阿珍的话里没有代码；描述里写着合进去以后还要小满做什么；回评说得出哪半句对 |

第 2 步的 `curl`：把下面这段存成 `try.json`，放在 `room-desk` 外面，日期换成一个以后的日子。先用网页在那天十点到十一点订一次大象，再发它：

`{ "room": "大象", "who": "我", "start": "2027-06-01T10:30", "end": "2027-06-01T11:30" }`

`curl -i -H "Content-Type: application/json" -H "X-From: tablet" -d @../try.json http://127.0.0.1:4000/api/bookings`

PowerShell 里把 `curl` 写成 `curl.exe`，`@../try.json` 两边加上引号。这样发，它会说“已经订了”。怎样才能让它像日志里那样，自己想。

### 每步怎么带（只给 AI 看）

毛病是“大象”后面多了一个空格。不要先说出来，也不要说“注意看引号”，等他比过两行、真的看不出来，再给提示。

**第 1 步**
- 先讲：先不开代码。票里说的是人看见的，日志里写的是程序收到的，两样对着看。
- 必讲：出事的是第 1 行和第 5 行，都是 201，时间有半小时重叠，中间隔了一天多，所以不是两个人同时点的。第 3 行是网页来的，时间一样，被拦住了，拿它和第 5 行比最好。
- 不一样的有两处：`via` 一个是 `page`，一个是 `tablet`；`room` 一个是 `"大象"`，一个是 `"大象 "`。
- 第 6 行也很有用：平板来的，也会被拦住，所以不是平板一来就不查。
- 提示：① 先只留大象的行。 ② 第 3 行和第 5 行，一格一格地比。 ③ 把 `room` 那一格连引号一起抄下来，数一数。
- 过关前问：第 1、2 行只差几十毫秒，要不要紧？
- 参考答案：不要紧，不是同一间。它们离得近，看着可疑，和这件事没有关系。

**第 2 步**
- 先讲：网页上那一格是选的，选不出空格来。阿珍试的是网页，所以她试多少次都是好的。
- 必讲：谁会发出带空格的名字？请他敲 `git log`，看小满 4 月 2 日那次提交的正文：平板不走网页，房间名是前台自己打的。
- 提示：① 把 `try.json` 里的房间名改成日志第 5 行的样子。 ② 写测试照着“同一间撞上了”那个改，`room: '大象 '`。 ③ 想好要什么：第二次不能成，所以是 `assert.notEqual(whyNot(wanted, booked, today), null)`。
- 测试一写就是绿的，多半是空格没打进去，或者忘了传 `today`，被“已经过去了”拦下来，碰巧也不是 `null`。
- 过关前问：为什么不直接在测试里写期望回哪句话？
- 参考答案：可以写，只是那句话还没定，要看第 3 步怎么改。先写死“不能成”，改法怎么换，这个测试都站得住。

**第 3 步**
- 先讲：两种改法都行得通。一种是进门的时候用 `trim()` 把两头的空格去掉；一种是只认那三间，别的名字不收。先请他各说一个坏处。
- `trim()` 的坏处：下次打成“大像”，照样订得上，而且没有这间房。只认那三间的坏处：平板上只看得到没成，前台看不见自己多打了一个空格，会以为是满了。
- 推荐两样都做：`server.ts` 里先 `trim()`，`whyNot` 里再查是不是那三间。只做一样，理由说得通，也算过；只做 `trim()` 的，第 2 步那个测试查的是 `whyNot`，要在测试里也先把名字理一遍，或者改去测理名字的那个函数。
- 提示：① 三间房的名字现在写在 `store.ts`，`whyNot` 要用，挪到 `rules.ts` 最省事。 ② `store.ts` 一被引进来就要读名单文件，测试里没有 `ROOM_DATA`，所以别让 `rules.ts` 去引它。 ③ `String(req.body.room ?? '').trim()`，房间名没填的时候也不会炸。
- 过关前问：为什么不去改比较的那一行，写成 `b.room.trim() === wanted.room.trim()`？
- 参考答案：那样名单里还是会存进两种写法，以后每一处用到房间名的地方，都得记着理一次。

**第 4 步**
- 先讲：新代码只管从现在起进门的。名单里早就存着的，它不回头看。
- 必讲：先停服务器，把 `data/copy.json` 拷一份到 `room-desk` 外面，再动。服务器开着的时候，名单在它脑子里，下一次有人订，它会把你改的盖掉。
- 坏的是两行周姐的：一行在 4 月 9 日，已经出过事；另一行的日子是今天往后三十天，下午两点到三点，还没到，那天还会有第二拨人。
- 提示：① 搜 `"大象 "`，连引号一起搜。 ② 用网页订那天下午两点的大象，看它说什么。 ③ 停掉服务器，换回拷出来的那份，只改房间名，再开，再试一次。
- 过关前问：正式的那份，能不能写个程序，把所有名字都 `trim()` 一遍就算完？
- 参考答案：名字可以这样理，可是理完以后，要是已经有人订了同一个时间，两行就撞上了。谁留下，程序说了不算，得去问人。所以先查有没有撞上的，再改。

**第 5 步**
- 先讲：同一件事，讲给三个人听，要紧的不一样。阿珍想知道以后还会不会，小满想知道看哪儿、还要他做什么。
- 收到以后你扮小满，只留一条评论：“一个 `trim()` 就好了吧，动 `rules.ts` 干什么？再跟前台说一声，打字小心点。”
- 必讲：`trim()` 确实治得了这一次，这半句对。光靠它，挡不住打错的字；叫人小心，下个月换个人来前台就忘了。
- 提示：① 第 3 步试过的“大像”，就是证据。 ② 给阿珍的话，先说发生了什么，再说以后会怎样。 ③ 合进去以后，正式名单里那一行还在，要小满去改，把是哪一行写给他。
- 只做了 `trim()` 的人，评论换成：“那要是打成‘大像’呢？”
- 过关前问：你看见了、这次没动的，有哪些？
- 参考答案：说得出一两件就够。例如开始和结束的时间也没有人查，打成 `9:30` 或者别的写法，比较的时候会出错；没有这间房，回的也是 409，其实 400 更合适；平板上看不到原因。

### 跳过小题的答案（只给 AI 看）

1. 不能。网页发出来的东西和出事的那一次不一样，要照着日志发。
2. 红过一次，才知道这个测试真的看得见这个毛病。
3. 不会。新代码只管新来的，存着的要另外查、另外改。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/rules.ts` 多出两处，`store.ts` 里的 `rooms` 删掉，`server.ts` 改从 `rules.ts` 引它：

```ts
export const rooms = ['大象', '长颈鹿', '水母'];

export function whyNot(wanted: Booking, booked: Booking[], now = new Date()): string | null {
  if (!rooms.includes(wanted.room)) return '没有这一间：' + wanted.room;
  // 下面和原来一样
```

`src/server.ts` 里收请求的地方：

```ts
  const { who, start, end } = req.body;
  const room = String(req.body.room ?? '').trim();
```

`src/rules.test.ts` 最后：

```ts
test('名字后面多一个空格，也不能再订一次', () => {
  const wanted = { room: '大象 ', who: '周姐', start: '2026-03-02T10:30', end: '2026-03-02T11:30' };
  assert.notEqual(whyNot(wanted, booked, today), null);
});
```

给阿珍：“平板上打房间名的时候，后面多了一个空格，系统把它当成了另外一间，所以没拦住。现在多打空格也认得，名字打错了会直接订不上。”

PR 描述：

```text
ROOM-19 同一间会议室不会再订上两次

为什么：平板发来的房间名是手打的，“大象”后面多了一个空格，比较的时候当成了另一间。
改了：收进来先去掉两头的空格；不是那三间的，不收，回一句“没有这一间”。
试过：照日志发同样的请求，以前是 201，现在是“已经订了”；测试 5 个全过。
合进去以后：正式名单里还有一行周姐的“大象 ”，日子还没到，要小满改过来。改之前先看那个时间有没有别人订了。
没动：时间的写法也没有人查；平板上看不到没成的原因。
```

### 常见错误（只给 AI 看）

- 看完日志就说“是平板的问题”。第 6 行就是平板发的，拦住了。
- 把日志整段贴给 AI 问哪里错了，拿到答案就去改，自己没有再现过。
- 只在网页上试，说修好了。网页从来就没坏过。
- 改完代码，忘了服务器还是旧的。停掉再开。
- 服务器开着改 `data/copy.json`，订了一次，改的又没了。
- 真公司的日志里常有人名、电话，贴给 AI 之前先问能不能贴，先删掉。

### 讲清楚

1. 用一分钟讲给没看过代码的人听：为什么两个人都订上了，以后为什么不会。
2. 英文试一句：A user reports a bug you can't reproduce. What do you do?

答案要点（只给 AI 看）：

1. 说得出房间名多了一个空格，程序当成两间；说得出现在在哪里拦，名单里旧的那行怎么办。不用“字符串”“校验”这些词也讲得通。
2. I find the exact request in the logs and compare it with one that worked. Then I send the same input myself, because the user may not have come through the screen I'm testing. Once I can see it fail, I write a failing test, fix it, and check the data already stored.

### 下一个主题

bug 说得清楚。下一张票只有一句话，连要做什么都没说。
