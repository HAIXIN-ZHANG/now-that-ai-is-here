---
name: 收一张照片，别收进别的东西
line: 李先生的台灯，点开是王阿姨的水壶。
need: 写过 Express 接口和一两个测试，会开 Git 分支、提交
time: 约 60 分钟
out: 一个只收照片、收了不串、也不撑爆机器的上传接口，和四个守着它的测试
where: repair-shop
checked: 2026-12-30
---
## 讲解

火车站的寄存处，你把包递过去。

“什么包？”

“黑色双肩包。”

他写了一张纸条，“黑色双肩包”，贴上，放到架子上。你往里瞟了一眼，架子上一排，全是黑色双肩包。

### 名字是客人叫的

谁都觉得自己说得很清楚。手机也这么想，它给照片起名叫 `IMG_0001.jpg`，你的手机这么起，别人的手机也这么起。

```js
const shelf = new Map();
const keep = (label, bag) => shelf.set(label, bag);

keep('黑色双肩包', '你的');
keep('黑色双肩包', '别人的');
console.log(shelf.get('黑色双肩包'), shelf.size);
```

打印出来：

```text
别人的 1
```

没有报错，也没有吵起来。架子上少了一个包，要等你回来取的那天才知道。

所以寄存处发的是号牌，号是他们自己编的，47 号，全站只有一个。你管自己的包叫什么，他可以听着，不往架子上写。

号牌还挡住了另一种客人。有人说，我这个包叫“经理办公室桌上那个”。照着这个名字去放，就放到办公室里去了。文件名里写上 `../`，意思正是“往上走一层”。

### 里面是什么，自己看一眼

“里面是衣服。”

多半真是衣服。可是他还是过了一下机器，因为万一不是，着火的是他这间屋子。

网页上写了只能选图片，那是给好好走门的人看的牌子。请求可以不从你的网页来，后缀可以改，类型也是对方自己报的。要知道是不是照片，就看东西本身。JPG 开头的三个字节总是 `FF D8 FF`，PNG 开头的八个也是固定的。一篇改名叫 `cat.jpg` 的网页，开头是 `<`。

看过开头，也只能说它长得像照片，后面还藏了什么，看不出来。所以光看一眼不够，还要看放在哪儿，怎么拿出来。

### 门口放一个框

飞机场登机口有一个铁框，箱子塞得进去才让带。它在门口，不在飞机上。

大小也要在进门的时候量。等五十兆的东西收完、写好、再说太大了，硬盘已经替你收下了。边收边数，过了线就不要，什么也别留下。

线画在哪儿，看收的是什么。一张手机照片几兆，画五兆，比“应该够了吧”好，因为有人来问的时候，说得出为什么。

### 放在柜台后面

架子要是摆在候车厅里，谁走过都能翻一翻。更糟的是，有人放下的东西，看着就像车站自己摆的。

网站上对外公开的那个文件夹，就是候车厅。别人传上来的一篇网页，放在里面，从你的网址打开，里面的程序就以你的名义在跑，看得到来的客人能看到的东西。

收来的放到柜台后面，要的时候，由你的程序拿出来，并且说清楚：这是一张照片，浏览器请照照片来看，别自己猜。

傍晚你回来，把 47 号递过去。他看也没看你，转身，伸手，拿下来一个黑色双肩包。

是你的。拉链上那只掉了眼睛的小熊还在。

## 主题 · 收一张照片，别收进别的东西

### 开始前问

1. 做过上传文件吗？文件最后放在哪儿，叫什么名字？
2. 用的是 Mac 还是 Windows？
3. 你的编辑器里能打开终端吗？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的。客人把坏了的东西拍张照，老秦看过再说修不修得了。上传是小禾上个礼拜写的。今天的票：

```text
FIX-14  照片串了

阿宁（前台）：李先生打电话来，说他单子上的台灯，照片是一把水壶。
我看了，王阿姨那张单子上，也是这把水壶。他们俩都是今天传的。

老秦：顺便看看，还有什么乱七八糟的东西传得上来。店里那台机器硬盘不大。

做完的样子：
- 两位客人的照片各是各的
- 不是照片的、大得离谱的，传不上来，网页上说得清为什么
- 以前传的照片还看得到
```

日志：

```text
{"at":"2026-09-17T02:11:08.402Z","id":2,"name":"IMG_0001.jpg","bytes":323}
{"at":"2026-09-17T02:36:51.977Z","id":3,"name":"IMG_0001.jpg","bytes":323}
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到平时放练习的地方，不要在别的项目里。新建 `make-fix-14.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-14';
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
  { id: 1, who: '小周', thing: '收音机', photo: 'radio.jpg' },
  { id: 2, who: '李先生', thing: '台灯', photo: null },
  { id: 3, who: '王阿姨', thing: '水壶', photo: null },
], null, 2) + '\n');
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';

export type Repair = { id: number; who: string; thing: string; photo: string | null };

export function openStore(file: string) {
  const all = (): Repair[] => JSON.parse(readFileSync(file, 'utf8'));
  return {
    all,
    find: (id: number) => all().find((r) => r.id === id),
    setPhoto(id: number, photo: string) {
      const list = all().map((r) => (r.id === id ? { ...r, photo } : r));
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
    },
  };
}
`);
put('src/server.ts', `import { createApp } from './app.ts';

const port = Number(process.env.PORT ?? 4000);
createApp('.').listen(port, '127.0.0.1', () => console.log('开了：http://127.0.0.1:' + port));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder 里要有 data 和 public
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  app.use(express.static(join(folder, 'public')));

  app.get('/api/repairs', (req, res) => {
    res.json(store.all());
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
import { createApp } from './app.ts';

// 每个测试用一个新的临时文件夹，开一个新的服务器
async function open(t: { after(fn: () => void): void }) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  for (const name of ['data', 'public/uploads']) mkdirSync(join(folder, name), { recursive: true });
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([
    { id: 1, who: '甲', thing: '伞', photo: null },
    { id: 2, who: '乙', thing: '钟', photo: null },
  ]));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  return { folder, url: 'http://127.0.0.1:' + (server.address() as AddressInfo).port };
}

test('列出单子', async (t) => {
  const { url } = await open(t);
  const list = await (await fetch(url + '/api/repairs')).json();
  assert.equal(list.length, 2);
});
`);
put('public/index.html', `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>半日修理铺</title>
</head>
<body>
  <h1>半日修理铺</h1>
  <ul id="list"></ul>
  <script type="module">
    const list = await (await fetch('/api/repairs')).json();
    document.querySelector('#list').replaceChildren(...list.map((r) => {
      const li = document.createElement('li');
      li.textContent = r.id + ' 号，' + r.who + '，' + r.thing;
      return li;
    }));
  </script>
</body>
</html>
`);
commit('小禾', '2026-09-03', '修理铺的网站，先能看单子');

change('src/app.ts', "import { join } from 'node:path';\n", `import { createWriteStream, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
`);
change('src/app.ts', "  app.use(express.static(", `  const uploads = join(folder, 'public/uploads');
  mkdirSync(uploads, { recursive: true });

  app.use(express.static(`);
change('src/app.ts', "  return app;", `  // 请求的内容就是照片本身，一次一张
  app.post('/api/repairs/:id/photo', async (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: '没有这张单子' });
    const name = String(req.query.name);
    const file = createWriteStream(join(uploads, name));
    await pipeline(req, file);
    store.setPhoto(id, name);
    console.log(JSON.stringify({ at: new Date().toISOString(), id, name, bytes: file.bytesWritten }));
    res.status(201).json({ photo: name });
  });

  return app;`);
change('src/app.test.ts', /$/, `
test('传一张照片，单子上就有了', async (t) => {
  const { url } = await open(t);
  const res = await fetch(url + '/api/repairs/1/photo?name=umbrella.jpg', { method: 'POST', body: 'photo' });
  assert.equal(res.status, 201);
  const [first] = await (await fetch(url + '/api/repairs')).json();
  assert.equal(first.photo, 'umbrella.jpg');
});

test('没有这张单子，不收照片', async (t) => {
  const { url } = await open(t);
  const res = await fetch(url + '/api/repairs/9/photo?name=umbrella.jpg', { method: 'POST', body: 'photo' });
  assert.equal(res.status, 404);
});
`);
change('public/index.html', "      li.textContent = r.id + ' 号，' + r.who + '，' + r.thing;\n      return li;\n", `      li.append(r.id + ' 号，' + r.who + '，' + r.thing + ' ');
      if (r.photo) {
        const img = document.createElement('img');
        img.src = '/uploads/' + r.photo;
        img.alt = r.thing + '的照片';
        img.width = 120;
        li.append(img);
      }
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.ariaLabel = '给' + r.thing + '传照片';
      input.addEventListener('change', () => send(r.id, input.files[0]));
      li.append(input);
      return li;
`);
change('public/index.html', "    const list = await", `    async function send(id, file) {
      const res = await fetch('/api/repairs/' + id + '/photo?name=' + encodeURIComponent(file.name), { method: 'POST', body: file });
      if (res.ok) return location.reload();
      const { error } = await res.json().catch(() => ({ error: '没传上去' }));
      document.querySelector('#says').textContent = error;
    }

    const list = await`);
change('public/index.html', '  <ul id="list"></ul>\n', '  <p id="says" role="status"></p>\n  <ul id="list"></ul>\n');
commit('小禾', '2026-09-10', '单子上可以传照片', '先直接放 public 里，图快，地址拿来就能看。\n网页上限制了只能选图片。');

// 平时不走网页的人，也传得上来
put('scripts/send.mjs', `// 不走网页，直接传一个文件：node scripts/send.mjs 单号 文件 名字
import { readFileSync } from 'node:fs';

const [id, file, name] = process.argv.slice(2);
const url = 'http://127.0.0.1:4000/api/repairs/' + id + '/photo?name=' + encodeURIComponent(name);
const res = await fetch(url, { method: 'POST', body: readFileSync(file) });
console.log(res.status, (await res.text()).slice(0, 200));
`);
const photo = (text) => Buffer.from(text, 'base64');
const blue = photo('/9j/2wBDABQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////2wBDARQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////wgARCAAMABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAVAQEBAAAAAAAAAAAAAAAAAAAEBf/aAAwDAQACEAMQAAAAiD53/8QAFBABAAAAAAAAAAAAAAAAAAAAIP/aAAgBAQABPwAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwB//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwB//9k=');
const red = photo('/9j/2wBDABQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////2wBDARQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////wgARCAAMABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAVAQEBAAAAAAAAAAAAAAAAAAAEBf/aAAwDAQACEAMQAAAAiA7n/8QAFBABAAAAAAAAAAAAAAAAAAAAIP/aAAgBAQABPwAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwB//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwB//9k=');
const green = photo('/9j/2wBDABQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////2wBDARQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////wgARCAAMABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAVAQEBAAAAAAAAAAAAAAAAAAADBf/aAAwDAQACEAMQAAAAiBTf/8QAFBABAAAAAAAAAAAAAAAAAAAAIP/aAAgBAQABPwAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwB//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwB//9k=');
put('samples/li/IMG_0001.jpg', blue);
put('samples/wang/IMG_0001.jpg', red);
put('samples/hi.html', `<!doctype html>
<meta charset="utf-8" />
<p id="p"></p>
<script>document.querySelector('#p').textContent = '我在 ' + location.host + ' 里跑起来了';</script>
`);
commit('小禾', '2026-09-11', '几个试的时候用的文件');

// 上个礼拜传上来的一张，不进仓库
mkdirSync(at('public/uploads'), { recursive: true });
writeFileSync(at('public/uploads/radio.jpg'), green);
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-14.mjs`，它会造一个 `repair-shop` 文件夹。它说“什么都没动”，就照它前面那句话做。

然后 `cd repair-shop`，`npm install`，要联网，不花钱。`npm test` 应该 3 个全绿。再 `npm start`，用浏览器打开终端里打出来的地址，看得到三张单子，只有收音机有照片，一个小绿块。

不走网页也能传，另开一个终端，`cd repair-shop`，用这个小脚本，后面三样是单号、文件、名字：

```bash
node scripts/send.mjs 2 samples/li/IMG_0001.jpg IMG_0001.jpg
```

### 跳过小题

1. （第 1 步）网页上已经写了只能选图片，为什么还传得上来别的？
2. （第 2 步）文件名前面加上时间，够不够？
3. （第 3 步）看过开头的字节，确定像照片了，为什么还不能放在 `public` 里？

### 学完能做到

- 照着日志重现照片串了，再试出还有哪些东西传得上来。
- 收的时候：名字自己起，看内容，量大小，并且各有一个红过的测试。
- 拿的时候：不公开放，由自己的接口送出去，旧的也搬过来。

### 不讲

谁能看、能改哪张单子（看“谁能改这条数据”）、一次传很多张、几百兆的大文件直接传到云上、压缩和去掉照片里的拍摄地点、查病毒。

### 依据

[OWASP：上传文件](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)、[Express：express.raw](https://expressjs.com/en/5x/api.html#express.raw)、[Express：res.sendFile](https://expressjs.com/en/5x/api.html#res.sendFile)、[MDN：X-Content-Type-Options](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options)、[MDN：accept](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照日志传两次，看见照片串了。再当一回不走网页的人，试三样：一篇网页，一个 50 MB 的文件，一个带 `../` 的名字 | 四行：传了什么，回了什么，留下了什么，要紧在哪儿 |
| 2 | 开分支 `fix-14-photos`，改收的那一头：名字自己起，看开头几个字节，最多 5 MB。每一样先写测试，看见红的 | 四样再试一遍，一样也不得逞了；网页上看得到为什么没收 |
| 3 | 改拿的那一头：照片放到 `data/photos`，走 `GET /api/repairs/:id/photo`；把旧照片搬过来，`public/uploads` 清掉 | 三张单子的照片都对；第 1 步那篇网页打不开了；测试 6 个全绿 |
| 4 | 写改动说明，回小禾的一条评论 | 说明里有原因、改了什么、怎么试的、没做什么；评论里对的那半句认了，不对的有结果给他看 |

### 每步怎么带（只给 AI 看）

`make-fix-14.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。每一步都先让他试，再讲。第 1 步的坏东西只往自己电脑上这个练习里传，别拿别人的网站试。

**第 1 步**
- 先讲：日志里两行，名字一样。先照着做一遍：2 号传 `samples/li/IMG_0001.jpg`，3 号传 `samples/wang/IMG_0001.jpg`，名字都写 `IMG_0001.jpg`。刷新网页，两张都是红的那块（水壶）。
- 必讲：文件夹里只有一个 `IMG_0001.jpg`，后来的把先来的盖掉了，李先生那张已经没了，要请他再传一次。
- 再试三样：
  - `node scripts/send.mjs 1 samples/hi.html hi.html`，打开 `http://127.0.0.1:4000/uploads/hi.html`，里面的程序跑起来了，还说得出自己在哪个网址里。
  - 造一个大的：`node -e "require('fs').writeFileSync('big.jpg', Buffer.alloc(50 * 1024 * 1024))"`，传上去，回 201，硬盘少了 50 MB。看完把 `big.jpg` 和 `public/uploads/big.jpg` 删掉。
  - `node scripts/send.mjs 1 samples/hi.html ../../data/repairs.json`，整个网站的单子都没了，`data/repairs.json` 变成了一篇网页。用 `git restore data` 救回来，救完 2 号和 3 号的照片要重新传。
- 提示：① 地址里的名字，接到了哪个文件夹后面？ ② `../` 往上走一层，走两层到哪儿？ ③ 小禾 9 月 10 日的提交里写着什么？
- 过关前问：小禾在网页上写了 `accept="image/*"`，这三样怎么都传上来了？
- 参考答案：那只管网页上选文件的那个框。脚本没有走网页，服务器也没有看。

**第 2 步**
- 先讲：先想一句话，收进来的东西里，哪几样是对方说了算的？名字、类型、大小，都是。
- 必讲：`express.raw({ type: () => true, limit: '5mb' })` 放在这个接口前面，边收边数，过了线就不收，也不会留下半个文件。收完的内容在 `req.body` 里，是一段字节。
- 名字用 `randomUUID()`，后缀由看出来的种类决定，不听对方的。
- 有一个旧测试会红：它要求回来的名字就是 `umbrella.jpg`，内容还是五个字母 `photo`。它守着的正是要改掉的那件事，所以改测试，不改代码去迁就它。请他说出这句话再动手。
- 提示：① JPG 开头 `ff d8 ff`，PNG 开头 `89 50 4e 47 0d 0a 1a 0a`。 ② 太大时 Express 会丢出一个错误，`type` 是 `entity.too.large`，在最后面接住，回 413 和一句人话。 ③ 没带内容的请求，`req.body` 是 `undefined`，也要试一次。
- 过关前问：五兆是怎么定的？
- 参考答案：说得出理由就行，例如手机照片一般几兆。还要写在回给客人的那句话里。店里那台机器要留多少，得问老秦。

**第 3 步**
- 先讲：`public` 里的东西，谁知道地址谁就能打开，浏览器还会照它自己的后缀来跑。
- 必讲：接口只认单号，去单子里查文件名，对方碰不到文件名。`res.sendFile` 按后缀说明类型，再加 `X-Content-Type-Options: nosniff`，叫浏览器别自己猜。
- 旧的：`public/uploads` 里的 `radio.jpg` 是好的，搬到 `data/photos`，名字不用改，单子上写的就是它。第 1 步传的 `hi.html` 也还躺在那里，光改代码，它照样打得开，要删掉。
- 提示：① 网页上图片的地址也要改。 ② 收音机的照片不见了？去看看它在哪个文件夹。 ③ 以前传的要是有几千张，怎么搬？先看开头几个字节，再搬，不认得的单独放一边，让人看。
- 过关前问：现在随便谁，把地址里的 2 换成 3，看得到王阿姨的照片吗？
- 参考答案：看得到。这个网站还没有登录，单子本来也全列着。要在说明里写出来，另开一张票，不能当作已经安全了。

**第 4 步**
- 先讲：说明写给没看过这张票的人，第一句说原因。
- 你扮小禾，收到以后留一条：“名字前面加个时间不就不重了吗，一行就好。类型我网页上限制过了，别的他们选都选不了。这么改有点重。”
- 必讲：他对了一半。加时间，照片确实不串了，`accept` 也该留着，好好选照片的人会少选错。
- 请他真的照小禾说的试：自己的先提交，只要 `src` 和 `public`；`git switch fix-14` 回到旧代码，在名字前面加上 `Date.now() + '-'`，重开服务器。`../../data/repairs.json` 传不上去了，看着像是好了；换成 `x/../../../data/repairs.json`，单子又没了。试完 `git restore src data`，再回到自己的分支。
- 提示：① 先认对的那半。 ② 把试出来的那个名字贴给他。 ③ 告诉他是哪个测试守着。
- 过关前问：苹果手机拍的 HEIC 照片，现在收不收？
- 参考答案：不收，客人会看到“只收 JPG 和 PNG 照片”。有的手机传的时候会自己转成 JPG，有的不会，要拿真的手机试一次，试之前别打包票。写进说明的“没做”里。

### 跳过小题的答案（只给 AI 看）

1. 那是网页上的，请求可以不从网页来，要服务器自己看。
2. 不串了，可是名字还是对方说了算，里面的 `../` 照样能往别处走。
3. 像照片不等于只是照片，后面还能藏东西；放在公开的地方，谁都能打开。拿出来的时候要由自己说明类型。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/photo.ts`：

```ts
// 只收这两种，看的是文件开头的几个字节，不看名字
const kinds = [
  { ext: 'jpg', head: [0xff, 0xd8, 0xff] },
  { ext: 'png', head: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

export const extOf = (bytes: Uint8Array) => kinds.find((k) => k.head.every((b, i) => bytes[i] === b))?.ext;
```

`src/app.ts`：

```ts
import express, { type ErrorRequestHandler } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { extOf } from './photo.ts';
import { openStore } from './store.ts';

// folder 里要有 data 和 public
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  const photos = resolve(folder, 'data/photos');
  mkdirSync(photos, { recursive: true });

  app.use(express.static(join(folder, 'public')));

  app.get('/api/repairs', (req, res) => {
    res.json(store.all());
  });

  // 请求的内容就是照片本身，一次一张
  const body = express.raw({ type: () => true, limit: '5mb' });
  app.post('/api/repairs/:id/photo', body, (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: '没有这张单子' });
    const ext = extOf(req.body ?? []);
    if (!ext) return res.status(415).json({ error: '只收 JPG 和 PNG 照片' });
    const name = randomUUID() + '.' + ext;
    writeFileSync(join(photos, name), req.body);
    store.setPhoto(id, name);
    console.log(JSON.stringify({ at: new Date().toISOString(), id, name, bytes: req.body.length }));
    res.status(201).json({ photo: name });
  });

  app.get('/api/repairs/:id/photo', (req, res) => {
    const photo = store.find(Number(req.params.id))?.photo;
    if (!photo) return res.status(404).json({ error: '没有照片' });
    res.sendFile(photo, { root: photos, headers: { 'X-Content-Type-Options': 'nosniff' } });
  });

  const onError: ErrorRequestHandler = (err, req, res, next) => {
    if (err.type === 'entity.too.large') return res.status(413).json({ error: '照片太大了，最多 5 MB' });
    next(err);
  };
  app.use(onError);

  return app;
}
```

`public/index.html` 改两处：图片地址 `img.src = '/api/repairs/' + r.id + '/photo?' + r.photo;`，后面带上文件名，换了照片浏览器才会重新去拿；上传的地址去掉 `?name=` 那一段。

`src/app.test.ts` 里，`import` 多加 `readdirSync` 和 `readFileSync`，“传一张照片，单子上就有了”换成这些：

```ts
const jpg = (last: number) => Buffer.from([0xff, 0xd8, 0xff, 0xe0, last]);
const send = (url: string, id: number, name: string, body: BodyInit) =>
  fetch(url + '/api/repairs/' + id + '/photo?name=' + encodeURIComponent(name), { method: 'POST', body });

test('两张同名的照片，各是各的', async (t) => {
  const { url } = await open(t);
  assert.equal((await send(url, 1, 'IMG_0001.jpg', jpg(1))).status, 201);
  assert.equal((await send(url, 2, 'IMG_0001.jpg', jpg(2))).status, 201);
  const back = await fetch(url + '/api/repairs/1/photo');
  assert.equal(back.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual(Buffer.from(await back.arrayBuffer()), jpg(1));
});

test('改了名字的网页，不收', async (t) => {
  const { url } = await open(t);
  assert.equal((await send(url, 1, 'cat.jpg', '<script></script>')).status, 415);
});

test('名字里带着 ../，也写不到别处去', async (t) => {
  const { folder, url } = await open(t);
  const file = join(folder, 'data/repairs.json');
  const count = JSON.parse(readFileSync(file, 'utf8')).length;
  await send(url, 1, '../../data/repairs.json', jpg(1));
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).length, count);
});

test('太大的不收，什么也没留下', async (t) => {
  const { folder, url } = await open(t);
  const big = Buffer.concat([jpg(1), Buffer.alloc(5 * 1024 * 1024)]);
  assert.equal((await send(url, 1, 'big.jpg', big)).status, 413);
  assert.deepEqual(readdirSync(join(folder, 'data/photos')), []);
});
```

改动说明：

```text
FIX-14 照片不再串，也只收照片

原因：文件名用的是客人手机起的，两个人都叫 IMG_0001.jpg，后传的盖掉了先传的。
改了：名字由服务器起；看开头的字节，只收 JPG 和 PNG；最多 5 MB；
放到 data/photos，由接口送出去，不再放在 public 里。旧照片搬过来了。
怎么试的：四个新测试，在旧代码上都是红的；网页上传了两张同名的照片，各是各的。
没做：谁能看哪张单子；HEIC；换照片以后，旧的那张还留在硬盘上。
李先生那张已经被盖掉了，要麻烦阿宁请他再传一次。
```

回小禾：“加时间确实就不串了，`accept` 我也留着。不过脚本可以不走网页，我照你说的试了，名字写成 `x/../../../data/repairs.json`，单子还是会被盖掉。测试‘名字里带着 ../，也写不到别处去’守着它，你换回去就看得到红。”

### 常见错误（只给 AI 看）

- 只治了“串”，给名字加个时间就关票，另外三样没有试。
- 看后缀或者 `Content-Type`，当成看过内容了。
- 收完、写进硬盘，再量大小。
- 代码改好了，`public/uploads` 里以前传的坏东西还开着。
- 在名字里把 `../` 删掉就算完，去猜对方还有哪些写法。名字干脆不用他的。
- 旧测试红了，就把代码改回去让它绿。

### 讲清楚

1. 用一分钟讲给老秦听：照片为什么会串，现在还有什么传不上来？
2. 英文试一句：How do you handle file uploads safely?

答案要点（只给 AI 看）：

1. 两部手机给照片起了一样的名字，后来的盖掉了先来的，现在名字由我们起；不是照片的和太大的，在门口就不收，客人看得到原因。不说“路径穿越”也讲得通。
2. I don't trust anything the client says about the file. I generate the name on the server, check the first bytes for the types I accept, and stop reading once it passes the size limit. I store files outside the public folder and serve them through my own route with a fixed content type. Then I write a test for each of those, and check who is allowed to see the file.

### 下一个主题

照片收好了，老秦报了价，客人要付钱。钱付没付，得等别人来告诉你。
