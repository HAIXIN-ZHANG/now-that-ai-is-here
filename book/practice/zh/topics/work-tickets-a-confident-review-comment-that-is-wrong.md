---
name: 评审里有一条说得很肯定，可是不对
line: “这个我很确定。”测试也是绿的。
need: 会开 Git 分支、提交，写过一两个测试，知道数组的 filter 和 sort
time: 约 50 分钟
out: 改好的分支、两个新测试，和四条有凭据的回复
where: room-desk
checked: 2026-12-30
---
## 讲解

路口站着一位大爷，问他老火车站怎么走。

“直走，第二个路口左转。我在这儿住了四十年。”

直走，左转，走了五分钟，前面是一堵蓝色的围挡。修地铁，修到明年。

### 先把口气擦掉

大爷没有骗人，这条路他说对了三十九年。话说得肯定，只听得出他信不信，听不出路通不通。

代码下面的评论，也带着口气。“这里多余。”“这个我很确定。”字少，读着就硬。隔壁一条写着“我不太懂，这里会不会有问题？”，软软的，说不定那才是个洞。

所以头一遍看，先不管谁说得硬。每条抄成一句话，只抄他说的那件事。抄完再看，有的说的是会出错，有的是在问，有的只是他喜欢那样写。

### 抄成能试的

有人在你的代码下面写：“`??` 和 `||` 一个意思，统一成 `||` 吧，这个我确定。”

擦掉口气，剩下的是：不管给什么，这两个的结果都一样。这就能试了。

```js
const withOr = (left) => left || 8;
const withQuestion = (left) => left ?? 8;

for (const left of [3, undefined, 0]) {
  console.log(left, withOr(left), withQuestion(left));
}
```

打印出来：

```text
3 3 3
undefined 8 8
0 8 0
```

前两行一模一样。试到这里就收手的话，差一点就信了。第三行，位子剩 0 个，一边说还有 8 个，一边说 0 个。

要试，就挑靠边的试：0，空的，刚刚好的，名单里只有一条的。中间那些，大家早就想到了。

### 绿的，只是没有人喊

照他说的改了，再跑测试，全绿。

绿的意思是，有人守着的地方，没有坏。没有人守着的地方坏了，它不出声。这回缺的，就是给 0 的那一个。

把刚才试出来的第三行写成测试，留在那里。明年又来一位很确定的人，你不在，它会替你说。

### 一句话里，常常有两件事

大爷说的“直走”没有错，错在“左转”。因为后半句把前半句也扔了，可惜；因为前半句对，一路跟到围挡跟前，也冤枉。

评论也拆开。对的那一半照做，谢谢人家。不对的那一半，把你试出来的给他看：

```text
有两处。上面那处确实多余，删了，谢谢。
下面这处不能换：位子剩 0 个的时候，会变成还有 8 个。
我加了一个测试，你换一下，就看得到它红。
```

里头没有一句“你错了”，也用不着。

试完了，发现错的是自己，也常有，那更好办，改掉，回他，试过了，你说得对。反正都试过了，谁对，两边看见的是同一个结果。

回来的路上又碰见那位大爷，你告诉他，那边封了。

“哦？”他说，“我好几年没往那边走了。”

## 主题 · 评审里有一条说得很肯定，可是不对

### 开始前问

1. 收到过你觉得不对的评论吗？后来是改了，还是没改？
2. 做过这一组前面的主题吗，`room-desk` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`room-desk` 是慢半拍公司订会议室的小系统，公司和人都是编的。昨天你写好了 ROOM-27，今天早上小满看过了：

```text
ROOM-27  看得到接下来的会，和还空着的时间

老杨：想知道接下来是哪几场，还有哪天哪间空着。只看上班时间，九点到六点。

小满的评论：
① freeSlots：晚上七点要是有一场，会把空档一直算到七点吧？我没试。
② comingUp 和 freeSlots 里那两处 [...x] 都去掉吧。sort 本来就会给一个新的数组，
  再拷一份是白费。这个我很确定。
③ 九点和六点，为什么写死在这里？
④ from 改成 cursor 吧，我看着顺眼。

下午四点要发版，改完我就合。
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `room-desk` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-room-27.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-27';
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
  const email = { 老顾: 'gu', 小满: 'man' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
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

// 能取消就回 null，不能取消就回一句为什么
export function whyNotCancel(room: string, start: string, booked: Booking[], now = new Date()): string | null {
  if (!booked.some((b) => b.room === room && b.start === start)) return '没有这一条，可能已经取消了';
  if (new Date(start) <= now) return '已经开始了，不能取消';
  return null;
}
`);
put('src/rules.test.ts', `import assert from 'node:assert/strict';
import test from 'node:test';
import { whyNot, whyNotCancel } from './rules.ts';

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

test('还没开始的，可以取消', () => {
  assert.equal(whyNotCancel('大象', '2026-03-02T10:00', booked, today), null);
});

test('名单里没有的，取消不了', () => {
  assert.equal(whyNotCancel('水母', '2026-03-02T10:00', booked, today), '没有这一条，可能已经取消了');
});

test('已经开始的，不能取消', () => {
  const later = new Date('2026-03-02T10:00');
  assert.equal(whyNotCancel('大象', '2026-03-02T10:00', booked, later), '已经开始了，不能取消');
});
`);
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';
import type { Booking } from './rules.ts';

const file = process.env.ROOM_DATA!;
const bookings: Booking[] = JSON.parse(readFileSync(file, 'utf8'));

function save() {
  writeFileSync(file, JSON.stringify(bookings, null, 2) + '\\n');
}

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
  save();
}

export function remove(room: string, start: string) {
  bookings.splice(bookings.findIndex((b) => b.room === room && b.start === start), 1);
  save();
}
`);
put('src/server.ts', `import express from 'express';
import { rooms, whyNot, whyNotCancel } from './rules.ts';
import { add, all, remove } from './store.ts';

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
      find('list').replaceChildren(...list.map((b) => {
        const text = b.room + '，' + b.start.replace('T', ' ') + ' 到 ' + b.end.slice(11) + '，' + b.who;
        const item = line(text + ' ', 'li');
        const button = line('取消', 'button');
        button.setAttribute('aria-label', '取消 ' + text);
        button.addEventListener('click', () => cancel(b, text));
        item.append(button);
        return item;
      }));
    }

    async function cancel(b, text) {
      if (!confirm('取消这一条？\\n' + text)) return;
      const answer = await ask('/api/bookings/' + encodeURIComponent(b.room) + '/' + encodeURIComponent(b.start), { method: 'DELETE' });
      find('say').textContent = answer.error ?? '取消了';
      show();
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
change('src/store.ts', 'bookings.push(booking);', 'bookings.unshift(booking);');
commit('老顾', '2026-05-25', '到五月底为止的 room-desk');

change('src/store.ts', 'bookings.unshift(booking);', 'bookings.push(booking);');
commit('老顾', '2026-05-28', '新订的放在最后一行', '名单就按订的先后存，别给它排序。月底对账是从最后一行往上看的，乱了就对不上。');

// 下面是你昨天写的，在自己的分支上
git(['switch', '-q', '-c', branch + '-free']);
change('src/rules.ts', /$/, `
const byStart = (a: Booking, b: Booking) => a.start.localeCompare(b.start);

// 接下来的三场
export function comingUp(booked: Booking[], now = new Date()): Booking[] {
  return [...booked].sort(byStart).filter((b) => new Date(b.end) > now).slice(0, 3);
}

// 那天九点到六点，这一间还空着的几段
export function freeSlots(room: string, day: string, booked: Booking[]) {
  const busy = [...booked.filter((b) => b.room === room && b.start.startsWith(day))].sort(byStart);
  const free: { start: string; end: string }[] = [];
  let from = day + 'T09:00';
  for (const b of busy) {
    if (from < b.start) free.push({ start: from, end: b.start });
    if (from < b.end) from = b.end;
  }
  if (from < day + 'T18:00') free.push({ start: from, end: day + 'T18:00' });
  return free;
}
`);
change('src/rules.test.ts', 'import { whyNot, whyNotCancel }', 'import { comingUp, freeSlots, whyNot, whyNotCancel }');
change('src/rules.test.ts', /$/, `
test('接下来的，早的在前', () => {
  const late = { room: '水母', who: '小满', start: '2026-03-05T10:00', end: '2026-03-05T11:00' };
  assert.deepEqual(comingUp([late, ...booked], today), [...booked, late]);
});

test('中间有一场，前后各空一段', () => {
  assert.deepEqual(freeSlots('大象', '2026-03-02', booked), [
    { start: '2026-03-02T09:00', end: '2026-03-02T10:00' },
    { start: '2026-03-02T11:00', end: '2026-03-02T18:00' },
  ]);
});
`);
change('src/server.ts', 'import { rooms, whyNot, whyNotCancel }', 'import { comingUp, freeSlots, rooms, whyNot, whyNotCancel }');
change('src/server.ts', 'const port =', `app.get('/api/coming', (req, res) => {
  res.json(comingUp(all()));
});

app.get('/api/free/:day', (req, res) => {
  res.json(rooms.map((room) => ({ room, free: freeSlots(room, req.params.day, all()) })));
});

const port =`);
change('public/index.html', '  <ul id="list"></ul>\n', `  <ul id="list"></ul>
  <h2>接下来</h2>
  <button id="coming">看一眼</button>
  <ul id="soon"></ul>
  <h2>还空着</h2>
  <label>哪天 <input id="day" type="date" /></label>
  <ul id="free"></ul>
`);
change('public/index.html', "    find('room').replaceChildren", `    find('coming').addEventListener('click', async () => {
      const list = await ask('/api/coming');
      find('soon').replaceChildren(...list.map((b) => line(b.start.replace('T', ' ') + '，' + b.room + '，' + b.who, 'li')));
      show();
    });

    find('day').addEventListener('change', async (event) => {
      const list = await ask('/api/free/' + event.target.value);
      const say = (free) => free.map((f) => f.start.slice(11) + ' 到 ' + f.end.slice(11)).join('，') || '没有了';
      find('free').replaceChildren(...list.map(({ room, free }) => line(room + '：' + say(free), 'li')));
    });

    find('room').replaceChildren`);
commit('新来的', '2026-06-02', '看得到接下来的三场，和还空着的时间');

// 名单的副本，不进仓库。日子从今天往后算
const day = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
put('data/copy.json', JSON.stringify([
  { room: '大象', who: '周姐', start: day(14) + 'T10:00', end: day(14) + 'T11:00' },
  { room: '水母', who: '阿凯', start: day(7) + 'T14:00', end: day(7) + 'T15:00' },
  { room: '大象', who: '小满', start: day(7) + 'T10:00', end: day(7) + 'T11:00' },
  { room: '大象', who: '老杨', start: day(7) + 'T19:00', end: day(7) + 'T20:00' },
], null, 2) + '\n');
console.log('好了，进去看看：cd room-desk。你在 ' + branch + '-free 分支上，那天有三场的是 ' + day(7));
```

运行 `node make-room-27.mjs`。没有 `room-desk`，它就造一个；已经有的，它在里面另起分支，和以前的不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。它最后会打出一个日子，那天有三场会，记下来，后面用。

然后 `cd room-desk`，`npm install`，要联网，不花钱。没有 `.env` 的，敲 `cp .env.example .env`。打开 `.env`，把 `ROOM_DATA` 那行改成 `ROOM_DATA=data/copy.json`。

你在 `room-27-free` 分支上，昨天写的都在最后一次提交里，`git diff room-27` 看得到全部。`npm test` 应该 10 个全绿。再 `npm start`，用浏览器打开终端里打出来的地址。

### 跳过小题

1. （第 1 步）一条写“我没试”，一条写“我很确定”，先看哪一条？
2. （第 2 步）照评论改完，测试全绿，能说明评论是对的吗？
3. （第 4 步）怎么让对方自己看见，而不是听你说？

### 学完能做到

- 把一条评论抄成一句能试的话，再去试它。
- 找出测试没守着的地方，补一个会变红的测试。
- 拆开半对的评论，对的照做，不对的拿结果回他。

### 不讲

怎么评审别人的代码、评论的分类（看“接受评审，回评论”）、在 GitHub 上回评论、日期的库。

### 依据

[MDN：Array.prototype.sort](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)、[MDN：Array.prototype.filter](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)、[Node.js：测试](https://nodejs.org/api/test.html)、[Google：怎样处理评审意见](https://google.github.io/eng-practices/review/developer/handling-comments.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不改代码。四条评论，每条抄成一句话，写上打算怎么试；不用试的，写为什么 | 四行；①和②各有一个“给它什么，看什么”的试法 |
| 2 | 试①和②。②先照他说的改，跑测试；再开网页，看一眼名单，点“接下来”下面的“看一眼”，再看名单 | ①说得出多算了哪一段；②说得出测试是什么颜色，名单变了什么，为什么这样不行 |
| 3 | 改代码：对的照做，不对的还原，两件事各补一个测试，都要先看见红的 | 12 个全绿；把不该删的那处再删一次，正好红一个 |
| 4 | 回四条评论。小满会再催一次，也回他 | 每条说得出改没改、凭什么；催的那句，不靠“我觉得”也挡得住 |

### 每步怎么带（只给 AI 看）

`make-room-27.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。②是半对的，一开始不要说，也不要提醒“这条要小心”。他要是四条都照改了，先不拦，到第 2 步让他自己看见。

**第 1 步**
- 先讲：先把口气擦掉。“我没试”和“我很确定”说的都是还没给你看结果。
- 必讲：①和②说的是代码会怎样，能试；③是在问；④是喜好。
- ①抄成：那天只有晚上七点一场，空档会超过六点。②抄成：去掉拷贝，什么都不会变。②里有两处，要分开试。
- 提示：① “给它什么”？ ② “看什么”？ ③ ②说的“什么都不会变”，除了这个函数的结果，还有谁会变？
- 过关前问：③的答案，你手边有吗？
- 参考答案：有，老杨在票上写着，只看上班时间，九点到六点。

**第 2 步**
- 先讲：②照着改一遍，不丢人，改了才看得见。改之前先确认昨天的都提交了，随时回得来。
- 必讲：测试 10 个还是全绿。可是点过“看一眼”以后，名单的先后变了。`sort` 改的就是原来那个数组，也把它自己还回来，看着像新的。`comingUp` 收到的正是服务器手里那份名单。
- `freeSlots` 那处不一样：前面的 `filter` 已经给了一个新的数组，再拷一份确实多余。所以②一处对，一处错。
- 提示：① 改完记得重开服务器，刷新网页。 ② 名单原来第一条是周姐，点完是谁？ ③ 再订一次会议室，打开 `data/copy.json`，文件里的先后也变了。
- 先后变了又怎样？请他去翻 `git log`：老顾 5 月 28 日那次写着，名单按订的先后存，月底对账从最后一行往上看。
- ①不用改代码就能试：网页上选脚本打出来的那个日子，大象写着 11:00 到 19:00。
- 过关前问：测试为什么没有变红？
- 参考答案：昨天写的测试只看它还回来的结果对不对，没有人看交进去的那份有没有被动过。

**第 3 步**
- 先讲：先用 `git restore src/rules.ts` 回到昨天的样子，再一件一件来。一条评论一次提交，小满好对。
- 必讲：每个测试都要红过一次。①的测试在昨天的代码上就是红的；②的测试在昨天的代码上是绿的，要把 `comingUp` 里那处拷贝删掉才会红，看过再还原。
- 名单已经被打乱的，停掉服务器，把 `data/copy.json` 里周姐那条挪回第一行。
- 提示：① 六点以后才开始的会，跟空档没有关系，走到那里就可以停。 ② ②的测试：先存一份原来的先后，调一次 `comingUp`，再比。 ③ 想少写那三个点，也可以换成 `toSorted()`，它才是真的给一个新的。
- ③：给两个钟点起个名字，或者写一句注释说是票上定的，都行。④：改不改都行，他自己定。
- 过关前问：`freeSlots` 里那处要是也留着，会怎样？
- 参考答案：什么也不会坏，只是多拷一份。小满这半句说得对，就照做。

**第 4 步**
- 先讲：给他看你试了什么、看见什么，不用说谁错。
- 必讲：②要拆开回，先说照做的那处，再说留着的那处和原因。
- 你扮小满，收到以后只追一句：“可是我照着删了，测试是绿的啊。四点就要发了，先合吧？”他不是不讲理，看见结果就会点头。
- 提示：① 现在再删，测试还是绿的吗？请他拉下来试。 ② 不合会怎样，合了会怎样？ ③ 新的测试叫什么名字，一起告诉他。
- 过关前问：要是真来不及了，只能先发一部分，你会怎么说？
- 参考答案：这个分支已经改好，不用等；真要挑，①和②的测试要一起走，③和④留到明天也不要紧。

### 跳过小题的答案（只给 AI 看）

1. 都看，谁先都行。口气不说明对错，要看说的那件事要不要紧、能不能试。
2. 不能，只说明有人守着的地方没坏。
3. 给他一个测试，或者几步能照着做的，让他在自己那边看见。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/rules.ts` 里，`comingUp` 不变，`freeSlots` 变成：

```ts
export function freeSlots(room: string, day: string, booked: Booking[]) {
  const busy = booked.filter((b) => b.room === room && b.start.startsWith(day)).sort(byStart);
  const free: { start: string; end: string }[] = [];
  const close = day + 'T18:00';
  let from = day + 'T09:00';
  for (const b of busy) {
    if (b.start >= close) break;
    if (from < b.start) free.push({ start: from, end: b.start });
    if (from < b.end) from = b.end;
  }
  if (from < close) free.push({ start: from, end: close });
  return free;
}
```

`src/rules.test.ts` 最后：

```ts
test('六点以后的会，不影响上班时间的空档', () => {
  const evening = { room: '大象', who: '老杨', start: '2026-03-02T19:00', end: '2026-03-02T20:00' };
  assert.deepEqual(freeSlots('大象', '2026-03-02', [evening]), [{ start: '2026-03-02T09:00', end: '2026-03-02T18:00' }]);
});

test('看一眼接下来的会，名单的先后不变', () => {
  const late = { room: '水母', who: '小满', start: '2026-03-05T10:00', end: '2026-03-05T11:00' };
  const list = [late, ...booked];
  comingUp(list, today);
  assert.deepEqual(list, [late, ...booked]);
});
```

四条回复：

```text
① 对，会算到七点。改成六点以后的会不看了，加了测试“六点以后的会，不影响上班时间的空档”。
② freeSlots 那处确实多余，filter 已经是新的了，删了，谢谢。
  comingUp 那处要留着：sort 改的是原来的数组，删掉以后，点一下“看一眼”，名单的先后就变了，
  老顾月底对账是按订的先后看的。加了测试“看一眼接下来的会，名单的先后不变”，删掉那处就会红。
③ 老杨在票上定的，只看上班时间。六点起了个名字叫 close。
④ 这次先不改名，这个函数很短，from 是“从几点开始空”。你要是还是觉得绕，我们再说。
```

### 常见错误（只给 AI 看）

- 看见“很确定”，就两处一起删，测试是绿的，提交了。
- 反过来，发现有一处不对，把②整条驳回，连对的那半句也没谢。
- 只在回复里说“sort 会改原来的数组”，贴一个链接，没给他看这里会坏什么。
- 网页没刷新、服务器没重开，说“我这儿没变”。
- 问 AI“小满说得对不对”，拿它的口气去压小满的口气。
- 真公司的评论和代码，贴给 AI 之前先问能不能贴。

### 讲清楚

1. 用一分钟讲给刚入职的人听：评论说得很肯定，测试也是绿的，你凭什么没照做？
2. 英文试一句：A reviewer is sure about a change, but you think it's wrong. What do you do?

答案要点（只给 AI 看）：

1. 把那句话变成能试的，照着改了一遍，看见名单的先后变了；绿的只说明有人守着的地方没坏；补了一个测试，谁都能自己看见。也说得出其中一半是对的，已经照做。
2. I turn the comment into something I can test. I try it their way, and if something breaks I show them exactly what I saw and add a test for it. If they're partly right, I take that part and thank them. If it turns out I'm wrong, I make the change and say so.

### 下一个主题

合进去了，下午也发出去了。三点零八分，前台打来电话，名单没了。
