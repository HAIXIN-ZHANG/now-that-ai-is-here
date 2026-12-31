---
name: 付一次钱，只收一次
line: 他按了两下，收了两份钱。她要付十九块九，一直付不成。
need: 写过 Express 接口和一两个测试，会用 fetch，会开 Git 分支、提交
time: 约 60 分钟
out: 一个金额对、不重收、没付不算付的付款流程，和五个守着它的测试
where: repair-shop
checked: 2026-12-30
---
## 讲解

早点摊，早上七点半，队排到了马路牙子上。

“付了啊！”前面那位举起手机晃了一下，绿色的一大片，拎着豆浆就走。

老板没有看他的手机。老板在听挂在推车上的那个小音箱。音箱没出声。

“哎，师傅！”

### 听音箱，别看屏幕

那块绿的，也许是昨天的截图，也许真付了，只是还没到。不管哪一种，从他手机上都看不出来。钱到没到，只有收钱的那一头知道。

网站也有这块绿屏幕。客人在收款公司的页面上付完，浏览器会被送回你的网站，地址大概是 `/done?order=8`。看见有人打开这个地址，就当他付了，等于看见绿屏幕就让他走。这一行地址，谁都会打。

他回来了，只是一个信号，该去问一声了。你的服务器去问收款公司，刚才那一笔成了没有，多少钱。

### 价钱是老板报的

“老板，我这个多少钱？”

没有哪个摊子是反过来问的。可是网页常常这么写：把价钱显示出来，客人一按，网页再把价钱送回服务器，服务器照着这个数去收。中间这一段在客人的电脑上，他改成一分，你就收一分。

网页只要说是哪一单。多少钱，服务器自己翻本子。

### 一分一分地数

本子上也有一个坑。

```js
console.log(4.35 * 100);
console.log(Math.round(4.35 * 100));
```

打印出来：

```text
434.99999999999994
435
```

电脑记小数，有些数记不准，4.35 就是一个。四舍五入能救这一回，可是加几次、打个折，不知道哪一步又歪一点。干脆不记“元”，从头到尾只记整数的“分”，435，要给人看的时候，才除以一百。收款公司大多也这么要。

### 没反应，要不要再扫一次

最让人冒汗的是转圈。扫了，转圈，没反应。再扫一次？

有经验的老板会说：“别扫，我看看刚才那笔。”

刚才那笔可能没有送到，也可能送到了，只是回话丢在半路。从你这边看，两种一模一样，都是没反应。不敢再试，可能一分没收着；再试一次，可能收了两份。

办法是给这一笔先起个号，写在本子上，再去收。没反应，带着同一个号再去一次。那边翻一翻，这个号来过了，就把上次的结果再说一遍，不另收。这个号叫**幂等键**（idempotency key），名字难听，意思就是同一件事，说几遍都算一遍。

关键在“先写在本子上”。等收完再记，断的偏偏就是那一下。

号也不能一直用。他点了“不付了”，这一笔就结了，明天再来，是新的一笔，换新的号。

小音箱响了：“收款，八元。”

师傅已经走到路口了，回头比了个大拇指。

## 主题 · 付一次钱，只收一次

### 开始前问

1. 你做过或者用过的网站，付完钱以后，它怎么知道你付了？
2. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的。老秦报了价，客人在网上付。小禾上个礼拜接好了，收款公司是假的，跑在自己电脑上，**一分钱都不动，也不用注册什么**。今天的票：

```text
FIX-21  收钱有点乱

阿宁（前台）：
- 李先生的台灯 128 元，收款公司那边有两笔，他说他只按了两下
- 王阿姨的水壶 19.9 元，她说怎么按都付不了，请她打电话，她就打了一早上
- 老秦对账，有一张单子写着付了，钱没到

做完的样子：
- 一张单子只收一次，收的是报价上的数
- 没付成的，下次还能付
- 单子上写着付了，就是真的收到了
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-21.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-21';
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
  { id: 1, who: '小周', thing: '收音机', price: 60, checkout: null, paid: true },
  { id: 2, who: '李先生', thing: '台灯', price: 128, checkout: null, paid: false },
  { id: 3, who: '王阿姨', thing: '水壶', price: 19.9, checkout: null, paid: false },
], null, 2) + '\n');
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';

// price 是报价，单位元
export type Repair = { id: number; who: string; thing: string; price: number; checkout: string | null; paid: boolean };

export function openStore(file: string) {
  const all = (): Repair[] => JSON.parse(readFileSync(file, 'utf8'));
  return {
    all,
    find: (id: number) => all().find((r) => r.id === id),
    update(id: number, patch: Partial<Repair>) {
      const list = all().map((r) => (r.id === id ? { ...r, ...patch } : r));
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
    },
  };
}
`);
put('fake-pay/app.ts', `// 假的收款公司，只在自己电脑上跑，一分钱都不动。金额的单位是分
import express from 'express';

type Checkout = { id: string; amount: number; reference: string; back: string; status: 'open' | 'paid' | 'canceled'; url: string };

export function createFakePay(url: () => string) {
  const app = express();
  const checkouts: Checkout[] = [];
  const seen = new Map<string, { asked: string; checkout: Checkout }>();
  app.use(express.json());

  // 开一次收款。带着同一个 Idempotency-Key 再来，拿到的还是上次那一次
  app.post('/checkouts', (req, res) => {
    const { amount, reference, back } = req.body;
    if (!Number.isInteger(amount) || amount <= 0) return res.status(400).json({ error: 'amount 要是整数，单位分，收到的是 ' + amount });
    const key = req.get('Idempotency-Key');
    const asked = JSON.stringify(req.body);
    const before = key ? seen.get(key) : undefined;
    if (before && before.asked !== asked) return res.status(409).json({ error: '同一个 Idempotency-Key，内容不一样' });
    if (before) return res.json(before.checkout);
    const id = 'c' + (checkouts.length + 1);
    const checkout: Checkout = { id, amount, reference, back, status: 'open', url: url() + '/pay/' + id };
    checkouts.push(checkout);
    if (key) seen.set(key, { asked, checkout });
    res.status(201).json(checkout);
  });
  app.get('/checkouts', (req, res) => {
    res.json(checkouts);
  });
  app.get('/checkouts/:id', (req, res) => {
    const checkout = checkouts.find((c) => c.id === req.params.id);
    if (!checkout) return res.status(404).json({ error: '没有这次收款' });
    res.json(checkout);
  });

  // 客人看到的付款页
  app.get('/pay/:id', (req, res) => {
    const c = checkouts.find((one) => one.id === req.params.id);
    if (!c) return res.status(404).send('没有这次收款');
    const buttons = c.status === 'open' ? '<button name="to" value="paid">付款</button> <button name="to" value="canceled">不付了</button>' : '已经是 ' + c.status + ' 了';
    res.send('<meta charset="utf-8"><title>假的付款页</title><h1>' + (c.amount / 100).toFixed(2) + ' 元</h1><p>' + c.id + '</p><form method="post">' + buttons + '</form>');
  });
  app.post('/pay/:id', express.urlencoded(), (req, res) => {
    const c = checkouts.find((one) => one.id === req.params.id);
    if (!c) return res.status(404).send('没有这次收款');
    if (c.status === 'open') c.status = req.body.to === 'paid' ? 'paid' : 'canceled';
    res.redirect(303, c.back);
  });
  return app;
}
`);
put('fake-pay/server.ts', `import { createFakePay } from './app.ts';

const url = 'http://127.0.0.1:4200';
createFakePay(() => url).listen(4200, '127.0.0.1', () => console.log('假的收款公司开了，收过的钱在 ' + url + '/checkouts'));
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.', { self: url, pay: 'http://127.0.0.1:4200' }).listen(4000, '127.0.0.1', () => console.log('开了：' + url));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder 里要有 data；self 是自己的地址，pay 是收款公司的地址
export function createApp(folder: string, { self, pay }: { self: string; pay: string }) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs', (req, res) => {
    res.json(store.all());
  });

  // 开一次收款，回给网页一个付款的地址
  app.post('/api/repairs/:id/pay', async (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (!repair) return res.status(404).json({ error: '没有这张单子' });
    const asked = await fetch(pay + '/checkouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: req.body.price * 100, reference: 'repair-' + repair.id, back: self + '/paid/' + repair.id }),
    });
    const checkout = await asked.json();
    if (!asked.ok) {
      console.error('收款公司没收：' + checkout.error);
      return res.status(502).json({ error: '现在付不了，请打电话给我们' });
    }
    store.update(repair.id, { checkout: checkout.id });
    res.status(201).json({ url: checkout.url });
  });

  // 付完了会回到这里
  app.get('/paid/:id', (req, res) => {
    store.update(Number(req.params.id), { paid: true });
    res.redirect('/');
  });

  return app;
}
`);
put('src/app.test.ts', `import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createFakePay } from '../fake-pay/app.ts';
import { createApp } from './app.ts';

type T = { after(fn: () => void): void };

async function listen(t: T, app: (url: string) => RequestListener) {
  const server = createServer().listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  server.on('request', app(url));
  t.after(() => server.close());
  return url;
}

// 每个测试都有自己的网站、自己的假收款公司
async function open(t: T, repair = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  const one = { id: 1, who: '甲', thing: '伞', price: 25, checkout: null, paid: false, ...repair };
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([one]));
  const pay = await listen(t, (url) => createFakePay(() => url));
  const url = await listen(t, (self) => createApp(folder, { self, pay }));
  const read = async (address: string) => (await fetch(address)).json();
  return {
    url,
    click: (body = {}) => fetch(url + '/api/repairs/1/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    checkouts: () => read(pay + '/checkouts'),
    repair: async () => (await read(url + '/api/repairs'))[0],
    // 客人在付款页上按一下，再跟着回来
    choose: (id: string, to: string) => fetch(pay + '/pay/' + id, { method: 'POST', body: new URLSearchParams({ to }) }),
  };
}

test('按报价开一次收款', async (t) => {
  const shop = await open(t);
  assert.equal((await shop.click({ price: 25 })).status, 201);
  const [checkout] = await shop.checkouts();
  assert.equal(checkout.amount, 2500);
});

test('付了，单子上就是付了', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 25 });
  await shop.choose('c1', 'paid');
  assert.equal((await shop.repair()).paid, true);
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
  <p id="says" role="status"></p>
  <ul id="list"></ul>
  <script type="module">
    async function pay(r) {
      const res = await fetch('/api/repairs/' + r.id + '/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price: r.price }),
      });
      const { url, error } = await res.json();
      if (res.ok) location.href = url;
      else document.querySelector('#says').textContent = error;
    }

    const list = await (await fetch('/api/repairs')).json();
    document.querySelector('#list').replaceChildren(...list.map((r) => {
      const li = document.createElement('li');
      li.append(r.id + ' 号，' + r.who + '，' + r.thing + '，' + r.price + ' 元 ');
      if (r.paid) {
        li.append('付了');
      } else {
        const button = document.createElement('button');
        button.textContent = '付款';
        button.addEventListener('click', () => pay(r));
        li.append(button);
      }
      return li;
    }));
  </script>
</body>
</html>
`);
change('package.json', '"test":', '"pay": "node fake-pay/server.ts",\n    "test":');
commit('小禾', '2026-09-21', '单子上可以付款', '先接假的收款公司，付完回到 /paid 就算付了。');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-21.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-21`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，`npm install`，要联网，不花钱。`npm test` 应该 2 个全绿。

要开两个终端，都在 `repair-shop` 里。一个敲 `npm run pay`，开假的收款公司，地址是 `http://127.0.0.1:4200`，收过哪几笔，打开 `http://127.0.0.1:4200/checkouts` 就看得到，停掉再开就清空了。另一个敲 `npm start`，用浏览器打开打出来的地址，看得到三张单子，两张可以付款。

### 跳过小题

1. （第 1 步）网页送来的单子里写着“打一折”，服务器能不能照着算？
2. （第 2 步）按钮按过一次就变灰，还会不会收两次？
3. （第 2 步）为什么要先把编号存下来，再去开收款？

### 学完能做到

- 金额由服务器自己查，用整数的分来算。
- 用一个先存好的编号，让断了重来、按了两下都只算一次。
- 付没付去问收款公司，不看客人的浏览器从哪儿回来。

### 不讲

退款、发票、税、存银行卡号（交给收款公司，自己永远不碰）、客人付完就关掉网页怎么办（下一个主题）。

### 依据

[Stripe：同一个请求重发，只算一次](https://docs.stripe.com/api/idempotent_requests)、[Stripe：付款以后的事](https://docs.stripe.com/checkout/fulfillment)、[MDN：Number](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Number)、[Node.js：randomUUID](https://nodejs.org/api/crypto.html#cryptorandomuuidoptions)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把票上三件事都重现出来，再多试一件：让网页说台灯只要一分钱 | 四行：做了什么，看到了什么，是哪几行代码 |
| 2 | 开分支 `fix-21-pay-once`。改开收款的那一头：金额听报价的，单位用分；先存编号，再去开 | 连着按两下，`/checkouts` 里只有一笔；水壶付得了；新测试都先红过 |
| 3 | 改回来的那一头：付没付去问；不付了，下次能重新开 | 直接打开 `/paid/2`，单子不变；测试 5 个全绿 |
| 4 | 回小禾的评论，再写三行，说明还剩哪个洞 | 说得出按钮变灰管到哪儿；说得出客人付完就关掉网页会怎样 |

### 每步怎么带（只给 AI 看）

`make-fix-21.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。全程只用这个假的收款公司。他要是贴来真的密钥或者卡号，请他马上停，别复述，去真的后台换掉。

**第 1 步**
- 先讲：先别看代码，照票上说的一件一件做，边做边看 `/checkouts`。
- 必讲：
  - 两笔：台灯按“付款”，到了付款页，退回来，再按一次。`c1` 和 `c2` 都是 128 元，两页都付得掉。
  - 付不了：水壶按“付款”，网页说请打电话。看 `npm start` 的终端，收款公司说收到的是 `1989.9999999999998`。
  - 写着付了、钱没到：先 `git restore data`，直接打开 `http://127.0.0.1:4000/paid/2`，台灯变成付了，一分没收。
  - 一分钱：打开开发者工具，在 Console 里敲 `await fetch('/api/repairs/2/pay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"price":0.01}' })`，再看 `/checkouts`，金额是 1。
- 提示：① 金额从哪儿来，乘了什么？ ② `/paid` 那几行问过谁？ ③ 两次按下去，收款公司分得出是同一次吗？
- 过关前问：旧测试是绿的，为什么没拦住这四件事？
- 参考答案：测试里的价钱是整数，由测试自己老老实实送来，只按了一下，付了才回来。都是顺着走的那条路。

**第 2 步**
- 先讲：先写两个测试，看见红的。“收多少听报价的”，测试故意送 0.01；“连着按两下”，用 `Promise.all` 同时按。
- 必讲：`data/repairs.json` 和测试里的价钱都改成分，19.9 元是 1990，网页上显示时才除以 100。类型旁边写一句单位是什么，下一个人才不会再乘一次。
- 编号存在单子上，叫 `payKey`，有就用旧的，没有才起一个。顺序是先 `store.update`，再 `fetch`，带在 `Idempotency-Key` 里。已经付过的单子，直接回 409。
- 提示：① 网页还用不用送价钱？ ② 编号放在一个变量里，服务器重开以后呢？ ③ 把 `Idempotency-Key` 那一行拿掉，“连着按两下”应该变红，试一下，再放回来。
- 过关前问：两下几乎同时按，第二下来的时候，编号已经存好了吗？
- 参考答案：存好了。从查单子到存编号，中间没有 `await`，一口气做完才轮到下一个请求。要是服务器开了好几台，或者换成数据库，就得让数据库来保证，例如一条带条件的更新。

**第 3 步**
- 先讲：回来只是个信号。单子上存着 `checkout`，拿它去问。
- 必讲：状态是 `paid`，金额也对得上，才改成付了；是 `canceled`，把编号和 `checkout` 都清掉，下次才开得出新的一笔；还是 `open`，什么都不动。
- 必讲：问一句要等，等的时候单子会变。两个窗口都去问已经不付了的 `c1`，先回来的那个清掉了，客人又开了 `c2`，后回来的那个再清一次，`c2` 就丢了，下次按又是新的一笔。所以回话到了，先重新查一遍单子，还是刚才问的那笔、还没付，才改。查和改中间没有 `await`；换成数据库，就写成一条带条件的更新。开收款那一头也一样，回话来晚了，编号对得上才记。
- 提示：① 问的是哪个地址？ ② 不清编号，点了“不付了”以后再按付款，会拿到哪一页？ ③ 最后用浏览器走一遍：按付款，付款，回来，看见“付了”。
- 过关前问：客人还没付，老秦把报价从 128 改成 150，再按付款会怎样？
- 参考答案：编号一样，内容不一样，收款公司会拒绝，这是在保护你。改报价的时候要把编号一起清掉，旧的那一页也最好先取消。这次没做，写进说明里。

**第 4 步**
- 你扮小禾：“按钮按一下就变灰，不就按不了第二下了吗？编号这套有点绕。”
- 必讲：变灰该做，客人看得出已经按到了，这半句照做。可是刷新一下，按钮又亮了；两个标签页，各有一个按钮；还有，请求送到了、回话丢了，客人只看到出错，一定会再按。
- 剩下的洞：客人在付款页付完，没等回来就关掉了，没有人打开 `/paid`，单子一直写着没付。请他真的做一次：在付款页按付款，然后停掉 `npm start` 再按，看单子。
- 提示：① 先认对的那半。 ② 拿“连着按两下”那个测试给他看。 ③ 收款公司知道钱到了，有没有办法让它来告诉我们？
- 过关前问：下一步想接真的收款公司，先用什么试？
- 参考答案：用它的测试模式，拿它文档里公布的测试卡号，不用真的卡。要不要注册由他自己决定，这个练习用不着。密钥放环境变量，不进仓库，也不贴给 AI。

### 跳过小题的答案（只给 AI 看）

1. 不能，网页送来的谁都能改。打不打折，服务器自己查。
2. 会。刷新、两个标签页、断了重来，都绕得过去。
3. 断的可能正好是回话那一下。没先存，就不知道刚才那一笔是哪个号，只能另开一笔。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/store.ts` 的类型：

```ts
// price 是报价，单位分，都是整数。payKey 是这一次收款的编号，没付成才换新的
export type Repair = {
  id: number; who: string; thing: string; price: number;
  checkout: string | null; payKey?: string | null; paid: boolean;
};
```

`data/repairs.json` 里三个价钱是 6000、12800、1990。`src/app.ts` 从开收款到最后，上面多一行 `import { randomUUID } from 'node:crypto';`：

```ts
  // 开一次收款，回给网页一个付款的地址
  app.post('/api/repairs/:id/pay', async (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (!repair) return res.status(404).json({ error: '没有这张单子' });
    if (repair.paid) return res.status(409).json({ error: '这张单子已经付过了' });
    // 先把编号记下来，再去开。按两次、断了重来，带的都是这一个
    const payKey = repair.payKey ?? randomUUID();
    store.update(repair.id, { payKey });
    const asked = await fetch(pay + '/checkouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': payKey },
      body: JSON.stringify({ amount: repair.price, reference: 'repair-' + repair.id, back: self + '/paid/' + repair.id }),
    });
    const checkout = await asked.json();
    if (!asked.ok) {
      console.error('收款公司没收：' + checkout.error);
      return res.status(502).json({ error: '现在付不了，请打电话给我们' });
    }
    // 回话来晚了，单子可能已经换了编号，那就不记
    if (store.find(repair.id)?.payKey === payKey) store.update(repair.id, { checkout: checkout.id });
    res.status(201).json({ url: checkout.url });
  });

  // 客人回来了。付没付，去问收款公司
  app.get('/paid/:id', async (req, res) => {
    const repair = store.find(Number(req.params.id));
    if (repair?.checkout && !repair.paid) {
      const checkout = await (await fetch(pay + '/checkouts/' + repair.checkout)).json();
      // 等回话的时候，单子可能已经换了新的一笔。还是刚才问的那笔、还没付，才改
      const now = store.find(repair.id);
      if (now?.checkout === repair.checkout && !now.paid) {
        if (checkout.status === 'paid' && checkout.amount === now.price) store.update(repair.id, { paid: true });
        if (checkout.status === 'canceled') store.update(repair.id, { payKey: null, checkout: null });
      }
    }
    res.redirect('/');
  });

  return app;
}
```

`public/index.html`：`pay` 里只剩 `fetch('/api/repairs/' + r.id + '/pay', { method: 'POST' })`，显示价钱用 `(r.price / 100).toFixed(2)`。

`src/app.test.ts` 里，`open` 用的价钱改成 1990，两个旧测试换成五个：

```ts
test('收多少听报价的，不听网页的', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 0.01 });
  const [checkout] = await shop.checkouts();
  assert.equal(checkout.amount, 1990);
});

test('连着按两下，只开一次收款', async (t) => {
  const shop = await open(t);
  const [a, b] = await Promise.all([shop.click({ price: 19.9 }), shop.click({ price: 19.9 })]);
  assert.equal((await a.json()).url, (await b.json()).url);
  assert.equal((await shop.checkouts()).length, 1);
});

test('付了，单子上就是付了', async (t) => {
  const shop = await open(t);
  await shop.click();
  await shop.choose('c1', 'paid');
  assert.equal((await shop.repair()).paid, true);
  assert.equal((await shop.click()).status, 409);
});

test('没付钱，自己打开回来的地址，不算', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 25 });
  await fetch(shop.url + '/paid/1');
  assert.equal((await shop.repair()).paid, false);
});

test('这次不付了，下次能重新开', async (t) => {
  const shop = await open(t);
  await shop.click({ price: 25 });
  await shop.choose('c1', 'canceled');
  assert.equal((await shop.repair()).paid, false);
  await shop.click({ price: 25 });
  assert.deepEqual((await shop.checkouts()).map((c: { status: string }) => c.status), ['canceled', 'open']);
});
```

回小禾：“变灰我加上，客人看着踏实。编号也得留着：刷新一下按钮就又亮了，或者请求到了、回话丢了，他一定会再按。你把 `Idempotency-Key` 那行删掉跑一下测试，‘连着按两下’会红。还有一个洞这次没补：客人付完就关掉网页，我们不知道，另开一张票。”

### 常见错误（只给 AI 看）

- 只把 `* 100` 外面套一个 `Math.round`，价钱还是网页送来的。
- 编号在每次按的时候新起一个，等于没有。
- 收完才存编号。
- `/paid` 里只看有没有 `checkout`，没去问状态。
- 客人点了“不付了”，编号没清，再也付不了。
- 回话来晚了，不看单子换了没有就改，把新的一笔抹掉了。
- 把真的密钥写进代码，或者拿自己的卡去试。

### 讲清楚

1. 用一分钟讲给老秦听：为什么以前会收两次，现在怎么不会了？
2. 英文试一句：How do you make sure a customer isn't charged twice?

答案要点（只给 AI 看）：

1. 以前每按一下，都跟收款公司说“新的一笔”；现在每张单子先起一个号，再按也报同一个号，那边就知道是同一笔。价钱也只听老秦报的。不说“幂等”也讲得通。
2. I save an idempotency key for each payment attempt before I call the provider, and I send the same key on every retry, so the provider returns the first result instead of charging again. The amount comes from my database in cents, never from the browser. And I only mark an order as paid after checking with the provider, not because the customer landed on a success page.

### 下一个主题

客人付完，手机没电了。钱到了，单子上还写着没付。得有人来告诉你。
