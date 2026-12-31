---
name: Node.js 和浏览器里的 JavaScript 有什么不同
line: 同一个文件，浏览器里一人一份，服务器上大家合用一份。
need: 会写函数，用过 `import`，会开浏览器的两个窗口
time: 约 35 分钟
out: 一页两个按钮，看得出一个数到底记在哪
where: signup-api
checked: 2026-12-27
---
## 讲解

家里那台跑步机，你昨天调到几档，今天踩上去还是几档。

健身房的不一样。你踩上去，差点被甩到墙上。前一个人刚走，速度还停在 12。

### 语言一样，换了个屋子

浏览器里的 JavaScript 和 Node.js 里的，是同一种语言。`if`、数组、`async`，写法一个字不差。变的是待在哪间屋子里，手边有什么。

存成 `room.mjs`，看看 Node.js 这间：

```js
console.log('document：', typeof document);
console.log('process：', typeof process);
console.log('fetch：', typeof fetch);
```

打印出来：

```text
document： undefined
process： object
fetch： function
```

没有 `document`，因为这里没有页面，也没有人在看。把同样三行贴到浏览器的 Console 里，头两行多半会倒过来。

| | 浏览器 | Node.js |
|---|---|---|
| 只有这边有 | `document`、`localStorage` | `process`、`node:fs`、`node:http` |
| 能不能随便读电脑里的文件 | 不能，要人自己选给它 | 能，跟启动它的人权限一样大 |
| 两边都有 | `console`、`fetch`、`URL`、`setTimeout` | 同左 |

第二行多看一眼。网页是陌生人递来的代码，浏览器把它关在小屋里。Node.js 跑的是你自己请进门的代码，它不拦。

### 家里一台，健身房一台

最容易摔跤的不是缺了什么，是同一行代码，意思变了。

文件最上面写 `let speed = 4`。在网页里，每个打开页面的人都各自拿到一份，你调你的，我调我的。搬到服务器上，程序只有一个，所有人连的都是它。

存成 `treadmill.mjs`：

```js
import http from 'node:http';

let speed = 4;

const gym = http.createServer((req, res) => {
  if (req.url === '/faster') speed += 4;
  res.end(`${speed} 档`);
});
await new Promise((ok) => {
  gym.listen(0, '127.0.0.1', ok);
});

const url = `http://127.0.0.1:${gym.address().port}`;
async function step(who, path) {
  const reply = await fetch(url + path);
  console.log(who, await reply.text());
}

await step('小林', '/faster');
await step('小林', '/faster');
await step('阿May', '/');
gym.close();
```

打印出来：

```text
小林 8 档
小林 12 档
阿May 12 档
```

阿May 一个按钮都没碰，踩上去就是 12。

这一段里，服务器和来的人写在同一个文件，是为了跑起来省事，平常是两台电脑。`listen(0)` 是请电脑挑一个空着的门牌号，`127.0.0.1` 是只有这台电脑自己进得来。

这样的变量不是不能用。放一份大家都一样的东西，比如课程表，正合适。放只属于某一个人的东西，就轮到下一位像阿May 那样，一脚踩在别人的档上。

### 什么时候归零

网页刷新一下，从头来过，变量回到最开始那一行。

服务器上的呢？你在浏览器里刷新十次，它也不动。那什么能让它回到 4？练习里猜一次，再试。

### 你站在哪儿喊它

还有一样不同，是找文件。网页里写 `./cat.png`，是从当前网址算起。

Node.js 里写 `./cat.txt`，是从你敲命令时站的那个文件夹算起，不是从代码文件待的地方。站在别处喊它，同一行代码，就找到别的地方去了。

### 踩空的时候

| 报错或怪事 | 多半是 |
|---|---|
| `document is not defined` | 网页的代码，在服务器这边跑了。 |
| `process is not defined` | 反过来，服务器的代码进了网页。 |
| 一个人试都对，两个人一起用就串了 | 去文件最上面找 `let`，看看谁把自己的东西放在了公用的跑步机上。 |
| 换个文件夹运行，就说找不到文件 | 它在按你站的地方找。 |

## 主题 · Node.js 和浏览器里的 JavaScript 有什么不同

### 开始前问

1. 你在网页上点了一下，把数字加到 1。旁边的人打开同一个网页，看到的会是几？

### 起始代码

Node.js 和 Express 这一组共用一个文件夹 `signup-api`，每个主题在里面新建自己的文件，不改别的主题的。先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。

已经有 `signup-api` 的，进到里面接着用。没有的，到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module
```

终端说 `File exists`，是这里已经有一个 `signup-api`。后面的命令都没跑，里面的文件没动。用 `ls signup-api` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `signup-api` 都换掉。

这一组的代码都用 `import`，AI 或老教程给的是 `require`，请它换掉，两种不要混着用。

用 VS Code 打开这个文件夹，新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。`counter.js` 换了名字，`two-places.js` 里写着它的四处要一起换：服务器的 `import`、网页里的 `import`、`request.url` 后面的地址、`readFileSync` 读的文件。

`counter.js`，浏览器和服务器都用它：

```js
let count = 0;

export function add() {
  count += 1;
  return count;
}
```

`two-places.js`，一个小服务器，会送出一张网页。`page` 里那一长段是给浏览器的，看懂两个按钮各叫了谁就行：

```js
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { add } from './counter.js';

const page = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <title>两个地方</title>
  </head>
  <body>
    <p><button id="here">在浏览器里加一</button> <span id="here-count">0</span></p>
    <p><button id="there">请服务器加一</button> <span id="there-count">0</span></p>
    <script type="module">
      import { add } from '/counter.js';
      const show = (id, count) => { document.getElementById(id).textContent = count; };
      document.getElementById('here').onclick = () => show('here-count', add());
      document.getElementById('there').onclick = async () => {
        const response = await fetch('/add', { method: 'POST' });
        show('there-count', await response.text());
      };
    </script>
  </body>
</html>`;

const server = createServer((request, response) => {
  if (request.url === '/') {
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end(page);
  } else if (request.url === '/counter.js') {
    response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    response.end(readFileSync('counter.js'));
  } else if (request.url === '/add' && request.method === 'POST') {
    response.end(String(add()));
  } else {
    response.statusCode = 404;
    response.end();
  }
});

const port = process.env.PORT ?? 3000;
server.listen(port, '127.0.0.1', () => console.log('开了：http://localhost:' + port));
```

在 `signup-api` 里运行 `node two-places.js`，用浏览器打开它给的地址。

做过“Node.js 在前端项目里干什么”的，知道有些东西只有一边有，比如 `document` 和 `process`。这次看另一件事：两边都有的代码，过起日子来不一样。

### 跳过小题

1. （第 1 步）服务器文件最外面写的 `let`，两个人来访问，是两份还是一份？
2. （第 2 步）刷新网页，哪边的数会回到开头？重启服务器呢？
3. （第 3 步）Node.js 里读 `'counter.js'`，是从哪个文件夹找起？

### 学完能做到

- 说得出一个数是记在某个人的浏览器里，还是记在大家共用的服务器里。
- 决定一样东西该放哪边，并说出理由。

### 不讲

怎么写服务器（后面的主题讲）、数据库、Node.js 怎么同时接很多人（下一个主题）。

### 依据

[Node.js：和浏览器有什么不同](https://nodejs.org/learn/getting-started/differences-between-nodejs-and-the-browser)、[Node.js 24：模块里的 import.meta.url](https://nodejs.org/docs/latest-v24.x/api/esm.html#importmetaurl)、[Node.js 24：读文件时的路径](https://nodejs.org/docs/latest-v24.x/api/fs.html#file-paths)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 开两个浏览器窗口，都打开这个网页。先猜，再在每个窗口里把两个按钮各点一次 | 上面那行两边都是 1；下面那行一边是 1，一边是 2；说得出 `count` 一共有几份 |
| 2 | 先猜，再试：刷新第一个窗口，两个按钮各点一次；停掉服务器再运行，再点一次下面的 | 一张小表：刷新和重启，各让哪边的数从头开始 |
| 3 | 停掉服务器，敲 `cd ..`，再运行 `node signup-api/two-places.js`，打开网页；照报错改好 | 看到 `ENOENT`；改好以后，从哪个文件夹运行都打得开 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：两个按钮叫的是同一个 `add`，来自同一个文件。先写下四个数的猜测，再点。
- 必讲：浏览器每打开一次网页，就把 `counter.js` 拿回去，自己跑一份。服务器只有一个程序在跑，谁来都进同一个 `count`。
- 提示：① 上面那个按钮，点的时候有没有发请求？开着 Network 看。 ② 下面那个数，是谁算好再送回来的？ ③ 两个窗口找的是同一个服务器吗？
- 过关前问：有人在服务器文件最外面写了 `let currentUser`，用来记“现在是谁登录”。小林和小周同时用，会怎样？
- 参考答案：后来的盖掉前一个，小林可能看到小周的东西。属于某一个人的，不能放在大家共用的变量里。

**第 2 步**
- 先讲：两边都记在内存里，只是各自结束的时候不一样。
- 必讲：网页关掉或刷新，那一份就没了。服务器一直开着，它的那份能留很久，可一重启也没了。要真的留住，得写进文件或数据库。
- 提示：① 刷新以后，浏览器有没有重新跑一遍 `counter.js`？ ② 刷新的时候，服务器停过吗？ ③ 重启后看下面那个数从几开始。
- 过关前问：报名名单只放在服务器的变量里，平时好好的，哪天会出事？
- 参考答案：重启、更新代码、程序自己停掉的时候，名单就空了。

**第 3 步**
- 先讲：代码一个字没改，只是换了个地方敲命令。先看报错里说在找什么。
- 必讲：浏览器里的 `'/counter.js'` 是网址。Node.js 里给 `readFileSync` 的 `'counter.js'` 是电脑上的文件，从你敲命令的那个文件夹找起。`import './counter.js'` 不一样，它从写着这句话的文件旁边找，所以没出错。
- 没用过的，先给他看写法：`new URL('./photo.png', import.meta.url)`，意思是“这个文件旁边的 photo.png”，可以直接交给 `readFileSync`。
- 提示：① `ENOENT` 是没有这个文件。 ② 你现在在哪个文件夹？敲 `pwd`。 ③ 只要改 `readFileSync` 括号里的那一样。
- 过关前问：服务器能读电脑上的文件，浏览器里的代码为什么不能随便读？
- 参考答案：浏览器跑的是别人网站的代码，随便读就能翻你的电脑。服务器跑的是你自己放上去的，权力大，也就更要小心别人让它读什么。

### 跳过小题的答案（只给 AI 看）

1. 一份，大家合用。
2. 刷新，浏览器那边从头开始；重启，服务器那边从头开始。
3. 敲命令时所在的文件夹。

### 常见错误（只给 AI 看）

- 改了 `counter.js`，浏览器刷新就是新的，服务器却还是旧的。服务器要停掉再运行。
- 直接双击打开网页文件来试。这一页要由服务器送出来，用 `http://localhost:3000` 打开。
- 以为开两个窗口就是两个服务器。

### 讲清楚

1. 下面四样，各放哪边：正在打的字、还剩几位、网页滚到了哪、数据库的密码？说理由。
2. 英文试一句：Why is a global variable on the server risky for user data?

答案要点（只给 AI 看）：

1. 打的字和滚动位置，是一个人自己的，放浏览器。还剩几位大家要看同一个数，放服务器。密码也放服务器，送到浏览器就等于公开了。
2. One Node.js process serves everyone, so all requests share that variable. One user's data can overwrite or show up in another user's request.

### 下一个主题

事件循环：为什么一个慢计算会卡住所有人。
