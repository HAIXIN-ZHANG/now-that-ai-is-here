---
name: 多轮对话和历史记录
line: 上一句刚说完名字，下一句它就不认识你了。
need: 做过第一次调用，会用数组
time: 约 45 分钟
out: 一个在终端里能聊下去的小程序，看得见每轮读了多少
paid: ai
checked: 2026-12-25
---
## 主题 · 多轮对话和历史记录

### 开始前问

1. 觉得 AI 是怎么记住你上一句话的？
2. 做过“第一次调用，密钥放在后端”吗？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- **前面几步都用假的回答练，不花钱。** 只有最后一步真的调用 AI，那一步可以不做。
- 真的调用走的是 API，和 Claude、ChatGPT 的月费分开，按用量扣钱，花费由对方自己负责。
- 账户、上限和自动充值，在“第一次调用，密钥放在后端”那个主题里设过。没做过，又想做最后一步，就先去做它。
- 模型选当前最便宜的那一档，练习够用。名字和价格当场查官方价格页，不凭记忆报。
- 不想花钱，就停在假的回答那里，最后一步只讲不做，照样算学完。

带的时候：

- 循环、重试、批量调用之前，先估一估会调多少次。
- 不要对方的卡号和 key。key 不小心贴进来了，请他马上去网站作废，换一个。

### 起始代码

请对方新建一个文件夹 `ai-chat`，用 VS Code 打开，建好两个文件。

`fake-model.mjs`：

```js
// 假的模型：不花钱，也不联网。它只看得到这一次传进来的消息。
export async function askModel(messages) {
  const said = messages.filter(item => item.role === 'user').map(item => item.content);
  const intro = said.find(text => text.startsWith('我叫'));
  const last = said.at(-1);
  const text = last === '我叫什么'
    ? (intro ? `你叫${intro.slice(2)}。` : '我不知道你叫什么。')
    : `收到：${last}`;
  const input = messages.reduce((sum, item) => sum + item.content.length, 0);
  return { text, input, output: text.length };
}
```

`chat.mjs`：

```js
import { createInterface } from 'node:readline/promises';
import { askModel } from './fake-model.mjs';

const terminal = createInterface({ input: process.stdin, output: process.stdout });
while (true) {
  const line = await terminal.question('你：');
  if (line === '再见') break;
  const reply = await askModel([{ role: 'user', content: line }]);
  console.log('它：' + reply.text, `（读了 ${reply.input}，写了 ${reply.output}）`);
}
terminal.close();
```

运行：`node chat.mjs`，说“再见”就退出。

### 跳过小题

1. （第 1 步）模型自己记得上一次调用吗？
2. （第 2 步）除了用户说的，还要把什么放进历史？
3. （第 4 步）历史太长了，直接砍掉最前面的，会丢什么？

### 学完能做到

- 让程序接得上前面的话，并说得清是谁在记。
- 给历史定一个上限，知道会丢掉什么。

### 不讲

把对话存进数据库、长期记忆、官方代管对话的功能怎么用。

### 依据

[Claude：Messages 怎么用](https://platform.claude.com/docs/en/build-with-claude/working-with-messages)、[OpenAI：对话的状态](https://developers.openai.com/api/docs/guides/conversation-state)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先说“我叫小林”，再问“我叫什么” | 看到它不知道，说得出这一次它收到了哪几条 |
| 2 | 用一个数组 `history` 记下双方说的，每次整份交过去 | 再问“我叫什么”，它答“你叫小林。” |
| 3 | 连聊六轮，看“读了多少”怎么变 | 记下每轮的数，说得出为什么越来越大 |
| 4 | 只交最近 6 条，再聊到它忘掉名字 | 真的看到它忘了，说得出一个补救办法 |
| 5 | 选做，会花一点钱：把假的换成真的 | 真的模型也答得出名字，还说得出这次用了多少 token |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 关掉还在跑的程序。
- 没做最后一步的，到这里就好，没有花钱。
- 做了最后一步的：还要接着学，密钥就留着，记下它叫什么；不学了，就去密钥那一页删掉。
- 看一眼用量页，对一对这次花了多少。确认自动充值还关着。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：每次调用都像给一个陌生人寄信。他只看得到这一封信里的字。
- 必讲：对话框里它“记得”，是产品每次替你把前面的话一起寄过去。
- 提示：① 运行，先说“我叫小林”。 ② 再问“我叫什么”，一个字不差。 ③ 看 `askModel([...])` 里放了几条。
- 过关前问：第二次调用时，数组里有几条？
- 参考答案：一条，只有“我叫什么”。

**第 2 步**
- 先讲：既然它不记，就由你来记，每次把整叠信都寄过去。
- 必讲：两种角色：`user` 是用户，`assistant` 是它。它的回答也要放进去，不然它不知道自己说过什么。
- 提示：① 在循环外面写 `const history = []`。 ② 收到一句，就 `history.push({ role: 'user', content: line })`，再把 `history` 交过去。 ③ 拿到回答，也 `push` 一条，角色是 `assistant`。
- 过关前问：`history` 要是写在循环里面，会怎样？
- 参考答案：每一轮都是新的空数组，又忘了。

**第 3 步**
- 先讲：这个假模型数的是字数，真的数的是 token，道理一样。
- 必讲：每轮都把前面的重新读一遍，所以越聊越贵、越慢。
- 提示：① 随便聊六句。 ② 把括号里的数抄下来。 ③ 看每次多出来的是哪些。
- 过关前问：你这一句只有两个字，为什么“读了”几十？
- 参考答案：前面的话也一起读了。

**第 4 步**
- 先讲：桌子有大小，钱也有数，所以要定一个上限。
- 必讲：`history.slice(-6)` 取最后 6 条。真的接口有的要求第一条是用户说的；工具调用的那几条也要成对留着，不能只砍一半。
- 提示：① 交出去的换成 `history.slice(-6)`，自己记的那份不要砍。 ② 先说名字，再聊三轮别的，再问名字。 ③ 不行就再聊一轮。
- 过关前问：想省着用，又不想它忘了名字，怎么办？
- 参考答案：把要紧的几条单独写成一小段说明，每次都放在前面，例如“用户叫小林，报了周日那场”。

**第 5 步**
- 先讲：换真的，只改 `askModel` 里面，外面不动。
- 必讲：先估一下会调几次。只聊三轮，回答长度设上限。
- 提示：① 照“第一次调用”里的写法，装官方的包，用 `--env-file=.env` 读密钥。 ② 把 `history` 交给官方的接口，字段名看官方页面。 ③ 从返回的用量里，读输入和输出。
- 过关前问：别人的程序也用这个后端，两个人的历史会不会混在一起？
- 参考答案：会，如果只有一个 `history`。每个对话要有自己的一份，还要核对是不是本人的。

### 跳过小题的答案（只给 AI 看）

1. 默认不记得，要由程序带上。有的接口可以替你存，那也是存在服务那边。
2. 它自己的回答。
3. 最早说的事，例如名字和最初的要求。

### 常见错误（只给 AI 看）

- 只存了用户说的，没存它的回答。
- 先调用，后 `push`，这一句就没交出去。
- 把自己记的那份也砍掉了，想找回来都没有了。

### 讲清楚

1. 朋友说“AI 记住了我的名字”，在你这个程序里，是谁记住的？
2. 英文试一句：How does a chatbot remember earlier messages?

答案要点（只给 AI 看）：

1. 是程序里的数组记住的，每次重新交给模型。
2. The app keeps the history and sends it with every request. The model itself starts fresh each time.

### 下一个主题

流式输出：等十秒才出来一大段，和一个字一个字冒出来。
