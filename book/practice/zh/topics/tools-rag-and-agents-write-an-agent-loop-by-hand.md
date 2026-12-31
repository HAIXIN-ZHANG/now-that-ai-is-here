---
name: 手写一个 Agent 循环
line: 拆开看，就是一个会停的循环。
need: 做过工具调用，会写 `for` 和 `async` 函数
time: 约 55 分钟
out: 一个能换时间、会停、留得下记录的小 Agent
checked: 2026-12-30
---
## 讲解

装好一个 Agent 框架，照着例子抄了十行，真的跑起来了。它查了三样东西，给出一个答案。你很高兴，又问了一句别的，它开始转，查了又查，十分钟没停。

你想叫它停下来，翻遍那十行，找不到哪一行管这个。

框架把循环藏起来了。那个循环其实不长，自己写一遍，就知道手该往哪儿伸。

### 问一次，做一次，再问一次

工具调用走一个来回，是这样的：模型写张字条，说要用哪个工具；你的代码去做；结果交回给它。Agent 就是把这个来回放进一个循环里，它看了结果，可以再写一张字条，直到不写了，给你一句话。

拿找人代班来写。模型是假的，工具也是假的，谁也没有真的收到消息：

```js
// 假的模型：看一眼最后那条消息，决定下一步。
function pretendModel(messages) {
  const last = messages.at(-1);
  if (last.role === 'user') return { tool: 'whoIsFree', input: { day: '周三' } };
  if (last.tool === 'whoIsFree') return { tool: 'askTeacher', input: { name: last.result[0] } };
  if (!last.result.yes) return { tool: 'askTeacher', input: { name: '孙老师' } };
  return { text: `${last.result.name}可以代周三的班。` };
}

const tools = {
  whoIsFree: () => ['何老师', '孙老师'],
  askTeacher: ({ name }) => ({ name, yes: name === '孙老师' }),
};

function run(model, maxSteps) {
  const messages = [{ role: 'user', content: '我周三发烧，找人代一下班' }];
  for (let step = 1; step <= maxSteps; step++) {
    const next = model(messages);
    if (next.text) return next.text;
    const result = tools[next.tool](next.input);
    console.log(step, next.tool, JSON.stringify(result));
    messages.push({ role: 'assistant', content: next }, { role: 'tool', tool: next.tool, result });
  }
  return `试了 ${maxSteps} 步，还没找到人，请你自己打个电话。`;
}

console.log(run(pretendModel, 8));
```

打印出来：

```text
1 whoIsFree ["何老师","孙老师"]
2 askTeacher {"name":"何老师","yes":false}
3 askTeacher {"name":"孙老师","yes":true}
孙老师可以代周三的班。
```

`run` 里没有一行提到何老师不行就去问孙老师。它只管三件事：问模型下一步，去做，把结果放回去。先问谁、后问谁，是模型看着结果定的。

把结果放回 `messages` 那一行，看着最不起眼，少了它，模型每次看到的都还是第一句话，于是第一步走上一辈子。真的模型也一样，它不记事，它的“接着想”，全靠你把前面的事一条条摆给它看。

### 两个出口，少一个都不行

循环里有两个地方能出去。

一个是 `if (next.text)`：它不再要工具，给了一句话，就是办完了。

另一个是 `maxSteps`：步数用光了，没办成。换一个一根筋的模型试试，它只会查谁有空：

```js continues
const stubborn = () => ({ tool: 'whoIsFree', input: { day: '周三' } });
console.log(run(stubborn, 3));
```

打印出来：

```text
1 whoIsFree ["何老师","孙老师"]
2 whoIsFree ["何老师","孙老师"]
3 whoIsFree ["何老师","孙老师"]
试了 3 步，还没找到人，请你自己打个电话。
```

写成 `while (true)`，它现在还在查。真的模型每转一圈都要收钱，读的还一圈比一圈长。

从第二个出口出去，也得留句话。什么都不说就结束了，发烧的那位老师会以为事情办好了，安心睡去。

### 它在打转，早一点看出来

三步能拦住，八步也能，可后面那几步是白花的。同一个工具，同样的参数，查出来还是那样，查第三遍不会有新消息。

记一下它做过什么。把工具名和参数拼成一个字符串，当作这一步的指纹，做一次数一次。同一个指纹来得太多，就别做了，直接停。

要连参数一起拼。问何老师，再问孙老师，工具是同一个，可那是在往前走。只看工具名，就把好好干活的也拦下了。

### 出了错，也是一种结果

上面的循环有个软肋：模型要是写了一个不存在的工具名，`tools[next.tool]` 是空的，一执行，整个程序倒下，前面几步全白走。

人叫错了名字，你会说“我们这儿没这个人，有何老师和孙老师”。对它也这样：

```js continues
function runTool({ tool, input }) {
  if (!Object.hasOwn(tools, tool)) return { error: `没有 ${tool}，可以用：${Object.keys(tools).join('、')}` };
  try {
    return tools[tool](input);
  } catch {
    return { error: `${tool} 没做成，换个办法` };
  }
}

console.log(runTool({ tool: 'findTeacher', input: {} }));
console.log(runTool({ tool: 'askTeacher' }));
```

打印出来：

```text
{ error: '没有 findTeacher，可以用：whoIsFree、askTeacher' }
{ error: 'askTeacher 没做成，换个办法' }
```

把 `run` 里执行的那一行换成 `runTool(next)`，错误就成了一条普通的结果，跟别的一样放回去。它看见了，下一圈多半会换个对的。

交回去的话要短，要有用。整页的报错别塞给它，又长又贵，里头还可能夹着文件路径和别的不该给它看的东西。

### 动手之前，先停一停

`whoIsFree` 只是看看，查一百遍也没人知道。`askTeacher` 不一样，换成真的，何老师的手机会响。

凡是会发出去、改掉、花钱的工具，列成一张单子。循环走到执行之前，先对一眼：在单子上的，就停下来问人，同意了再做。不同意，也别让程序断掉，把“他没同意”当成结果交回去，由模型来收尾，跟人说清楚哪件事没做。

这道检查要写在循环里。指望模型自己想起来问，它多半会记得，忘掉的那一次，偏偏是半夜十二点。

### 留一份流水账

刚才每一步都打印了一行，这不是给人看着玩的。Agent 每次走的路不一样，出了事，光看最后那句话，什么也查不出来。

第几步，用了什么，参数是什么，结果是什么，都记进一个数组。有人问“为什么找的是孙老师”，翻到第二步：先问过何老师，他不行。

### 换成框架，先找三样

换成真的模型，这个循环的骨架不变，改的是怎么把工具单子交过去、怎么认字条、一次来了两张字条怎么办。框架替你做的，也大半是这些，再加上存档、重试、画流程图。

所以用框架之前，先去它的文档里找：最多几步在哪儿设，哪里能拦下来问人，流水账在哪儿看。

## 主题 · 手写一个 Agent 循环

### 开始前问

1. 工具调用的一个来回，你说得出来吗？
2. `node -v` 打出来是多少？

### 起始代码

请对方新建一个文件夹 `tiny-agent`，已经有同名的就换个名字，用 VS Code 打开，建好两个文件。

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
2. （第 3 步）工具要的是日期，模型填了“下周”，程序该停掉吗？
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
2. 不用，把哪里不对交回去，让它改。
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
