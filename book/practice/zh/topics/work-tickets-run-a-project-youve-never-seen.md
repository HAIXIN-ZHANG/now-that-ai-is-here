---
name: 第一天：把没见过的项目跑起来
line: “照 README，五分钟就起来了。”现在是十一点四十。
need: 会用终端，会开 Git 分支、提交，看得懂一点 Express
time: 约 55 分钟
out: 一个小分支，和一份换个人照着做也跑得起来的 README
where: room-desk
checked: 2026-12-30
---
## 讲解

“照 README 做，五分钟就起来了。”

发这句话的人没有骗你。他上一次从头做，是两年前。

现在是十一点四十，你还停在第二行，旁边的人已经在问中午吃什么。

### 停一次，记一行

停下来的时候，手会自己动，重装一遍，换个命令，再重装一遍。忽然就过去了。问你是哪一下管用的，不知道。下一个新人来，还停在这儿。

旁边开一张纸，停一次，记一行：

| 敲了什么 | 它说了什么 | 怎么过去的 |
|---|---|---|
| `npm run watch` | `Missing script: "watch"` | 名字改过了。只敲 `npm run`，会列出现在有的 |
| `npm start` | `EADDRINUSE` | 端口上有别的程序，换一个端口 |

到中午，这张纸就是半份新的说明书了。

### 一屏红字，找自己家的那行

门禁有个小程序，只有两行，存成 `door.mjs`：

```js not-run
const door = new URL(process.env.DOOR_API);
console.log('门禁在 ' + door.host);
```

一跑，红了一屏。截几行下来：

```text
TypeError: Invalid URL
    at new URL (node:internal/url:819:25)
    at file:///Users/lin/work/door.mjs:1:14
  code: 'ERR_INVALID_URL',
  input: 'undefined'
```

`node:` 开头的，是 Node.js 自己家的地方，错是在那里喊出来的，毛病很少在那里。往下走，第一个写着你们项目文件名的，`door.mjs` 第 1 行，去那儿看。最后还有半句，拿到的是 `undefined`，本来该给它一个地址，没有人给。

`process.env` 里的东西，要在程序外面填好。缺了会喊，还算好的。前台借雨伞的那个，缺了也不喊：

```js
console.log('借期 ' + Number(process.env.UMBRELLA_DAYS) + ' 天');
```

打印出来：

```text
借期 NaN 天
```

缺哪一个，现在知道了。填几呢？填 7 能跑，填 700 也能跑，跑得都很像样。

代码里找不到的话，去问历史：

```text
$ git log -S UMBRELLA_DAYS --format='%an：%s%n%b'
小丁：借期可以改了
雨季填 3，平时填 7。
```

`-S` 后面跟一个词，Git 就只挑出让这个词变多或者变少的那几次提交。小丁也许早就不坐在这儿了，那天多写的半句话还在。

### 谁也没碰过的牛奶

冰箱里那盒牛奶，上礼拜还好好的，今天倒出来是一块一块的。问了一圈，都说没碰过。

是没人碰过，它自己过期了。

测试也有这种。上次全绿，后来一次提交也没有，今天跑，红了。代码没变，就去看别的什么变了：日子、Node.js 的版本、装进来的包、这台电脑的时区。

```js
const bestBefore = new Date('2026-04-01');
const drinkable = (today = new Date()) => today < bestBefore;

console.log(drinkable(new Date('2026-03-20')));
console.log(drinkable());
```

打印出来：

```text
true
false
```

两行问的是同一盒奶。第一行自己带了一个“今天”，哪年跑都一样。第二行抬头看了一眼墙上的日历，四月以前，它也是 `true`。

测试要像第一行那样写。把保质期改成十年以后，今天也会变绿，十年以后再有人来倒一次。

### 你的电脑，已经不算数了

忙了一上午，该装的装了，该填的填了，这台电脑上当然跑得起来。你新写的说明够不够用，它说了不算。

要找一台什么都不知道的。没有，就在旁边重新 clone 一份。没提交的文件，还有 `.gitignore` 挡住的 `.env`，都不会跟过去。

然后只照着说明敲。中间手痒，想顺手补一句什么，忍住。那一句，就是说明里还缺的。

### 写给正在忙的人

改动没几行，要看它的人手里还有自己的活。四句话，他就知道该看哪儿：

```text
为什么：新来的照着说明，借雨伞跑不起来。
改了：说明里写上 UMBRELLA_DAYS 填几。
试过：重新 clone 一份，只照说明走，打印出“借期 7 天”。
没动：借期要不要再短一点，另开一张票。
```

最后那句最容易漏。一路上总会看见别的不顺眼的东西，全改了，这张票就没有头了；一个字不提，又白看见一回。

下一个新人来的那天，你也可以把链接发过去，说，照 README 做，五分钟。你掐过表的。

## 主题 · 第一天：把没见过的项目跑起来

### 开始前问

1. 跑过别人写的项目吗？上次卡在哪里，怎么过去的？
2. 用的是 Mac 还是 Windows？

### 起始代码

这一组都在同一个项目里做：慢半拍公司订会议室的小系统，公司和人都是编的。你是新来的，票是小满开的：

```text
ROOM-12  新人第一天：把 room-desk 跑起来

老顾写的，他上个月去了别的组。新来的人照 README 都跑不起来，
上一位花了一个上午，最后是坐到我旁边弄好的，弄了什么没记下来。

做完的样子：
- 换一个人，只看 README，跑得起来
- npm test 全绿；要是红的，说得出为什么红
- 开一个小分支，写好 PR 描述，我来看

附：最后一次自动检查的记录，后来没人改过代码
2026-02-25 09:12  提交“名单搬出代码，重启也不丢”
✔ 结束比开始早，不收
✔ 同一间撞上了，不收
✔ 前一场结束就接上，可以
✔ 已经过去的时间，不收
ℹ pass 4
ℹ fail 0
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。再敲 `git --version`，有版本号就行。Windows 用 PowerShell 或 Git Bash。

到平时放练习的地方，不要在别的项目里。新建一个文件 `make-room-desk.mjs`，把下面这段原样存进去。它替你造出那个项目，连以前的提交一起。先别细看，看完就等于先看了答案：

```js
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'room-desk';
try {
  mkdirSync(root);
} catch {
  console.log('这里已经有一个 room-desk，什么都没动');
  process.exit(1);
}

const git = (args, env = {}) => execFileSync('git', args, { cwd: root, env: { ...process.env, ...env } });
const put = (name, text) => {
  mkdirSync(dirname(join(root, name)), { recursive: true });
  writeFileSync(join(root, name), text);
};
const change = (name, from, to) => put(name, readFileSync(join(root, name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+08:00';
  const email = who === '老顾' ? 'gu@example.com' : 'man@example.com';
  git(['add', '-A']);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: time,
  });
};

git(['init', '-q', '-b', 'main']);
git(['config', 'user.name', '新来的']);
git(['config', 'user.email', 'practice@example.com']);
git(['config', 'commit.gpgsign', 'false']);
git(['config', 'core.autocrlf', 'false']);

put('README.md', `# room-desk

慢半拍公司订会议室用的。

## 跑起来

1. npm install
2. npm run dev
3. 打开 http://127.0.0.1:3000

测试：npm test
`);
put('.gitignore', 'node_modules/\n.env\n');
put('package.json', `{
  "name": "room-desk",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node src/server.ts",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.1.0"
  }
}
`);
put('src/rules.ts', `export type Booking = { room: string; who: string; start: string; end: string };

// 能订就回 null，不能订就回一句为什么
export function whyNot(wanted: Booking, booked: Booking[]): string | null {
  if (wanted.end <= wanted.start) return '结束要比开始晚';
  const clash = booked.find((b) => b.room === wanted.room && wanted.start < b.end && b.start < wanted.end);
  return clash ? clash.who + '已经订了' : null;
}
`);
put('src/store.ts', `import type { Booking } from './rules.ts';

export const rooms = ['大象', '长颈鹿', '水母'];

const bookings: Booking[] = [
  { room: '大象', who: '老顾', start: '2026-03-02T10:00', end: '2026-03-02T11:00' },
  { room: '水母', who: '小满', start: '2026-03-02T14:00', end: '2026-03-02T14:30' },
];

export const all = () => bookings;

export function add(booking: Booking) {
  bookings.push(booking);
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

const port = 3000;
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
commit('老顾', '2025-11-03', '订会议室，先能看、能订');

put('src/rules.test.ts', `import assert from 'node:assert/strict';
import test from 'node:test';
import { whyNot } from './rules.ts';

const booked = [{ room: '大象', who: '老顾', start: '2026-03-02T10:00', end: '2026-03-02T11:00' }];

test('结束比开始早，不收', () => {
  const wanted = { room: '水母', who: '小满', start: '2026-03-02T15:00', end: '2026-03-02T14:00' };
  assert.equal(whyNot(wanted, booked), '结束要比开始晚');
});

test('同一间撞上了，不收', () => {
  const wanted = { room: '大象', who: '小满', start: '2026-03-02T10:30', end: '2026-03-02T11:30' };
  assert.equal(whyNot(wanted, booked), '老顾已经订了');
});

test('前一场结束就接上，可以', () => {
  const wanted = { room: '大象', who: '小满', start: '2026-03-02T11:00', end: '2026-03-02T12:00' };
  assert.equal(whyNot(wanted, booked), null);
});
`);
commit('老顾', '2025-11-12', '补上订会议室的测试');

put('.env.example', 'PORT=4000\n');
change('package.json', '"dev": "node src/server.ts"', '"start": "node --env-file=.env src/server.ts"');
change('src/server.ts', 'const port = 3000;', 'const port = Number(process.env.PORT);');
commit('小满', '2026-01-19', '端口写进 .env，和别的项目不再抢 3000');

change('src/rules.ts', 'booked: Booking[])', 'booked: Booking[], now = new Date())');
change('src/rules.ts', "晚';\n", "晚';\n  if (new Date(wanted.start) < now) return '这个时间已经过去了';\n");
change('src/rules.test.ts', /$/, `
test('已经过去的时间，不收', () => {
  const wanted = { room: '水母', who: '小满', start: '2025-01-06T10:00', end: '2025-01-06T11:00' };
  assert.equal(whyNot(wanted, booked), '这个时间已经过去了');
});
`);
commit('老顾', '2026-02-16', '不能订已经过去的时间');

put('data/sample.json', `[
  { "room": "大象", "who": "老顾", "start": "2026-03-02T10:00", "end": "2026-03-02T11:00" },
  { "room": "水母", "who": "小满", "start": "2026-03-02T14:00", "end": "2026-03-02T14:30" }
]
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
commit('小满', '2026-02-24', '名单搬出代码，重启也不丢', '放在哪儿由 ROOM_DATA 说。自己电脑上用 data/sample.json 就行，正式的那份在服务器上，不进仓库。');

git(['tag', 'day-1']);
console.log('好了，进去看看：cd room-desk');
```

运行 `node make-room-desk.mjs`，再 `cd room-desk`，用 VS Code 打开这个文件夹。它说“这里已经有一个 room-desk”，是以前造过，什么都没动：是上次练的，就进去看做到哪儿了；想从头来，换个空的地方再造一次。

第 1 步的 `npm install` 要联网，装的是 Express，不花钱。

### 跳过小题

1. （第 2 步）报错的第一行 `at` 指着 `node:fs`，是 Node.js 坏了吗？
2. （第 3 步）代码从上次变绿起一行没改，测试怎么会红？
3. （第 4 步）在自己电脑上跑起来了，为什么还要重新 clone 一份？

### 学完能做到

- 停下来的时候，从报错和提交历史里找出缺了什么、该填什么。
- 分得清是代码坏了，还是测试自己过期了。
- 把说明改到换个人也跑得起来，写一份 PR 描述。

### 不讲

整份代码怎么读（看“接手一个陌生项目，先看哪里”）、GitHub 上怎么开 PR、Docker、自动检查怎么搭。

### 依据

[Node.js：--env-file](https://nodejs.org/api/cli.html#--env-filefile)、[Node.js：测试](https://nodejs.org/api/test.html)、[git log 的 -S](https://git-scm.com/docs/git-log)、[npm run](https://docs.npmjs.com/cli/commands/npm-run/)、[Google：怎样写改动描述](https://google.github.io/eng-practices/review/developer/cl-descriptions.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 从 README 的第一行开始照做，一步也不跳，停一次记一行；停到报 `The "path" argument must be of type string` 为止 | 纸上有三行，每行写着敲了什么、哪句话是线索；前两行写着怎么过去的 |
| 2 | 查出第三次停下来缺的是什么、该填什么、是谁在哪次提交里说的；填好，打开网页，订一次 | 网页上原来有两条预订，订完是三条；指得出那次提交里的那句话 |
| 3 | 开一个分支 `room-12-run-it`，跑测试。先不改，拿票上的记录和 `git log` 说出为什么红，再动手 | 说得出两次之间变的是什么；4 个全绿，`src/rules.ts` 一个字没动 |
| 4 | 改好 README 和 `.env.example`，提交；到旁边 clone 一份，叫 `room-desk-check`，只照新的 README 走一遍 | 新的那份打得开网页，中间没有一步是凭记忆补的；这次提交里只有三个文件 |
| 5 | 写 PR 描述，再回小满的一条评论 | 描述里有为什么、改了什么、怎么试的、看见了但没动什么；回评说得出理由 |

### 每步怎么带（只给 AI 看）

这个项目的毛病是故意留的：README 过时，少一个设置，两个测试过期。对方问“是不是代码有问题”，先让他自己找，别把三处一起说出来。每次报错，请他把整段贴来，先问他自己看见了什么。

**第 1 步**
- 先讲：你是新人，看不懂说明，是说明的事。这份“看不懂”过几天就没有了，趁现在记。
- 必讲：照着敲，不要替它补。停下来先记，再动手。
- 三次停：`npm run dev` 说 `Missing script: "dev"`；`npm start` 说 `node: .env: not found`；有了 `.env`，说 `The "path" argument must be of type string`。
- 提示：① 只敲 `npm run`，看现在有哪些名字。 ② `ls -a`，有没有一个和 `.env` 很像的文件？PowerShell 敲 `ls`。 ③ `cp .env.example .env`。
- 过关前问：为什么仓库里有 `.env.example`，却没有 `.env`？
- 参考答案：`.env` 里常有密码，每台电脑也不一样，所以 `.gitignore` 挡住了。样子留在 `.env.example` 里，只写名字和能公开的值。

**第 2 步**
- 先讲：一屏红字，先找第一个属于这个项目的文件和行号。
- 必讲：错是在 `node:fs` 里喊的，毛病在 `src/store.ts` 第 7 行，它拿 `process.env.ROOM_DATA` 去读文件，这个名字没人填。
- 提示：① 第 6 行的 `file` 从哪儿来？ ② `.env.example` 里有它吗？ ③ `git log -S ROOM_DATA`，看那次提交的正文。
- 答案在小满 2026 年 2 月 24 日的提交里：自己电脑上用 `data/sample.json`。把 `ROOM_DATA=data/sample.json` 写进 `.env`，再 `npm start`。
- README 写的是 3000，终端里打出来的是 4000，以终端为准，这也记进纸上。说 `EADDRINUSE`，就把 `.env` 里的 `PORT` 换一个，不要去关别人的程序。
- 订的时候选以后的日子，过去的它不收。
- 过关前问：第 6 行末尾有个感叹号，TypeScript 为什么没提醒你？
- 参考答案：那个感叹号是写代码的人对它说“这里一定有”，它就不问了。它只管写的时候，跑的时候有没有，要自己看。

**第 3 步**
- 先讲：先说清楚再动手。先看红的是哪两个，它们想要什么，拿到了什么。
- 必讲：最后一次绿是 2 月 25 日，最后一次提交是 2 月 24 日，中间代码没变。测试里写死的日子是 3 月 2 日，那时候是以后，现在是过去，所以两个都拿到“这个时间已经过去了”。
- 提示：① `git log --format='%ad %an %s' --date=short`，对一下票上的日期。 ② `whyNot` 的第三个参数是什么？没给的时候是什么？ ③ 测试里定一个 `today`，传进去。
- 不要改 `rules.ts`：它说“过去了”，说得对。想删掉那条规矩，或者想把测试删掉，都请他先说清楚会少守住什么。
- 过关前问：第 4 个测试也没有传今天，它为什么没红，要不要一起改？
- 参考答案：它订的是 2025 年，永远是过去，所以不会红。改了更整齐，不改也对，说得出理由就行。

**第 4 步**
- 先讲：你的电脑上什么都有了，它说跑得起来不算数。
- 先停掉原来那个服务器，不然新的那份会说端口被占了。
- 必讲：提交前先看 `git status`。订会议室那一次改了 `data/sample.json`，`npm install` 多出一个 `package-lock.json`，这张票都不收。用 `git add README.md .env.example src/rules.test.ts` 一个个点名，不用 `git add .`。
- 提示：① 在 `room-desk` 外面敲 `git clone room-desk room-desk-check`，它会停在你现在这个分支上。 ② 每一步都从新的 README 上复制，README 上没有的不敲。 ③ 停了，就回 `room-desk` 改说明，再提交，把 `room-desk-check` 删掉重来。删之前看清楚名字。
- 看提交里有什么：`git show --stat`。
- 过关前问：没提交的改动，clone 会带过去吗？
- 参考答案：不会，只有提交过的。所以忘了提交 `.env.example`，这时候就会露出来。

**第 5 步**
- 先讲：小满手里还有自己的活，四句话让他知道该看哪儿。不用真的开 PR，写在聊天里。
- 收到描述以后，你扮小满，只留这一条评论，客气，也认真：“测试里把今天写死成 2 月 20 日，明年是不是又要红？直接把预订都改到 2099 年，会不会更省事？”
- 必讲：他前半句担心得有道理，结论不对。先答他担心的，再说为什么没用他的办法。
- 提示：① 那两个测试现在还看电脑上的日期吗？ ② 改到 2099 年，今天也会绿，那它还是在看哪里？ ③ 要是说得他又问一遍，看看是不是该在测试里写一句。
- 你扮小满，听到理由就点头，说得含糊就再问一次。
- 过关前问：你看见了、这次没动的，有哪些？
- 参考答案：没有提交过 `package-lock.json`，每个人装到的版本可能不一样；订一次会议室就会改到仓库里的 `data/sample.json`；`ROOM_DATA` 没填的时候，报错看不出是少了它。说得出一两件就够，写进描述，各开各的票。

### 跳过小题的答案（只给 AI 看）

1. 不是。错在那里喊出来，要往下找第一个属于自己项目的文件。
2. 代码以外的东西变了。这次是日子，写死的 3 月 2 日过去了。
3. 自己的电脑上有没提交的文件、填好的 `.env` 和装好的包，会把说明里缺的那一步盖住。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。写法不同，能过第 4 步就算对。README 里“跑起来”那一段：

```md
要 Node.js 22.18 以上。

1. npm install
2. cp .env.example .env
3. npm start
4. 打开终端里打出来的那个地址
```

`.env.example` 多一行 `ROOM_DATA=data/sample.json`。`src/rules.test.ts` 在 `booked` 下面多一行，第 2、第 3 个测试把它传进去：

```ts
const today = new Date('2026-02-20T09:00');

assert.equal(whyNot(wanted, booked, today), '老顾已经订了');
```

PR 描述：

```text
ROOM-12 写清楚怎么跑起来

为什么：照 README 会停三次，命令换过名字，.env 没提，ROOM_DATA 要翻提交历史才知道填什么。
改了：README 重写“跑起来”一段；.env.example 补上 ROOM_DATA；两个测试自己带今天的日期，不再看电脑上的。
试过：重新 clone 一份，只照 README 走，网页打得开，npm test 4 个全过。
没动：没有 package-lock.json；订一次就会改到 data/sample.json。要的话另开票。
```

### 常见错误（只给 AI 看）

- 一停下来就问 AI 要命令，跑通了，纸上一行也没有。
- 把 `ROOM_DATA` 随手填成一个空文件，程序换了一种报错。先查历史，别猜。
- 看见测试红了，改 `rules.ts`，把“已经过去”那条规矩拿掉。
- 把 `.env` 也提交了。这份里没有秘密，可习惯不能这样养。
- VS Code 在 `.ts` 文件里画红线，说找不到 `express` 或 `node:fs` 的类型说明。这个项目没装它们，不影响运行；想补，也是另一张票。
- 在 `room-desk-check` 里手动建了 `.env`，自己填好，说明里却没写。
- 遇到公司的真项目，日志和代码能不能贴给 AI，先问清楚。

### 讲清楚

1. 用一分钟讲给下一位新人的组长听：上一位花了一个上午，卡在哪里，现在为什么不会了。
2. 英文试一句：The tests are failing, but nobody has changed the code. What do you check?

答案要点（只给 AI 看）：

1. 三处：命令改了名字，`.env` 没提，`ROOM_DATA` 只写在一次提交里。现在都在 README 和 `.env.example` 上，重新 clone 走过一遍。
2. I compare the last green run with today and look for what changed outside the code: the date, the Node version, installed packages, the time zone. Here the tests used a fixed date that was still in the future back then, so I passed in a fixed "today".

### 下一个主题

项目跑起来了。接下来这张票，只附了几行日志。
