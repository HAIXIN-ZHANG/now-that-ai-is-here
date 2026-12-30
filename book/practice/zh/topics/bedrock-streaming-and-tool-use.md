---
name: 流式和工具调用
line: 模型说“请帮我查一下”，真正去查的是你的代码。
need: 做过 Converse 的第一次调用，会写循环
time: 约 55 分钟
out: 一个会自己去查位子的小助手
paid: aws
checked: 2026-12-30
---
## 讲解

有一种朋友，发消息从来不发完。

“帮我买” “两张” “周五晚上的” “票”。你刚点开订票的软件，第五条来了：“啊不对”，第六条，“周六”。

跟他打过几年交道的人都知道，等他停一停，再动手。

### 模型也只会发消息

模型碰不到你的数据库，也打不了电话。你告诉它有哪些工具，它需要时，就写来一条请求：我想用这个工具，参数是这些。去做的是你的代码，做完把结果交回去，它才接着往下说。

在 Bedrock 上走这个来回，看两样东西就够了：

| 停下来的原因 `stopReason` | 意思 | 你做什么 |
|---|---|---|
| `tool_use` | 它在等你去做 | 检查参数，去做，把结果交回去，再问一次 |
| `end_turn` | 说完了 | 给用户看 |
| `max_tokens` | 到长度上限，被切断了 | 别当成说完了；工具的参数可能只有半截 |

第三种容易漏。写了一半的请求，看着也很像请求。

### 话是一截一截来的

等它全部写完再给用户看，屏幕要空好几秒。所以有流式：写一点，送一点。Bedrock 里换成 `ConverseStream`，回来的不再是一整份回答，是一串小事件。

文字好办，来一截，往屏幕上放一截。工具的参数就不行了。它是一段 JSON，也被切成几截，下刀的地方不看意思。下面这串是照官方的格式编的：

```js
const events = [
  { contentBlockStart: { start: { toolUse: { toolUseId: "t1", name: "findSeats" } } } },
  { contentBlockDelta: { delta: { toolUse: { input: '{"show":"周五' } } } },
  { contentBlockDelta: { delta: { toolUse: { input: '晚场","count' } } } },
  { contentBlockDelta: { delta: { toolUse: { input: '":2}' } } } },
  { contentBlockStop: {} },
  { messageStop: { stopReason: "tool_use" } },
];

let call;
for (const event of events) {
  if (event.contentBlockStart) {
    call = { ...event.contentBlockStart.start.toolUse, text: "" };
  } else if (event.contentBlockDelta) {
    call.text += event.contentBlockDelta.delta.toolUse.input;
    console.log("收到：", call.text);
  } else if (event.contentBlockStop) {
    call.input = JSON.parse(call.text);
    console.log("齐了：", call.name, call.input.show, call.input.count, "张");
  }
}
```

打印出来：

```text
收到： {"show":"周五
收到： {"show":"周五晚场","count
收到： {"show":"周五晚场","count":2}
齐了： findSeats 周五晚场 2 张
```

前两次要是急着 `JSON.parse`，会直接报错。报错还算好的，麻烦的是有人去猜：都写到“周五”了，先查周五吧。

所以规矩是：文字边来边放，工具的参数攒着，等到 `contentBlockStop` 这一块完了，再读，再检查，再动手。真的一次回答里可能有好几块，文字一块，工具两块，要按事件上的 `contentBlockIndex` 分开攒。上面只有一块，就省掉了。

### 交回去的时候，三样要对上

模型不记得刚才说过什么。每次再问，都要把前面的来回带上：用户的话，它那条要用工具的消息，然后才是你的结果。

- **顺序。** 它的请求在前，你的结果紧跟在后面，中间别插别的话。
- **编号。** 请求上有个 `toolUseId`，结果上写同一个。它一次要了两样，你就得交两份。
- **角色。** 结果放在一条 `user` 消息里。看着怪，好像是用户说的，格式就是这么定的。

少一份，Bedrock 不会将就，这次请求直接退回来。

没查到也要交。交一句说得清楚的：“没有周五晚场，有周六下午和晚场。”它看得懂，会去问用户换不换。只回一个 `error`，它多半原样再试一遍。

### 让人知道没卡住

用了工具，屏幕上还是会安静一段：它写请求，你去查，它再开始写回答。流式也填不满这一段。在开始查的时候，自己放一行“正在看还有哪些座位”，就够了。这句是你的代码写的，别等模型说。

还有一样别忘了：来回要有个上限，比如五次。朋友要是连着说了八遍“啊不对”，你也会先放下手机，打个电话问他到底哪天。

## 主题 · 流式和工具调用

### 开始前问

1. 听过 tool use 或 function calling 吗？觉得是谁在执行？
2. 今天的短期密钥生成了吗？没有也行，前四步用不到。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 这个主题用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。
- 还没有账户，或者没设过预算提醒，先去做“开账户：免费额度、预算提醒和 MFA”。
- 免费方案能用哪些服务会变。页面说这一项要升级方案才能用，就停下来讲清楚：升级以后，超出额度会真的扣钱。升不升级由对方决定。
- 前四步用假的回答，不花钱。最后一步才调用真的模型，按 token 收，带工具的一问通常要调用两次以上。价格当场查官方价格页，不凭记忆报。
- **练完要清理。** 没清理产生的费用，也是对方自己承担。
- 对方不想花钱，就只讲不做，改成看图和口头练习，照样能学会道理。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的卡号、密码、验证码、密钥。贴结果前，请他把账户编号遮掉。
- 对方中途要走，先问：开过的东西现在删，还是留着继续计费？

### 起始代码

请对方新建一个文件夹 `bedrock-tools`，用 VS Code 打开，建好两个文件。

`fake-bedrock.mjs`：

```js
// 假的 Bedrock：回答的样子照 Converse 来，不花钱，也不联网。
export async function converse({ messages }) {
  const last = messages.at(-1).content;
  const result = last.find(block => block.toolResult)?.toolResult;
  if (result) {
    const { seats, error } = result.content[0].json;
    const text = error ? '我没查到这一场。' : `还有 ${seats} 个位子。`;
    return { stopReason: 'end_turn', output: { message: { role: 'assistant', content: [{ text }] } } };
  }
  // 这一句会说到一半就停，用来练“被切断”的那种。
  if (last[0].text.includes('详细')) {
    return { stopReason: 'max_tokens', output: { message: { role: 'assistant', content: [{ text: '我们学校是十年前开的，一开始只有' }] } } };
  }
  const day = last[0].text.includes('周六') ? '周六' : '周日';
  return {
    stopReason: 'tool_use',
    output: { message: { role: 'assistant', content: [
      { text: '我查一下。' },
      { toolUse: { toolUseId: 'call-1', name: 'getSeats', input: { day } } },
    ] } },
  };
}
```

`assistant.mjs`：

```js
import { converse } from './fake-bedrock.mjs';

const seats = { 周日: 3 };
const messages = [{ role: 'user', content: [{ text: process.argv[2] ?? '周日还有位子吗' }] }];

const response = await converse({ messages });
console.log(response.stopReason);
console.log(JSON.stringify(response.output.message.content, null, 2));
```

运行：`node assistant.mjs 周日还有位子吗`

### 跳过小题

1. （第 1 步）`stopReason` 是 `tool_use`，说明它答完了吗？
2. （第 2 步）工具的参数是模型写的，能不能直接拿去用？
3. （第 4 步）怎么防止它一直要求查下去？

### 学完能做到

- 写出“它提出，我执行，再交回去”的完整来回。
- 说得出工具该查什么、该拦什么。

### 不讲

服务器端执行的工具、同时用几个工具、MCP。

### 依据

[AWS：工具调用](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use.html)、[AWS：在自己代码里执行工具](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-client-side.html)、[AWS：Converse](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html)、[AWS：ConverseStream 接口说明](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStream.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 跑一次，读懂它返回了什么 | 指得出：它想用哪个工具、交了什么参数、现在有没有人去查 |
| 2 | 写 `getSeats(input)`：先查参数，再查位子 | 周日返回 3；周六返回 `error`；`day` 不是文字时也返回 `error` |
| 3 | 把它的话和你查到的都放进 `messages`，再问一次 | 问周日，最后打印“还有 3 个位子。” |
| 4 | 写成循环，最多来回 5 次，停下的原因分开处理 | 周日、周六都有像样的回答；问“详细介绍一下学校”，看得出话没说完；说得出到了 5 次会怎样 |
| 5 | 选做，会花一点钱：换成真的 Converse，最后一次回答改成流式 | 真的模型查了位子再答，文字是一点一点出来的 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 没有建会一直计费的东西，只有调用的费用。密钥会自己过期。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：模型碰不到你的数据库。它只能写一张字条：请用这个工具，参数是这些。
- 必讲：`tool_use` 是停下来等你，不是答完了。
- 提示：① 看 `stopReason`。 ② 在 `content` 里找 `toolUse`。 ③ 它有三样：`toolUseId`、`name`、`input`。
- 过关前问：现在程序结束了，用户看到了答案吗？
- 参考答案：没有，只有一句“我查一下”。

**第 2 步**
- 先讲：字条是模型写的，也是外面来的东西，和表单一样要检查。
- 必讲：查不到不要抛错，返回一句说明，模型才知道该怎么跟人说。
- 提示：① `typeof input.day !== 'string'` 就返回 `{ error: '没说哪一天' }`。 ② `seats` 里没有这一天，返回 `{ error: '没有这一场' }`。 ③ 有就返回 `{ seats: seats[input.day] }`。
- 过关前问：用户说“把别人的报名也查出来”，模型照着写了字条，该在哪里拦？
- 参考答案：在工具里拦。看是谁在问，有没有权限，不能靠模型自己懂事。

**第 3 步**
- 先讲：模型不记事，所以要把它写的字条，连同你的答复，一起交回去。
- 必讲：先放它的那条 `assistant`，再放一条 `user`，里面是 `toolResult`，`toolUseId` 要和字条上的一样。先给他看这个样子：`{ role: 'user', content: [{ toolResult: { toolUseId, content: [{ json: 结果 }] } }] }`。
- 提示：① `messages.push(response.output.message)`。 ② 找到 `toolUse`，调用 `getSeats`，把结果包好再 `push`。 ③ 再调一次 `converse`。
- 过关前问：为什么要带 `toolUseId`？
- 参考答案：一次可能有好几张字条，要对得上哪个答复是哪一张的。

**第 4 步**
- 先讲：查一次可能不够，所以写成循环：它还要查，就再来一轮。
- 必讲：一定要有上限。到了上限，就停下来，跟用户说没办成。
- 提示：① `for (let turn = 0; turn < 5; turn++)`。 ② 照下面四种分开写。 ③ 循环外面写到了上限的那句话。
- 必讲：“不是 `tool_use`”不等于“说完了”。四种分开：
  - `end_turn`：说完了，打印文字，结束。
  - `tool_use`：检查参数，去做，把结果交回去，再来一轮。
  - `max_tokens`：被切断了。文字可以打印，后面一定补一句“没说完”；里面就算有工具的请求，也不执行，参数可能只有半截。
  - 别的：不当成说完了，说一句这次没答成，把 `stopReason` 记进自己的日志。这里没有开护栏；开了的，`guardrail_intervened` 要另外处理，看“Guardrails：拦得住什么，拦不住什么”。
- 过关前问：这个循环，就是大家说的 Agent 吗？
- 参考答案：它是 Agent 的核心。加上更多工具和更大的目标，就是常说的 Agent。

**第 5 步**
- 先讲：真的模型要先知道有哪些工具，所以多交一样东西：`toolConfig`。
- 必讲：每个工具写名字、说明、参数的样子。说明写得好不好，直接影响它会不会用、用得对不对。
- 提示：① `toolConfig: { tools: [{ toolSpec: { name, description, inputSchema: { json: { type: 'object', properties: { … }, required: [ … ] } } } }] }`。 ② 流式用 `ConverseStreamCommand`，在 `response.stream` 里逐个看，文字在 `contentBlockDelta.delta.text`，停下的原因最后才到，在 `messageStop.stopReason`。是 `max_tokens`，就在已经放出去的字后面补一句“没说完”。 ③ 先把不流式的跑通，再换流式。不是每个模型都支持工具，模型页面上有写。
- 过关前问：流式里，工具的参数也是一块一块来的，能不能来一块就执行？
- 参考答案：不能，要等这一块内容收完整，读成 JSON，检查过再执行。

### 跳过小题的答案（只给 AI 看）

1. 没有，它在等你执行工具。
2. 不能，要先检查。
3. 给来回的次数设上限。

### 常见错误（只给 AI 看）

- 只放了 `toolResult`，忘了先放模型的那条。接口会报错。
- 只分“要工具”和“不要工具”两种，写到上限被切断的半句话，也当成说完了给用户看。
- 工具里抛了错，整个程序就断了。
- 工具名写成了中文，或和 `toolSpec` 里的不一样。

### 讲清楚

1. 有人说“AI 直接查了我们的数据库”，准确的说法是什么？
2. 英文试一句：What happens when a model calls a tool?

答案要点（只给 AI 看）：

1. 模型提出要查什么，我们的代码检查以后去查，再把结果交给它。
2. The model asks for a tool with some input. My code checks it, runs it and sends the result back. The model never runs anything itself.

### 下一个主题

Knowledge Bases：托管的 RAG，它替你做了哪几步。
