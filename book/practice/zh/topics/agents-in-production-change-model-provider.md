---
name: 换一家模型，别的代码不动
line: 只想换个模型，却改了二十个文件。
need: 做过第一次调用，会写函数
time: 约 45 分钟
out: 一层薄薄的转接，两家模型换着用
checked: 2026-12-25
---
## 主题 · 换一家模型，别的代码不动

### 开始前问

1. 你的代码里，有几个地方直接用了某一家的写法？
2. 为什么会想换一家？说两个理由。

### 起始代码

请对方新建一个文件夹 `agent-providers`，用 VS Code 打开，建好两个文件。

`vendors.mjs`：

```js
// 假的两家模型。样子是编的，差别是真的常会碰到的那几种。不花钱。
export async function callA({ system, messages, max_tokens }) {
  if (!max_tokens) throw Object.assign(new Error('max_tokens is required'), { status: 400 });
  return {
    content: [{ type: 'text', text: '周日还有 3 个位子。' }],
    stop_reason: 'end_turn',
    usage: { input_tokens: 30, output_tokens: 12 },
  };
}

export async function callB({ instructions, input }) {
  if (process.env.B_BUSY) throw Object.assign(new Error('slow down'), { status: 429 });
  return {
    output: [{ content: [{ type: 'output_text', text: '周日还剩 3 个位子。' }] }],
    status: 'completed',
    usage: { prompt: 28, completion: 11 },
  };
}
```

`app.mjs`：

```js
import { callA } from './vendors.mjs';

const reply = await callA({
  system: '你是陶艺工作室的助手',
  messages: [{ role: 'user', content: '周日还有位子吗' }],
  max_tokens: 200,
});
console.log(reply.content[0].text);
console.log('写了', reply.usage.output_tokens);
```

运行：`node app.mjs`

### 跳过小题

1. （第 2 步）自己定的样子里，放哪几样就够？
2. （第 4 步）什么错适合换另一家，什么错换了也没用？
3. （第 5 步）代码能跑了，换模型这件事就做完了吗？

### 学完能做到

- 把各家的差别关在一层里，别的代码只认自己定的样子。
- 说得出这一层管不了什么。

### 不讲

自动挑模型、流式和工具的转接、自己跑开源模型。

### 依据

[AWS：Converse](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html)、[LiteLLM 文档](https://docs.litellm.ai/)、[Vercel AI SDK 文档](https://ai-sdk.dev/docs/introduction)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 比一比 `callA` 和 `callB`，列出不一样的地方 | 至少五处：说明、问题、上限、回答在哪、用量叫什么 |
| 2 | 定一个自己的样子，给每家写一个转接函数 | 两家交回来的都是 `{ text, finished, usage: { input, output } }` |
| 3 | `app.mjs` 只认 `ask()`，用环境变量选哪一家 | `PROVIDER=b node app.mjs` 换了一家，`app.mjs` 一个字没改 |
| 4 | 把错也翻成自己的几种，只有“忙”才换另一家 | `PROVIDER=b B_BUSY=1 node app.mjs` 改用了甲家，并留下一行记录；写错参数时不换，直接说 |
| 5 | 写下这一层管不了的事，和换之前要做的 | 至少三样；其中有“用自己的题重新考一遍” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：事情一样，叫法不同，放的地方也不同。好比各国的插座。
- 必讲：现在 `app.mjs` 里写满了甲家的叫法，换一家就要全改。
- 提示：① 先看交进去的有哪几样。 ② 再看回答要剥几层才拿得到。 ③ 用量的两个名字呢？
- 过关前问：像 `app.mjs` 这样的文件有二十个，换一家要改几处？
- 参考答案：二十个文件，每个好几处，还可能漏。

**第 2 步**
- 先讲：做一个转接头，两边的差别都关在里面。
- 必讲：自己的样子只放真的用得到的：文字、说完没有、用了多少。以后要什么再加。
- 提示：① 交进去的也定一个：`{ system, question, limit }`。 ② 甲家：`text: reply.content[0].text`，`finished: reply.stop_reason === 'end_turn'`。 ③ 乙家照样写一个，名字各换各的。
- 真的回答里，第一块不一定是文字，要按类型去找。
- 过关前问：乙家没有 `limit` 这个参数，悄悄不管它，好不好？
- 参考答案：不好。会写得很长，多花钱。至少留一行提醒，或者写明这家不支持。

**第 3 步**
- 先讲：选哪一家是设置，不是代码。
- 必讲：别的文件不许直接碰 `vendors.mjs`，只能用 `ask()`。
- 提示：① 新建 `ask.mjs`，里面有一张表 `{ a: askA, b: askB }`。 ② `process.env.PROVIDER ?? 'a'`。 ③ 名字不在表里，就马上报错，说有哪几个可以选。
- 过关前问：在哪里加一行，就能记下每一次用了哪家、多少 token？
- 参考答案：`ask()` 里。所有调用都从这里过，这也是这一层的另一个好处。

**第 4 步**
- 先讲：两家的错也各说各的，翻成自己的几种，外面才好处理。
- 必讲：忙、超时，换一家可能会好；自己写错了，换谁都一样。换了要留记录，不然账单和效果变了，没人知道为什么。
- 提示：① 429 和 5xx 叫 `busy`，400 叫 `mine`。 ② 只在 `busy` 时去试另一家，只试一次。 ③ 试“忙”，两个变量要一起写：平时用的是甲家，不选乙家，就碰不到它忙。 ④ 试 400：临时把甲家的 `limit` 传成 0。
- 过关前问：用户的资料只答应过交给甲家，忙的时候能换乙家吗？
- 参考答案：不能，要先看答应过用户什么、数据可以去哪里。

**第 5 步**
- 先讲：插头插得进去，不等于电器跑得一样好。
- 必讲：同一段 prompt，两家答得可能不同。工具、长度、价格、数据放在哪，也都不同。
- 提示：① 分类的结果会不会变？ ② JSON 还稳不稳？ ③ 谁来决定可以换？
- 过关前问：要自己写这一层，还是用现成的？
- 参考答案：只用一两家，几十行就够。要接很多家，再看现成的：LiteLLM、Vercel AI SDK、Bedrock 的 Converse，做的是同一类事，换哪个都行。

### 跳过小题的答案（只给 AI 看）

1. 文字、说完没有、用量。
2. 忙和超时可以换，自己写错的换了也没用。
3. 没有，还要重新跑一遍自己的题。

### 常见错误（只给 AI 看）

- 转接函数里又写了业务规矩，两家各写一份，后来就不一样了。
- 为了“以后可能换”，一开始就接了五家。
- 忙的时候两家轮流试个不停，次数越滚越多。

### 讲清楚

1. 这一层让换模型变容易了，为什么又说“别因为容易就常换”？
2. 英文试一句：How do you avoid being tied to one model provider?

答案要点（只给 AI 看）：

1. 每换一次，回答都会变，都要重新考一遍，再慢慢放给用户。
2. The rest of my code calls one function with one simple shape. Each provider has a small adapter, and I rerun my tests before switching.

### 下一个主题

个人信息不该走到哪里。
