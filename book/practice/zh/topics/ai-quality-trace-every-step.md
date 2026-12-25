---
name: 记下每一步：调用追踪
line: 只知道“慢了三秒”，不知道慢在哪一站。
need: 会写 `async` 函数，知道 RAG 和工具调用
time: 约 50 分钟
out: 一棵看得出先后、快慢和对错的步骤树
checked: 2026-12-25
---
## 主题 · 记下每一步：调用追踪

### 开始前问

1. 用户说“刚才 AI 答错了”，你现在有办法知道它刚才做了什么吗？
2. 用过 `try...finally` 吗？

### 起始代码

请对方新建一个文件夹 `ai-trace`，用 VS Code 打开，建好 `app.mjs`。全是假的，不调用 AI：

```js
import { setTimeout as wait } from 'node:timers/promises';

async function search() {
  await wait(120);
  return ['取消规定'];
}
async function getSeats() {
  await wait(60);
  throw new Error('数据库没有回应');
}
async function askModel(input) {
  await wait(400);
  return { text: '可以退一半。', input: input.length * 100, output: 12 };
}

async function answer(question) {
  const found = await search(question);
  await getSeats().catch(() => null); // 出错了，悄悄放过
  return askModel([question, ...found]);
}

const start = Date.now();
const reply = await answer('提前 4 小时取消退多少');
console.log(reply.text, Date.now() - start, '毫秒');
```

运行：`node app.mjs`

### 跳过小题

1. （第 1 步）总共花了多久，为什么不够用？
2. （第 3 步）怎么知道哪几步属于同一次提问？
3. （第 4 步）用户的原话要不要记进去？

### 学完能做到

- 给每一步记下名字、时间、对错和上一级，排成一棵树。
- 说得出一次运行慢在哪、错在哪，也知道什么不该记。

### 不讲

装一套追踪系统、画图表、跨好几个服务的追踪。

### 依据

[OpenTelemetry：Traces](https://opentelemetry.io/docs/concepts/signals/traces/)、[Langfuse 文档](https://langfuse.com/docs)、[MLflow：Tracing](https://mlflow.org/docs/latest/genai/tracing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑一次，看现在能知道什么、不知道什么 | 说得出：有一步出错了，输出里却一点也看不到 |
| 2 | 写 `span(name, work)`，包住每一步，记下名字、毫秒数和对错 | 三步都有记录，`getSeats` 那一步写着出错和原因 |
| 3 | 加上编号：这次提问的、这一步的、上一级的；缩进打印 | 一棵树，最上面是 `answer`，下面三步 |
| 4 | 给模型那一步加用量，再决定哪些内容不记 | 看得到读了多少、写了多少；记录里搜不到用户的原话 |
| 5 | 对着树回答三个问题，再看一眼现成的工具管什么 | 最慢的是哪步、错在哪步、先改哪里；说得出现成的工具多给了什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：回答看着没问题，其实中间有一步坏了。这种最难发现。
- 必讲：一次提问走过的全部步骤，叫一条 trace；其中一步，叫一个 span。
- 提示：① 输出里有没有“数据库”？ ② 谁把错误吞掉了？ ③ 六百毫秒左右，花在哪一步，看得出来吗？
- 过关前问：查位子坏了一个星期，会有人知道吗？
- 参考答案：多半不会，直到有人发现位子数不对。

**第 2 步**
- 先讲：给每一步包一层纸：开始时看一下表，结束时再看一下。
- 必讲：出错也要记，记完要把错误再抛出去，不能改掉原来的行为。
- 提示：① `async function span(name, work)`，外面有个数组 `spans`。 ② `try` 里 `return await work()`，`catch` 里记下 `error.message` 再 `throw`。 ③ 在 `finally` 里算毫秒，这样成了还是错了都会算。
- 过关前问：少写了 `await`，直接 `return work()`，会怎样？
- 参考答案：还没做完就算时间，几乎是 0，错误也抓不到。

**第 3 步**
- 先讲：好几个人同时问，记录会混在一起。要给每次提问一个号。
- 必讲：三个号：`traceId` 是这次提问的，`id` 是这一步的，`parentId` 是谁叫了它。有了上一级，就能排成树。
- 提示：① 用 `randomUUID()`，从 `node:crypto` 来。 ② 最简单的写法，是 `work` 收到自己的 `id`，再传给下面的 `span`。 ③ 打印时，有上一级的前面多两个空格。
- 过关前问：一步里又叫了模型两次，树上会是什么样子？
- 参考答案：那一步下面再缩进两行。

**第 4 步**
- 先讲：记得越多越好查，也越容易把别人的事存下来。
- 必讲：数字、编号、用的哪个模型、prompt 的版本，放心记。原话默认不记；一定要存，就先遮掉名字电话，定好谁能看、存几天。
- 提示：① 让 `work` 能往这条记录里加东西，例如传一个 `note` 对象进去。 ② 加上 `input`、`output`。 ③ 把 `spans` 变成文字，搜一下“4 小时”。
- 过关前问：不记原话，用户来投诉时怎么查？
- 参考答案：用他那次的编号找到记录，再请他说问了什么。真的需要存，就照前面说的先定好规矩。

**第 5 步**
- 先讲：自己写的这几十行，已经是大多数追踪工具在做的事。
- 必讲：OpenTelemetry 是一套通用的记法，记下来可以送到不同的地方去看。Langfuse、MLflow、Phoenix 这类工具，给你存、搜、画图，有的还能打分。挑哪一个都行，先看它替你省什么。
- 提示：① 三步里哪个毫秒数最大？ ② 哪一步写着出错？ ③ 打开依据里的任意一个，找它的一张步骤图，和自己的树比一比。
- 过关前问：先修慢的，还是先修错的？
- 参考答案：先修错的。它正在悄悄给人不完整的结果。

### 跳过小题的答案（只给 AI 看）

1. 不知道慢在哪一步，也看不到中间的错。
2. 同一次提问的，都带着同一个编号。
3. 默认不记，要记就先遮掉个人信息，定好保存多久。

### 常见错误（只给 AI 看）

- `catch` 里记完没有再抛，程序的行为变了。
- 用一个全局变量放“现在的上一级”，两个人同时问就串了。
- 只在出错时记，想看平时有多快，没有东西可比。

### 讲清楚

1. 日志和 trace，差在哪里？
2. 英文试一句：What does a trace tell you that a log line doesn't?

答案要点（只给 AI 看）：

1. 日志是一条一条的，trace 把同一次提问的每一步连起来，看得到先后和谁叫了谁。
2. It shows every step of one request, how long each took, which one failed, and what called what.

### 下一个主题

换模型、改 prompt，怎么知道没变差。
