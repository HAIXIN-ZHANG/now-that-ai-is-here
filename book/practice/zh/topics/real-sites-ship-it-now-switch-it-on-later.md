---
name: 代码先上去，晚点再打开：功能开关
line: 圣诞树的灯十一月就挂好了，没有人知道。
need: 会写函数和几个测试，会开 Git 分支、提交
time: 约 50 分钟
out: 一个客人还看不见的新功能，想给谁开就给谁开，用完也拆掉了
where: repair-shop
checked: 2026-12-31
---
## 讲解

商场中庭那棵树，灯其实十一月中就挂好了。

是半夜挂的，工人踩着梯子，一圈一圈绕上去，试亮了一次，又关了。后面两个礼拜，天天有人从树下走过，没有人知道那些线已经通到哪里。

十二月一号晚上六点，有人在后面的小房间里推了一下闸。

### 挂好和亮起来，是两件事

写代码的人常常把这两件事当成一件：写完了，合进去，发上网，客人就看见了。所以没到日子的东西，只好放在自己的分支上等。

等三个礼拜，别人的代码往前走了三个礼拜。合的那天，到处是冲突，一次进来几百行，坏了也不知道是哪一行。

功能开关就是后面那个闸。代码写一点合一点，跟着大家一起上去，外面包一层“开着没有”。没开，谁也看不见。到了那天，推一下。

### 先亮给自己人看

闸不只有开和关。面包店要在网上卖生日蛋糕，先只给店里的人看：

```js
const switches = { cakes: ['店里的人'] };
const isOn = (name, who) => switches[name] === 'on' || (switches[name]?.includes(who) ?? false);

console.log(isOn('cakes', '店里的人'), isOn('cakes', '客人'), isOn('caeks', '店里的人'));
```

打印出来：

```text
true false false
```

第三个是名字打错了。没有这个闸，就当它关着。拿不准的时候，宁可还是老样子，不要忽然亮出一个没做好的东西。

店里的人用了几天，没事，再开给一小部分客人，再开给所有人。只开给一部分的时候，同一个人每次来，答案要一样。早上看见蛋糕，下午又没了，他会以为自己眼花。所以按他的编号来算，不是每次扔骰子。

### 后门也要关

页面上不显示，不等于关了。按钮没有了，后面收单子的那个地址还在，谁照着样子交过来，它照收。

也不一定是有人使坏。王小姐早上打开的页面，那时候还开着，她去接了个电话，下午才按下去，中间闸已经拉了。所以页面看一次，收单子的地方也要看一次，不收，就好好告诉她为什么，不要一声不响把那一栏丢掉。

还有已经订了蛋糕的那几位。闸是拦新来的，不是把答应过的也抹掉。后厨的单子上，他们还得在。

### 闸放在哪里

放在环境变量里最省事，不过很多地方要重新启动、重新发一次，才算数。放在一个随时读得到的地方，文件、数据库，或者专门管开关的服务，推一下马上就变。出事的时候，这一下值钱：不用等谁把旧版本再发一遍，先关了，再慢慢查。

它管的是“开没开张”，不是“你有没有权限”。谁能看谁的单子，还是登录和权限的事。

### 一月还挂着

有的商场，到了二月，树还在那里，灯早就不亮了，也没有人敢拔那根线，不知道还连着什么。

开关也是。蛋糕卖了三个月，天天开着，代码里还到处写着“要是开着”。每一处都有两条路，每条都要有人试，新来的人还要猜，关掉会怎样。

所以装的那天，就写好哪天拆，谁来拆。大家都在用了，就把“要是”拿掉，旧的那条路一起删掉，闸也从墙上卸下来。

## 主题 · 代码先上去，晚点再打开：功能开关

### 开始前问

1. 有没有一条分支，因为“还不能给人看”，放了很久才合？
2. 你们现在要关掉一个有问题的功能，怎么关，要多久？
3. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的。今天的票：

```text
FIX-40  上门取件，先别让客人看到

小禾写好了：交单子的时候写上几点在家，老秦骑三轮车去拿。
可是三轮车还在修，说是礼拜一好，也可能礼拜三。

- 代码这次就合进去，不要再放在分支上了
- 礼拜一先给李先生一个人试，他住对面
- 三轮车哪天又坏了，老秦自己要关得掉，不用等我们发新版
- 大家都用上以后，把开关拆了
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-40.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-40';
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
data/switches.json
`);
put('README.md', `# repair-shop

半日修理铺的网站：客人交单子，老秦修，修好了来拿。

要 Node.js 22.18 以上。npm start，打开终端里打出来的地址，不用装包。

测试：npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.ts",
    "test": "node --test \\"src/*.test.ts\\""
  }
}
`);
put('src/shop.ts', `export type Order = { id: number; who: string; thing: string };
export type Ask = { method: string; path: string; who: string; form: URLSearchParams };
export type Reply = { status: number; html: string };

const safe = (text: string) => text.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

export function answer(ask: Ask, orders: Order[]): Reply {
  if (ask.path === '/' && ask.method === 'GET') {
    return { status: 200, html: '<h1>交单子</h1><p>' + safe(ask.who) + '，你好</p><form method="post" action="/orders?who=' + encodeURIComponent(ask.who) + '">' +
      '<p><label>要修什么 <input name="thing" required /></label></p>' +
      '<button>交</button></form>' };
  }
  if (ask.path === '/orders' && ask.method === 'POST') {
    const thing = ask.form.get('thing')?.trim();
    if (!thing) return { status: 400, html: '<p>要修什么，还没写</p>' };
    orders.push({ id: orders.length + 1, who: ask.who, thing });
    return { status: 201, html: '<p>收到了</p>' };
  }
  if (ask.path === '/list' && ask.method === 'GET') {
    return { status: 200, html: '<h1>老秦的单子</h1><ul>' + orders.map((o) =>
      '<li>' + safe(o.who + '，' + o.thing) + '</li>').join('') + '</ul>' };
  }
  return { status: 404, html: '<p>没有这一页</p>' };
}
`);
put('src/shop.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer, type Order } from './shop.ts';

const get = (path: string, who = '王阿姨') => ({ method: 'GET', path, who, form: new URLSearchParams() });
const post = (form: Record<string, string>, who = '王阿姨') => ({ method: 'POST', path: '/orders', who, form: new URLSearchParams(form) });

test('交一张单子，老秦看得到', () => {
  const orders: Order[] = [];
  assert.equal(answer(post({ thing: '水壶' }), orders).status, 201);
  assert.match(answer(get('/list'), orders).html, /王阿姨，水壶/);
});
`);
put('src/server.ts', `import http from 'node:http';
import { answer, type Order } from './shop.ts';

const orders: Order[] = [];

http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  let body = '';
  for await (const chunk of req) body += chunk;
  // 真的网站里，是谁要看登录，不能看网址。这里图方便
  const who = url.searchParams.get('who') ?? '客人';
  const reply = answer({ method: req.method ?? 'GET', path: url.pathname, who, form: new URLSearchParams(body) }, orders);
  res.writeHead(reply.status, { 'content-type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><meta charset="utf-8" /><title>半日修理铺</title>' + reply.html);
}).listen(4000, '127.0.0.1', () => console.log('开了：http://127.0.0.1:4000'));
`);
commit('小禾', '2026-11-23', '交单子，和老秦的单子');

change('src/shop.ts', 'thing: string };', 'thing: string; pickup: string | null };');
change('src/shop.ts', `required /></label></p>' +
`, `required /></label></p>' +
      '<p><label>上门取件，几点在家 <input name="pickup" /></label></p>' +
`);
change('src/shop.ts', `who: ask.who, thing });`, `who: ask.who, thing, pickup: ask.form.get('pickup')?.trim() || null });`);
change('src/shop.ts', `safe(o.who + '，' + o.thing)`, `safe(o.who + '，' + o.thing + (o.pickup ? '，上门 ' + o.pickup : ''))`);
change('src/shop.test.ts', `/王阿姨，水壶/);
});
`, `/王阿姨，水壶/);
});

test('写了几点在家，老秦看得到要上门', () => {
  const orders: Order[] = [];
  answer(post({ thing: '水壶', pickup: '下午三点' }), orders);
  assert.match(answer(get('/list'), orders).html, /水壶，上门 下午三点/);
});
`);
commit('小禾', '2026-12-14', '上门取件', '这条分支放了三个礼拜，今天合的时候又撞了两处。老秦的三轮车还没修好，先别让客人看到。');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-40.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-40`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，不用装包。`npm test` 应该 2 个全绿，`npm start`，打开 `http://127.0.0.1:4000`，看得到“上门取件，几点在家”那一栏，这就是现在不该给客人看到的。`http://127.0.0.1:4000/list` 是老秦的单子。网址后面加 `?who=李先生`，就当成李先生来了；真的网站里，是谁要看登录，不能看网址。

### 跳过小题

1. （第 1 步）开关的文件丢了，或者写坏了，该当作开着还是关着？
2. （第 2 步）页面上那一栏已经藏起来了，收单子的地方为什么还要再看一次？
3. （第 3 步）关掉以后，昨天约好的那张单子还要不要显示上门？
4. （第 4 步）大家都用上了，开关一直开着，留着有什么不好？

### 学完能做到

- 把没到日子的功能合进去，客人看不见。
- 只给几个人开，也能马上关，不用重新启动。
- 开和关两边都有测试，用完把开关拆干净。

### 不讲

按比例开给一部分人、两个版本比哪个好、现成的开关服务怎么接。

### 依据

[Feature Toggles](https://martinfowler.com/articles/feature-toggles.html)、[Trunk Based Development：功能开关](https://trunkbaseddevelopment.com/feature-flags/)、[OpenFeature：是什么](https://openfeature.dev/docs/reference/intro/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开分支 `fix-40-switch`。写 `src/switches.ts`：读 `data/switches.json`，说得出某个开关对某个人开没开 | 没有这个文件、写坏了、名字打错了，都算关着，网站不会停 |
| 2 | 在页面和收单子的两处都用上它 | 关着的时候，页面没有那一栏，硬交的也不收，并且说清楚；改了文件，刷新就变，不用重启 |
| 3 | 补测试：关着、开着、只给李先生、关掉以后旧单子还在。单独提交一次 | 测试 5 个全绿；能给老秦写一句，三轮车坏了怎么关 |
| 4 | 当作过了一个月，人人都在用：把开关拆掉；再回小禾的评论 | `git grep home-pickup` 什么也没有，测试全绿，上门取件人人看得到 |

### 每步怎么带（只给 AI 看）

`make-fix-40.mjs` 比较长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先想好关着是什么样。关着，就要跟没有这个功能的时候一模一样。
- 必讲：文件里写 `{ "home-pickup": ["李先生"] }` 是只给他，`"on"` 是都开，别的都算关。名字说的是哪个功能，不要叫 `new-feature`，过两个月谁也不知道哪个是新的。
- `data/switches.json` 不进 Git，每台机器自己有一份。没有 `data` 文件夹就建一个。
- 提示：① 分两个函数：一个只管读文件，一个只管回答开没开。 ② 读不出来的时候，写一行日志，再当成空的。 ③ 名单用 `includes` 看有没有他。
- 过关前问：有没有哪种开关，读不出来的时候该当作开着？
- 参考答案：有。平时一直开着，出事才临时关的那种，读不出来就关，等于自己把店关了。要一个一个想，默认是哪边，写在旁边。

**第 2 步**
- 先讲：`answer` 多收一个 `switches`，由 `server.ts` 每次请求读一遍再传进去。开头问一次，存成 `pickupOn`，后面都用它，同一次请求里不要问两回。
- 必讲：页面上藏起来；收单子的地方，填了时间又没开，回 409 和一句人话，单子不收。不能悄悄把时间丢掉，不然客人在家等了一下午。
- 试：服务器开着不动，改 `data/switches.json`，刷新。李先生看得到，不写名字的看不到。
- 试后门：先开着，打开页面，填好时间，不按；把开关关掉，再按。
- 提示：① 整个文件里，会让客人看到或用到上门取件的有几处？ ② 老秦的单子那一处，要不要管？ ③ 页面没变，看看终端里有没有那句日志，JSON 里多半少了引号或括号。
- 过关前问：每次请求都读一次文件，会不会太慢？
- 参考答案：这么小的网站没关系。人多了，隔几秒读一次，存在内存里；好几台机器的，要放在大家都读得到的地方，不能一台一个文件。

**第 3 步**
- 先讲：有开关，就有两种样子，两种都要试过。原来的两个测试，一个传关着的，一个传开着的。
- 必讲：测试里直接把开关写成一个对象传进去，不要去改真的文件，不然测试过不过，要看谁今天动过它。
- 给老秦的那句：把 `data/switches.json` 里 `"home-pickup"` 后面改成 `"off"`，存盘，刷新看一眼。已经约好的还在单子上，要自己打电话去说。
- 提示：① 关着的那个测试，看三样：没有那一栏、回 409、单子还是空的。 ② 王阿姨不在名单上，她该看到什么？ ③ 提交里只有开关的事，拆的时候才方便。
- 过关前问：有五个开关，要不要把每一种开关搭配都试一遍？
- 参考答案：不用，那是三十二种。试现在真的在用的，和下一次准备打开的，还有全关。互相有关系的几个，单独想。

**第 4 步**
- 先讲：先确认真的人人都开着，再拆。拆掉的是“要是”，留下的是开着的那条路。
- 必讲：第 3 步是单独一次提交，这里 `git revert` 那一次就回到没装开关的样子，正好是人人都有。真的项目里过了一个月，中间改过别的，多半得手动拆：先拿掉判断，再删关着的测试、`switches.ts`、文件里那一行。
- 你扮小禾，留一条：“写个环境变量，改了重启一下不就行了，何必每次读文件？”
- 必讲：对了一半。要是只有我们会动它，一个月动一次，环境变量更简单。这张票里，老秦要自己关，马上关，所以才放文件。
- 提示：① `git grep home-pickup` 数一数还有几处。 ② 拆完开网页，不写名字也该看得到。 ③ `data/switches.json` 不归 Git 管，要自己删。
- 过关前问：怎么保证一个月以后真的有人来拆？
- 参考答案：装的那天就开好拆的那张票，写上日子和名字；也可以在 README 里列一张开关的单子，每次开会看一眼。

### 跳过小题的答案（只给 AI 看）

1. 这一种当作关着，还是老样子，再写一行日志。
2. 页面可能是关掉以前打开的，也可能有人直接交过来。
3. 要。开关拦新的，不抹掉答应过的。
4. 每处都有两条路，都要试、都要看懂；哪天有人误关了，还会吓一跳。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`src/switches.ts`：

```ts
import { readFileSync } from 'node:fs';

// 'on' 是都开，名单是只给这几个人，别的都算关着
export type Switches = Record<string, unknown>;

export const isOn = (switches: Switches, name: string, who: string) => {
  const value = switches[name];
  return value === 'on' || (Array.isArray(value) && value.includes(who));
};

export function readSwitches(file = 'data/switches.json'): Switches {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) ?? {};
  } catch (error) {
    console.error('开关读不出来，当作都关着：' + (error as Error).message);
    return {};
  }
}
```

`src/shop.ts` 改四处：引进 `isOn` 和 `Switches`；`answer` 多一个参数；页面那一栏看 `pickupOn`；收单子的地方多一次判断。

```ts
export function answer(ask: Ask, orders: Order[], switches: Switches): Reply {
  const pickupOn = isOn(switches, 'home-pickup', ask.who);
```

```ts
    const pickup = ask.form.get('pickup')?.trim() || null;
    if (pickup && !pickupOn) return { status: 409, html: '<p>上门取件现在没有开，请拿到铺子里来。单子还没有交</p>' };
    orders.push({ id: orders.length + 1, who: ask.who, thing, pickup });
```

`src/server.ts` 里，调用 `answer` 的时候最后多传一个 `readSwitches()`。新加的三个测试：

```ts
test('关着的时候，页面上没有，硬交也不收', () => {
  const orders: Order[] = [];
  assert.doesNotMatch(answer(get('/'), orders, off).html, /上门/);
  assert.equal(answer(post({ thing: '水壶', pickup: '下午三点' }), orders, off).status, 409);
  assert.equal(orders.length, 0);
});

test('只给名单上的人', () => {
  const some = { 'home-pickup': ['李先生'] };
  assert.match(answer(get('/', '李先生'), [], some).html, /上门/);
  assert.doesNotMatch(answer(get('/', '王阿姨'), [], some).html, /上门/);
});

test('关掉以后，已经约好的还看得到', () => {
  const orders: Order[] = [];
  answer(post({ thing: '水壶', pickup: '下午三点' }), orders, on);
  assert.match(answer(get('/list'), orders, off).html, /上门 下午三点/);
});
```

回小禾：“我们自己用的话，环境变量就够了，我同意。这次是老秦要自己关，他不会重启，所以放在文件里，存盘就算数。大家都用上以后就拆，票我开好了，写着下个月十五号，我来。”

### 常见错误（只给 AI 看）

- 只藏了按钮，收单子的地方没有看。
- 关着的时候，把客人填的时间悄悄丢掉，还说“收到了”。
- 连老秦的单子也用开关挡住，已经约好的不见了。
- 拿开关当权限用，把管理员的页面放在一个开关后面。
- 开关叫 `test2`、`new`，没有写谁管、哪天拆。

### 讲清楚

1. 用一分钟讲给老秦听：为什么代码已经在网站上了，客人却看不到，坏了又怎么关？
2. 英文试一句：How would you release a risky feature?

答案要点（只给 AI 看）：

1. 灯已经挂好，闸没推。礼拜一先推给李先生一个人看，没事再给大家。三轮车坏了，把那个字改成 off，存盘就关了，约好的几家还在单子上，要打电话去说。
2. I merge it in small pieces behind a flag that's off by default. I turn it on for our own team first, then a small group, and watch the errors. If something's wrong, I switch it off without a deploy. Once everyone has it, I remove the flag.

### 下一个主题

九张票里，挑一张你做得最不顺的，隔两天再做一次，这次不看答案。
