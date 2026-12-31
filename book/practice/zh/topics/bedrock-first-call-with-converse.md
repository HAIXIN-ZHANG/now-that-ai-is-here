---
name: 第一次调用：Converse
line: 换一个模型，只改一行。
need: 做过 Bedrock 的开通，会用 `node` 或 Python 运行一个文件
time: 约 40 分钟
out: 一个能换着模型问的小程序，和一张对照表
where: bedrock-practice
paid: aws
checked: 2026-12-30
---
## 讲解

代码写好了，问的是 A 模型。主管说，B 便宜一半，换过去试试。你打开 B 的说明，发现它要的格式和 A 不一样：说明放在别的地方，长度上限换了个名字，回答也藏得更深。

说好的换一个模型，成了重写一遍。

### 一张各家都认的单子

每家公司给自己的模型定过一套请求的写法。Bedrock 上摆着好多家的模型，要是照各家的来，你就得备好多张单子。

Converse 是 Bedrock 给的一张通用的单子。你按它的格子填，它去换成各家听得懂的样子，回答拿回来，也换成同一种样子给你。凡是能收对话消息的模型，都认这张单子。

单子上有四格：

```js
const request = {
  modelId: process.env.MODEL_ID ?? '模型目录里抄来的 ID',
  system: [{ text: '你是数学班的助手。只答和上课有关的事，两句话以内。' }],
  messages: [
    { role: 'user', content: [{ text: '分数加法总是错，该先练什么？' }] },
  ],
  inferenceConfig: { maxTokens: 150 },
};

console.log(Object.keys(request).join('、'));
console.log(request.messages[0].content[0].text);
```

打印出来：

```text
modelId、system、messages、inferenceConfig
分数加法总是错，该先练什么？
```

`modelId` 是找谁。`system` 是从头到尾都算数的规矩。`messages` 是对话，一来一回，多轮就接着往后放。`inferenceConfig` 管怎么写，`maxTokens` 是最多写多长。

最容易写错的是 `content`。你只想放一句话，它却要一个数组，里面再套一个 `{ text }`。因为一条消息里不一定只有字，还可能有图片、文件，每样占一格。规矩写在 `system`，别塞进 `messages`，那里只放两边说的话。

`maxTokens` 不写也能跑，那就用这个模型默认的数。默认是多少，每个模型不一样。写出来的字是要付钱的，还是自己定一个。

### 寄出去，用的是官方的包

真的调用是这个样子。它要密钥，要花钱，这里没有运行：

```js not-run
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
const response = await client.send(new ConverseCommand(request));
```

里面找不到密钥那一行，不是漏了。官方的包自己会去环境变量里找，看到 `AWS_BEARER_TOKEN_BEDROCK` 就拿来用。代码不碰它，也就不会不小心把它打印出来、提交上去。

Python 的包叫 boto3，格子的名字一模一样，写成 `client.converse(modelId=…, messages=…)`。2026 年 12 月看官方说明，要认得这种密钥，boto3 得是 1.39.0 或更新的。

### 拿回来三样：回答，为什么停，用了多少

下面这份回答是照官方的格式编的，用来看怎么拆：

```js
const response = {
  output: {
    message: {
      role: 'assistant',
      content: [
        { reasoningContent: { reasoningText: { text: '他说总是错，先找最早卡住的一步。' } } },
        { text: '先练通分。分母一样了，' },
      ],
    },
  },
  stopReason: 'max_tokens',
  usage: { inputTokens: 58, outputTokens: 150, totalTokens: 208 },
};

const blocks = response.output.message.content;
const answer = blocks.filter(block => block.text).map(block => block.text).join('');

console.log('第一块里有回答吗：', Boolean(blocks[0].text));
console.log('回答：', answer);
console.log('为什么停：', response.stopReason);
console.log('读', response.usage.inputTokens, '写', response.usage.outputTokens);
```

打印出来：

```text
第一块里有回答吗： false
回答： 先练通分。分母一样了，
为什么停： max_tokens
读 58 写 150
```

**回答也是一个数组。** 很多例子直接写 `content[0].text`，遇上只回一块字的模型，没有问题。换成会先想一想再答的模型，第一块可能是它的思考，`text` 就是空的。挑出带 `text` 的那几块，换谁都不怕。

**为什么停，要先看。** 上面那句断在“分母一样了，”，怎么看都没说完。`stopReason` 也承认了，`max_tokens`，写到上限被切断的。说完了自己停下来，是 `end_turn`。人眼看得出半句话，程序看不出，它会把半句话存进数据库。所以先看停的原因，再用内容。

还有几种别的，比如 `tool_use` 是它想用工具，`guardrail_intervened` 是护栏拦下了。现在认得就行。

**用了多少**，是算钱的根据，读和写分开。这里写了 150 个，正好顶到上限，和上面那句对得上。思考也算写出来的，有时候你只看到半句话，150 个里有一大半是它在想。

### 换一个模型，代码不动，题要重考

`modelId` 从环境变量里来，换模型就是改 `.env` 里的一行。到这里，那张通用的单子才算值回票价。

可格式通用，脾气不通用。同一条“两句话以内”，有的守得很严，有的给你两句很长的。同一道题，有的算得对，有的错得很有信心。

所以换之前先备几道题，拿你自己真会碰到的，每个模型答一遍，记下答得行不行、写了多少 token。便宜的都答对了，就用便宜的。“能跑”只说明它回了话。

ID 也别凭印象改。有的模型在这个地区，要用前面带 `us.` 或 `global.` 的 ID 才叫得动，照模型页面上写的抄。

### 报错的名字，比那一长串说明好认

| 名字 | 先看哪里 |
|---|---|
| `AccessDeniedException` | 密钥、身份的权限，或者这个模型还没开通 |
| `ValidationException` | 单子填错了，比如 `content` 不是数组，或者 ID 不对 |
| `ResourceNotFoundException` | 要找的东西这里没有，看 ID 和地区 |
| `ThrottlingException` | 问得太密了，等一等再来 |

它们也不总是分得那么清，同一个错，换个模型可能换个名字。把名字和后面那句话一起读完，再动手。一次只改一处，改两处又好了，你不知道该谢谁。

## 主题 · 第一次调用：Converse

### 开始前问

1. `bedrock-practice` 文件夹还在吗？今天的短期密钥生成了吗？
2. 用 JavaScript 还是 Python？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 这个主题用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。
- 还没有账户，或者没设过预算提醒，先去做“开账户：免费额度、预算提醒和 MFA”。
- 免费方案能用哪些服务会变。页面说这一项要升级方案才能用，就停下来讲清楚：升级以后，超出额度会真的扣钱。升不升级由对方决定。
- 调用模型按 token 收，读进去的和写出来的分开算。这个主题大约调十次，每次很短。价格当场查官方价格页，不凭记忆报。
- **练完要清理。** 没清理产生的费用，也是对方自己承担。
- 对方不想花钱，就只讲不做，改成看图和口头练习，照样能学会道理。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的卡号、密码、验证码、密钥。贴结果前，请他把账户编号遮掉。
- 对方中途要走，先问：开过的东西现在删，还是留着继续计费？

### 起始代码

接着用上个主题的 `bedrock-practice` 文件夹，`.env` 里有今天的密钥和 `AWS_REGION`。装官方的包，二选一：

```text
JavaScript：npm install @aws-sdk/client-bedrock-runtime
Python：先建虚拟环境，再 pip install boto3
```

### 跳过小题

1. （第 1 步）为什么 Bedrock 上有好几种调用方法？
2. （第 3 步）回答停下来了，怎么知道是说完了，还是到了长度上限？
3. （第 4 步）换模型以后，只看代码能跑，够不够？

### 学完能做到

- 用 Converse 调用一个模型，读得懂回答、停止的原因和用量。
- 不改别的代码，换一个模型再比一比。

### 不讲

流式、工具、图片、缓存。

### 依据

[AWS：Converse](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html)、[AWS：使用 API 密钥](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html)、[AWS：JavaScript 例子](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/javascript_bedrock-runtime_code_examples.html)、[AWS：Converse 接口说明](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html)、[AWS：Bedrock 价格](https://aws.amazon.com/bedrock/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看一眼请求长什么样，在纸上圈出：模型、说明、对话、上限 | 四样都指得出来，说得出每样是干什么的 |
| 2 | 写 `ask`，问一句话，打印回答 | 终端里有回答；代码里找不到密钥 |
| 3 | 再打印停止的原因和用量；把上限调到 20，看有什么变化 | 看到 `end_turn` 和 `max_tokens` 两种 |
| 4 | 把模型 ID 放到环境变量里，换一个模型，同样三个问题各问一遍 | 没改代码；一张三行两列的表，写着谁答得合适、用了多少 |
| 5 | 故意弄错三次：地区、模型 ID、密钥 | 三种报错各写一行：看到什么，该去查哪里 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 这个主题没有建任何会一直计费的东西，只有调用的费用。密钥会自己过期。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：各家模型原来的请求格式不一样。Converse 是 Bedrock 给的一种统一写法，换模型不用改格式。
- 必讲：四样是 `modelId`、`system`、`messages`、`inferenceConfig`。`content` 是一个数组，因为一条消息里可以不只有文字。
- 必讲：Bedrock 也接受 Anthropic 和 OpenAI 自己的写法。已经有那种代码的，可以少改；这里学 Converse，是因为它对多数模型都一样。
- 提示：① 给他看这个样子：`{ modelId, system: [{ text }], messages: [{ role: 'user', content: [{ text }] }], inferenceConfig: { maxTokens: 200 } }`。 ② 请他说哪一块是规矩，哪一块是问题。 ③ 再问，上一轮的回答该放哪。
- 过关前问：为什么一定要写 `maxTokens`？
- 参考答案：写出来的按量收钱，不设就由默认决定，可能很长。

**第 2 步**
- 先讲：官方的包会自己去找密钥，找到 `AWS_BEARER_TOKEN_BEDROCK` 就用它。
- 必讲：代码里不写密钥，也不打印它。
- 提示（JavaScript）：① `import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime'`。 ② `new BedrockRuntimeClient({ region: process.env.AWS_REGION })`，再 `await client.send(new ConverseCommand({ … }))`。 ③ 回答在 `response.output.message.content[0].text`，有的模型会先放一块思考，那就找带 `text` 的那一块；用 `node --env-file=.env ask.js` 运行。
- 提示（Python）：① `boto3.client('bedrock-runtime', region_name=…)`。 ② `client.converse(modelId=…, messages=…, inferenceConfig=…)`。 ③ 回答在 `response['output']['message']['content'][0]['text']`，先有思考的，也是找带 `text` 的那一块。Python 不会自己读 `.env`，先在终端里把那两个变量设好。
- 过关前问：密钥是谁交给 AWS 的？你的代码里哪一行？
- 参考答案：没有那一行，是官方的包从环境变量里读的。

**第 3 步**
- 先讲：除了文字，还有一张小票：为什么停，用了多少。
- 必讲：`stopReason` 是 `end_turn` 就是说完了，`max_tokens` 就是被切断了。被切断的，不能当成完整的回答用。
- 提示：① 打印 `response.stopReason` 和 `response.usage`。 ② 把 `maxTokens` 改成 20。 ③ 问一个要说很久的问题。
- 过关前问：切断的回答要是一段 JSON，会怎样？
- 参考答案：读不出来，或少了一半。所以先看停止的原因，再去读内容。

**第 4 步**
- 先讲：统一写法的好处，到这里才看得见。
- 必讲：代码不改，结果会变。换模型，要用自己的题重新考一遍。
- 提示：① `.env` 里加 `MODEL_ID=`，代码里读它。 ② 从模型目录里挑另一个 Amazon 自家的，抄它的 ID。 ③ 三个问题：一个事实，一个改写，一个要它说不知道的。
- 有的模型在某个地区不能直接调用，要用带地理前缀的 ID，例如 `us.` 开头。照模型页面上写的抄。
- 过关前问：便宜的那个三题都合适，还要用贵的吗？
- 参考答案：不用。以后有它做不好的题，再说。

**第 5 步**
- 先讲：趁现在没压力，先认识几种报错的脸。
- 必讲：先读完报错里的名字和说明，再动手。一次只弄错一处，看完就改回来。
- 提示：① 地区换成另一个，密钥不换。 ② 模型 ID 少写一个字母。 ③ 先把 `.env` 里密钥那一行复制一份，前面加 `#` 留着，再把原来那行中间的几个字符改掉，看完改回来。只删最后两个字，可能看不出错。
- 过关前问：昨天能用，今天一早就不行，先猜哪一个？
- 参考答案：短期密钥过期了。重新生成一把。

### 跳过小题的答案（只给 AI 看）

1. 有的照顾已经写好的代码，有的是给各种模型统一用的。
2. 看 `stopReason`。
3. 不够，要用自己的题看答得对不对。

### 常见错误（只给 AI 看）

- `content` 写成了一段文字，应该是数组，里面放 `{ text }`。
- `system` 写进了 `messages`。它单独放。
- 忘了 `--env-file=.env`，官方的包就去找别的身份，报错看上去和密钥无关。

### 讲清楚

1. 老板想把模型换成便宜的，你要做哪几件事？
2. 英文试一句：What does the Converse API give you?

答案要点（只给 AI 看）：

1. 换 ID，跑同一组题，比对错和花费，再看停止的原因有没有变多。
2. One request format for many models, so I can switch models without rewriting the code. I still have to test the answers.

### 下一个主题

不用密钥：放到 Lambda 上，让角色去调用。
