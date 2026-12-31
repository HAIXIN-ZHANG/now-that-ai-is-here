---
name: GraphQL：一次拿齐，以及什么时候不用它
line: 整页是空的，开发者工具里写着 200。
need: 写过 Express 接口和一两个测试，会用 fetch，会开 Git 分支、提交
time: 约 60 分钟
out: 同一页的两种写法、七个新测试，和一句说得出口的选择
where: repair-shop
checked: 2026-12-30
---
## 讲解

室友下楼买东西，问你带点什么。

“牛奶。”

他回来了，牛奶放桌上。“还有鸡蛋。”他又下去一趟。“哦，酱油。”

跑到第四趟，他站在门口不进来了：“你能不能一次说完？”

### 老样子

住久了，不用说。你喊一声“老样子”，他就知道是牛奶、鸡蛋、酱油，一趟拎回来。

网页也常常这样，一页要三样东西，分三个地址去拿，拿完一样再拿下一样。最省事的办法，是给这一页专门开一个地址，就叫“老样子”，它要的，一次给齐。

毛病是人一多，老样子就多。你的，他的，女朋友来了又一种，墙上贴满了，每添一样都得改。

### 写张条子

那就换个规矩：不管谁，要什么，写张条子。牛奶要一盒，鸡蛋要六个，袋子不要。他照着条子买，条子上没有的，一样也不多拿。

这就是 GraphQL。店里先贴出一张单子，说有哪些东西、每样东西有哪几格，叫 **schema**。网页照着这张单子写条子，只写自己要的几格，一次送过去。

手机那页要三格，电脑那页要十格，各写各的，不用来找你开新地址。用的人多，要的又各不一样，这就很值。

### 他照着条子跑

条子是一张，他跑几趟，条子上看不出来。

```js
let trips = 0;
const buy = (things) => {
  trips += 1;
  return things.map((thing) => thing + '一份');
};
const list = ['牛奶', '鸡蛋', '酱油', '盐'];

for (const thing of list) buy([thing]);
console.log('一行跑一趟：', trips);

trips = 0;
buy(list);
console.log('攒齐了再去：', trips);
```

打印出来：

```text
一行跑一趟： 4
攒齐了再去： 1
```

你这边看着是一次请求，他那边可能把数据库跑了几十遍。得有人教他，同一刻要的，攒一攒，一起去。

### 条子什么都能写

有一天，条子上写着：“楼下邻居要的东西，也买一份；还有邻居的邻居要的；还有他们的邻居要的。”

一行字，他要跑到明年。

条子谁都能写，就得先看一眼再出门。套得太深的，不接。客人的电话在不在单子上，也要想好，贴出来了，就是谁都能要。

### 他说好了

最后一样最容易看漏。他回来，说：“好了。”袋子里有牛奶，有鸡蛋，没有酱油，底下压着一张小纸条，“酱油卖完了”。

你要是只听见“好了”，就开始炒菜，锅热了才发现。

GraphQL 常常也是这么回话，状态写着 200，拿到的放在 `data` 里，没拿到的写在 `errors` 里。袋子要打开看，纸条也要看。

后来室友搬走了，你一个人住。每天还是牛奶、鸡蛋、酱油。

你想了想，没有给自己写条子。

## 主题 · GraphQL：一次拿齐，以及什么时候不用它

### 开始前问

1. 你做过的网页，打开一次大概发几个请求？
2. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`repair-shop` 是半日修理铺的网站，铺子和人都是编的，电话也是。老秦的手机支在工作台上，开着一页，看今天有哪些东西要修。小禾上个礼拜把这一页改用了 GraphQL。今天的票：

```text
FIX-30  老秦那一页是空的

老秦：礼拜一早上打开，什么都没有。别人的我不管，台灯今天要交。

阿宁（前台）：礼拜一我把王阿姨的资料删了，她说不用留。跟这个有关系吗？

小禾：我看了，请求是 200，没有报错啊。

做完的样子：
- 少了一位客人的资料，别的单子照样看得到
- 单子多了，开一次这页，查数据库的次数不跟着多
- 说得出这一页，和以后别的页，要不要用 GraphQL
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-30.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-30';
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
  const email = { 小禾: 'he', 阿宁: 'ning' }[who] ?? 'practice';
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

change('package.json', '"express": "^5.3.0"', '"express": "^5.3.0",\n    "graphql": "^17.2.0"');
put('data/shop.json', JSON.stringify({
  customers: [
    { id: 1, name: '小周', phone: '0400 000 011' },
    { id: 2, name: '李先生', phone: '0400 000 012' },
    { id: 3, name: '王阿姨', phone: '0400 000 013' },
  ],
  repairs: [
    { id: 1, customerId: 1, thing: '收音机' },
    { id: 2, customerId: 2, thing: '台灯' },
    { id: 3, customerId: 3, thing: '水壶' },
    { id: 4, customerId: 1, thing: '闹钟' },
    { id: 5, customerId: 2, thing: '电风扇' },
    { id: 6, customerId: 1, thing: '雨伞' },
  ],
  updates: [
    { repairId: 1, text: '收到了' }, { repairId: 1, text: '修好了' }, { repairId: 2, text: '在等灯座' },
    { repairId: 3, text: '收到了' }, { repairId: 4, text: '换了电池' }, { repairId: 5, text: '收到了' }, { repairId: 6, text: '断了一根骨' },
  ],
}, null, 2) + '\n');
put('src/store.ts', `import { readFile } from 'node:fs/promises';

export type Customer = { id: number; name: string; phone: string };
export type Repair = { id: number; customerId: number; thing: string };
export type Update = { repairId: number; text: string };

// 扮一个数据库：每个函数去查一次，count 数一共查了几次。给几个编号，就照着顺序还几样
export function openStore(file: string) {
  const store = {
    count: 0,
    async read() {
      store.count += 1;
      return JSON.parse(await readFile(file, 'utf8')) as { customers: Customer[]; repairs: Repair[]; updates: Update[] };
    },
    repairs: async () => (await store.read()).repairs,
    async customers(ids: number[]) {
      const { customers } = await store.read();
      return ids.map((id) => customers.find((c) => c.id === id));
    },
    async repairsOf(customerIds: number[]) {
      const { repairs } = await store.read();
      return customerIds.map((id) => repairs.filter((r) => r.customerId === id));
    },
    async lastUpdates(repairIds: number[]) {
      const { updates } = await store.read();
      return repairIds.map((id) => updates.findLast((u) => u.repairId === id)?.text ?? null);
    },
  };
  return store;
}
export type Store = ReturnType<typeof openStore>;
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.').listen(4000, '127.0.0.1', () => console.log('开了：' + url));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder 里要有 data
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/shop.json'));

  // 每次回话，带上这一次查了几次数据库
  app.use((req, res, next) => {
    store.count = 0;
    const json = res.json.bind(res);
    res.json = (body) => {
      res.set('X-Reads', String(store.count));
      return json(body);
    };
    next();
  });
  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs', async (req, res) => {
    res.json(await store.repairs());
  });
  app.get('/api/customers/:id', async (req, res) => {
    const [customer] = await store.customers([Number(req.params.id)]);
    if (!customer) return res.status(404).json({ error: '没有这位客人' });
    res.json(customer);
  });
  app.get('/api/repairs/:id/last-update', async (req, res) => {
    const [text] = await store.lastUpdates([Number(req.params.id)]);
    res.json({ text });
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

// n 张单子，三位客人轮着来
async function open(t: { after(fn: () => void): void }, n = 3, customers = [1, 2, 3]) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  const ids = Array.from({ length: n }, (_, i) => i + 1);
  writeFileSync(join(folder, 'data/shop.json'), JSON.stringify({
    customers: customers.map((id) => ({ id, name: '客人' + id, phone: '0400 000 01' + id })),
    repairs: ids.map((id) => ({ id, customerId: ((id - 1) % 3) + 1, thing: '东西' + id })),
    updates: ids.map((id) => ({ repairId: id, text: '收到了' })),
  }));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  return {
    get: (path: string) => fetch(url + path),
    ask: (query: string) => fetch(url + '/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) }),
  };
}

test('列出单子', async (t) => {
  const shop = await open(t);
  assert.equal((await (await shop.get('/api/repairs')).json()).length, 3);
});
`);
put('public/index.html', `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>老秦的台子</title>
</head>
<body>
  <h1>台子上的</h1>
  <p id="says" role="status"></p>
  <ul id="list"></ul>
  <script type="module">
    const get = async (path) => (await fetch(path)).json();
    const repairs = await get('/api/repairs');
    const lines = await Promise.all(repairs.map(async (r) => {
      const customer = await get('/api/customers/' + r.customerId);
      const last = await get('/api/repairs/' + r.id + '/last-update');
      return r.thing + '，' + customer.name + '，' + last.text;
    }));
    document.querySelector('#list').replaceChildren(...lines.map((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      return li;
    }));
  </script>
</body>
</html>
`);
commit('小禾', '2026-10-13', '老秦手机上的那一页');

put('src/graphql.ts', `import { buildSchema, graphql } from 'graphql';
import type { Repair, Store } from './store.ts';

const schema = buildSchema(\`
  type Query {
    repairs: [Repair!]!
  }
  type Repair {
    id: Int!
    thing: String!
    lastUpdate: String
    customer: Customer!
  }
  type Customer {
    id: Int!
    name: String!
    phone: String!
    repairs: [Repair!]!
  }
\`);

export function answer(store: Store, query: string) {
  const repair = (r: Repair) => ({
    ...r,
    lastUpdate: async () => (await store.lastUpdates([r.id]))[0],
    customer: () => customer(r.customerId),
  });
  const customer = async (id: number) => {
    const [found] = await store.customers([id]);
    return found && { ...found, repairs: async () => (await store.repairsOf([id]))[0].map(repair) };
  };
  return graphql({ schema, source: query, rootValue: { repairs: async () => (await store.repairs()).map(repair) } });
}
`);
change('src/app.ts', "import { openStore }", "import { answer } from './graphql.ts';\nimport { openStore }");
change('src/app.ts', '  return app;', `  // 网页自己写要什么，一次拿齐
  app.post('/graphql', async (req, res) => {
    res.json(await answer(store, String(req.body.query)));
  });

  return app;`);
const page = readFileSync(at('public/index.html'), 'utf8');
const from = page.indexOf('    const get =');
const to = page.indexOf('    document.querySelector');
put('public/index.html', page.slice(0, from) + `    const query = '{ repairs { thing lastUpdate customer { name } } }';
    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    const { data } = await res.json();
    const lines = data.repairs.map((r) => r.thing + '，' + r.customer.name + '，' + r.lastUpdate);
` + page.slice(to));
change('src/app.test.ts', /$/, `
test('一次拿齐单子、客人和最近一句', async (t) => {
  const shop = await open(t);
  const { data } = await (await shop.ask('{ repairs { thing lastUpdate customer { name } } }')).json();
  assert.deepEqual(data.repairs[0], { thing: '东西1', lastUpdate: '收到了', customer: { name: '客人1' } });
});
`);
put('scripts/ask.mjs', `// 问一次 /graphql，说说回了什么：npm run ask 或者 npm run ask deep
const deep = (n) => (n ? 'customer { repairs { thing ' + deep(n - 1) + ' } }' : '');
const query = process.argv[2] === 'deep' ? '{ repairs { thing ' + deep(8) + ' } }' : '{ repairs { thing lastUpdate customer { name } } }';
const began = Date.now();
const res = await fetch('http://127.0.0.1:4000/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query }),
});
const text = await res.text();
console.log('问的话 ' + query.length + ' 个字');
console.log(res.status + '，回来 ' + text.length + ' 个字，查了 ' + res.headers.get('X-Reads') + ' 次，' + (Date.now() - began) + ' 毫秒');
console.log(text.slice(0, 200));
`);
change('package.json', '"test":', '"ask": "node scripts/ask.mjs",\n    "test":');
commit('小禾', '2026-10-15', '老秦那页改用 GraphQL', '原来开一次要发 13 个请求，现在一个就够。以后哪页要什么，自己写。');

const shop = JSON.parse(readFileSync(at('data/shop.json'), 'utf8'));
shop.customers = shop.customers.filter((c) => c.name !== '王阿姨');
put('data/shop.json', JSON.stringify(shop, null, 2) + '\n');
commit('阿宁', '2026-10-19', '王阿姨说不用留她的资料了，删掉');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-30.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-30`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，`npm install`，要联网，不花钱，这次多一个包，叫 `graphql`。`npm test` 应该 2 个全绿。`npm start` 开着，用浏览器打开打出来的地址，是空的，跟老秦看到的一样。

另开一个终端，也在 `repair-shop` 里：

```text
npm run ask         照老秦那页的问法问一次，说说回了多少字、查了几次数据库
npm run ask deep    换一个套得很深的问法
```

### 跳过小题

1. （第 1 步）状态是 200，为什么页面是空的？
2. （第 3 步）网页只发了一个请求，数据库为什么查了十三次？
3. （第 4 步）只有一页要用的时候，GraphQL 省下了什么？

### 学完能做到

- 给一页开一个专门的接口，一次给齐。
- 看得懂 GraphQL 的回话，补上三样它不替你管的：查太多次、问得太深、只拿到一半。
- 说得出什么时候用它划算，什么时候一个接口就够。

### 不讲

改数据（mutation）、订阅、Apollo 和 Relay 这些现成的客户端、按人限制哪几格能看（看“谁能改这条数据”）、把好几个后端拼成一个。

### 依据

[GraphQL：执行，和拿到一半的结果](https://graphql.org/learn/response/)、[GraphQL：能不能是空的](https://graphql.org/learn/schema/#non-null)、[GraphQL：安全](https://graphql.org/learn/security/)、[GraphQL：性能和 N+1](https://graphql.org/learn/performance/)、[GraphQL.js](https://www.graphql-js.org/docs/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开开发者工具，看 Network 和 Console，再跑 `npm run ask`，读一遍回话。从提交记录里看这一页以前是怎么拿的 | 说得出空的原因是哪一个字符，查了几次，以前发几个请求 |
| 2 | 开分支 `fix-30-bench`：加一个 `GET /api/bench`，这一页要的一次给齐，网页改用它。测试先红 | 六张单子都在，水壶写着找不到客人；只查 3 次；测试 5 个全绿 |
| 3 | 从 `fix-30` 另开分支 `fix-30-graphql`，把 GraphQL 那条路补好：能是空的，攒着一起查，太深的不接 | `npm run ask` 查 3 次；`npm run ask deep` 回 400，查 0 次；测试 6 个全绿 |
| 4 | 两条分支比一比，给这张票选一条，再给“以后别的页”定一条线；回小禾的评论 | 三行理由，用的是票上的话和自己量到的数 |

### 每步怎么带（只给 AI 看）

`make-fix-30.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。

**第 1 步**
- 先讲：先把回话整段读完，别只看状态。
- 必讲：回话里 `data` 是 `null`，`errors` 写着 `Cannot return null for non-nullable field Repair.customer`。单子上写的是 `customer: Customer!`，叹号的意思是“保证有”。水壶的客人删掉了，保证不了，这一格就往上顶，它外面的单子、整张名单也都写着叹号，一路顶到最上面，全没了。
- 网页拿到 `data` 是 `null`，还去取里面的 `repairs`，就停在那里，Console 里有红字。
- 次数：13 次，名单一次，六张单子的客人各一次，最近一句各一次。以前是网页发 13 个请求，现在这 13 次搬到了服务器里面。
- 提示：① `errors` 里的 `path` 说的是第几张？从 0 数起。 ② `git log -p -- public/index.html` 看以前的写法。 ③ `X-Reads` 是这个练习自己加的，真的项目里看数据库的日志。
- 过关前问：小禾说搬到 GraphQL 以后“一个就够”，他说得对吗？
- 参考答案：网上来回确实少了，手机网不好的时候差别很大。数据库那头一次也没少。

**第 2 步**
- 先讲：先不碰 GraphQL。这一页要四样：编号、东西、客人的名字、最近一句。
- 必讲：先拿名单，再拿着一串编号，客人问一次，最近一句问一次，一共 3 次，三十张单子也是 3 次。`store` 里的函数本来就收得下一串编号。
- 没有客人的，`who` 给 `null`，网页写“找不到客人”。只给名字，不给电话，这一页用不着。
- 提示：① 还回来的顺序和编号的顺序一样。 ② 测试里放三十张单子，看 `X-Reads`。 ③ 测试里只留两位客人，看第三张。
- 做完请他停一下，读一遍票：前两条已经做完了。
- 过关前问：下个月阿宁那页要多一格电话，怎么办？
- 参考答案：给她那页另开一个，或者在这个上面加。一两页都不费事，页数多了、每页要的都不一样，才会烦。

**第 3 步**
- 先讲：三件事分开做，每件先有一个红的测试。
- 能是空的：`customer: Customer`，去掉叹号。网页看 `errors`，有就说一声；`customer` 是空的，写“找不到客人”。这一处改完，水壶那张就回来了。
- 攒着一起查：每一张单子各自去要客人，拦不住，但是可以先不走，等这一刻大家都说完了，拿着一串编号去一次。这种东西通常用现成的 DataLoader，这里自己写二十来行，看清楚它在做什么。每次请求用一个新的，不然会把旧的资料，或者别人的，留给下一个人。
- 太深的不接：先只改叹号，跑一次 `npm run ask deep`，270 个字，回来七十多万个字，查了两万多次。单子有客人，客人又有单子，可以一直套下去。在 `validate` 里加一条自己的规矩，超过四层就不去查。
- 提示：① `graphql()` 一步做完，要插进去，就得分成 `parse`、`validate`、`execute` 三步。 ② 有人把话拆成几段片段来问，也要数进去，测试里有一个。 ③ 问的话本身不对，回 400；问得对、只拿到一半，回 200，带着 `errors`。
- 过关前问：限了四层，是不是就安全了？
- 参考答案：没有。不往深里问，可以往宽里问，同一样东西换个名字要两百遍，照样只有四层。只给自己家网页用的，更稳的办法是只认事先登记过的那几句问法；开给外面的，还要算每句话有多贵、限次数。能读出整张 schema 的工具，问得也很深，会被这条规矩挡住。

**第 4 步**
- 先讲：两条都修好了老秦那一页。`git diff fix-30-bench fix-30-graphql --stat`，再数数各要看懂几样新东西。
- 这张票，多半会选 `/api/bench`：一页，一个人用，要的东西固定，十来行。选 GraphQL 也行，理由要说得出“谁会用不一样的问法”。
- 给以后画的线，说得具体，例如：等到有三四页，或者手机应用和网页一起用，每家要的格都不一样，再把它请回来。
- 你扮小禾：“都留着 GraphQL 吧，以后哪页要什么自己写，后端再也不用改了。”
- 必讲：对了一半。已经在单子上的格，换个问法，后端确实不用动，这是它最大的好处。可是要一样单子上没有的，照样得加；谁能看哪一格，还是后端的事，现在谁都问得到客人的电话；这次补的三样，也全在后端。
- 提示：① 请他真的问一句 `{ repairs { customer { name phone } } }`，看看拿到了什么。 ② 先认对的那半。 ③ 用 13、3 和两万多这几个数说话。
- 过关前问：选了 `/api/bench`，`/graphql` 那个地址怎么办？
- 参考答案：没有人用了就拿掉，放着就是一个没人看管、谁都能问的门。拿掉以前，先看日志确认真的没有人用。

### 跳过小题的答案（只给 AI 看）

1. 200 只说这次问话处理完了。东西没拿到，写在 `errors` 里，网页没有看。
2. 每张单子各自去要客人和最近一句，六张就是十二次，加上名单一次。
3. 几乎没有省下什么，一个专门的接口也是一次拿齐，还少学一样东西。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。分支 `fix-30-bench`，`src/app.ts` 里加上：

```ts
  // 老秦台子上那一页要的，一次给齐
  app.get('/api/bench', async (req, res) => {
    const repairs = await store.repairs();
    const customers = await store.customers(repairs.map((r) => r.customerId));
    const last = await store.lastUpdates(repairs.map((r) => r.id));
    res.json(repairs.map((r, i) => ({ id: r.id, thing: r.thing, who: customers[i]?.name ?? null, last: last[i] })));
  });
```

`public/index.html` 改用它：

```js
const list = await (await fetch('/api/bench')).json();
const lines = list.map((r) => r.thing + '，' + (r.who ?? '找不到客人') + '，' + r.last);
```

测试加这三个：

```ts
test('台子上的，一次给齐', async (t) => {
  const shop = await open(t);
  const list = await (await shop.get('/api/bench')).json();
  assert.deepEqual(list[0], { id: 1, thing: '东西1', who: '客人1', last: '收到了' });
});

test('客人的资料删了，单子还在', async (t) => {
  const shop = await open(t, 3, [1, 2]);
  const list = await (await shop.get('/api/bench')).json();
  assert.deepEqual(list.map((r: { who: string | null }) => r.who), ['客人1', '客人2', null]);
});

test('单子多了，查的次数不跟着多', async (t) => {
  const shop = await open(t, 30);
  assert.equal((await shop.get('/api/bench')).headers.get('X-Reads'), '3');
});
```

分支 `fix-30-graphql`，`src/batch.ts`：

```ts
// 同一刻来要的编号攒在一起，去查一次。一次请求用一个新的，别留到下一次
export function batch<T>(load: (ids: number[]) => Promise<T[]>) {
  const known = new Map<number, Promise<T>>();
  let ids: number[] = [];
  let trip: Promise<T[]> | null = null;

  const go = async () => {
    await new Promise((ready) => setImmediate(ready));
    const asked = ids;
    ids = [];
    trip = null;
    return load(asked);
  };

  return (id: number) => {
    const before = known.get(id);
    if (before) return before;
    const at = ids.push(id) - 1;
    trip ??= go();
    const one = trip.then((list) => list[at]);
    known.set(id, one);
    return one;
  };
}
```

`src/depth.ts`：

```ts
import { type FragmentDefinitionNode, GraphQLError, Kind, type SelectionSetNode, type ValidationRule } from 'graphql';

// 一层套一层，最多几层。拆成片段（fragment）来问的，也照样数进去
export const maxDepth = (limit: number): ValidationRule => (context) => {
  const depth = (set: SelectionSetNode | undefined, inside: string[]): number => {
    if (!set) return 0;
    return Math.max(...set.selections.map((one) => {
      if (one.kind === Kind.FIELD) return 1 + depth(one.selectionSet, inside);
      if (one.kind === Kind.INLINE_FRAGMENT) return depth(one.selectionSet, inside);
      const name = one.name.value;
      const found: FragmentDefinitionNode | null | undefined = context.getFragment(name);
      return inside.includes(name) ? 0 : depth(found?.selectionSet, [...inside, name]);
    }));
  };
  return {
    OperationDefinition(node) {
      if (depth(node.selectionSet, []) > limit) context.reportError(new GraphQLError('问得太深了，最多 ' + limit + ' 层', { nodes: node }));
    },
  };
};
```

`src/graphql.ts`，schema 里只把 `customer: Customer!` 的叹号去掉，其他换成：

```ts
import { buildSchema, type DocumentNode, execute, GraphQLError, parse, specifiedRules, validate } from 'graphql';
import { batch } from './batch.ts';
import { maxDepth } from './depth.ts';
import type { Repair, Store } from './store.ts';

// schema 在这里

// ok 是 false，就是问的话本身有毛病，还没有去查
export async function answer(store: Store, query: string) {
  let document: DocumentNode;
  try {
    document = parse(query);
  } catch (error) {
    return { ok: false, body: { errors: [error as GraphQLError] } };
  }
  const errors = validate(schema, document, [...specifiedRules, maxDepth(4)]);
  if (errors.length) return { ok: false, body: { errors } };

  const customers = batch(store.customers);
  const lastUpdates = batch(store.lastUpdates);
  const repairsOf = batch(store.repairsOf);
  const repair = (r: Repair) => ({ ...r, lastUpdate: () => lastUpdates(r.id), customer: () => customer(r.customerId) });
  const customer = async (id: number) => {
    const found = await customers(id);
    return found && { ...found, repairs: async () => (await repairsOf(id)).map(repair) };
  };
  const rootValue = { repairs: async () => (await store.repairs()).map(repair) };
  return { ok: true, body: await execute({ schema, document, rootValue }) };
}
```

`src/app.ts` 里 `/graphql` 那一段：

```ts
  // 网页自己写要什么，一次拿齐
  app.post('/graphql', async (req, res) => {
    const { ok, body } = await answer(store, String(req.body?.query ?? ''));
    res.status(ok ? 200 : 400).json(body);
  });
```

`public/index.html`，`fetch` 不变，后面换成：

```js
const { data, errors } = await res.json();
if (errors) document.querySelector('#says').textContent = '有些没拿到，请刷新一次';
const lines = (data?.repairs ?? []).map((r) => r.thing + '，' + (r.customer?.name ?? '找不到客人') + '，' + r.lastUpdate);
```

测试加这四个：

```ts
const bench = '{ repairs { thing lastUpdate customer { name } } }';

test('客人的资料删了，单子还在', async (t) => {
  const shop = await open(t, 3, [1, 2]);
  const { data } = await (await shop.ask(bench)).json();
  assert.deepEqual(data?.repairs.map((r: { customer: { name: string } | null }) => r.customer?.name), ['客人1', '客人2', undefined]);
});

test('单子多了，查的次数不跟着多', async (t) => {
  const shop = await open(t, 30);
  assert.equal((await shop.ask(bench)).headers.get('X-Reads'), '3');
});

test('问得太深的，不去查，直接说不行', async (t) => {
  const shop = await open(t);
  const deep = (n: number): string => (n ? 'customer { repairs { thing ' + deep(n - 1) + ' } }' : '');
  const res = await shop.ask('{ repairs { ' + deep(4) + ' } }');
  assert.equal(res.status, 400);
  assert.equal(res.headers.get('X-Reads'), '0');
});

test('把话拆成几段来问，也数得出有多深', async (t) => {
  const shop = await open(t);
  const res = await shop.ask('{ repairs { ...A } } fragment A on Repair { customer { repairs { ...B } } } fragment B on Repair { customer { repairs { thing } } }');
  assert.equal(res.status, 400);
});
```

回小禾：“换个问法不用动后端，这半句我同意，等手机应用也要用的时候，我们就靠它。不过这一页只有老秦在看，要的也固定，`/api/bench` 十来行，查 3 次。GraphQL 那条我也补好了，放在分支上：原来查 13 次，还有一种问法，270 个字能让它查两万多次。客人的电话现在谁都问得到，请它回来以前，先定好谁能看哪一格。”

### 常见错误（只给 AI 看）

- 看见 200，就去别的地方找原因。
- 把王阿姨的资料加回去，页面好了，就关票。
- 每一格都去掉叹号，网页到处要问是不是空的。该保证的还是要保证。
- 攒编号的那个东西做成全站一个，资料改了还拿到旧的。
- 数深度的时候忘了片段。
- 理由写成“GraphQL 比较新”或者“大公司在用”。

### 讲清楚

1. 用一分钟讲给老秦听：为什么少了一位客人，整页都空了，现在怎么不会了？
2. 英文试一句：When would you choose GraphQL over REST, and what would you watch out for?

答案要点（只给 AI 看）：

1. 我们跟程序保证过每张单子都有客人，少了一位，它就连别的也不给了；现在说好了可以没有，没有的那张写着找不到客人，别的照样看。不说“非空”也讲得通。
2. I'd choose GraphQL when several clients need different shapes of the same data and I don't want a new endpoint for each one. For one page with fixed needs, I'd write one endpoint instead. With GraphQL I'd watch for N+1 queries and batch them, limit how deep or expensive a query can be, check permissions on each field, and always read the errors, because a response can be 200 and still be partly missing.

### 下一个主题

前台阿宁的那块看板，上面写着三台没修，左边写着两台，右边写着四台。
