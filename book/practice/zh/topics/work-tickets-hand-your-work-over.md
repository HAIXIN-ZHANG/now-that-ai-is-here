---
name: 把手上的活交给下一个人
line: “有事随时问我。”他真的问了，每天七次。
need: 会开 Git 分支、提交，会 clone，看得懂一小段 Node.js
time: 约 60 分钟
out: 一页别人照着做得了的交接，和一份真的恢复得回来的备份
where: room-desk
checked: 2026-12-30
---
## 讲解

要出门十天，请楼下的邻居来喂猫。你在桌上留了一张纸条：

“猫粮在老地方，一天两次。谢谢！”

飞机刚落地，手机响了。

老地方是哪儿？

### 只有你知道的，最不像一件事

在你眼里，老地方就是老地方，闭着眼睛伸手就到。住久了，这些事就不再是事了，你根本想不起来要写。

坐在桌前想“我还知道什么”，想不出几条。换个问法，翻一翻最近一个月：哪些事每个礼拜要做一次，不做也没有人提醒？有谁隔一阵子会来问你要一样东西？上次坏了，是谁伸手弄好的？

凡是答案里有“我”的，都写下来。

### 纸条也会过期

抽屉里还有去年写的一张，写得比这回仔细多了。先别高兴，一条一条拿去对：换过一次猫粮，牌子不对了；水碗挪了地方；“别给它吃鱼”，这条还对。

过时的比没有写还糟。没有写，她会来问；写错了，她会照做。

### 备用钥匙

备用钥匙也在抽屉里，躺了两年。交给她之前，你下楼试了一下。

拧不动。

锁是前年换的，这把是以前那扇门的。两年来，你一直觉得家里有一把备用钥匙。

有些东西是留着出事那天用的，平时用不上，坏了也没有动静。要交给别人，先真的用一次，从头用到尾，看见门开了，才能说有。

### 请她先来一回，你别说话

走之前，请她上来喂一次。你坐在沙发上，不出声。

她找勺子，拉开第一个抽屉，第二个，第三个。你差一点就开口了。别说，记下来：勺子。

她问的每一句，都是纸条上缺的一行。告诉她一声，只帮了她这一回；写上去，下次换个人来，也还在。

### 一张就够

原来是一句：

```text
猫粮在老地方，一天两次。谢谢！
```

后来是这样：

```text
早晚各一次，一平勺。猫粮在冰箱顶上的铁罐里，勺子在水槽左边第一个抽屉。
它躲在床底下不出来，是正常的，不用找。
连着两顿没吃，打给宠物医院，号码在冰箱门上。不用等我回话。
```

比原来长，还是一张纸。猫是什么颜色，家里有几个房间，一个字没写，她进门就看得见。写的都是看不见的：什么时候做什么，什么样子不用慌，什么样子要慌，慌了找谁。钥匙也没写在纸上，是当面给的。

出门第三天，手机一直没响。你反倒有点不放心，发了一条，猫还好吗？

她回了一张照片，猫在她腿上，睡得很熟。

## 主题 · 把手上的活交给下一个人

### 开始前问

1. 接过别人交给你的东西吗？最缺的是哪一句？
2. 做过这一组前面的主题吗，`room-desk` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`room-desk` 是慢半拍公司订会议室的小系统，公司和人都是编的。这几个月都是你在管，票是小满开的：

```text
ROOM-35  交接

小满：你下周一去别的组，room-desk 交给小周。他会一点 Express，没看过这个项目，
星期五下午过来。

做完的样子：
- 小周只看一页交接，自己做得了三件事：把它跑起来；做一次星期五那件事；
  名单坏了，变回最近一次备份的样子
- 没做完的活，说得清做到哪儿了，下一步是什么
- 你走以后，他不用天天来问你
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `room-desk` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-room-35.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
const branch = 'room-35';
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
put('scripts/backup.mjs', `// 把名单存一份到 backup/，只留最近四份
import { copyFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';

const from = process.env.ROOM_DATA ?? 'data/sample.json';
const to = 'backup/' + new Date().toISOString().slice(0, 10) + '.json';

mkdirSync('backup', { recursive: true });
copyFileSync(from, to);
for (const old of readdirSync('backup').sort().slice(0, -4)) rmSync('backup/' + old);
console.log('存好了：' + to);
`);
change('package.json', '"test": "node --test"', '"test": "node --test \\"src/*.test.ts\\"",\n    "backup": "node scripts/backup.mjs"');
change('.gitignore', 'data/copy.json\n', 'data/copy.json\ndata/live.json\ndata/releases.log\nbackup/\nlive/\n');
commit('新来的', '2026-08-07', '到八月初为止的 room-desk');

put('notes/mine.md', `# 随手记

- 跑起来：npm run dev，打开 3000
- 要取消的来找我，停服务器，改名单，再开
- 服务器开着的时候别改名单，下一个人一订，改的就没了
- 平板上房间名是手打的，打错了订不上，前台只看得到“没成”，会来问
- 每个星期五下班前敲一次 npm run backup。7 月 31 日那次差点忘了
- 老杨每个月一号会来要一个数：上个月取消了几次。数日志里 cancel 那几行
- 备注：老杨要的，做到一半，在 room-35-note 分支
- 前台底下那台小主机，密码在老地方
`);
commit('新来的', '2026-08-14', '随手记的，先放这儿');

git(['switch', '-q', '-c', branch + '-note']);
change('src/rules.ts', /$/, `
// 备注太长，名单上只放前二十个字。老的预订没有备注，当成空的
export const shortNote = (b: { note?: string }) => (b.note ?? '').slice(0, 20);
`);
change('src/rules.test.ts', 'import { whyNot, whyNotCancel }', 'import { shortNote, whyNot, whyNotCancel }');
change('src/rules.test.ts', /$/, `
test('备注只留前二十个字，没有的当成空的', () => {
  assert.equal(shortNote({ note: '客'.repeat(30) }), '客'.repeat(20));
  assert.equal(shortNote({}), '');
});
`);
commit('新来的', '2026-08-17', '备注，做到一半');
git(['switch', '-q', branch]);

// 正式的名单和以前的备份，不进仓库。日子从今天往后算
const day = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
put('data/copy.json', JSON.stringify([
  { room: '大象', who: '周姐', start: day(3) + 'T10:00', end: day(3) + 'T11:00' },
  { room: '水母', who: '阿凯', start: day(3) + 'T14:00', end: day(3) + 'T15:00' },
  { room: '长颈鹿', who: '老杨', start: day(4) + 'T09:30', end: day(4) + 'T10:30' },
  { room: '大象', who: '阿珍', start: day(5) + 'T15:00', end: day(5) + 'T16:00' },
], null, 2) + '\n');
for (const friday of ['2026-07-24', '2026-07-31', '2026-08-07']) {
  put('backup/' + friday + '.json', readFileSync(at('data/sample.json'), 'utf8'));
}
console.log('好了，进去看看：cd room-desk，现在在 ' + branch + ' 分支上');
```

运行 `node make-room-35.mjs`。没有 `room-desk`，它就造一个；已经有的，它在里面另起分支，和以前的不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd room-desk`，`npm install`，要联网，不花钱。没有 `.env` 的，敲 `cp .env.example .env`。打开 `.env`，把 `ROOM_DATA` 那行改成 `ROOM_DATA=data/copy.json`。这次就当 `data/copy.json` 是正式的名单，`backup` 文件夹里是你这几个星期存的备份，两样都不在仓库里。

`npm test` 应该 8 个全绿，`npm start` 打开网页，看得到四条预订。你平时随手记的东西在 `notes/mine.md`。

### 跳过小题

1. （第 1 步）以前写的笔记，为什么不能直接交给他？
2. （第 2 步）每个星期都备份，也都说“存好了”，还缺哪一步，才能说有备份？
3. （第 5 步）小周问了一句，你当场告诉他了，还要做什么？

### 学完能做到

- 把随手记的东西一条条试过，分出还对的、过时的和只有你知道的。
- 真的恢复一次备份，看见它回来了。
- 写一页交接，让别人照着做一遍，拿他问的话去补。

### 不讲

自动定时备份、把备份放到别的机器上、值班怎么排、整份代码怎么讲。

### 依据

[Google SRE：备份是为了恢复](https://sre.google/sre-book/data-integrity/)、[Node.js：--env-file](https://nodejs.org/api/cli.html#--env-filefile)、[Node.js：copyFileSync](https://nodejs.org/api/fs.html#fscopyfilesyncsrc-dest-mode)、[git clone](https://git-scm.com/docs/git-clone)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开 `notes/mine.md`，八条，每条对着项目试一下，分三堆：还对的、过时的、只有你知道的 | 八条都有去处，过时的说得出是从哪里看出来的 |
| 2 | 做一次星期五那件事，再真的恢复一次：停服务器，换上刚存的备份，开起来看 | 说得出恢复出来的是什么，为什么，从什么时候起就是这样 |
| 3 | 开分支 `room-35-handover`，把备份修好；再存一次，再恢复一次 | 恢复以后四条都在；缺了 `ROOM_DATA` 的时候，它会停下来说清楚，不会悄悄存别的 |
| 4 | 写 `HANDOVER.md`，最多一页；笔记里还有用的搬进去，`notes/mine.md` 删掉，提交 | 一页里有怎么跑、固定要做的、出事先做什么、做到一半的、找谁；没有密码 |
| 5 | 在旁边 clone 一份，AI 扮小周，只看那一页做三件事；他问一句，补一行；最后回他的一条评论 | 三件事都做成了；最后一遍，小周一句都没有问 |

### 每步怎么带（只给 AI 看）

`make-room-35.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。备份的毛病先不要说，也不要问“你确定备份的是对的吗”，第 2 步恢复出来，他自己会看见。

**第 1 步**
- 先讲：别凭印象，一条一条试。能敲的敲一下，能翻代码的翻一下。
- 八条的去处：

| 笔记 | 去处 | 从哪里看出来 |
|---|---|---|
| 跑起来用 `npm run dev`，3000 | 过时 | `package.json` 里是 `start`，端口在 `.env` 里 |
| 要取消的来找我 | 过时 | 网页上每条后面有“取消” |
| 服务器开着别改名单 | 还对 | `store.ts` 开的时候读一次，以后每次都整份写回去 |
| 平板打错房间名，前台只看得到没成 | 还对，也只有你知道怎么回她 | `whyNot` 不认得就不收 |
| 星期五 `npm run backup` | 只有你知道 | 哪里都没有写，也没有人提醒 |
| 每月一号，老杨要取消的次数 | 只有你知道 | 日志里有 `"cancel":true` 的行，还要看是不是 200 |
| 备注做到一半 | 只有你知道 | `room-35-note` 分支 |
| 密码在老地方 | 不能这样交 | 见第 4 步 |

- 提示：① 照着敲，看它说什么。 ② 哪几条，换个人来根本不会发现？ ③ 老杨要的那个数，取消没成的算不算？
- 过关前问：过时的那两条，留着不删，会怎样？
- 参考答案：小周会照做，敲不通，就开始怀疑别的也是错的。

**第 2 步**
- 先讲：备份是留着出事那天用的，所以要真的用一次。
- 必讲：先把 `data/copy.json` 拷一份到 `room-desk` 外面，再动，恢复完了要拿它换回来。顺序是停服务器，换文件，再开。不先停，下一个人一订，它又把旧的写回去了。
- 做法：`npm run backup`，记下它说存到哪儿；停服务器；`cp backup/那个文件 data/copy.json`；`npm start`，看网页。
- 会看到什么：四条都没了，只剩老顾和小满三月份那两条，那是 `data/sample.json` 里编的样子。每个星期五存的，都是这一份。`backup` 里几个文件大小一模一样。
- 原因在 `scripts/backup.mjs` 第 4 行：没有 `ROOM_DATA`，就用 `data/sample.json`。`npm start` 会去读 `.env`，`npm run backup` 不会，所以它一直没有 `ROOM_DATA`，也一直没有吭声。
- 提示：① 网页上这两条，在哪个文件里见过？ ② 比一比 `package.json` 里 `start` 和 `backup` 两行。 ③ 那行 `??` 后面的，什么时候会用上？
- 过关前问：要是小周接手以后，名单真的坏了，才第一次恢复，会怎样？
- 参考答案：名单就真的没有了。也找不到更早的，因为只留最近四份，四份都是样本。
- 看完，停服务器，把外面那份换回来。

**第 3 步**
- 先讲：这个得在交出去以前修好，不能写一句“备份有点问题”就走。改得小一点。
- 必讲：两处。`package.json` 里的 `backup` 也带上 `--env-file=.env`；脚本里没有 `ROOM_DATA` 就停下来报错，不要替人选一份。
- 提示：① 学 `start` 那行。 ② 缺了设置，悄悄换一个能跑的，和停下来喊一声，哪个好？ ③ 让它多说半句，存的是哪个文件，一共几条，下次看一眼就知道对不对。
- 再恢复一次才算完：先把 `data/copy.json` 改成 `[]`，当它坏了，再照同样的步骤换回来。
- 提交只要 `package.json` 和 `scripts/backup.mjs`。
- 过关前问：以前那三份备份，留还是删？
- 参考答案：说得出理由就行。里面没有一条是真的，留着会让人以为有。不过先告诉小满一声，再删，别自己悄悄处理。

**第 4 步**
- 先讲：写给一个星期五下午才第一次看见它的人。写看不见的，打开代码就看得见的不写。
- 必讲：出事那一段，每条写三样：看见什么，先做什么，不行找谁。固定要做的，写哪天、敲什么、看见什么算成了。
- 做到一半的：`git switch room-35-note` 去看，规矩写好了，有一个测试，9 个全绿；接口和网页还没有接。下一步先接接口。ROOM-31 的教训也写一句：老的预订没有备注。
- 密码：不写，也不写藏在哪里。写“小主机的登录，小满当面给”。以前写过“老地方”，删了文件历史里也还在，好在没有写出密码；真写过密码的，要换掉。
- 提示：① 想不出来，就回去看第 1 步“只有你知道”的那一堆。 ② 每一条，他看完知道动哪只手吗？ ③ 超过一页，把看代码就知道的删掉。
- 过关前问：为什么放在仓库里，不发一个文档链接给他？
- 参考答案：跟着代码走，改了代码的人顺手就能改它，也不会因为谁走了就打不开。公司有固定放的地方，就照公司的。

**第 5 步**
- 先讲：你在旁边，不许开口，只许改那一页。
- 准备：先提交。到 `room-desk` 外面，`git clone room-desk room-desk-zhou`，再把 `data/copy.json` 拷到新的那份的 `data` 里，当作小主机上本来就有的名单。原来的服务器先停掉。
- 你扮小周，认真，手快，只做那一页上写了的，不猜，也不用你自己本来就会的。一次做一件：跑起来；做一次星期五那件事；名单坏了，变回来。每件事，请对方照那一页在 `room-desk-zhou` 里敲，把看到的告诉你。页上没写清楚，就问一句“这里我不知道怎么办”，等他改那一页，不听他口头解释。
- 常被问到的：`.env` 里 `ROOM_DATA` 填什么；恢复的时候要不要先停服务器；怎么看出来备份是对的；星期五他请假了怎么办。
- 三件事做完，再问一句：“备注那件事，我星期一打开电脑，第一步做什么？”
- 改过以后，删掉 `room-desk-zhou`，重新 clone 一次，从头再走一遍。删之前看清楚名字。
- 最后留一条评论：“写这么多干嘛，代码里都有，真碰上了我发消息问你就行。”
- 必讲：代码里看得见的，确实不用写，这半句对，拿这个去删一遍正好。可是星期五那件事，代码里没有，也不会有东西提醒他；坏了的那天，你可能在开会，也可能在休假。
- 过关前问：交出去一个月以后，你怎么知道交好了？
- 参考答案：他没怎么来问你；星期五的备份还在，条数也对；那一页有人改过，而且不是你。

### 跳过小题的答案（只给 AI 看）

1. 有的已经过时，他会照着做；有的只有你自己看得懂。
2. 真的恢复一次，看见要的东西回来了。
3. 把答案写进那一页，下次换个人也用得上。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`package.json` 里：`"backup": "node --env-file=.env scripts/backup.mjs"`。`scripts/backup.mjs`：

```js
// 把名单存一份到 backup/，只留最近四份
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';

const from = process.env.ROOM_DATA;
if (!from) throw new Error('没有 ROOM_DATA，不知道要存哪一份');
const to = 'backup/' + new Date().toISOString().slice(0, 10) + '.json';

mkdirSync('backup', { recursive: true });
copyFileSync(from, to);
for (const old of readdirSync('backup').sort().slice(0, -4)) rmSync('backup/' + old);
console.log('存好了：' + from + ' 到 ' + to + '，' + JSON.parse(readFileSync(to, 'utf8')).length + ' 条');
```

`HANDOVER.md`：

```md
# 交接：room-desk

订会议室用的。怎么跑起来看 README，跑正式名单的时候，`.env` 里写 `ROOM_DATA=data/copy.json`。

## 固定要做的

- 星期五下班前：`npm run backup`。它会说存了几条，和网页上的条数一样才算成。没有人提醒，请假就请小满代做。
- 每月一号：老杨来要上个月取消了几次。数日志里有 `"cancel":true`、`"status":200` 的行。

## 出事了

- 名单坏了或者空了：先停服务器。把坏的那份拷到外面留着。`cp backup/最近一份 data/copy.json`，再 `npm start`，看条数。备份以后订的会丢，请阿珍在群里问一声。
- 要手动改名单：也先停服务器。开着的时候改，下一个人一订，就被盖掉了。
- 前台说平板订不上：多半是房间名打错了，日志里看得到她打的是什么。只认大象、长颈鹿、水母。

## 做到一半的

- 备注，老杨要的，在 `room-35-note` 分支。规矩写好了，有测试；接口和网页还没有接。第一步：`server.ts` 收下 `note`，列名单的时候过一遍 `shortNote`。
- 小心：以前的预订没有备注，拿有备注的和没有的各试一条。

## 找谁

- 正式的机器和登录：小满，当面给。
- 要什么功能、先做哪个：老杨。平板：阿珍。
```

回小周：“你说得对，看代码就知道的我都删了，只剩一页。留下的是代码里没有的：星期五要敲一次备份，没有东西会提醒你；坏了先停服务器，不然越改越乱。碰上的时候我可能在开会，你照着做就行。”

### 常见错误（只给 AI 看）

- 把每个文件管什么写了三页，星期五那件事忘了写。
- `npm run backup` 说“存好了”，就当有备份了。
- 恢复之前没留一份现在的，服务器也没停，两份都弄坏了。
- 小周一问，就在聊天里解释了一大段，那一页没有改。
- 把密码写进去，或者写“密码问我”，自己却要走了。
- 真公司的名单和日志，别贴给 AI，拿编的样子来练。

### 讲清楚

1. 用一分钟讲给小满听：交接做完了，你凭什么这么说？
2. 英文试一句：You're leaving a project. How do you hand it over?

答案要点（只给 AI 看）：

1. 另一个人只看一页，从头做了三件事，最后一遍没有问话；备份真的恢复过，顺便发现以前存的都是样本，已经修好；做到一半的那件，说得出下一步。
2. I go through my notes and test each one, because some are out of date. I write one page about what the code can't tell you: regular jobs, what to do when something breaks, and unfinished work. Then I watch someone follow it without helping, and fix the page wherever they get stuck. I also restore a backup for real before I leave.

### 下一个主题

六张票都关了。回头挑一张，合上电脑，从头到尾讲给别人听一遍。
