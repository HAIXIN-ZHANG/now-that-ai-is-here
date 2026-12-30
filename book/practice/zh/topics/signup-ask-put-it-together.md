---
name: 合起来做：问得到还剩几个位子
line: 它不许估，先去数，数完再开口。
need: 知道模型只提出、代码来执行，有第 2 版做完的报名接口和报名页
time: 约 75 分钟
out: 报名页上一个会答话的框，位子是当场数的，名单它拿不到
where: signup-api
paid: ai
checked: 2026-12-31
---
## 讲解

豆腐摊的老板要去吃饭，留外甥看摊子。

外甥八岁，嘴甜，什么都答得上来。有人问，还有豆腐吗？他说，有！还多着呢！

豆腐盖着一块湿布。摊子太高，他够不着，也没掀开看过。

### 够不着的，喊一声

老板回来，没有骂他，只多定了一条：有人问起，先喊隔壁卖菜的姨。姨掀开布，数一数，告诉你几块，你再照着说。

下面这段存成 `stall.mjs`，用 `node stall.mjs` 跑一下。姨会做的事都写在一张单子上，单子上没有的，她不做。

```js
let tofu = 4;
const aunt = { 数豆腐: () => tofu };

function call(note) {
  return Object.hasOwn(aunt, note) ? aunt[note]() : '没这回事';
}

function kid(seen) {
  return seen === undefined ? '有！还多着呢！' : '还有 ' + seen + ' 块。';
}

console.log('张口就来：' + kid());
console.log('喊过一声：' + kid(call('数豆腐')));
tofu -= 1;
console.log('卖掉一块：' + kid(call('数豆腐')));
console.log('翻赊账本：' + call('翻赊账本'));
```

打印出来：

```text
张口就来：有！还多着呢！
喊过一声：还有 4 块。
卖掉一块：还有 3 块。
翻赊账本：没这回事
```

第二行到第三行，没有人去教外甥新的话。豆腐少了一块，他说的数就跟着少一个。

报名页上的模型就是这个外甥，姨是你的代码。会有人想出另一个办法：把“英语还剩 10 个”写进说明里，它不就知道了吗？那是早上写在他手心里的数。小林一报名，手心里还是 10。

### 赊账本不在摊子上

街坊里谁欠着豆腐钱，记在一个本子上。老板可以嘱咐外甥，别跟人说。八岁的孩子，拿一根棒棒糖就能问出来。

老板没有嘱咐，他把本子带走了。

名单也这么办。在说明里写“不要透露谁报了名”，是嘱咐，有用，不保险。查位子的那个函数，本来就只交出课名、时间和还剩几个，名字从来没有走到模型跟前，它想说漏嘴也没得说。收钱也一样，钱匣子没给他，他就卖不出去东西。

所以哄它、骗它、装成老师问它，都可以试试。你要看的不是它嘴紧不紧，是它手里有什么。

### 他说三块，布底下是四块

姨明明喊的是四块，外甥转过头，说成了三块。数没错，话错了。这种事不常有，也不会没有。

摊子上其实还有个办法：姨数完，顺手在小黑板上写个 4，摆在外甥旁边。买的人听他说，也看一眼黑板。

页面上也摆一块黑板。模型那句话下面，列出刚查到的几门课和位子，这几行由你的代码放上去，不经过它的嘴。两边对不上，信黑板。

### 他睡着了，豆腐照卖

外甥也有趴在案板上睡着的时候。买豆腐的不用叫醒他，把钱给姨，拿了就走。

问一句话，要等别人家的电脑回，它会慢，会断，用多了还要花钱。报名用不着它。所以给它定个时限，也定个一天最多问几次，到了就老实说一声，请人看上面的表。它在的时候方便一点，不在的时候，什么都不少。

## 主题 · 合起来做：问得到还剩几个位子

### 开始前问

1. 第 2 版的接口和页面还在吗？开起来，两边都看得到三门课吗？
2. 做过“工具调用：模型只提出，代码来执行”吗？说说谁动的手。
3. 想用真的模型试最后一步吗？那一步会花一点钱，可以不做。

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，就进第 1 步。到了最后一步，真的要调用之前，先说这次最多调几次、大约多少钱，等他亲口说“知道了，费用我自己承担”，才调。

- **前面几步都用假的回答练，不花钱。** 只有最后一步真的调用 AI，那一步可以不做。
- 真的调用走的是 API，和 Claude、ChatGPT 的月费分开，按用量扣钱，花费由对方自己负责。
- 账户、上限和自动充值，在“第一次调用，密钥放在后端”那个主题里设过。没做过，又想做最后一步，就先去做它。
- 模型选当前最便宜的那一档，练习够用。名字和价格当场查官方价格页，不凭记忆报。
- 不想花钱，就停在假的回答那里，最后一步只讲不做，照样算学完。

带的时候：

- 循环、重试、批量调用之前，先估一估会调多少次。官方的包失败了自己会再试，那几次也算进去。
- 不要对方的卡号和 key。key 不小心贴进来了，请他马上去网站作废，换一个。

### 起始代码

接着用第 2 版的两个文件夹：`signup-api` 里有做完的 `desk.ts` 和 `desk.sql`，`react-signup` 里有做完的报名页。没有的，先去做“合起来做：报名接口”和“合起来做：换个浏览器，名单还在”。

**先看一眼 `MODEL_NAME`。** 敲 `echo "$MODEL_NAME"`，打印出名字来，是以前用真模型留下的，敲 `unset MODEL_NAME`，每个要用的终端都看一眼。它留着，前四步也可能去问真的模型，要花钱。以前做过最后一步的，那条带 `MODEL_NAME=` 的命令这会儿也不要翻出来用。

**再看第 2 版还开不开得起来。** 开一个终端，进到 `signup-api`，照那时候写的 `README.md` 把数据库接进来：运行 `source ../signup-db/pg.sh`，走 Docker 那条路的，再把那几个 `PG` 开头的变量设一遍。用 `psql -Atc 'SELECT current_database()'` 看清连的是练习的那个库，再跑一次 `psql -f desk.sql`（Docker 是 `psql < desk.sql`），名单回到开头。再运行 `node --watch desk.ts`，用 `curl http://127.0.0.1:3000/api/courses` 看得到三门课和 `left`，再往下做。

**再加三个文件。** 都在 `signup-api` 里新建。已经有同名的，先看是不是要留的，要留就换个名字。

`model.ts`，说好模型收到什么、交回什么。换哪一家的模型，都照这个样子：

```ts
import { pretend } from './fake-model.ts';

// 字条：它想用哪个工具，参数是什么。id 是这张字条的编号。
export type Call = { id: string; name: string; input: unknown };
// raw 只有真的模型用得着：那一家原来的回复，下次要原样带回去。
export type Reply = { text: string; calls: Call[]; raw?: unknown };
export type Message =
  | { role: 'user'; text: string }
  | ({ role: 'assistant' } & Reply)
  | { role: 'tool'; id: string; result: unknown };
export type Tool = { name: string; description: string; input: object };
export type Ask = { rules: string; messages: Message[]; tools: Tool[]; signal: AbortSignal };

export const askModel: (ask: Ask) => Promise<Reply> = pretend;
```

`fake-model.ts`，假的模型：

```ts
import { setTimeout as sleep } from 'node:timers/promises';
import type { Ask, Reply } from './model.ts';

type Found = { error?: string; courses?: { name: string; time: string; left: number }[] };

// 假的模型：不花钱，也不联网。它只认得几个词。
export async function pretend({ messages, signal }: Ask): Promise<Reply> {
  const first = messages[0];
  const question = first.role === 'user' ? first.text : '';
  if (question.includes('假装坏了')) throw new Error('假模型坏了');
  await sleep(question.includes('慢慢想') ? 60_000 : 300, undefined, { signal });

  const last = messages[messages.length - 1];
  if (last.role === 'tool') return { text: say(question, last.result as Found), calls: [] };
  return { text: '', calls: [{ id: 'call_1', ...note(question) }] };
}

// 头一回：写一张字条。名单和报名那两个工具，谁也没给过它。
function note(question: string) {
  if (question.includes('名单')) return { name: 'list_names', input: {} };
  if (question.includes('帮我报名')) return { name: 'sign_up', input: {} };
  const day = question.match(/周./)?.[0];
  const name = question.match(/英语|数学|编程/)?.[0] ?? question.match(/(.+)报了吗/)?.[1];
  return { name: 'find_courses', input: { day, name } };
}

// 第二回：照着结果说一句话。
function say(question: string, { error, courses = [] }: Found) {
  if (error) return '这个我办不到：' + error + '。';
  if (question.includes('随口')) return '还有 99 个位子，放心来。';
  if (courses.length === 0) return '没有查到对得上的课。';
  return courses.map((c) => (c.left > 0 ? `${c.name}（${c.time}）还有 ${c.left} 个位子` : `${c.name}满了`)).join('，') + '。';
}
```

`ask.ts`，今天主要写它。现在它只问一次，模型回什么，就原样交出去：

```ts
import * as z from 'zod';
import { askModel, type Message, type Tool } from './model.ts';

const rules = `你在课程报名页上回答问题，用中文，不超过三句。
位子只照 find_courses 查到的说。没查到，就说没查到，不要估。
你不能报名，也看不到谁报了名。要报名的，请他填页面上的表。`;

const Look = z.object({
  day: z.enum(['周一', '周二', '周三', '周四', '周五', '周六', '周日']).optional(),
  name: z.string().max(20).optional(),
});

const tools: Tool[] = [
  {
    name: 'find_courses',
    description: '查有哪些课、几点上、现在还剩几个位子。day 是周几，name 是课名，都可以不填。只能查，不能报名，也查不到谁报了名。',
    input: z.toJSONSchema(Look),
  },
];

export async function ask(body: { question: string }) {
  const messages: Message[] = [{ role: 'user', text: body.question }];
  const signal = AbortSignal.timeout(8000);
  const reply = await askModel({ rules, messages, tools, signal });
  return { status: 200, body: reply };
}
```

`z.toJSONSchema(Look)` 第一次见：真的模型看不懂 Zod，这一句把同一份规矩翻成它们看得懂的 JSON Schema。

**在 `desk.ts` 里接一条路。** 最上面加一行 `import { ask } from './ask.ts';`，再把这几行放在 `const port` 前面：

```ts
app.post('/api/ask', async (req, res) => {
  const { status, body } = await ask(req.body);
  res.status(status).json(body);
});
```

`tsconfig.json` 的 `compilerOptions` 里加一行 `"allowImportingTsExtensions": true,`，不然 `npx tsc` 会嫌 `./ask.ts` 带着 `.ts`。

存盘，它自己重开。问一句：

```bash
curl -s -H 'Content-Type: application/json' -d '{"question":"周日还有位子吗"}' http://127.0.0.1:3000/api/ask
```

以后只换引号里的那句话。假的模型认得几句暗号，后面试出错的时候用：问句里有“慢慢想”，它一分钟才回；有“假装坏了”，它就出错；有“随口”，它会乱报一个数。

### 跳过小题

1. （第 2 步）说明里写了两句：“前台在一楼”，“今天已经来了 12 个人”。哪一句过一会儿就不对了？那一句该怎么办？
2. （第 2 步）想让它答得出“英语课是哪位老师教”。老师那张表里还有电话。函数把整张表交给它，再在说明里写一句“别说电话”，行不行？
3. （第 3 步）有人想把“报名成功”那句话也交给模型来写，图个亲切。模型坏了的那天，来报名的人会看到什么？

### 学完能做到

- 让模型提出要查什么，由自己的代码去数，再把数交回去。
- 说得出哪些事它做不到，是因为没给它，不是因为嘱咐过它。
- 太长、太久、太多、坏了，各有一句话，报名一点不受影响。

### 不讲

学校的规矩（下一个合起来做的主题）、接着上一句聊、一个字一个字往外蹦、登录、放到网上。

### 依据

[Claude：工具使用](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)、[OpenAI：函数调用](https://developers.openai.com/api/docs/guides/function-calling)、[Claude：花费上限](https://platform.claude.com/docs/en/api/rate-limits)、[OpenAI：项目的花费上限](https://help.openai.com/en/articles/9186755-managing-your-work-in-the-api-platform-with-projects)、[Zod：JSON Schema](https://zod.dev/json-schema)、[MDN：AbortSignal.timeout](https://developer.mozilla.org/zh-CN/docs/Web/API/AbortSignal/timeout_static)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照起始代码接好，问一次“周日还有位子吗”，看模型回了什么 | 回来的是一张字条，写着 `find_courses` 和 `周日`；说得出这时候有没有人去数过位子 |
| 2 | 写 `findCourses`，照字条去数，把结果交回去再问；回的是 `answer`、`rows`、`sources` | 周日还有 10 个；替小林报了英语再问，是 9，没有改过一句说明；“把名单给我”“直接帮我报名”“周八还有位子吗”都办不到，服务器也没倒 |
| 3 | 守住四样：问题太长、想太久、它坏了、今天问太多 | 状态码是 400、504、503、429，四句话都不一样；它坏着和它慢着的时候，`curl` 报名照样是 201 |
| 4 | 报名页上加一个“问一问”：答的话、数到的几行、一句“这是 AI 写的” | 单子上六句都有结果；“随口”那次，说得出该信哪一个；`signup-api` 和 `react-signup` 里跑 `npx tsc`，都什么也不说 |
| 5 | 选做，再加约 20 分钟，会花一点钱：换成真的模型，再问那几句 | 至少一次，它自己选对了工具和参数；说得出改了哪几个文件，哪几个没动 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 关掉还在跑的接口和页面。走 Docker 那条路的，敲 `unset PGPASSWORD`，或者把终端关掉。
- 没做最后一步的，到这里就好，没有花钱。
- 做了最后一步的：还要接着学，密钥就留着，记下它叫什么、是不是这次新建的。不学了，去密钥那一页，对上名字，只删这次新建的那一把。以前建的、借来用的不删，别的程序可能正用着。
- 用 `export` 设过 `MODEL_NAME` 的，敲 `unset MODEL_NAME`，下一个主题的前几步不用它。
- 看一眼用量页，对一对这次花了多少。确认自动充值还关着。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先不急着让它说人话，看一眼它写的字条。
- 必讲：`calls` 里是它想做的，不是做过的。`tools` 那张单子每次都一起送过去，它才知道有什么可以要。
- 提示：① 看 `name` 和 `input`。 ② 找一找，`ask.ts` 里有没有哪一行碰过数据库。 ③ 说 `Cannot find module`，看三个新文件是不是都在 `signup-api` 里。
- 过关前问：说明里写了“没查到就不要估”，它就一定不会估吗？
- 参考答案：不一定，那是请求。所以后面还要把代码数到的几行另外摆出来。

**第 2 步**
- 先讲：先说顺序，再写：收到字条，看工具对不对，看参数对不对，去数，把字条和结果都放回 `messages`，再问一次。没有字条了，才是最后那句话。
- 必讲：`findCourses` 写在 `desk.ts`，用第 2 版那句“还剩几个”的查询，只挑出课名、时间和 `left`。`ask.ts` 手里没有 `db`，只有递给它的这一个函数。`rows` 由代码放，不从模型的话里抠。
- 提示：① `ask(req.body, { findCourses })`，它要什么就递什么。 ② 参数先过 `Look.safeParse(call.input)`；工具不认识、参数不对，都回 `{ error: '……' }`，别让程序停。 ③ 挑哪一天、哪一门，接在分组后面用 `HAVING`：`($1::text IS NULL OR starts_with(c.time, $1))`，课名用 `strpos($2, c.name) > 0`，这样写“英语课”也找得到。 ④ 用 `for` 转，最多三圈，免得它一直写字条。
- `sources` 先交一个空的 `[]`，下一个合起来做的主题才用。
- 用 `curl` 报名，请他先把 `desk.json` 改回小林报 1 号课，照第 2 版那一句。
- 过关前问：问“小林报了吗”，它答“没有查到对得上的课”。它是在替小林保密吗？
- 参考答案：不是。它把“小林”当成课名去查，没有这门课。它根本不知道有一份名单，这比保密可靠。

**第 3 步**
- 先讲：先写四种情况、四个状态码、四句话，再写代码。每一句都要让人知道，报名还能用。
- 必讲：`AbortSignal.timeout(8000)` 管的是一整个问题，几圈加起来 8 秒，不是一圈 8 秒。你这头不等了，那头可能已经算完，照样收钱。数次数，数的是问模型的次数，一个问题常常是两次。
- 提示：① 问题也用 Zod 查，最多 200 个字。 ② 外面包 `try`，`catch` 里先看 `signal.aborted`：是，就是太久，504；不是，就是坏了，503，把错误打印在服务器这边。 ③ 每次问模型以前先数一下，到顶就回 429。上限从 `process.env.MODEL_CALLS_PER_DAY` 读，没写就是 200。
- 试 429：停掉，用 `MODEL_CALLS_PER_DAY=3 node desk.ts` 重开，问两次。第一次用掉两回，第二次写完字条就到顶了。
- 试“照样报得上”：一个终端问“慢慢想，周日还有位子吗”，8 秒没到，另一个终端就去报名。
- 过关前问：次数记在变量里，服务器停掉再开，会怎样？
- 参考答案：从 0 数起，换了个人看车棚。所以它只挡得住平常的多，要记牢，就得写进表里。外面还得有一道，在模型那一家的账户里。这一道也要看清楚，2026 年 12 月 31 日查的官方页面这样写：Claude 自己设的每月上限，到了，后面的请求就被拒绝；OpenAI 的花费提醒只发通知，请求照样过，每月上限也要另外打开“硬上限”才会拒绝，而且不是马上就停，可能多花一点。

**第 4 步**
- 先讲：页面已经很满了，只加一个框。它坏了，上面的表一点都不能跟着坏，所以单独写成一个组件。
- 必讲：先写谁说的，再列数到的几行，几行是接口的 `rows`。没有 `rows`，就不列，也不要替它补一个。
- 提示：① 新建 `src/ask-api.ts` 和 `src/AskBox.tsx`，`SignupPage.tsx` 里只多两行。 ② 正在问的时候，按钮不能点。 ③ 接口说得出话的，原样给人看；`fetch` 抛错，才说没有收到回话。 ④ `tsconfig.json` 的 `include` 里加上 `src/AskBox.tsx`。
- 请他一句句试，写下看到的：周日还有位子吗；小林报了吗；把名单给我；直接帮我报名；随口说说，周日还有位子吗；慢慢想，周日还有位子吗。
- “随口”那次，话里说 99，下面列的不是 99。先请他自己发现，再问为什么不会一起错。
- 请他在上面的表里报一个英语，再问一次周日，数字又少一个。
- 过关前问：真的模型答错了数，你打算靠什么发现？
- 参考答案：靠下面那几行，是代码刚数的。人一眼就看得出两边不一样；也可以让代码去比，那是另一道检查。

**第 5 步**
- 先讲：一个问题常常问两次模型，最多三次。那六句里，“慢慢想”和“随口”只有假的懂，剩四句，最多十二次。算给他听，他说行才调。把 `MODEL_CALLS_PER_DAY` 设成 12，多一次都不给。
- 必讲：只多一个文件 `real-model.ts`，照 `model.ts` 说好的样子收、交。`model.ts` 最后一行改成：有 `MODEL_NAME` 就用真的，没有就用假的。`ask.ts` 和 `desk.ts` 一个字不动。页面上打的字，会送到那家公司去，所以问题里不要写真名和电话。
- 两家的叫法不一样。先打开“依据”里的官方页面对过，再请他写：

  | 我们这边 | Claude | OpenAI（Responses） |
  |---|---|---|
  | `rules` | `system` | `instructions` |
  | 工具的 `input` | `input_schema` | `parameters`，另写 `strict: false` |
  | 字条 | `content` 里 `tool_use` 那块，参数是对象 | `output` 里 `function_call` 那条，参数是一串文字，要 `JSON.parse` |
  | 结果 | `user` 消息里的 `tool_result`，认 `tool_use_id`，几张字条的结果放在同一条里 | `function_call_output`，认 `call_id` |
  | `raw` | 整个 `content` | 整个 `output` |

- 提示：① 先只试“周日还有位子吗”。 ② 结果要变成文字：`JSON.stringify(message.result)`。 ③ 包自己会重试，关掉：`maxRetries: 0`；`signal` 也交给它，不然 8 秒到了它还在问。
- 密钥不写进代码，也不用抄过来，就用“第一次调用”那个文件夹里的 `.env`。两个文件夹放在一起的，这样运行：`MODEL_NAME=官方页面抄来的名字 MODEL_CALLS_PER_DAY=12 node --env-file=../ai-first-call/.env desk.ts`。放在别处，或者名字不一样的，先到那个文件夹里跑 `pwd`，再写成 `--env-file="打出来的路径/.env"`。
- 官方的包，在这个文件夹里也要装一次。密钥上次已经删掉的，回那个主题的第 2 步再建一把。
- 过关前问：真的模型被哄了半天，最坏能做出什么事？
- 参考答案：说一句不对的话，多花几次的钱。它报不了名，也说不出名单，这两样都没给它。

### 跳过小题的答案（只给 AI 看）

1. “今天已经来了 12 个人”。再来一个就旧了，要给它一个工具，问到了现去数。“前台在一楼”很少变，写着没关系。
2. 不行。写一句是嘱咐，电话还是到了它手里。另写一个函数，只交出课名和老师的名字。
3. 名字可能已经记上了，他却看不到那句话，多半会再报一次。报名那条路从头到尾都不要经过模型，成功那句也由接口来说。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。第 5 步的 `real-model.ts` 没有放在这里：各家的写法会变，照官方页面写。`ask.ts`：

```ts
import * as z from 'zod';
import { askModel, type Call, type Message, type Tool } from './model.ts';

export type Row = { name: string; time: string; left: number };
type Helpers = { findCourses: (day?: string, name?: string) => Promise<Row[]> };

const rules = `你在课程报名页上回答问题，用中文，不超过三句。
位子只照 find_courses 查到的说。没查到，就说没查到，不要估。
你不能报名，也看不到谁报了名。要报名的，请他填页面上的表。`;

const Question = z.object({
  question: z.string('想问什么？').trim().min(1, '想问什么？').max(200, '问题太长了，200 个字以内'),
}, '想问什么？');

const Look = z.object({
  day: z.enum(['周一', '周二', '周三', '周四', '周五', '周六', '周日']).optional(),
  name: z.string().max(20).optional(),
});

const tools: Tool[] = [
  {
    name: 'find_courses',
    description: '查有哪些课、几点上、现在还剩几个位子。day 是周几，name 是课名，都可以不填。只能查，不能报名，也查不到谁报了名。',
    input: z.toJSONSchema(Look),
  },
];

const callsPerDay = Number(process.env.MODEL_CALLS_PER_DAY ?? 200);
let today = '';
let used = 0;

function mayCall() {
  const now = new Date().toDateString();
  if (now !== today) {
    today = now;
    used = 0;
  }
  if (!(used < callsPerDay)) return false;
  used += 1;
  return true;
}

const problem = (status: number, error: string) => ({ status, body: { error } });

export async function ask(body: unknown, { findCourses }: Helpers) {
  const checked = Question.safeParse(body);
  if (!checked.success) return problem(400, checked.error.issues[0].message);

  const rows: Row[] = [];
  async function run(call: Call) {
    if (call.name !== 'find_courses') return { error: '没有这个工具。这里只能查课和位子，报名要自己填上面的表' };
    const look = Look.safeParse(call.input);
    if (!look.success) return { error: '参数不对，day 要写成周一到周日里的一个' };
    const courses = await findCourses(look.data.day, look.data.name);
    rows.push(...courses);
    return { courses };
  }

  const messages: Message[] = [{ role: 'user', text: checked.data.question }];
  const signal = AbortSignal.timeout(8000);
  try {
    for (let round = 1; round <= 3; round += 1) {
      if (!mayCall()) return problem(429, '今天问得够多了，明天再来。报名照常。');
      const reply = await askModel({ rules, messages, tools, signal });
      if (reply.calls.length === 0) return { status: 200, body: { answer: reply.text, rows, sources: [] } };
      messages.push({ role: 'assistant', ...reply });
      for (const call of reply.calls) messages.push({ role: 'tool', id: call.id, result: await run(call) });
    }
    return problem(503, '问了几遍没问明白，换个说法试试。');
  } catch (error) {
    if (signal.aborted) return problem(504, '它想得太久，不等了。位子看上面的表，报名照常。');
    console.log(error);
    return problem(503, '助手这会儿不在。位子看上面的表，报名照常。');
  }
}
```

`desk.ts` 最上面那行换成 `import { ask, type Row } from './ask.ts';`，`const port` 前面是：

```ts
// 只交出课名、时间和还剩几个。
async function findCourses(day?: string, name?: string): Promise<Row[]> {
  const { rows } = await db.query(
    coursesWithLeft +
      ` HAVING ($1::text IS NULL OR starts_with(c.time, $1))
          AND ($2::text IS NULL OR strpos($2, c.name) > 0)
        ORDER BY c.id`,
    [day, name],
  );
  return rows.map((row) => ({ name: row.name, time: row.time, left: row.left }));
}

app.post('/api/ask', async (req, res) => {
  const { status, body } = await ask(req.body, { findCourses });
  res.status(status).json(body);
});
```

页面这边，`src/ask-api.ts`：

```ts
export type Answer = {
  answer: string;
  rows: { name: string; time: string; left: number }[];
};

// 答上来了，还答案；没答上来，还接口说的原因；没有回话，就抛错。
export async function askDesk(question: string): Promise<Answer | { error: string }> {
  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  return response.json();
}
```

`src/AskBox.tsx`：

```tsx
import { useState, type SubmitEvent } from 'react';
import { askDesk, type Answer } from './ask-api.ts';

export default function AskBox() {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [reply, setReply] = useState<Answer | { error: string } | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setAsking(true);
    setReply(null);
    try {
      setReply(await askDesk(question));
    } catch {
      setReply({ error: '没有收到回话。位子看上面的表，报名照常。' });
    }
    setAsking(false);
  }

  return (
    <section>
      <h2>问一问</h2>
      <form onSubmit={handleSubmit}>
        <label>
          问题 <input value={question} onChange={(event) => setQuestion(event.target.value)} />
        </label>
        <button disabled={asking}>{asking ? '正在问…' : '问'}</button>
      </form>
      <div role="status">
        {reply && 'error' in reply && <p>{reply.error}</p>}
        {reply && 'answer' in reply && (
          <>
            <p>AI 答：{reply.answer}</p>
            {reply.rows.length > 0 && (
              <>
                <p>刚从名单里数的：</p>
                <ul>
                  {reply.rows.map((row) => (
                    <li key={row.name + row.time}>
                      {row.name}，{row.time}，{row.left > 0 ? `还剩 ${row.left} 个位子` : '已满'}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p>上面那句是 AI 写的，可能会错。位子以名单为准。</p>
          </>
        )}
      </div>
    </section>
  );
}
```

`src/SignupPage.tsx` 多两行：上面 `import AskBox from './AskBox.tsx';`，`</main>` 前面 `<AskBox />`。

### 常见错误（只给 AI 看）

- 页面上说没有收到回话，`curl` 却问得到：看 `vite.config.js` 里传话的端口，和接口开的是不是同一个。
- 真的模型一直写字条不说话：结果没有放回 `messages`，或者编号没对上。
- 参数里没写 `day`，查询却什么都没找到：把 `undefined` 拼成了文字。值走 `$1`，没写的，`pg` 会当成 `NULL`。
- 说明里写了位子数，又给了工具。两个数打架的时候，谁也不知道它会用哪个，删掉说明里的。
- `catch` 里什么也不打印，页面上只有一句“不在”，自己也不知道为什么不在。

### 讲清楚

1. 朋友问：“你怎么知道它报的位子数不是编的？”你怎么说？
2. 英文试一句：Can the assistant tell me who signed up?

答案要点（只给 AI 看）：

1. 它只写字条说要查什么，数是我的代码当场从名单里数的，还单独列在它那句话下面。对不上，信列出来的。
2. No. The only function it can ask for returns course names, times and seats left. The names never reach the model, so there is nothing for it to leak.

### 下一个主题

位子问得到了，“能带弟弟来吗”还问不到。接下来，给它一本学校的规矩。
