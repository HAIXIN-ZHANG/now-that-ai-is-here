---
name: 发版出事了，先退回去，再说原因
line: “应该就是少个问号，两分钟的事。”
need: 会开 Git 分支、提交，知道标签是什么，看得懂一点报错
time: 约 60 分钟
out: 一个退回来的正式版、一个干净的新版，和一页事故记录
where: room-desk
checked: 2026-12-30
---
## 讲解

晚上七点，三号桌说，今天的鱼味道有点怪。过了一会儿，五号桌也说。

后厨今天刚换了新酱汁。调酱汁的人尝了一口，说，应该就是盐多了，等我五分钟，重新调。

经理说，先上昨天那种。

### 先撤下来

不是信不过他，也许真的只是盐。可是“应该”两个字后面，还坐着二十桌人。昨天那种昨天卖了一晚上，没有人说怪。

出了事，手上有两件活，一件是让它停下来，一件是弄明白。两件都得做，先停。停下来以后，弄明白可以慢慢来，已经没有人在吃那条鱼了。

要撤得下来，也得真有昨天那种。昨天的倒掉了，或者记不清昨天用的是哪一罐，这时候只好硬着头皮现调。所以换新的那天，旧的要留着，几点换的，换成哪一罐，写一行。

### 撤之前，看一眼冰箱

新酱汁卖了二十分钟，有些单子已经照新的写法写了。昨天的厨师看不看得懂？

```js
const yesterday = (order) => order.dish + '，' + order.spice + '辣';

console.log(yesterday({ dish: '鱼', spice: '微' }));
console.log(yesterday({ dish: '鱼', heat: 1 }));
```

打印出来：

```text
鱼，微辣
鱼，undefined辣
```

第二张单子是今天的新写法，昨天的人拿到手里，端出去的就是一条 `undefined` 辣的鱼。

程序也一样。新版跑过的那一会儿，可能已经存下了新样子的东西，退回去以后，旧版读得懂才行。多半是读得懂的，只是要看过一眼才能说。

### 说一声

撤完了，去各桌说两句：鱼先换回昨天的做法了，已经上桌的可以重做，原因还在查，八点我再来说一次。

不知道的就说不知道。最怕的是谁也不说话，二十桌人，一桌会编出一个原因来。

### 现在才去尝

今天跟昨天不一样的，有三样：酱汁，盘子，菜单上的一行字。盘子和菜单没有惹谁，不用跟着退，单把酱汁那一样拿掉。

然后请调酱汁的人照他说的，少放盐，在后厨做一份，自己人先尝。

盐对了。还是怪。

原来新酱汁里还换了一种油。刚才要是真等他五分钟，重新端出去的，就是第二条怪鱼。他说的那一处没有说错，只是不止一处。

### 记一页，不写谁

几点换的，几点有人说，几点撤的，多少桌吃到了。还有一问，开门前试过菜，怎么没试出来？因为试菜用的都是当天新买的鱼，冰箱里昨天剩下的那些，没有拿来试过。

写成“小李没注意”，下个月小李请假，换小王没注意。写成“试菜的时候，昨天的鱼也做一条”，谁来当班都管用。

过了几天，新酱汁调好，又上了一次。三号桌的客人也来了，点的还是鱼。

## 主题 · 发版出事了，先退回去，再说原因

### 开始前问

1. 你做过的东西，上线以后坏过吗？第一件事做的是什么？
2. 做过这一组前面的主题吗，`room-desk` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`room-desk` 是慢半拍公司订会议室的小系统，公司和人都是编的。今天三点刚发了 v5：

```text
ROOM-31  名单没了

阿珍 15:08：会议室的名单没了！一条都没有。可是还能订，我替小林订了一次，
说成了；再点一次，又说小林已经订了。好几个人在前台等着。

小满 15:10：三点刚发的 v5，我在外面，只有手机。你先看一下。
别退了吧，应该就是 b.note 后面少个问号，两分钟的事，改完直接发 v6。

做完的样子：
- 大家看得到名单，越快越好
- 说得出是哪次提交，为什么测试没有拦住
- 发一版新的，只去掉有毛病的那一样，别的改动留着
- 一页记录，下次谁都看得懂
```

正式那份的日志，`at` 末尾的 `Z` 是世界标准时间，公司的钟要加 8 小时：

```text
{"at":"2026-07-21T07:06:18.220Z","via":"page","room":"长颈鹿","start":"2026-07-24T10:00","end":"2026-07-24T11:00","status":201}
TypeError: Cannot read properties of undefined (reading 'slice')
    at shortNote (file:///srv/room-desk/live/src/rules.ts:22:49)
    at file:///srv/room-desk/live/src/server.ts:14:44
    at Array.map (<anonymous>)
    at file:///srv/room-desk/live/src/server.ts:14:18
{"at":"2026-07-21T07:07:02.915Z","via":"page","room":"长颈鹿","start":"2026-07-24T10:00","end":"2026-07-24T11:00","status":409}
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `room-desk` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-room-31.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-31';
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
put('scripts/live.mjs', `// 正式的那份放在 live/，开在 4100：node scripts/live.mjs v4
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const version = process.argv[2];
if (!version) throw new Error('要哪一版？例如 node scripts/live.mjs v4');
if (existsSync('live')) execFileSync('git', ['-C', 'live', 'switch', '-q', '--detach', version]);
else execFileSync('git', ['worktree', 'add', '-q', '--detach', 'live', version]);
appendFileSync('data/releases.log', new Date().toISOString() + ' ' + version + '\\n');
const env = { ...process.env, PORT: '4100', ROOM_DATA: resolve('data/live.json') };
spawn('node', ['src/server.ts'], { cwd: 'live', env, stdio: 'inherit' });
`);
change('.gitignore', 'data/copy.json\n', 'data/copy.json\ndata/live.json\ndata/releases.log\nlive/\n');
change('package.json', '"node --test"', '"node --test \\"src/*.test.ts\\""');
commit('老顾', '2026-07-13', '到七月中为止的 room-desk');
git(['tag', '-f', 'v4']);

change('public/index.html', '<title>订会议室</title>', '<title>会议室</title>');
commit('小满', '2026-07-15', '标签页的名字短一点');

change('src/rules.ts', 'start: string; end: string };', 'start: string; end: string; note: string };');
change('src/rules.ts', /$/, `
// 备注太长，名单上只放前二十个字
export const shortNote = (b: Booking) => b.note.slice(0, 20);
`);
change('src/rules.test.ts', 'import { whyNot, whyNotCancel }', 'import { shortNote, whyNot, whyNotCancel }');
change('src/rules.test.ts', /$/, `
test('备注太长，只留前二十个字', () => {
  const b = { room: '大象', who: '小满', start: '2026-08-03T10:00', end: '2026-08-03T11:00', note: '客'.repeat(30) };
  assert.equal(shortNote(b), '客'.repeat(20));
});
`);
change('src/server.ts', 'import { rooms, whyNot, whyNotCancel }', 'import { rooms, shortNote, whyNot, whyNotCancel }');
change('src/server.ts', 'res.json(all());', 'res.json(all().map((b) => ({ ...b, note: shortNote(b) })));');
change('src/server.ts', 'const { who, start, end } = req.body;', 'const { who, start, end, note } = req.body;');
change('src/server.ts', 'whyNot({ room, who, start, end }', 'whyNot({ room, who, start, end, note }');
change('src/server.ts', 'add({ room, who, start, end });', 'add({ room, who, start, end, note });');
change('public/index.html', '    <button>订</button>', '    <label>备注 <input name="note" /></label>\n    <button>订</button>');
change('public/index.html', "b.end.slice(11) + '，' + b.who;", "b.end.slice(11) + '，' + b.who + (b.note.length ? '（' + b.note + '）' : '');");
commit('小满', '2026-07-20', '订的时候可以写一句备注', '老杨要的，写要不要投影、几个人。');

change('README.md', '测试：npm test\n', '测试：npm test\n\n发版：打一个标签，再 node scripts/live.mjs 标签名\n');
commit('小满', '2026-07-21', '说明里写上怎么发版');
git(['tag', '-f', 'v5']);

// 正式的名单和发版记录，不进仓库。日子从今天往后算
const day = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const live = JSON.stringify([
  { room: '大象', who: '周姐', start: day(3) + 'T10:00', end: day(3) + 'T11:00' },
  { room: '水母', who: '阿凯', start: day(3) + 'T14:00', end: day(3) + 'T15:00' },
  { room: '长颈鹿', who: '老杨', start: day(4) + 'T09:30', end: day(4) + 'T10:30' },
  { room: '大象', who: '阿珍', start: day(5) + 'T15:00', end: day(5) + 'T16:00', note: '六个人，要投影' },
], null, 2) + '\n';
put('data/live.json', live);
put('data/copy.json', live);
put('data/releases.log', '2026-07-13T09:40:12.000Z v4\n2026-07-21T07:02:33.000Z v5\n');
console.log('好了，进去看看：cd room-desk，现在在 ' + branch + ' 分支上');
```

运行 `node make-room-31.mjs`。没有 `room-desk`，它就造一个；已经有的，它在里面另起一条分支 `room-31`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd room-desk`，`npm install`，要联网，不花钱。没有 `.env` 的，敲 `cp .env.example .env`。打开 `.env`，把 `ROOM_DATA` 那行改成 `ROOM_DATA=data/copy.json`。

这次你手上有两份。自己改代码、`npm start` 的那份，开在 4000，用 `data/copy.json`。正式的那份放在 `live` 文件夹里，开在 4100，用 `data/live.json`，只用这一句开，版本是 Git 标签的名字：

```bash
node scripts/live.mjs v5
```

现在就开着它，用浏览器打开 `http://127.0.0.1:4100`，阿珍看到的就是这个。要换版本，先在这个终端按 Ctrl + C 停掉，再开另一版。几点开的哪一版，它会记进 `data/releases.log`。

### 跳过小题

1. （第 1 步）原因还不知道，能不能先退回去？
2. （第 1 步）退回旧版以后，刚才用新版订的那几条，会不会出问题？
3. （第 4 步）小满说的那一处确实错了，为什么改了它还不够？

### 学完能做到

- 出事的时候先止住：看清上一个好的版本，查过数据，再退回去。
- 从报错找到那次提交，只退掉它，别的改动留着。
- 写一页不怪人的事故记录，里面有下次怎么早点发现。

### 不讲

自动部署和 GitHub 上的回退（看“自动部署和回到上一版”）、先放给一小部分人用、数据库迁移、监控和报警。

### 依据

[git revert](https://git-scm.com/docs/git-revert)、[git tag](https://git-scm.com/docs/git-tag)、[git worktree](https://git-scm.com/docs/git-worktree)、[MDN：可选链](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Optional_chaining)、[Google SRE：不怪人的事故记录](https://sre.google/sre-book/postmortem-culture/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看着表做。在 4100 上照阿珍说的订一次；看清上一个好的版本；查 v5 存下的东西 v4 读不读得懂；退回去 | 4100 上看得到名单，自己刚订的那条也在；写下发现、动手、恢复各是几点 |
| 2 | 给全公司发两三句话。再从日志找原因：哪一行，哪次提交，测试为什么是绿的 | 话里有现在怎样、要不要做什么、几点再说；指得出 v4 到 v5 的三次提交里是哪一次 |
| 3 | 开分支 `room-31-back`，只退掉那一次提交；测试，在 4000 上看过，打标签 `v6`，发到 4100 | 8 个测试全绿；v6 的名单正常，标签页的名字还是短的，README 里发版的说明还在 |
| 4 | 从 v5 另开一条分支，照小满说的加那个问号，看够不够 | 说得出接口回什么、网页上看到什么、第二处在哪儿；补一个测试，加问号以前是红的 |
| 5 | 写一页事故记录，再回小满 | 有时间、影响、原因、为什么没拦住、接下来做什么，没有一句怪谁；回小满的话里说清哪半句对 |

### 每步怎么带（只给 AI 看）

`make-room-31.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。他一上来就去读代码、想改那个问号，先问一句：现在前台那几个人看得到名单了吗？

**第 1 步**
- 先讲：先停下来，再弄明白。退回去不用先知道原因，只要知道上一版是好的。
- 必讲：退之前看两样。`data/releases.log` 里，v5 之前是 v4，从 7 月 13 日跑到今天，没有人说坏；`git diff v4 v5 -- src/store.ts src/rules.ts` 和 `data/live.json`，v5 存下的预订只是多了一格 `note`，原来的四格都在，v4 不认得它，也不会碰它，所以能退。
- 怎么退：在 4100 那个终端按 Ctrl + C，再 `node scripts/live.mjs v4`，刷新网页。
- 提示：① 现在是哪一版，上一版是哪一版？ ② 要是 v5 把 `end` 改成了别的名字，还能不能退？ ③ 退完去看，自己刚订的那条还在不在。
- 过关前问：小满说两分钟就能改好，退也要两分钟，为什么选退？
- 参考答案：退回去的那一版，已经好好地跑了一个多星期。改出来的那一版，谁都还没见它跑过。

**第 2 步**
- 先讲：先说一声，再去查。话要短，不解释技术。
- 必讲：报错在 `rules.ts` 的 `shortNote`，它去切 `b.note`，可是老的预订没有这一格。`git log --oneline v4..v5` 有三次提交，带来它的是“订的时候可以写一句备注”。
- 为什么能订、看不见：订的时候不会走到 `shortNote`，列名单的时候要给每一条都走一遍，一条炸了，整份都没有。
- 测试为什么绿：测试里的那条预订带着备注，是照着新样子编的。正式名单里几乎都是以前存的。类型上写着 `note: string`，也只管写的时候，不管文件里真有什么。
- 提示：① 第一个属于自己项目的文件和行号。 ② `git log -S shortNote --oneline`。 ③ 拿 `data/live.json` 里的一条，和测试里的那条比。
- 过关前问：`data/sample.json` 里也没有备注，在自己电脑上开一次，看得出来吗？
- 参考答案：看得出来，一开网页就是空的。所以这次缺的不只是一个测试，还缺发版以前打开看一眼。

**第 3 步**
- 先讲：正式的已经是好的了，现在不用赶。
- 必讲：`room-31` 这条线上，毛病还在，下一个人发版又会带出去，所以要退掉那次提交。三次里只有一次有毛病，用 `git revert` 单独退它，另外两次留着。它会多出一次提交，不改历史。
- 提示：① `git revert --no-edit` 后面写那次提交的编号。 ② `git diff v4 HEAD --stat`，应该只剩 README 和网页标题。 ③ `git tag v6`，再停掉 4100，`node scripts/live.mjs v6`。
- 这次先在 4000 上打开网页看过，再打标签。
- 过关前问：为什么不干脆把 v5 整个丢掉，从 v4 重新开始？
- 参考答案：别人的两处改动没有毛病，丢了还得再做一遍。历史也别抹掉，明天有人问“备注怎么没了”，翻得到。

**第 4 步**
- 先讲：不是为了证明谁错，是看看要是下午照着做，会怎样。
- 做法：`git switch -c room-31-try v5`，把 `rules.ts` 里改成 `b.note?.slice(0, 20)`，跑测试，`npm start`，打开 4000。
- 必讲：测试全绿，接口也回了 200，网页还是空的。第二处在 `public/index.html`，它去问 `b.note.length`。打开浏览器的开发者工具，Console 里看得到 `reading 'length'`。
- 提示：① `curl` 看接口，再看网页，两个说的不一样。 ② 搜一遍 `note`，数一数有几处在用。 ③ 根上只有一件事：没有备注的预订长什么样。在一处把它变成空的字，后面都不用再问。
- 测试：给 `shortNote` 一条没有 `note` 的预订，期望得到空的字。加问号还不够，得到的是 `undefined`，这个测试会一直红到写成 `(b.note ?? '').slice(0, 20)` 为止。
- 这条分支不发，留着，备注那件事另开一张票。
- 过关前问：把正式名单里的老预订都补上一格空备注，行不行？
- 参考答案：补完当时是好的。可是平板发来的请求里没有备注，明天又会多出一条，所以读的那头还是要认得没有的情形。

**第 5 步**
- 先讲：这一页写给三个月以后的人，那时候没有人记得今天。
- 必讲：时间一条一条写，影响写人看得见的，原因写到“为什么没拦住”为止。接下来做什么，每条有一个人名和一个日子，两三条就够。
- 收到以后你扮小满：“我说的就是那一处嘛，没说错吧？早让我改，三点十五就好了。”他有点委屈，不是吵架。
- 提示：① 他说的那一处确实错了，先认。 ② 第 4 步看到的，给他看。 ③ 记录里别出现“小满没有测试”。
- 过关前问：要是上一版也不好，或者退回去旧版读不懂数据，怎么办？
- 参考答案：那就不能退，只能往前修，或者先把出事的那一处关掉，照样先在自己这边看过再发。所以退之前那一眼不能省。

做完了，停掉 4100，在 `room-desk` 里敲 `git worktree remove live`，把正式的那份收起来，标签和分支都还在。它说有没提交的改动，先看是什么，不要加 `--force`。

### 跳过小题的答案（只给 AI 看）

1. 能。只要知道上一版是好的，旧版也读得懂现在的数据。
2. 要看新版存下了什么。这次只多了一格，旧版不碰它，所以没事。
3. 毛病不止一处，网页上还有一句也以为一定有备注。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。给全公司的话：

```text
会议室的名单刚才有十几分钟看不见，现在好了。下午三点以后订的都还在，不用重订。
原因还在查，五点前我再说一次。
```

第 4 步那条分支上，`src/rules.ts` 改成下面这样，网页不用再改：

```ts
export const shortNote = (b: { note?: string }) => (b.note ?? '').slice(0, 20);
```

`src/rules.test.ts` 多一个：

```ts
test('以前的预订没有备注，当成空的', () => {
  assert.equal(shortNote({}), '');
});
```

事故记录，时间照自己写下的填：

```text
ROOM-31  会议室名单看不见，7 月 21 日

经过
15:02  发 v5
15:08  前台说名单是空的
15:17  退回 v4，名单恢复
16:20  发 v6，只去掉备注，别的改动留着

影响：十五分钟里，谁都看不见名单。订得上，看不见，有人重复点了几次。没有丢数据。

原因：v5 给每条预订加了一格备注，列名单的时候以为每条都有。以前存的都没有，一条出错，整份名单都出不来。

为什么没拦住：测试里的预订是照新样子编的，没有一条老的；发版以前，也没有拿真的名单打开网页看过。

接下来
- 测试里放一条没有备注的老预订。做备注的那张票一起做
- README 的发版那段加一句：先用名单的副本开一次，看过网页再打标签。明天，我
- 备注重新做，读的时候就当可能没有。下周，小满
```

回小满：“你说的那一处是对的，就是它先出错的。我照着加了问号，接口好了，网页还是空的，网页里还有一句在问 `b.note.length`。三点十分的时候，我们都不知道有第二处，所以先退了。”

### 常见错误（只给 AI 看）

- 先查了二十分钟原因，名单一直是空的。
- 退了正式的，忘了那条线上毛病还在，过两天又发出去一次。
- 用 `git reset` 把三次提交一起抹掉。
- 退完没有打开网页看，也没看刚才订的还在不在。
- 事故记录写成检讨，或者写成“以后要更加小心”。
- 真公司出事，先按公司的办法叫人，日志和数据别自己贴给 AI。

### 讲清楚

1. 用一分钟讲给老杨听：下午怎么了，现在怎样，以后怎么不再这样。
2. 英文试一句：Tell me about a release that went wrong. What did you do first?

答案要点（只给 AI 看）：

1. 名单有十五分钟看不见，数据没有丢；先换回上一版，再找原因；老的预订没有新加的那一格，以后发版前会拿真的名单看一遍。不用“回滚”“空指针”也讲得通。
2. 用真事讲；没有，就说这是练习里的例子，不编。First I checked that the previous version was good and could still read the new data, then I rolled back. After people could work again, I found the commit, reverted only that one, and wrote up what happened and how we'd catch it earlier.

### 下一个主题

项目稳下来了，你也要去别的组了。最后一张票，把它交给下一个人。
