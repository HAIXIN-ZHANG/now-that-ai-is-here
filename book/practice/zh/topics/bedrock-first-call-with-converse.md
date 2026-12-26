---
name: 第一次调用：Converse
line: 换一个模型，只改一行。
need: 做过 Bedrock 的开通，会用 `node` 或 Python 运行一个文件
time: 约 40 分钟
out: 一个能换着模型问的小程序，和一张对照表
where: bedrock-practice
paid: aws
checked: 2026-12-25
---
## 主题 · 第一次调用：Converse

### 开始前问

1. `bedrock-practice` 文件夹还在吗？今天的短期密钥生成了吗？
2. 用 JavaScript 还是 Python？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 这个主题用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。
- 还没有账户，或者没设过预算提醒，先去做“开账号：免费额度、预算提醒和 MFA”。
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
- 提示（JavaScript）：① `import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime'`。 ② `new BedrockRuntimeClient({ region: process.env.AWS_REGION })`，再 `await client.send(new ConverseCommand({ … }))`。 ③ 回答在 `response.output.message.content[0].text`；用 `node --env-file=.env ask.js` 运行。
- 提示（Python）：① `boto3.client('bedrock-runtime', region_name=…)`。 ② `client.converse(modelId=…, messages=…, inferenceConfig=…)`。 ③ 回答在 `response['output']['message']['content'][0]['text']`。Python 不会自己读 `.env`，先在终端里把那两个变量设好。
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
