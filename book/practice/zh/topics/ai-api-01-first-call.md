---
name: 第一次调用，密钥放在后端
line: 让自己的代码开口问一次 AI。
need: 会一点 JavaScript，会运行 Node.js，知道 `.gitignore`
time: 约 50 分钟
out: 一个会回答问题的小后端，浏览器里看不到密钥
paid: ai
checked: 2026-12-30
---
## 讲解

你每个月给 Claude 或 ChatGPT 付着月费，聊得挺好。今天想让自己写的小网页也能答话，照着例子敲完，一运行，回来一行英文：没有余额。

月费明明刚扣过。

### 聊天是一本账，API 是另一本

聊天的网页和手机上的 App，是做好的产品，你付月费，坐下就用。API 是给程序用的门：你的代码把一段字送进去，等一会儿，拿回一段字，用多少算多少。两边分开开户，分开收钱。有的套餐每月送一点 API 额度，送不送、送多少，看自己的账单页。

第一次用，账户里得先有钱。2026 年 12 月 30 日去查 OpenAI 的帮助页，最少充 5 美元，一年后过期，一般不退。这种数说变就变，充之前自己再看一眼。

比充多少更要紧的，是它什么时候停。三样东西长得很像：

| 名字 | 到了那个数 |
|---|---|
| 提醒 | 给你发封信，照样花 |
| 上限 | 调用开始失败。可能晚一小会儿才停，多花一点 |
| 自动充值 | 余额低了，自己去刷你的卡 |

自动充值先关着。OpenAI 在你设付款方式的时候，默认替你开着，要自己关。Claude 的每月上限，在它的网站上设。OpenAI 那边，普通的提醒拦不住花钱，要另外打开硬上限。它家的帮助页还说，余额用完也不一定当场就停，会有一小截花过头，从下次充的钱里扣。

### 密钥就是一串能花钱的字

程序没有脸，也不会输密码。它靠一串很长的字证明自己是你，这串字叫 API key，密钥。谁拿着它，谁就能用你的钱问问题。

它通常只完整显示一次，所以生成的时候就要放好。放在 `.env` 里，一行一个，等号两边不留空格：

```text
ANTHROPIC_API_KEY=这里是那一长串
```

`.env` 要先写进 `.gitignore`，再往里放密钥。顺序反过来，中间手快提交了一次，它就进了 Git 的历史，后来删掉文件也还翻得到。

万一漏出去了，先去网站上作废，再换一把新的。先撤回消息没有用，看到的人已经看到了。

### 寄一段字过去，收回一段字和一张小票

调用一次是什么样子，拿 Claude 的 JavaScript 包来看。这一段要密钥，要花钱，这里没有运行，只看形状：

```js not-run
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic(); // 它自己去读 ANTHROPIC_API_KEY
const message = await client.messages.create({
  model: '从官方模型页抄来的名字',
  max_tokens: 300,
  messages: [{ role: 'user', content: '用一句话说说什么是分数。' }],
});

for (const block of message.content) {
  if (block.type === 'text') console.log(block.text);
}
console.log(message.usage.input_tokens, message.usage.output_tokens);
```

寄过去三样：找哪个模型，回答最多写多长，你说了什么。收回来的 `content` 是一串小块，因为里面不一定只有回答，有的模型会先放一块思考，所以挑 `text` 那种来打印。最后一行就是小票：读进去多少 token，写出来多少。

OpenAI 的包，样子差不多：`client.responses.create`，问题放在 `input` 里，回答在 `response.output_text`。

小票怎么换成钱？读和写是两个单价，一般按每 100 万个 token 标。编两个好算的价：读 2 元，写 10 元。这一次读了 31 个，写了 90 个：

```js
const readPrice = 2 / 1_000_000;
const writePrice = 10 / 1_000_000;
const once = 31 * readPrice + 90 * writePrice;

console.log('一次', once.toFixed(6), '元');
console.log('五千次', (once * 5000).toFixed(2), '元');
```

打印出来：

```text
一次 0.000962 元
五千次 4.81 元
```

一次不到一分钱的十分之一，所以试一试不用心疼。怕的是忘了写停的循环，它不心疼，也不睡觉。

### 浏览器是别人的地盘

小网页要问模型，最顺手的办法，是在网页的代码里直接调用。这样一来，密钥就得跟着网页一起送到每个人的电脑上。按一下 F12，它就在那里。换个变量名、藏进打包后的文件里，都一样，浏览器读得到的，人也读得到。

所以中间要站一个自己的后端。网页把问题交给后端，后端拿着密钥去问，再把回答送回来。下面这个能跑，模型是假的，密钥也是假的：

```js
import { createServer } from 'node:http';

const key = 'pretend-key-123';
async function askPretendModel(question, key) {
  return key ? '分数就是把一个东西平均分，取其中几份。' : '没有密钥';
}

const server = createServer(async (request, response) => {
  if (request.url === '/') return response.end('<button>问一问</button>');
  response.end(await askPretendModel('什么是分数？', key));
});
await new Promise(ready => server.listen(0, '127.0.0.1', ready));

const home = 'http://127.0.0.1:' + server.address().port;
const page = await (await fetch(home + '/')).text();
const answer = await (await fetch(home + '/ask')).text();
console.log('页面：', page);
console.log('回答：', answer);
console.log('浏览器拿到的字里有密钥吗：', (page + answer).includes(key));
server.close();
```

打印出来：

```text
页面： <button>问一问</button>
回答： 分数就是把一个东西平均分，取其中几份。
浏览器拿到的字里有密钥吗： false
```

密钥用上了，可它一步也没出过后端。

这只解决了一半。别人偷不走钥匙，还可以一直来敲门，每敲一次都是你付钱。真要放到网上，得有登录，得限制一个人一天能问几次，问题也得限制长度，不然有人贴一整本书进来，请你总结。

### 出错的时候，先看是哪一种

- **401**：它不认得你。多半是密钥没读到，或者抄漏了一截。打印一句“读到了没有”就够，别把密钥本身打印出来。
- **说余额不够、超过上限**：代码没坏，去账单页看。
- **找不到模型**：名字写错了，或者那个模型已经退休。去官方页面抄新的。
- **回答断在半句**：碰到了 `max_tokens`。

你的小网页现在会答话了。你再问它一句“那第二种呢”，它会反问你，什么第二种。

## 主题 · 第一次调用，密钥放在后端

### 开始前问

1. `node --version` 打出什么？
2. 平时用 Claude 还是 ChatGPT？以前用过 API 吗？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 这个主题要在代码里调用 AI，**用的是 API，和 Claude、ChatGPT 的月费分开收钱**。有些套餐会送一点 API 额度，看自己账单页上写的。
- 要先充值，按用量扣，用完了调用就会失败，得自己再充。查到的最低一次是 5 美元，一年后过期，一般不退。金额会变，充之前看官方页面。
- **自动充值先关掉。** 开着的话，余额低了会自己再扣卡。OpenAI 在设置付款时默认是开着的，要自己关。
- 选哪家：平时用哪家，就先用哪家。两家都行，概念是一样的。
- 模型选当前最便宜的那一档，练习够用。名字和价格当场查官方价格页，不凭记忆报。
- 花费由对方自己负责。对方不想充值，就只讲不做，用写好的假回复练代码。

带的时候：

- 循环、重试、批量调用之前，先估一估会调多少次。
- 不要对方的卡号和 key。key 不小心贴进来了，请他马上去网站作废，换一个。

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir ai-first-call &&
cd ai-first-call &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
npm init -y &&
npm pkg set type=module &&
printf ".env\nnode_modules/\n" > .gitignore &&
git add . &&
git commit -m "开始项目"
```

### 跳过小题

1. 买了 Claude 或 ChatGPT 的月费，API 就能随便用吗？
2. 为什么不能在浏览器的代码里直接调用？
3. 余额用完会怎样？

### 学完能做到

- 自己开好 API 账户，管住花费。
- 从后端调用一次模型，看得懂用了多少。
- 说得清密钥为什么不能放在前端。

### 不讲

流式输出、多轮对话、重试、框架。

### 依据

[Claude：开始使用](https://platform.claude.com/docs/en/get-started)、[Claude：价格](https://platform.claude.com/docs/en/about-claude/pricing)、[Claude：花费上限](https://platform.claude.com/docs/en/api/rate-limits)、[OpenAI：开始使用](https://developers.openai.com/api/docs/quickstart)、[OpenAI：价格](https://developers.openai.com/api/docs/pricing)、[OpenAI：预付费](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 选一家，开 API 账户，充最少的钱，设好上限 | 说得出充了多少、自动充值关没关、花到多少会停 |
| 2 | 建一个密钥，放进 `.env` | `.env` 里有密钥，`git status` 看不到这个文件 |
| 3 | 写 `ask.js`，问模型一句话，打印回答和用量 | 终端里有回答，也有输入和输出用了多少 token |
| 4 | 写一个小后端，页面把问题发给它，由它去问模型 | 浏览器里看得到回答；在开发者工具的 Network 和 Sources 里都找不到密钥 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 关掉本地的后端。
- 还要接着学，密钥就留着，记下它叫什么。不学了，去密钥那一页，对上名字，只删这次新建的那一把，以前建的不碰，别的程序可能正用着。
- 看一眼用量页，对一对这次花了多少。确认自动充值还关着。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：API 账户和聊天的账户是两本账。先设上限，再写代码。
- 必讲：官网上的“上限”有的只是提醒，要看清是不是真的会停。
- 提示：① 从官方“开始使用”那一页进，不点广告。 ② 在账单页看自动充值，先关着。 ③ Claude 在花费上限那里设每月上限；OpenAI 要打开“硬上限”，不然只是提醒。
- 过关前问：代码写错了，一夜循环调用了一万次，会发生什么？
- 参考答案：余额或上限用完，调用就会开始失败，但不一定当场就停，可能多花一点；已经花掉的不退；开着自动充值，还会继续扣。

**第 2 步**
- 先讲：密钥就是能花你钱的密码，通常只完整显示一次。
- 必讲：密钥只放 `.env`，先写 `.gitignore`，再写密钥。
- 提示：① 起始代码的 `.gitignore` 已经写了 `.env`，先确认。 ② Claude 的变量名是 `ANTHROPIC_API_KEY`，OpenAI 是 `OPENAI_API_KEY`。 ③ 写成 `名字=值`，中间不加空格。
- 过关前问：密钥不小心发到群里了，第一件事做什么？
- 参考答案：去网站作废它，再换新的。

**第 3 步**
- 先讲：你的代码发一段文字过去，等一会儿，收到文字和一张小票。小票就是用量。
- 必讲：返回里有用量，输入和输出都算钱。
- 提示：① 装官方的包：`@anthropic-ai/sdk` 或 `openai`。 ② 照官方“开始使用”的最小例子写，模型换成当前最便宜的那一档。 ③ 用 `node --env-file=.env ask.js` 运行，不用再装别的包。
- 过关前问：这一次大约花了多少钱？怎么算的？
- 参考答案：输入和输出的 token 各乘各的单价，再加起来。价格看官方价格页。

**第 4 步**
- 先讲：浏览器是别人的地盘，放进去的东西都看得到。后端是你的地盘。
- 必讲：密钥留在后端，前端只和自己的后端说话。
- 提示：① 用 Node 自带的 `node:http`，一个地址给页面，一个地址收问题。 ② 密钥只在后端的代码里读。 ③ 限制问题的长度，别人发一本书过来，也是你付钱。
- 过关前问：把密钥藏在后端，就没人能花你的钱了吗？
- 参考答案：还能，别人可以一直请求你的后端。放到网上以前，要加登录和限制次数。

### 跳过小题的答案（只给 AI 看）

1. 不能，API 分开收钱。
2. 打开网页的人都能看到密钥，拿去花你的钱。
3. 调用会失败；开了自动充值，就会再扣一次卡。

### 常见错误（只给 AI 看）

- 看到 401，多半是密钥没读到或写错。先打印“有没有读到”，不打印密钥本身。
- 提示余额不足，以为代码坏了。去账单页看余额。
- 把密钥写进前端，或放进会打包到前端的环境变量里。马上作废，换新的。

### 讲清楚

1. 为什么浏览器不能直接去问模型？
2. 英文试一句：Where do you keep your API key?

答案要点（只给 AI 看）：

1. 密钥会露出来，谁都能拿去花你的钱，也没地方限制次数。
2. On the server, in an environment variable. It never goes to the browser or into Git, and I set a spending limit in case it leaks.
