---
name: 事件循环：为什么一个慢计算会卡住所有人
line: 老师在导报表，全班都打不开报名页。
need: 会用 `async` 和 `await`，会开两个终端
time: 约 40 分钟
out: 一个边算报表、边照常回答的小服务器
where: signup-api
checked: 2026-12-27
---
## 讲解

周日，你一个人在厨房。汤坐在火上，要炖一个钟头。

门铃响了，你擦擦手去开门。汤自己炖着，不用你站在那儿。

换一件事。你在剥一大盆小龙虾，两手都是油。门铃响了，你听见了，去不了。

### 等着，和忙着，是两回事

Node.js 跑你的代码，也只有一双手。它却能同时招呼很多人，靠的是大半时间都在炖汤：等数据库回话，等文件读完，等别的网站。等的时候，手是空的。

存成 `soup.mjs`：

```js
setTimeout(() => console.log('门铃响，去开门'), 100);

console.log('汤坐上火');
await new Promise((ok) => setTimeout(ok, 300));
console.log('汤好了');
```

打印出来：

```text
汤坐上火
门铃响，去开门
汤好了
```

门铃插在了中间。碰到 `await`，它就把这件事放在炉子上，回头看看还有什么可做的。

再来剥虾，存成 `prawns.mjs`。`while` 那一行，是让它 300 毫秒里一刻不停地算：

```js
const start = Date.now();
setTimeout(() => {
  const late = Date.now() - start >= 300;
  console.log('门铃响，去开门', late ? '（晚了）' : '');
}, 100);

console.log('开始剥虾');
while (Date.now() - start < 300);
console.log('虾剥完了');
```

打印出来：

```text
开始剥虾
虾剥完了
门铃响，去开门 （晚了）
```

门铃说好 100 毫秒响，两只手没空，只好拖到虾剥完。

### 抬头看一眼

它干活的样子是这样的：手上这一段做完，抬头看看，有谁到时间了，谁的回话来了，挑一件接着做，做完再抬头。这么转着圈看，叫事件循环（event loop）。

它有个脾气，手上这一段没做完，绝不抬头。没有谁能拍拍它的肩膀，让它先停一停。

所以 `setTimeout` 里写的 100，是“最早 100 毫秒以后”，不是“准在那一刻”。

### 门口排着一百个人

在自己电脑上写着玩，剥 300 毫秒的虾，你感觉不到。

放到服务器上，那 300 毫秒里，门口所有人都站着。来问营业时间的，只要答一句话的，也得等虾剥完。一个人点了一份慢的，大家一起慢。

更怪的是，去看那些慢的地址，代码一点毛病没有。慢的不是它们，是它们前面那盆虾。

| 看着差不多，其实 | 手是空的 | 手是占着的 |
|---|---|---|
| 查数据库 | 等它回话的时候 | |
| 读文件 | `await readFile(…)` | `readFileSync(…)` |
| 算几十万行的报表 | | 从头到尾 |
| `JSON.parse` 一个几十 MB 的东西 | | 从头到尾 |

### 虾总得有人剥

真有这么一盆，办法大概三种：

- **剥一会儿，抬个头。** 切成小堆，每堆之间让它去看看门口。总的不会快，可别人不用一直等。
- **请个人来。** 开一个工作线程（worker thread），他在旁边剥，你继续开门。
- **根本不在这时候剥。** 报表半夜算好，白天只管端出来。

有个办法很多人第一个想到：给剥虾的函数前面写上 `async`。它看着像在炖汤了，那手空出来了没有？别猜，练习里量一量。

### 先弄清是哪一种

| 看到的 | 先想 |
|---|---|
| 只有一个地址慢，别的照样快 | 多半在等，汤炖得久。去看它在等谁。 |
| 一个地址一跑，全都慢 | 手被占了。找那段一直在算的。 |
| 名字带 `Sync` 的函数，写在处理请求的地方 | 会占着手。启动的时候用一次没关系，那会儿门还没开。 |

## 主题 · 事件循环：为什么一个慢计算会卡住所有人

### 开始前问

1. 一家店只有一个店员。一个人在等外卖送来，另一个人要店员当场抄一百页，哪一种会让后面的人排队？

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

用 VS Code 打开这个文件夹，新建 `slow.js`。已经有同名的，先看是不是要留的，要留就换个名字：

```js
import { createServer } from 'node:http';

// 假装在算一份很大的报表：5 秒里一直在忙
function makeReport() {
  const end = Date.now() + 5000;
  while (Date.now() < end) {
    // 一直算
  }
  return '报表好了';
}

const server = createServer(async (request, response) => {
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (request.url === '/report') {
    response.end(makeReport() + '\n');
  } else if (request.url === '/health') {
    response.end('还活着\n');
  } else {
    response.statusCode = 404;
    response.end('没有这个地址\n');
  }
});

const port = process.env.PORT ?? 3000;
server.listen(port, '127.0.0.1', () => console.log('开了：http://localhost:' + port + '/health'));
```

运行 `node slow.js`，让它开着，再开两个终端：一个问 `/report`，另一个问 `/health`。改了代码要停掉再运行。

想看等了几秒，用这一句，把地址换掉就行：

`curl -w '用了 %{time_total} 秒\n' http://localhost:3000/health`

### 跳过小题

1. （第 1 步）Node.js 有几条线在跑你写的 JavaScript？
2. （第 2 步）等 5 秒和算 5 秒，哪个会挡住别人？
3. （第 3 步）把慢计算放进 `async` 函数里，能不挡住别人吗？

### 学完能做到

- 分得清“在等”和“在算”，说得出哪一种会卡住所有人。
- 把一段慢计算挪到旁边去跑。

### 不讲

事件循环里每一段的名字和先后、好几个进程一起跑、任务队列。

### 依据

[Node.js：别挡住事件循环](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)、[Node.js：会挡和不会挡的写法](https://nodejs.org/learn/asynchronous-work/overview-of-blocking-vs-non-blocking)、[Node.js 24：worker_threads](https://nodejs.org/docs/latest-v24.x/api/worker_threads.html)、[Node.js 24：能用 await 等的计时器](https://nodejs.org/docs/latest-v24.x/api/timers.html#timers-promises-api)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 单独问一次 `/health`，记下用时；再问 `/report`，马上在另一个终端问 `/health` | 单独问几乎不用等；第二次要等上好几秒；说得出 `/health` 在等什么 |
| 2 | 加一个地址 `/wait`，它不算，只等 5 秒再答；同样一边问它，一边问 `/health` | `/wait` 也用了 5 秒，`/health` 却马上有回答 |
| 3 | 加一个地址 `/async`，把 `makeReport` 放进一个 `async` 函数，用 `await` 等它。先猜，再试 | 看到 `/health` 还是要等；说得出 `async` 没有帮上什么 |
| 4 | 把那段计算搬进 `report-worker.js`，加一个地址 `/worker` 用它 | `/worker` 还是要 5 秒，`/health` 马上有回答 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`/report` 假装在算一份大报表，5 秒里手没停过。问完它，两三秒之内就去问 `/health`。
- 必讲：你写的 JavaScript 都在一条线上跑，一次只做一件事。它做完手里这件，才回头看下一个是谁，这样一圈圈转，就叫事件循环（event loop）。
- 提示：① `/health` 的代码只有一句，它慢在自己吗？ ② 它要的时候，那条线在忙什么？ ③ 问得越早，等得越久，试试看。
- 过关前问：这时候再来一百个人，会怎样？
- 参考答案：全都排着。一个人导报表，所有人都打不开。

**第 2 步**
- 先讲：等数据库、等别的网站，都是“等”。这里用计时器来假装。
- 没用过的，先给他看写法：在最上面加 `import { setTimeout as sleep } from 'node:timers/promises';`，要等 2 秒就写 `await sleep(2000);`。
- 必讲：碰到 `await`，这件事先放一边，那条线就去接别人；时间到了，再回来接着做。
- 提示：① 照着 `/health` 加一个 `else if`。 ② 等完了再 `response.end`。 ③ 外面的函数已经写了 `async`，可以直接 `await`。
- 过关前问：同样是 5 秒，差在哪？
- 参考答案：等的时候手是空的，算的时候手是满的。

**第 3 步**
- 先讲：很多人会先这样改。先写下猜测。
- 必讲：`async` 只是说“这个函数里可以等”。里面没有东西可等，全是计算，还是在同一条线上从头算到尾。
- 提示：① `makeReport` 里有没有哪一句是在等？ ② 用同样的办法，一边问它，一边问 `/health`。 ③ 不信就多试两次。
- 过关前问：AI 说“加个 `async` 就不卡了”，你怎么验？
- 参考答案：一边让它跑，一边问别的地址，看要不要等。不看写法，看结果。

**第 4 步**
- 先讲：既然一条线忙不过来，就给它另开一条，专门去算。这叫 worker。
- 这是新写法，给他看样子，请他自己接上。`report-worker.js`：

  ```js
  import { parentPort } from 'node:worker_threads';
  // 这里算
  parentPort.postMessage('算好的结果');
  ```

  `slow.js` 里，从 `node:worker_threads` 引入 `Worker`，再写：

  ```js
  function reportInWorker() {
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL('./report-worker.js', import.meta.url));
      worker.once('message', resolve);
      worker.once('error', reject);
    });
  }
  ```

- 必讲：主线只是在等 worker 说一声“好了”，又变回了“等”。
- 提示：① 把那段 `while` 搬过去，结果用 `postMessage` 送回来。 ② `/worker` 里要 `await reportInWorker()`。 ③ 报 `is not defined`，看看最上面引入了没有。
- 过关前问：是不是什么都搬去 worker 就好？
- 参考答案：不是。开一条线也要花力气。平常查数据库、问别的网站，本来就是在等，不用搬。先量出来是计算慢，再动它。

### 跳过小题的答案（只给 AI 看）

1. 一条。
2. 算。等的时候可以去接别人。
3. 不能，计算还是在同一条线上。

### 常见错误（只给 AI 看）

- 用两个浏览器标签问同一个地址来试。浏览器可能自己排队，看不准，用 `curl`。
- 用 `readFileSync`、`JSON.parse` 处理很大的东西，也是在算，也会挡住别人。
- 看到慢，就先怪数据库。先看是在等，还是在算。

### 讲清楚

1. 网站偶尔整个卡住几秒，所有地址一起慢。你先怀疑什么？
2. 英文试一句：Why can one slow request block everyone in Node.js?

答案要点（只给 AI 看）：

1. 有一段计算占住了那条线。要是只有一个地址慢，别的都快，多半是那个地址在等什么。
2. Node.js runs JavaScript on one main thread. A long calculation keeps that thread busy, so other requests have to wait. Waiting for a database doesn't block it.

### 下一个主题

用自带的 http 写一个服务器。
