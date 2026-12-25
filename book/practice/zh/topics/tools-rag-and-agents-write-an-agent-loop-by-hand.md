---
name: 手写一个 Agent 循环
line: 拆开看，就是一个会停的循环。
need: 做过工具调用，会写 `for` 和 `async` 函数
time: 约 55 分钟
out: 一个能换时间、会停、留得下记录的小 Agent
checked: 2026-12-25
---
## 主题 · 手写一个 Agent 循环

### 开始前问

1. 工具调用的一个来回，你说得出来吗？
2. `node -v` 打出来是多少？

### 起始代码

请对方新建一个文件夹 `tiny-agent`，用 VS Code 打开，建好两个文件。

`fake-model.mjs`：

```js
// 假的模型：看上一步的结果，再定下一步。不花钱，也不联网。
export async function askModel(messages, mood) {
  const last = messages.at(-1);
  if (mood === '打转') return { tool: 'getSeats', input: { day: '周六' } };
  if (last.role === 'user') return { tool: mood === '写错' ? 'getSeat' : 'getSeats', input: { day: '周六' } };
  if (last.tool === 'getSeats' && last.result.seats > 0) return { tool: 'moveBooking', input: { name: '小林', day: last.result.day } };
  if (last.tool === 'getSeats') return { tool: 'getSeats', input: { day: '周日下午' } };
  if (last.tool === 'moveBooking') return { text: last.result.ok ? `换好了，${last.result.day}见。` : `还没有换：${last.result.error}` };
  return { tool: 'getSeats', input: { day: '周六' } };
}
```

`agent.mjs`：

```js
import { askModel } from './fake-model.mjs';

const seats = { 周六: 0, 周日下午: 2 };
const tools = {
  getSeats: ({ day }) => ({ day, seats: seats[day] ?? 0 }),
  moveBooking: ({ name, day }) => {
    seats[day] -= 1;
    return { ok: true, name, day };
  },
};

const mood = process.argv[2]; // 不写，或者写：打转、写错
const messages = [{ role: 'user', content: '周日上午我来不了，帮我换一场' }];
const next = await askModel(messages, mood);
console.log(next);
```

运行：`node agent.mjs`

### 跳过小题

1. （第 2 步）循环怎么知道事情办完了？
2. （第 3 步）模型叫了一个没有的工具，程序该停掉吗？
3. （第 4 步）只限制步数，够不够？

### 学完能做到

- 不用框架写出 Agent 的核心循环。
- 让它在打转、出错、要改东西的时候，都有处理的办法。

### 不讲

同时叫几个工具、长期记忆、好几个 Agent、断电以后接着跑。

### 依据

[Anthropic：做有用的 Agent](https://www.anthropic.com/research/building-effective-agents)、[OpenAI：函数调用](https://developers.openai.com/api/docs/guides/function-calling)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 手动走一个来回：执行它要的工具，把结果放进 `messages`，再问一次 | 看到它改去查“周日下午” |
| 2 | 写成循环，拿到文字就结束，最多 6 步 | 打印“换好了，周日下午见。” |
| 3 | 试 `写错`：工具名不对，或工具里出错，都把错误交回去 | 程序没断，它换了一个对的工具，最后还是办成了 |
| 4 | 试 `打转`：同样的工具加同样的参数，第三次就停 | 停在第三次，说得出原因，还有一句给用户的话 |
| 5 | 动 `moveBooking` 之前先问人；每一步记进 `trace` | 答 n，位子数没变；最后打印出一份看得懂的步骤记录 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先不写循环，用手推它走一步，看清楚中间传了什么。
- 必讲：模型不记事。它能“接着想”，是因为你把结果放进了 `messages`。
- 提示：① `const result = tools[next.tool](next.input)`。 ② `messages.push({ role: 'tool', tool: next.tool, result })`。 ③ 再调一次 `askModel(messages, mood)`。
- 过关前问：为什么它这次改查周日下午？
- 参考答案：它看到周六是 0 个位子。真的接口里，它写的那张字条也要一起放回去。

**第 2 步**
- 先讲：把刚才的手推，换成循环来推。
- 必讲：两个出口：它给了文字，就是办完了；步数到了，就是没办成。没办成也要有话说。
- 提示：① `for (let step = 1; step <= 6; step++)`。 ② `next.text` 有值，就打印，`break`。 ③ 把循环放进一个函数，用 `return` 出去更清楚。
- 过关前问：为什么不写 `while (true)`？
- 参考答案：它要是一直不给文字，就停不下来，钱也一直在花。

**第 3 步**
- 先讲：人叫错了名字，你会说“没有这个”，不会当场走人。对模型也一样。
- 必讲：出错的说明也是一种结果，交回去，它常常能自己改过来。
- 提示：① 先看 `tools[next.tool]` 有没有。 ② 没有就 `result = { error: '没有这个工具，可以用：getSeats、moveBooking' }`。 ③ 有的话，用 `try...catch` 包住执行。
- 过关前问：把整段报错和文件路径都交回去，好不好？
- 参考答案：不好。太长，也可能带出不该给它看的东西。给一句有用的就行。

**第 4 步**
- 先讲：它有时会一遍一遍查同一件事。6 步能拦住，可是早点看出来更省。
- 必讲：把工具名和参数拼成一个字符串，数它出现过几次。
- 提示：① `const key = JSON.stringify([next.tool, next.input])`。 ② 用一个对象计数。 ③ 第三次就不执行，直接返回一句话。
- 过关前问：停下来的时候，跟小林说什么？
- 参考答案：说做到了哪一步、没办成什么、接下来找谁。不要说“出错了”就完了。

**第 5 步**
- 先讲：查位子随便查，动别人的报名要先点头。
- 必讲：把要问人的工具列成一张单子，在循环里统一检查，不要靠模型自己来问。
- 提示：① `const needsYes = new Set(['moveBooking'])`。 ② 问的话写全：把小林换到周日下午，可以吗？ ③ 不同意，结果就是 `{ ok: false, error: '用户没有同意' }`；每步 `trace.push({ step, tool, input, result })`。
- 过关前问：拿着这份 `trace`，你能回答什么问题？
- 参考答案：它做了哪几步、为什么换到周日下午、在哪一步停的。

### 跳过小题的答案（只给 AI 看）

1. 模型回了文字，不再要工具。
2. 不用，把错误交回去，让它改。
3. 不够，还要看花费、时间，和是不是在打转。

### 常见错误（只给 AI 看）

- 没把结果放回 `messages`，它每次都从头开始。
- 执行完才去问人。
- 到了上限就悄悄结束，用户什么也没看到。

### 讲清楚

1. 不看代码，画出这个循环，标出三个会停的地方。
2. 英文试一句：How does an agent loop work?

答案要点（只给 AI 看）：

1. 办完了、步数到了、在打转。用户不同意时，改动不会做，循环还会走到最后一句话。
2. The model picks a tool, my code runs it and sends the result back, and it repeats until the model is done or hits a limit.

### 下一个主题

什么时候该用框架：先知道自己缺什么。
