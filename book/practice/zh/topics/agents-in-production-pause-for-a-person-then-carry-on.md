---
name: 停下来等人点头，再接着做
line: 老师明天才看手机，程序总不能一直等着。
need: 手写过 Agent 循环，会读写文件
time: 约 55 分钟
out: 一个能停一天、第二天接着做的小流程
checked: 2026-12-25
---
## 主题 · 停下来等人点头，再接着做

### 开始前问

1. 你做过的程序，问用户一句话时，是停在那里等吗？
2. 要是等的人第二天才回，会怎样？

### 起始代码

请对方新建一个文件夹 `agent-approval`，用 VS Code 打开，建好两个文件。

`data.json`：

```json
{ "seats": { "周日下午": 1 }, "bookings": { "小林": "周日上午" }, "pending": {} }
```

`agent.mjs`：

```js
import { readFileSync, writeFileSync } from 'node:fs';

const load = () => JSON.parse(readFileSync('data.json', 'utf8'));
const save = data => writeFileSync('data.json', JSON.stringify(data, null, 2));

function moveBooking(data, { name, day }) {
  data.seats[day] -= 1;
  data.bookings[name] = day;
}

const [command, ...rest] = process.argv.slice(2);
const data = load();

if (command === 'ask') {
  const [name, day] = rest;
  moveBooking(data, { name, day }); // 没问过老师，直接改了
  save(data);
  console.log(`${name} 换到了${day}`);
}
```

运行：`node agent.mjs ask 小林 周日下午`。练坏了，把 `data.json` 改回上面的样子。

### 跳过小题

1. （第 1 步）让程序一直开着等，有什么问题？
2. （第 2 步）停下来之前，要存下哪几样？
3. （第 4 步）老师点头的时候，情况可能和昨天不一样了，怎么办？

### 学完能做到

- 让流程停下来、存好、过很久再接着做。
- 防住三件事：点两次、情况变了、不该他点。

### 不讲

审批的页面、发通知、复杂的流程引擎。

### 依据

[LangGraph：停下来等人](https://docs.langchain.com/oss/javascript/langgraph/interrupts)、[Anthropic：做有用的 Agent](https://www.anthropic.com/research/building-effective-agents)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑一次，看 `data.json` 变了什么；说说一直开着等会怎样 | 看到没人点头就改了；说得出等一天会碰到什么 |
| 2 | `ask` 改成：把要做的事存进 `pending`，打印编号，然后结束 | 报名没变，`pending` 里看得到谁、换到哪、什么时候提的 |
| 3 | 加上 `approve 编号` 和 `deny 编号` | 同意以后才改；不同意的，报名没变，原因留了下来 |
| 4 | 动手之前再查一遍：处理过没有、位子还在不在 | 同一个编号点两次，只改一次；位子没了，就说没改成 |
| 5 | 加上谁能点、多久算过期 | 小林自己点不了；过期的点了也没用；三种情况都有一句人话 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：在自己电脑上，问一句、等一下就行。真的老师可能明天才看。
- 必讲：一直开着等，程序一重启就全忘了，还白占着地方。
- 提示：① 打开 `data.json` 对比。 ② 夜里更新了版本，等着的那个程序会怎样？ ③ 一百个人都在等呢？
- 过关前问：这件事做到一半停下来，“一半”该放在哪里？
- 参考答案：放在文件或数据库里，不放在程序的变量里。

**第 2 步**
- 先讲：把“等人点头”变成一条存下来的记录。存好了，程序就可以走了。
- 必讲：要存：要做什么、完整的参数、谁提的、什么时候、现在的状态，还有 Agent 走到哪了，接着做时才知道从哪里开始。
- 提示：① 编号用 `Object.keys(data.pending).length + 1` 就够练习用。 ② `data.pending[id] = { tool: 'moveBooking', input: { name, day }, status: 'waiting', at: new Date().toISOString() }`。 ③ 存好，打印“等老师点头，编号 1”。
- 过关前问：只存一句“小林想换时间”，够不够？
- 参考答案：不够。点头的人点的是哪一件，要一字不差，不能到时候再让模型想一遍。

**第 3 步**
- 先讲：点头是另一次运行，可能是第二天，也可能在另一台机器上。
- 必讲：照存下来的参数做。不同意也是一种结果，要告诉 Agent，让它去跟小林说。
- 提示：① 取出 `data.pending[id]`，没有就说没有。 ② 同意：做完，状态改成 `done`。 ③ 不同意：状态改成 `denied`，把原因放进去。
- 过关前问：给老师看的话该怎么写？
- 参考答案：写全：小林，从周日上午换到周日下午，还剩 1 个位子。不能只写“是否同意”。

**第 4 步**
- 先讲：昨天有位子，今天不一定还有。
- 必讲：先看状态是不是 `waiting`，再看条件还成不成立，都过了才动手。真的数据库里，要用一条带条件的更新来抢，免得两个人同时点。
- 提示：① 状态不是 `waiting`，就说“已经处理过了”。 ② `data.seats[day] < 1`，就改成 `failed`，写上原因。 ③ 连着跑两次 `approve 1`，再看位子数。
- 过关前问：先改报名、再改状态，中间断电会怎样？
- 参考答案：再点一次就会改两遍。所以两样要一起存，要么都成，要么都不成。这里一次写进同一个文件，正好做到。

**第 5 步**
- 先讲：按钮谁都看得到，不等于谁都能按。
- 必讲：谁在点，要从登录里拿；练习里先用一个参数代替。过期的不能默默当成同意。
- 提示：① `approve 1 老师`，名字不在名单里就拒绝。 ② 过期：现在减去 `at` 超过 24 小时。 ③ 想马上试过期，把文件里的 `at` 改早两天。
- 过关前问：过期了没人管，小林那边该看到什么？
- 参考答案：告诉他还没换成、原来的时间还在，和可以找谁。

### 跳过小题的答案（只给 AI 看）

1. 重启就忘，还占地方。
2. 做什么、参数、谁提的、什么时候、状态，还有走到哪一步。
3. 动手前再查一遍，不成立就不做，说清原因。

### 常见错误（只给 AI 看）

- 点头以后又去问模型该怎么做，结果做的不是点的那件。
- 查了状态，没有改状态，点两次就做两次。
- 拒绝以后什么也没说，小林一直在等。

### 讲清楚

1. 为什么说“等人”其实是一个存东西的问题？
2. 英文试一句：How does your agent wait for approval?

答案要点（只给 AI 看）：

1. 等得久，程序不能一直开着。把停在哪里、要做什么存下来，谁来都能接着做。
2. It saves the exact action and stops. When someone approves, a new run loads it, checks it's still valid, and carries on.

### 下一个主题

慢的事放后台：排队、领取和重来。
