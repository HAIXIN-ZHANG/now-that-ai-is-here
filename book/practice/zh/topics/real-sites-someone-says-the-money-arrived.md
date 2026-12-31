---
name: 有人来说“钱到了”，先别急着信
line: 钱收了一笔，收据发了三张。
need: 写过 Express 接口和一两个测试，知道环境变量，会开 Git 分支、提交
time: 约 60 分钟
out: 一个验得出真假、来几遍都不怕、先回话再干活的通知接口，和七个新测试
where: repair-shop
checked: 2026-12-30
---
## 讲解

妈妈发来一条：“到家把肉拿出来化上。”

你正在开冰箱，没有回。

过了两分钟，又来一条：“到家把肉拿出来化上。”又过了五分钟，还是这一句。

三条都是真的，肉只有一块。

### 先回一个“好”

她为什么发三遍？因为没有回音。她不知道你是没看见，还是已经在拿了。

要是你第一条就回个“好”，再慢慢去翻冰箱，后面两条就不会来。反过来，等肉拿出来、泡上水、擦干手再回，她早就急了。

别的公司的程序来通知你的程序，也是这样。通常等不了几秒，没等到回话，就当没送到，过一会儿再送。所以收到以后，先写在本子上，回一句“好”，再去做那些慢的事。

写在本子上这一步不能省。先回了“好”，转头忘了，那就真的没有人再提醒你了。

### 三条只算一条

就算每次都马上回，也还会有重的。你那句“好”，可能丢在电梯里。

每条通知都带着一个编号，做过的编号记下来，再来就不做了。偶尔也有编号不一样、说的还是同一件事的，那就看它说的是哪一块肉。

别指望对方只送一遍。这种事，两头都没有错，也会发生。

### 真的是妈妈吗

“妈妈换号了，先转五千过来。”

这一条你就不会照做，因为谁都能写这么一句。通知的地址也一样，它开在外面，谁都送得进来，写着“钱到了”的一段话，自己不能证明自己。

两边先约一个暗号。暗号不能写在信里，写了，看过一次信的人就都知道了。办法是拿暗号和信的内容一起算，算出一串字，附在后面。你手上也有暗号，照着算一遍，对得上，就是她。这串字叫**签名**，算法的名字是 HMAC。

内容要用原样的。拆开、整理好、再抄一遍，意思没变，算出来就不是它了：

```js
import { createHmac } from 'node:crypto';

const seal = (text) => createHmac('sha256', '小胖墩').update(text).digest('hex').slice(0, 8);

console.log(seal('{"肉":1}'));
console.log(seal('{ "肉": 1 }'));
```

打印出来：

```text
5a3fd6d1
cb31f2e9
```

### 昨天的那一条

还有一种更滑头。他不会算，可是抄得到。昨天那条真的，原封不动，今天再送一遍，签名当然是对的。

所以签名里连时间一起算，太早的不收。留几分钟，两边的钟总有点快慢。时间改不了，改了，签名就对不上。

晚上妈妈进门，打开厨房的灯，水池里泡着一块肉。

“怎么没回我？”

“第一条就回了，”你说，“你没看见。”

## 主题 · 有人来说“钱到了”，先别急着信

### 开始前问

1. 你接过别家公司发来的通知吗？你怎么知道是它发的？
2. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的。客人在收款公司的页面上付钱，付成了，收款公司会送一个通知到我们的 `POST /hooks/pay`，这种做法叫 **webhook**。接口是小禾写的。收款公司是假的，在自己电脑上，不用注册什么，一分钱都不动。今天的票：

```text
FIX-24  付了钱以后乱七八糟

阿宁（前台）：
- 李先生付了一次，收到三张收据，问是不是扣了三回
- 王阿姨付了，单子上一直写着没付
- 老秦说，这个地址谁都知道，会不会有人自己来说“我付了”？

做完的样子：
- 付一次，收据一张
- 钱到了，单子上就写着付了，收据发不发得出去是另一回事
- 不是收款公司来的，不理
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-24.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-24';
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

put('.env.example', '# 和收款公司约好的暗号，用来验签名。真的那个不要写在这里\nHOOK_SECRET=lianxi-yong-de-anhao\n');
put('data/repairs.json', JSON.stringify([
  { id: 1, who: '小周', thing: '收音机', price: 6000, phone: '分机 11', checkout: 'c1', paid: false },
  { id: 2, who: '李先生', thing: '台灯', price: 12800, phone: '分机 12', checkout: 'c2', paid: false },
  { id: 3, who: '王阿姨', thing: '水壶', price: 1990, phone: null, checkout: 'c3', paid: false },
], null, 2) + '\n');
put('src/store.ts', `import { existsSync, readFileSync, writeFileSync } from 'node:fs';

// price 的单位是分
export type Repair = { id: number; who: string; thing: string; price: number; phone: string | null; checkout: string; paid: boolean };

// 一个文件存一张名单
export function openList<T>(file: string) {
  const all = (): T[] => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []);
  return {
    all,
    save(list: T[]) {
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
    },
  };
}
`);
put('src/receipt.ts', `import { appendFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import type { Repair } from './store.ts';

// 发收据。短信公司很慢，要三秒；这里只写进 data/receipts.log，不会真的发
export async function sendReceipt(repair: Repair, file: string, seconds = 3) {
  await wait(seconds * 1000);
  if (!repair.phone) throw new Error(repair.id + ' 号没有留电话，收据发不出去');
  appendFileSync(file, repair.phone + ' 收到 ' + (repair.price / 100).toFixed(2) + ' 元，' + repair.thing + '\\n');
}
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.', { secret: process.env.HOOK_SECRET ?? '' }).listen(4000, '127.0.0.1', () => console.log('开了：' + url));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { sendReceipt } from './receipt.ts';
import { openList, type Repair } from './store.ts';

// folder 里要有 data；secret 是和收款公司约好的暗号；seconds 是发一张收据要几秒
export function createApp(folder: string, { secret, seconds }: { secret: string; seconds?: number }) {
  const app = express();
  const repairs = openList<Repair>(join(folder, 'data/repairs.json'));
  const receipts = join(folder, 'data/receipts.log');

  app.use(express.json());

  app.get('/api/repairs', (req, res) => {
    res.json(repairs.all());
  });

  // 收款公司来告诉我们，哪一笔付了。secret 还没用上
  app.post('/hooks/pay', async (req, res) => {
    const event = req.body;
    if (event.type === 'checkout.paid') {
      const repair = repairs.all().find((r) => r.checkout === event.data.checkout);
      if (!repair) return res.status(404).json({ error: '没有这一笔' });
      await sendReceipt(repair, receipts, seconds);
      repairs.save(repairs.all().map((r) => (r.id === repair.id ? { ...r, paid: true } : r)));
    }
    res.json({ received: true });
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
import { setTimeout as wait } from 'node:timers/promises';
import { sign } from '../fake-pay/sign.ts';
import { createApp } from './app.ts';

const secret = 'ceshi-yong-de-anhao';
const now = () => Math.floor(Date.now() / 1000);

async function open(t: { after(fn: () => void): void }, { seconds = 0, phone = '分机 9' as string | null } = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  const one = { id: 1, who: '甲', thing: '伞', price: 1990, phone, checkout: 'c9', paid: false };
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([one]));
  const server = createApp(folder, { secret, seconds }).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  const log = join(folder, 'data/receipts.log');
  return {
    // 送一个通知。header 不写，就按规矩签好
    tell: (body: string, header = sign(body, secret, now())) =>
      fetch(url + '/hooks/pay', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Pay-Signature': header }, body }),
    paid: async () => (await (await fetch(url + '/api/repairs')).json())[0].paid,
    receipts: () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\\n').length : 0),
  };
}

const paidEvent = (id: string) => JSON.stringify({ id, type: 'checkout.paid', data: { checkout: 'c9' } });

test('通知来了，单子就是付了，收据发一张', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.tell(paidEvent('e1'))).status, 200);
  await wait(50);
  assert.equal(await shop.paid(), true);
  assert.equal(shop.receipts(), 1);
});
`);
put('fake-pay/sign.ts', `import { createHmac } from 'node:crypto';

// 写法照着 Stripe 公开的文档：时间、一个点、原样的内容，合在一起算 HMAC-SHA256
export const sign = (body: string, secret: string, t: number) =>
  't=' + t + ',v1=' + createHmac('sha256', secret).update(t + '.' + body).digest('hex');
`);
put('fake-pay/tell.ts', `// 扮收款公司来通知：npm run tell c2 正常送。后面再加一个字：
//   repeat 同一个通知送两遍    forged 不知道暗号的人冒充    old 十分钟以前签好的
import { setTimeout as wait } from 'node:timers/promises';
import { sign } from './sign.ts';

const [checkout, how] = process.argv.slice(2);
const event = { id: 'e' + Date.now(), type: 'checkout.paid', data: { checkout, note: '客人已付款' } };
// 这家公司写 JSON 喜欢带空格，中文写成 \\u 开头的样子，都合规矩
const body = JSON.stringify(event, null, 1).replace(/[^\\x00-\\x7f]/g, (c) => '\\\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

// 等两秒没有回话，或者回的不是 2 开头，就再送，最多三次
async function deliver() {
  for (let n = 1; n <= 3; n++) {
    const t = Math.floor(Date.now() / 1000) - (how === 'old' ? 600 : 0);
    const header = sign(body, how === 'forged' ? 'wo-cai-de' : process.env.HOOK_SECRET ?? '', t);
    const answer = await fetch('http://127.0.0.1:4000/hooks/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Pay-Signature': header },
      body,
      signal: AbortSignal.timeout(2000),
    }).then((res) => res.status, () => '两秒没有回话');
    console.log(event.id + ' 第 ' + n + ' 次：' + answer);
    if (typeof answer === 'number' && answer < 300) return;
    await wait(1000);
  }
}

await deliver();
if (how === 'repeat') await deliver();
`);
change('package.json', '"start": "node src/server.ts",', '"start": "node --env-file=.env src/server.ts",\n    "tell": "node --env-file=.env fake-pay/tell.ts",');
change('README.md', '再 npm start', '再 cp .env.example .env，再 npm start');
commit('小禾', '2026-09-28', '收款公司付了会来通知', '收到了就发收据，再把单子改成付了。暗号他们给了，还没用。');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-24.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-24`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，`npm install`，要联网，不花钱。敲 `cp .env.example .env`，已经有 `.env` 的，把 `.env.example` 里 `HOOK_SECRET` 那行加进去。`npm test` 应该 1 个全绿，`npm start` 开着，单子在 `http://127.0.0.1:4000/api/repairs`。

另开一个终端，也在 `repair-shop` 里，由你来扮收款公司。单子的收款编号是 `c1`、`c2`、`c3`：

```text
npm run tell c2            正常通知一次，两秒没有回话就再送，最多三次
npm run tell c2 repeat     同一个通知送两遍
npm run tell c1 forged     不知道暗号的人冒充
npm run tell c1 old        十分钟以前签好的
```

收据不会真的发出去，只写在 `data/receipts.log` 里，发一张要三秒。

### 跳过小题

1. （第 1 步）收款公司为什么把同一个通知送了三遍？
2. （第 2 步）已经用 `express.json()` 读成对象了，为什么还要原样的内容？
3. （第 3 步）回话以前，至少要做完哪一件事？

### 学完能做到

- 用约好的暗号，验出通知是谁发的、有没有被改过、是不是旧的。
- 先存下来，马上回话，再做慢的事，中途停了也接得上。
- 同一件事来几遍，结果都一样。

### 不讲

接真的收款公司、几台服务器一起收通知、专门的队列软件（看“慢的事放后台：排队、领取和重来”）、退款。

### 依据

签名的写法照着 [Stripe：Webhooks](https://docs.stripe.com/webhooks)，五分钟也是它官方库的默认值。另看 [Express：express.raw](https://expressjs.com/en/5x/api.html#express.raw)、[Node.js：createHmac](https://nodejs.org/api/crypto.html#cryptocreatehmacalgorithm-key-options)、[Node.js：timingSafeEqual](https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 扮收款公司，把 `c2`、`c3` 各通知一次，再用 `forged` 冒充一次 `c1`。看终端、单子和收据 | 说得出三张收据、一直没付、冒充成功，各是哪几行造成的 |
| 2 | 开分支 `fix-24-hook`。写 `src/signature.ts`，用原样的内容验签名和时间；不对的回 400 | 冒充的、十分钟前的、多一个空格的，都不收；真的还收；测试先红过 |
| 3 | 收到先存进 `data/events.json`，马上回话，再一件一件做；同一笔只做一次；先改单子，再发收据 | `npm run tell c2 repeat` 两次都是 200，收据一张；王阿姨那张写着付了；8 个测试全绿 |
| 4 | 发收据那三秒里，把服务器停掉，再开；最后回小禾的评论 | 收据还是发出去了；说得出它会不会多发一张；评论分得清哪半句对 |

### 每步怎么带（只给 AI 看）

`make-fix-24.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。暗号只用 `.env` 里练习的那个，别让他贴真的。

**第 1 步**
- 先讲：先只看，不改。每送一次，看三处：送的那头回了什么，`/api/repairs`，`data/receipts.log`。
- 必讲：
  - `c2`：发收据要三秒，对方只等两秒，所以又送，一共三次，每次都发了一张。
  - `c3`：王阿姨没留电话，发收据出错，改单子那一行排在后面，根本没走到。
  - `c1 forged`：代码没有看签名，谁说付了都算。
- 提示：① 两秒和三秒，谁先到？ ② `await sendReceipt` 出错以后，下一行还跑不跑？ ③ `secret` 在哪里用到了？
- 看完把 `data/receipts.log` 删掉，`git restore data`。
- 过关前问：把发收据改快一点，是不是就好了？
- 参考答案：今天好了，短信公司哪天慢一次，又是三张。快慢不归你管，得让来几遍都不怕。

**第 2 步**
- 先讲：`Pay-Signature` 长这样：`t=时间,v1=一串字`。把时间、一个点、原样的内容接起来，用暗号算 HMAC-SHA256，和 `v1` 比。
- 必讲：
  - 这个接口用 `express.raw({ type: 'application/json' })`，而且要放在 `app.use(express.json())` 前面，不然内容已经被拆开了。收款公司送来的 JSON 带空格，中文写成 `\u` 开头，拆开再 `JSON.stringify`，就不是原样了。
  - 比的时候用 `timingSafeEqual`，它要求两边一样长，先比长度。
  - 时间差超过五分钟的不收。`v1` 可能不止一个，换暗号的那几天，新旧两个会一起来，对上一个就行；不认得的跳过。
- 提示：① `req.body` 现在是什么？ ② 签名对不对，和时间旧不旧，是两件事，各写一个测试。 ③ 故意把 `express.json()` 挪到前面，看看哪些测试红，再挪回来。
- 没有内容的请求也试一次，应该是 400，不是 500。
- 过关前问：重送的那一次，时间会不会太旧？
- 参考答案：Stripe 每次重送都会重新签，时间是新的。换一家要去看它的文档。

**第 3 步**
- 先讲：回话以前只做一件事，存下来。存好了，通知就丢不了，后面慢慢做。收据发没发出去，是另一回事。
- 必讲：
  - 顺序：验签名，存，回 200，再做。
  - 重复分两种：编号一样；编号不一样，可是种类和收款编号都一样。Stripe 的文档两种都提到了。
  - 做的时候，先把单子改成付了，再发收据。收据发不出去，写一行日志，请阿宁去问电话。
  - 有一笔付了，可是找不到是哪张单子的，不能当作做完就算了。在 `events.json` 里给它做个记号，再写一行日志，请人去查。
  - 一次只做一件，不然三个请求一起来，又会各发一张。
- 提示：① “做完了”记在哪里？ ② 三个一样的通知同时到，第二个来的时候，第一个存好了吗？ ③ 测试怎么知道是先回的话？把发收据的时间调成半秒，回话以后马上去数收据。
- 过关前问：为什么存在文件里，不放在一个数组里？
- 参考答案：服务器一停，数组就没了，而你已经回过“好”了，对方不会再送。

**第 4 步**
- 做法：`npm run tell c1`，看到 200 以后，三秒之内停掉服务器，再 `npm start`，等三秒，看 `data/receipts.log`。开的时候要记得把没做完的接着做。
- 必讲：要是正好停在“收据发出去了、还没划掉”的那一下，重开以后会多发一张。这里做得到的是，存下来的通知一件都不丢，停在半路的收据会补发，偶尔多一张。发的时候就报错的，像王阿姨那张，只有日志里一行，要人去补。真的不能多的事，要请对方也认一个编号，像付款那次一样。
- 你扮小禾：“不用记什么编号吧，进来先看单子，已经付了就直接回，一行就够。”
- 必讲：他对了一半。编号换了、说的还是同一笔，光记编号拦不住，看单子就拦得住。可是三个通知挤在一起来，第一个还没改完单子，后面两个看见的都是没付。
- 请他在第一步的旧代码里试：在 `await sendReceipt` 前面加一行，付了就直接回，再 `npm run tell c2`，还是会多。
- 提示：① 先认对的那半，说出你在哪里用上了它。 ② 收据发到一半停了，重开以后看单子是“付了”，收据还发不发？ ③ 告诉他是哪个测试。
- 过关前问：一直没有通知来，单子写着没付，怎么办？
- 参考答案：通知也会丢，或者暗号换错了。再加一个定时去问的，把开了很久还没付的单子问一遍。通知图快，去问图稳。

### 跳过小题的答案（只给 AI 看）

1. 两秒没有等到回话，它当没送到。
2. 签名是照原样的每一个字节算的，拆开再拼，空格和写法可能变了。
3. 把通知存到停了也还在的地方。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/signature.ts`：

```ts
import { createHmac, timingSafeEqual } from 'node:crypto';

const tolerance = 5 * 60; // 秒，照 Stripe 官方库默认的五分钟

// header 长这样：t=时间,v1=签名。v1 可能不止一个，不认得的跳过
export function signed(body: Buffer, header: string, secret: string, now = Date.now() / 1000) {
  const parts = header.split(',').map((part) => part.split('='));
  const t = parts.find(([name]) => name === 't')?.[1];
  if (!t || !secret) return false;
  const want = createHmac('sha256', secret).update(t + '.').update(body).digest();
  const right = parts.some(([name, value]) => {
    const given = Buffer.from(name === 'v1' ? value ?? '' : '', 'hex');
    return given.length === want.length && timingSafeEqual(given, want);
  });
  return right && Math.abs(now - Number(t)) <= tolerance;
}
```

`src/app.ts`：

```ts
import express from 'express';
import { join } from 'node:path';
import { sendReceipt } from './receipt.ts';
import { signed } from './signature.ts';
import { openList, type Repair } from './store.ts';

type Event = { id: string; type: string; data: { checkout: string }; done?: boolean; unmatched?: boolean }; // unmatched 是收了钱、对不上单子的，留着待查

// folder 里要有 data；secret 是和收款公司约好的暗号；seconds 是发一张收据要几秒
export function createApp(folder: string, { secret, seconds }: { secret: string; seconds?: number }) {
  const app = express();
  const repairs = openList<Repair>(join(folder, 'data/repairs.json'));
  const events = openList<Event>(join(folder, 'data/events.json'));
  const receipts = join(folder, 'data/receipts.log');

  // 一件一件做，做完一件划掉一件
  let busy = false;
  async function work() {
    if (busy) return;
    busy = true;
    for (let event; (event = events.all().find((e) => !e.done)); ) {
      const { id, type, data } = event;
      const repair = repairs.all().find((r) => r.checkout === data.checkout);
      if (type === 'checkout.paid' && repair) {
        repairs.save(repairs.all().map((r) => (r.id === repair.id ? { ...r, paid: true } : r)));
        await sendReceipt(repair, receipts, seconds).catch((error) => console.error('收据没发出去：' + error.message));
      }
      const unmatched = type === 'checkout.paid' && !repair;
      if (unmatched) console.error('收了钱，对不上单子，请人查：' + data.checkout);
      events.save(events.all().map((e) => (e.id === id ? { ...e, done: true, unmatched } : e)));
    }
    busy = false;
  }

  // 收款公司来告诉我们，哪一笔付了。这里要原样的内容，所以放在 express.json() 前面
  app.post('/hooks/pay', express.raw({ type: 'application/json' }), (req, res) => {
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!signed(body, req.get('Pay-Signature') ?? '', secret)) return res.status(400).json({ error: '签名不对' });
    const event: Event = JSON.parse(body.toString());
    const list = events.all();
    // 同一个编号，或者换了编号、说的还是同一笔，都只记一次
    const known = list.some((e) => e.id === event.id || (e.type === event.type && e.data.checkout === event.data.checkout));
    if (!known) events.save([...list, event]);
    res.json({ received: true });
    work();
  });

  app.use(express.json());

  app.get('/api/repairs', (req, res) => {
    res.json(repairs.all());
  });

  work(); // 上次停下来的时候，可能还有没做完的
  return app;
}
```

`src/app.test.ts` 最后多出来的：

```ts
test('不知道暗号的人冒充，不收', async (t) => {
  const shop = await open(t);
  const body = paidEvent('e1');
  assert.equal((await shop.tell(body, sign(body, 'wo-cai-de', now()))).status, 400);
  assert.equal(await shop.paid(), false);
});

test('十分钟以前签好的，不收', async (t) => {
  const shop = await open(t);
  const body = paidEvent('e1');
  assert.equal((await shop.tell(body, sign(body, secret, now() - 600))).status, 400);
});

test('验的是原样的内容，多一个空格也不行', async (t) => {
  const shop = await open(t);
  const body = paidEvent('e1').replace(',', ', ');
  assert.equal((await shop.tell(paidEvent('e1'), sign(body, secret, now()))).status, 400);
  assert.equal((await shop.tell(body)).status, 200);
});

test('同一个通知来三遍，收据还是一张', async (t) => {
  const shop = await open(t, { seconds: 0.1 });
  await Promise.all([1, 2, 3].map(() => shop.tell(paidEvent('e1'))));
  await wait(400);
  assert.equal(shop.receipts(), 1);
});

test('编号换了，说的还是同一笔，收据也是一张', async (t) => {
  const shop = await open(t);
  await shop.tell(paidEvent('e1'));
  await shop.tell(paidEvent('e2'));
  await wait(50);
  assert.equal(shop.receipts(), 1);
});

test('先回话，再慢慢发收据', async (t) => {
  const shop = await open(t, { seconds: 0.5 });
  await shop.tell(paidEvent('e1'));
  assert.equal(shop.receipts(), 0);
  await wait(800);
  assert.equal(shop.receipts(), 1);
});

test('没留电话，发不出收据，钱也要记上', async (t) => {
  const shop = await open(t, { phone: null });
  assert.equal((await shop.tell(paidEvent('e1'))).status, 200);
  await wait(50);
  assert.equal(await shop.paid(), true);
});
```

回小禾：“看单子这半句有用，编号换了、说的还是同一笔的，我就是这么拦的。只看单子还不够：我照着在旧代码上试了，通知挤在一起来的时候，李先生还是收到不止一张。测试‘同一个通知来三遍’守着它。”

### 常见错误（只给 AI 看）

- 把通知的地址起得很怪，以为别人猜不到就行。
- `express.json()` 在前面，再用 `JSON.stringify(req.body)` 去验。
- 签名对了就收，没有看时间。
- 先回话，再存。
- 收据发不出去，就回 500，让对方一直送。
- 把暗号打进日志，或者贴给 AI。

### 讲清楚

1. 用一分钟讲给阿宁听：李先生为什么收到三张收据，现在怎么不会了？
2. 英文试一句：How would you build an endpoint that receives webhooks?

答案要点（只给 AI 看）：

1. 收款公司没等到回话，就又说了两遍，我们每听一遍就发一张；现在先答应一声、记在本子上，再慢慢发，同一笔只发一张。不说“幂等”也讲得通。
2. I verify the signature over the raw body with a shared secret, and reject old timestamps. Then I save the event, reply 200 right away, and do the slow work afterwards. Because the same event can arrive more than once, I store event ids and make the processing safe to repeat. I also run a check for payments that never sent an event.

### 下一个主题

单子上写着付了，可是李先生的网页还开着昨天那个样子。他刷新了一下，又刷新了一下。
