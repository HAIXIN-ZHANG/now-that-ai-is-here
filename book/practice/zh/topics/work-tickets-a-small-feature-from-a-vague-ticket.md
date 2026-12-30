---
name: 一句话的票，做成一个小功能
line: “能不能弄一下？”弄什么，他没说。
need: 会开 Git 分支、提交，写过 Express 接口、一两个测试和网页上的按钮
time: 约 60 分钟
out: 一张写清楚的票，和一个从网页通到名单的小功能
where: room-desk
checked: 2026-12-30
---
## 讲解

“稍微剪短一点。”

理发师傅没有动剪刀。他伸出两根手指，夹住一绺头发，往下挪了挪，看着镜子里的你：“剪到这儿？”

“再上来一点。”

他又往上挪了半寸。

一剪刀还没下去，这活已经干了一半。

### 问上一次，别问下一次

“想剪个什么样的？”这句话最难答，答的人只好现编一个。换成“上回剪完，哪儿不舒服？”，他立刻就有话说，后面这块老是翘起来，早上压不下去。

收到一句话的票，也这么问。不问“你想要什么功能”，问上一次是哪天，当时在做什么，后来怎么办的。发生过的事，不用编。

他要是自己带了办法来，比如“发个短信提醒一下就行”，记下来，先别照做，多问一句：发了短信，那天就不会这样了吗？

### 草地上踩出来的那条路

公园里修好了石板路，草地中间还是有一条踩秃了的，斜着穿过去。没有人说过要那条路，可是天天有人在走。

真的需要，常常已经有人在用笨办法对付着。一张手写的表，一个每天要手动改一次的数，一句“这种事你找谁谁谁”。谁在替系统干活，去看看他记了些什么，比坐在会议室里想出来的可靠。

不过这条路也只说得出走过的人。不肯踩草地、绕了远路的那些，这里看不见。

### 剪到这儿

图书馆的票上写着：书能不能多借几天？问完一圈，落成三行：

| 情形 | 能不能续 |
|---|---|
| 还剩两天，没人等 | 能 |
| 今天到期，没人等 | 能 |
| 还剩两天，有人在等 | 不能 |

这就是那两根手指。票上写“支持续借”，十个人有十种长短；写成这三行，照着念给提要求的人听，他会立刻说，不对，有人等也该让我续一次。这时候改，只改一个字。

三行还能直接变成程序要对的答案：

```js
const canRenew = (daysLeft, waiting) => daysLeft >= 0 && waiting === 0;

console.log('还剩两天，没人等：', canRenew(2, 0));
console.log('今天到期，没人等：', canRenew(0, 0));
console.log('还剩两天，有人等：', canRenew(2, 1));
```

打印出来：

```text
还剩两天，没人等： true
今天到期，没人等： true
还剩两天，有人等： false
```

### 先剪一刀，照照镜子

师傅不会先把左边全部剪完，再去剪右边。他前后左右各来一点，让你看一眼，再往下。

做功能也别一层一层地铺，把数据全弄好，再写接口，最后才有一个能点的地方，那要等到星期五。挑最窄的一条，从按钮通到存着的数据，再走回来，今天下午就能点给人看。难看不要紧，看得见，人家才说得出哪儿不对。

### 染头发，下次再说

镜子里的人一高兴，顺口说，要不再染一下？

可以染，不在今天。票上除了写这次做什么，再写一句这次不做什么，为什么，什么时候再看。不写，做的人以为说好了不做，等的人以为马上就有。

还要约好怎么算有用。头发好不好，过一个星期，看它早上还翘不翘。

## 主题 · 一句话的票，做成一个小功能

### 开始前问

1. 有人跟你说过“弄一下”吗？最后弄出来的，是对方要的吗？
2. 做过这一组前面的主题吗，`room-desk` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`room-desk` 是慢半拍公司订会议室的小系统，公司和人都是编的。票是行政老杨开的，只有这么多：

```text
ROOM-23  会议室老是订了没人来

老杨：能不能弄一下？
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `room-desk` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-room-23.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-23';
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

export const rooms = ['大象', '长颈鹿', '水母'];

// 能订就回 null，不能订就回一句为什么
export function whyNot(wanted: Booking, booked: Booking[], now = new Date()): string | null {
  if (!rooms.includes(wanted.room)) return '没有这一间：' + wanted.room;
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

test('没有这一间，不收', () => {
  const wanted = { room: '大象 ', who: '周姐', start: '2026-03-02T14:00', end: '2026-03-02T15:00' };
  assert.equal(whyNot(wanted, booked, today), '没有这一间：大象 ');
});
`);
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';
import type { Booking } from './rules.ts';

const file = process.env.ROOM_DATA!;
const bookings: Booking[] = JSON.parse(readFileSync(file, 'utf8'));

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\\n');
}
`);
put('src/server.ts', `import express from 'express';
import { rooms, whyNot } from './rules.ts';
import { add, all } from './store.ts';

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
  const { who, start, end } = req.body;
  const room = String(req.body.room ?? '').trim();
  const via = req.get('X-From') ?? 'page';
  const no = whyNot({ room, who, start, end }, all());
  console.log(JSON.stringify({ at: new Date().toISOString(), via, room, start, end, status: no ? 409 : 201 }));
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
commit('老顾', '2026-04-20', '到四月中为止的 room-desk');

put('notes/by-hand.md', `# 手动删掉的预订

停服务器，改名单，再开。一次五分钟，这五分钟里谁也订不了。

| 哪天来找我 | 哪一条 | 怎么说的 |
|---|---|---|
| 4-21 | 大象，4-22 | 改到线上开了 |
| 4-23 | 水母，4-24 | 客人不来了 |
| 4-27 | 大象，4-29 | 订错日子了 |
| 4-28 | 长颈鹿，4-30 | 改到线上开了 |
| 5-06 | 大象，5-08 | 两个人各订了一间 |
| 5-07 | 水母，5-07 | 会已经开始了，说不开了。没删，让他把门打开 |
| 5-11 | 大象，5-13 | 客人改下周 |
| 5-12 | 水母，5-14 | 上一条删错了行，把周姐的删了，补回来 |
| 5-18 | 长颈鹿，5-20 | 改到线上开了 |
`);
commit('小满', '2026-05-18', '手动删过的，记在这儿', '网页上没有取消，要取消的都来找我。先记着，看一个月有几次。');
console.log('好了，进去看看：cd room-desk，现在在 ' + branch + ' 分支上');
```

运行 `node make-room-23.mjs`。没有 `room-desk`，它就造一个；已经有的，它在里面另起一条分支 `room-23`，从这张票开始，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd room-desk`，`npm install`，要联网，不花钱。没有 `.env` 的，敲 `cp .env.example .env`；有的，看一眼 `ROOM_DATA` 那行，改成 `ROOM_DATA=data/sample.json`。最后 `npm test`，5 个全绿，再往下做。

### 跳过小题

1. （第 1 步）对方说“加个短信提醒就行”，直接去做，可能会怎样？
2. （第 2 步）规则为什么单独写成一个函数，不直接写在接口里？
3. （第 4 步）取消的按钮，为什么要多问一句再动手？

### 学完能做到

- 用几个问题和现成的记录，把一句话问成写得清楚的票。
- 挑最窄的一条，从网页一直通到存着的数据。
- 说得出这次不做什么、为什么，以及怎么知道做了有没有用。

### 不讲

登录和权限、发邮件和短信、把活分给几个人、排期。

### 依据

[MDN：DELETE](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Reference/Methods/DELETE)、[Express：路由里的参数](https://expressjs.com/en/guide/routing/)、[MDN：encodeURIComponent](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent)、[MDN：confirm](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/confirm)、[MDN：aria-label](https://developer.mozilla.org/zh-CN/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先看 `git log` 和小满留下的那份记录，再问老杨，最多五个问题（AI 扮老杨）；然后把票重写一遍 | 票上有五样：麻烦是什么、这次做什么、三到四条怎么算做完、这次不做什么、怎么知道有用；念给老杨听，他点了头 |
| 2 | 开分支 `room-23-cancel`。先照票上那几条写测试，看着红，再在 `src/rules.ts` 里写规则 | 能取消、没有这一条、已经开始，各有一个测试；8 个全绿 |
| 3 | 接上名单和接口：真的从名单里拿掉，存回文件；用 `curl` 试 | 取消以后，同一个时间能重新订上；再取消一次，回一句看得懂的话，不会删掉别人的 |
| 4 | 网页上每一条后面加一个“取消”，点了先问一句 | 选“不”，什么都没变；选“好”，那一条没了；没删成的时候，原因写在页面上 |
| 5 | 写 PR 描述，给老杨演示一遍，再回小满的一条评论 | 老杨照你说的点得下去；回评说得出哪半句对，凭的是什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：票上写的是麻烦，不是要做的东西。先弄清楚，再决定。
- 必讲：先看有什么现成的。`notes/by-hand.md` 是小满手动删掉的预订，四个星期九行。网页上没有取消，要取消的人都来找他。
- 你扮老杨，和气，忙，说话短。问到才说，没问到的不主动说；问“你想要什么功能”，就说“我哪懂这个，你们看着办”。他知道的只有这些：
  - 每天路过，门关着，里面没有人，系统上写着有。一个礼拜两三回。
  - 问过几个人为什么不取消，他们说没地方取消，得去找小满，一忙就算了。
  - 谁能取消：最好是谁订的谁取消。听说现在认不出是谁，就说公司三十来个人，先谁都能点，不过别手一滑就没了。
  - 已经开始的会：别让人取消，留着，他要看是谁没来。
  - 他自己想过的办法：开会前发个短信。追问发了是不是就有人来，他想了想，说也不一定，会都不开了，提醒了也还是得有地方取消。
  - 怎么算有用：下个月路过，空着的少几间；小满也不用老停服务器。
- 别的事他不知道，就说不知道，不要替他编。
- 提示：① 从最近一次问起：上次看见空着，是哪天，哪一间？ ② 那几个人为什么没取消？ ③ 哪些情形不该取消？
- 票写完，你扮老杨听一遍。写成了“加短信提醒”“做签到”的，不直接说不对，请他拿那九行去对：这几个人，提醒一声，事情就解决了吗？
- 过关前问：九行里，有没有哪一类人是看不见的？
- 参考答案：有。来找小满的，都是想起来要取消的人。忘了的、懒得来的，不在这份记录里。所以做完取消，下个月还得再看。

**第 2 步**
- 先讲：票上那几条，一条变一个测试。
- 必讲：预订没有编号，用什么认出是哪一条？同一间、同一个开始时间，不会有第二条，用这两样就够。加编号也行，可名单里早就存着的都没有，要先补上。让他自己选，说得出代价就算过。
- 提示：① `whyNotCancel(room, start, booked, now = new Date())`，学 `whyNot` 的样子，能取消回 `null`。 ② 现在几点由外面传进去，测试才不会过几天自己变红。 ③ 正好到开始的那一分钟，算开始了没有？票上写了吗？
- 过关前问：“正好到点”这种小事，该问老杨，还是自己定？
- 参考答案：都可以。自己定的话，写进票里或者测试的名字里，别只留在脑子里。

**第 3 步**
- 先讲：先查能不能，再动名单，最后回话。
- 必讲：先调 `whyNotCancel`，回了话就 409，不往下走。找不到的时候 `findIndex` 回 -1，拿 -1 去 `splice`，会删掉最后一条，也就是别人的。
- 提示：① `app.delete('/api/bookings/:room/:start', …)`。 ② 存文件那一句，`add` 和取消都要用，拎出来写成一个小函数。 ③ 也照订的那样记一行日志，多一格说明这次是取消，将来有人问“我的怎么没了”，查得到是几点没的。
- `curl` 里的中文要先换个写法，`大象` 是 `%E5%A4%A7%E8%B1%A1`：
  `curl -i -X DELETE http://127.0.0.1:4000/api/bookings/%E5%A4%A7%E8%B1%A1/2027-06-01T10:00`，日期换成自己刚订的那一条。PowerShell 里写 `curl.exe`。
- 试过以后 `data/sample.json` 会变，提交的时候别带上它，`git restore data/sample.json` 能还原。先停服务器再还原。
- 过关前问：网页开了一上午没刷新，上面那条早被取消，又被别人订走了。这时候点取消，会怎样？
- 参考答案：房间和时间都对得上，会把新订的那个人删掉。人少的时候不常见，可以先这样，写进描述里；要堵上，就把订的人的名字也一起送来对，或者用编号。

**第 4 步**
- 先讲：按钮上写“取消”，念屏幕的软件会念出一长串一模一样的“取消”，所以给每个按钮一个说得出是哪一条的 `aria-label`。
- 必讲：问的那句话里要有是哪一条。`by-hand.md` 里有一行，就是删错了行。
- 提示：① `confirm('取消这一条？\n' + text)`，回来的是真或假。 ② 房间名是中文，放进地址要先过 `encodeURIComponent`。 ③ 页面上的 `ask` 会把回来的东西当 JSON 读，接口要是什么都不回，它就炸了，所以取消成功也回一小段 JSON。
- 过关前问：三月那两条点取消，会怎样？要不要干脆不给它们放按钮？
- 参考答案：会回“已经开始了，不能取消”。不放按钮更干净，可是接口那边还是要拦，因为平板不走网页。

**第 5 步**
- 先演示：你扮老杨，请他一步一步告诉你点哪里。听不懂的词，就说听不懂。
- 再扮小满，只留一条评论：“既然都做了，开会前发个提醒也顺手加上吧，忘了来的人就少了，老杨肯定高兴。”
- 必讲：提醒说不定真有用，老杨也提过，这半句对。可它不顺手：名单里没有邮箱，也没有电话，发短信要花钱，要另外说好。那九行里，来的人都是记得要取消的。
- 提示：① 拿记录说话，别拿感觉。 ② 先放出去，约好一个月以后看哪两样东西。 ③ 说好另开一张票，谁来开。
- 过关前问：一个月以后，小满那边一次手动的都没有了，老杨路过还是空着两三间，你会怎么想？
- 参考答案：说明取消有人用，可空着的那些人是忘了，或者没当回事。这时候提醒才有凭据，再去问那几个人。

### 跳过小题的答案（只给 AI 看）

1. 提醒发出去了，人还是没地方取消，会议室照样空着，还多花了一份钱。
2. 好单独测，也不用真的开服务器；网页、平板，不管从哪儿来，都过同一道。
3. 手会滑，删掉就可能马上被别人订走，不一定订得回来。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。票：

```text
ROOM-23  网页上可以取消预订

麻烦：不开的会没地方取消，要去找小满停服务器手动删，四个星期有人找了他九回。一忙就算了，会议室空着。
这次做：网页上每一条后面有“取消”。
做完的样子：
- 还没开始的，点了，再确认一次，就没了，别人马上订得上
- 已经开始的（到点就算），取消不了，说明原因
- 已经不在名单上的，不会误删别人的，说一声
- 谁都能点，因为现在认不出是谁
这次不做：开会前提醒。没有邮箱和电话，也还不知道有多少人是忘了。
怎么知道有用：一个月以后，看小满还手动删几次，老杨路过空着几间。
```

`src/rules.ts` 最后：

```ts
// 能取消就回 null，不能取消就回一句为什么
export function whyNotCancel(room: string, start: string, booked: Booking[], now = new Date()): string | null {
  if (!booked.some((b) => b.room === room && b.start === start)) return '没有这一条，可能已经取消了';
  if (new Date(start) <= now) return '已经开始了，不能取消';
  return null;
}
```

`src/store.ts`，`add` 里存文件的那一句换成 `save();`：

```ts
function save() {
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\n');
}

export function remove(room: string, start: string) {
  bookings.splice(bookings.findIndex((b) => b.room === room && b.start === start), 1);
  save();
}
```

`src/server.ts`：

```ts
app.delete('/api/bookings/:room/:start', (req, res) => {
  const { room, start } = req.params;
  const no = whyNotCancel(room, start, all());
  const via = req.get('X-From') ?? 'page';
  console.log(JSON.stringify({ at: new Date().toISOString(), via, cancel: true, room, start, status: no ? 409 : 200 }));
  if (no) {
    res.status(409).json({ error: no });
    return;
  }
  remove(room, start);
  res.json({ room, start });
});
```

`public/index.html`，`show` 里排名单的那一句换成：

```js
find('list').replaceChildren(...list.map((b) => {
  const text = b.room + '，' + b.start.replace('T', ' ') + ' 到 ' + b.end.slice(11) + '，' + b.who;
  const item = line(text + ' ', 'li');
  const button = line('取消', 'button');
  button.setAttribute('aria-label', '取消 ' + text);
  button.addEventListener('click', () => cancel(b, text));
  item.append(button);
  return item;
}));
```

再多一个函数：

```js
async function cancel(b, text) {
  if (!confirm('取消这一条？\n' + text)) return;
  const answer = await ask('/api/bookings/' + encodeURIComponent(b.room) + '/' + encodeURIComponent(b.start), { method: 'DELETE' });
  find('say').textContent = answer.error ?? '取消了';
  show();
}
```

### 常见错误（只给 AI 看）

- 一收到票就写代码，做了一套签到。
- 问老杨“要不要加提醒”，他当然说要。问的是发生过的事，不是要不要。
- 把“支持取消”当成怎么算做完。换个人看，不知道已经开始的算不算。
- 先把编号、权限、取消记录都做好，按钮最后才有，一个下午没有东西能点。
- 网页上取消了，服务器里的名单没存回文件，重启又回来了。
- 真公司的需求和聊天记录，贴给 AI 之前先问能不能贴。

### 讲清楚

1. 用一分钟讲给别的组听：票上只有一句话，你怎么决定做取消，不做提醒的？
2. 英文试一句：Tell me about a time the requirements were vague.

答案要点（只给 AI 看）：

1. 先看小满手动删的记录，再问老杨上一次是怎么回事；大家想取消，没有地方。提醒没扔掉，约好一个月以后看两个数再说。也说得出这份记录看不见哪些人。
2. 用真事讲；没有，就说这是练习里的例子，不编。要有：当时只知道什么，问了谁、看了什么记录，定下来做哪一小块，明说了不做什么，后来怎么看有没有用。

### 下一个主题

功能写好了，同事看过，留了几条评论。有一条说得很肯定，可是不对。
