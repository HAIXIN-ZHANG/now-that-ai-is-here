---
name: 超时、限流和重试
line: 它说忙，你一直催，它就更忙。
need: 做过第一次调用，会用 `try...catch`，知道状态码
time: 约 50 分钟
out: 一个知道什么时候再试、什么时候算了的调用函数
paid: ai
checked: 2026-12-25
---
## 主题 · 超时、限流和重试

### 开始前问

1. 遇到过“请求太多，请稍后再试”吗？当时怎么做的？
2. 429、400、503，见过哪几个？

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

请对方新建一个文件夹 `ai-retry`，用 VS Code 打开，建好两个文件。

`fake-model.mjs`：

```js
// 假的模型，专门出问题。不花钱，也不联网。
import { setTimeout as wait } from 'node:timers/promises';

const plans = { 忙一下: [429, 429, 200], 一直忙: [503], 卡住: ['卡'], 写错了: [400] };
let calls = 0;

export async function askModel(kind, { signal } = {}) {
  const plan = plans[kind];
  const now = plan[Math.min(calls++, plan.length - 1)];
  console.log(`第 ${calls} 次调用`);
  if (now === '卡') {
    try { await wait(60_000, undefined, { signal }); } catch { throw signal.reason; }
  }
  if (now === 200) return '周日还有 3 个位子。';
  throw Object.assign(new Error('出错了 ' + now), { status: now, retryAfter: now === 429 ? 1 : undefined });
}
```

`ask.mjs`：

```js
import { askModel } from './fake-model.mjs';

const kind = process.argv[2] ?? '忙一下';
console.log(await askModel(kind));
```

运行：`node ask.mjs 忙一下`。后面还可以换成 `一直忙`、`卡住`、`写错了`。卡住了按 Ctrl + C。

### 跳过小题

1. （第 1 步）400 和 429，哪一个再试一次可能会好？
2. （第 3 步）每次失败都马上再试，有什么不好？
3. （第 5 步）官方的包自己会重试吗？

### 学完能做到

- 看到一个错误，决定得了再试还是不试。
- 给等待时间和重试次数都定上限。

### 不讲

排队系统、换一家备用、熔断器。

### 依据

[Claude：错误](https://platform.claude.com/docs/en/api/errors)、[Claude：TypeScript 包的重试和超时](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript)、[OpenAI：错误码](https://developers.openai.com/api/docs/guides/error-codes)、[OpenAI：限流](https://developers.openai.com/api/docs/guides/rate-limits)、[MDN：AbortSignal.timeout](https://developer.mozilla.org/zh-CN/docs/Web/API/AbortSignal/timeout_static)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 四种情况各跑一次，填一张表：看到什么，再试会不会好 | 四行都填了；“写错了”那一行写的是不会好 |
| 2 | 给每次调用加上 2 秒的时限 | `卡住` 那一种，大约 2 秒就有结果，不用按 Ctrl + C |
| 3 | 写 `askWithRetry`：值得试的才试，最多一共 3 次，中间要等 | `忙一下` 第 3 次成功；`一直忙` 试 3 次就停；`写错了` 只试 1 次 |
| 4 | 把三种失败翻成给用户看的话 | 每句都说清：现在怎样，你可以怎么做；没有状态码 |
| 5 | 选做，会花一点钱：换成官方的包，不再自己套一层重试 | 说得出这个包默认试几次、等多久，设好自己的上限，真的调通一次 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 关掉还在跑的程序。
- 没做最后一步的，到这里就好，没有花钱。
- 做了最后一步的：还要接着学，密钥就留着，记下它叫什么；不学了，就去密钥那一页删掉。
- 看一眼用量页，对一对这次花了多少。确认自动充值还关着。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：失败分两种：等一下可能会好的，和等多久都没用的。
- 必讲：429 是你问得太快或额度到了；5xx 是那边出了问题；400 是你写错了；401 是密钥不对。余额用完在有的服务里也是 429，那一种再试没有用，要看错误里写的原因。
- 提示：① 一种一种跑。 ② `卡住` 等十秒就按 Ctrl + C。 ③ 表的最后一列只写“会”或“不会”。
- 过关前问：同样是 429，怎么分得出是太快，还是没钱了？
- 参考答案：看错误里的代码和说明，不能只看状态码。

**第 2 步**
- 先讲：没有回音，比明说不行更麻烦。所以要自己定：等多久就不等了。
- 必讲：`AbortSignal.timeout(2000)` 会给你一个 2 秒后自动喊停的 `signal`。真的模型回答慢，时限要放长，2 秒是为了练习。
- 提示：① 交给它：`askModel(kind, { signal: AbortSignal.timeout(2000) })`。 ② 外面用 `try...catch`，打印 `error.name`。 ③ 名字应该是 `TimeoutError`。
- 过关前问：你这边不等了，那边就一定没做、没收钱吗？
- 参考答案：不一定。它可能已经做完了，只是没送到。所以重试也可能多花一次钱。

**第 3 步**
- 先讲：很多人同时被挡，又同时再来，就又被挡。所以要等，而且每次等得更久，大家错开。
- 必讲：等多久：它说了 `retryAfter`，就至少等那么久；没说就 1 秒、2 秒地翻倍，再加一点随机。最后一次失败，直接把错误抛出去，不再等。
- 提示：① 先写判断：`error.name === 'TimeoutError' || error.status === 429 || error.status >= 500`。 ② 用 `for (let turn = 1; turn <= 3; turn++)`，成功就 `return`。 ③ 在 `catch` 里：不值得试，或者 `turn === 3`，就 `throw error`；否则等一下。
- 过关前问：每次调用都要建一个新的 `AbortSignal.timeout`，为什么？
- 参考答案：旧的那个已经响过了，再拿去用，一开始就是停的。

**第 4 步**
- 先讲：用户不关心 503，只想知道现在怎么办。
- 必讲：用户写的字不能丢。等得久的时候，要让人看到还在试。
- 提示：① 忙：过一会儿再试。 ② 超时：可能是网络慢。 ③ 写错了：这是我们的问题，用户怎么试都没用，自己要记下来去修。
- 过关前问：三次都失败，最多让用户等了多久？
- 参考答案：把每次的时限和中间等的加起来。按这里的数，都是超时的话，大约 2+1+2+2+2，9 秒多一点。

**第 5 步**
- 先讲：官方的包多半已经替你做了这些。自己再套一层，次数会乘起来。
- 必讲：写这份 prompt 时查到，Claude 和 OpenAI 的 TypeScript 包默认都会再试 2 次，也就是最多 3 次。数字会变，当场看官方说明。
- 提示：① 在官方说明里找 retries 和 timeout。 ② 建客户端时写上自己的 `maxRetries` 和时限。 ③ 把自己写的 `askWithRetry` 先拿掉，再调一次。
- 过关前问：自己套 3 次，里面的包也是 3 次，最多会调几次？
- 参考答案：9 次。

### 跳过小题的答案（只给 AI 看）

1. 429 可能会好，400 不会。
2. 对方更忙，自己也更容易一直被挡，还多花钱。
3. 多半会，先看说明，不要叠加。

### 常见错误（只给 AI 看）

- 什么错都重试，把 400 也试了三遍。
- 等的那一行忘了 `await`，其实没有等。
- 重试的是“扣钱”“发邮件”这种动作，做了两遍。重试之前，先想做两次会不会出事。

### 讲清楚

1. 限流是在为难你吗？它在保护谁？
2. 英文试一句：How do you handle a 429 from an AI API?

答案要点（只给 AI 看）：

1. 保护服务和别的用户，也保护你不会一下花掉很多钱。
2. I wait as long as it asks, retry a couple of times with longer waits, and then show a clear message.

### 下一个主题

记下用量，算一次多少钱：月底账单来之前，先知道钱花在哪。
