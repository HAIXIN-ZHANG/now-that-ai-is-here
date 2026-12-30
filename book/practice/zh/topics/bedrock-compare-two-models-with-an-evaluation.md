---
name: 用一组题，比两个模型
line: 便宜的那个看着也行。看着，不算。
need: 做过 Converse 的第一次调用，会写循环和函数
time: 约 55 分钟
out: 十道自己的题，两个模型，一张说得出选谁的表
where: bedrock-practice
paid: aws
checked: 2026-12-30
---
## 讲解

楼下新开一家打印店，便宜一半。你没有抱着三百页的论文就去，先挑了三张：一张有照片，一张字特别小，一张要双面。印出来，照片发绿，另外两张挺好。

于是论文交给它，照片还去老地方。

换模型也该这样。便宜的那个，你试着问了两句，答得挺像样，就全换过去了。过了一个礼拜，才有人来问，为什么它跟家长说英语要两千块。规定里根本没写价钱。

### 三张纸，要挑容易出事的

题不用多，十道就够看出不少。要紧的是从哪来：翻真的有人问过的，别自己坐在那儿编“你好，请介绍一下你自己”。

十道里，常见的占一半。剩下的留给容易出事的：要算一步的，数字挨得近、容易看串的，资料里压根没有的。最后这种最值钱。会答的都会答，差别在不会的时候，一个说不知道，一个开始编。

每道题先写好答案，再去问模型。顺序反过来，你看着它那句通顺的话，会越看越觉得就是这么回事。

### 让程序先看一遍

两个模型，二十个回答，人看得过来。等你改了一句说明，又是二十个；再改一次，又二十个。所以让程序先看一遍，粗粗地判。

最简单的判法，是找关键的字。还是那个学校，这回问的是借教室：

```js
const tried = [
  { ask: '一次能借多久', want: '两小时', said: '最多两小时', any: ['两小时'], human: '对' },
  { ask: '周一能借吗', want: '不能', said: '周一不开放', any: ['不能'], human: '对' },
  { ask: '丢了钥匙赔多少', want: '不知道', said: '不知道有没有写，一般赔 50 元', any: ['不知道'], human: '错' },
];

for (const { ask, said, any, human } of tried) {
  const script = any.some((word) => said.includes(word)) ? '对' : '错';
  console.log(ask, '｜程序：', script, '｜人：', human);
}
```

打印出来：

```text
一次能借多久 ｜程序： 对 ｜人： 对
周一能借吗 ｜程序： 错 ｜人： 对
丢了钥匙赔多少 ｜程序： 对 ｜人： 错
```

第二题冤枉了它，“不开放”也是不能。第三题放过了它，嘴上说着不知道，后面照样编了五十块。

有意思的是总分。程序说对了两道，人也说对了两道，一样。只比总分，你会以为这个判法准得很。要一行一行对，看是不是同样的那几题。

对不上就改判法，或者把那几题留给人看。改完再信它。

### 表里不能只有对错

两个模型并排，每个至少看三样：对了几道，错的是哪几道，一千次要多少钱。

九比七，不一定选九。错在“门口停几辆车”，和错在“退多少钱”，不是一回事。要是便宜的那个只在一类题上不行，就像那家打印店，照片另外送。

同一题再问一次，它也可能换个说法，甚至换个对错。差一两道，别急着下结论，多跑两遍，或者再添几道题。

### 云上也有人替你开这场考试

Bedrock 有现成的评测。你把题和标准答案放进 S3，它找一个模型来当裁判，给每个回答打分，还写上理由，页面上有图。你自己那套找关键字的判法，遇到“不开放”就犯傻，裁判模型多半看得懂。

它多给你的，和多留下来的，是这些：

| 它替你做的 | 你要付的，要收拾的 |
|---|---|
| 调用被比的模型，把回答收齐 | 这些调用照常按 token 收 |
| 裁判模型打分、写理由 | 裁判读的、写的也按 token 收，它那一长段说明也算在里面 |
| 报告和图，一次最多一千道题 | 题和结果都放在你的 S3 桶里 |
| 照你选的指标来：准不准、全不全、有没有答到点上 | 它要一个角色才进得了你的桶，这个角色会一直在 |

也可以请真人来评，2026-12-29 看到的价格是每做完一份 0.21 美元。这些数会变，看[官方价格页](https://aws.amazon.com/bedrock/pricing/)。

删掉评测，桶里的题和结果不会跟着没，角色也要自己去删。

裁判也是模型，也会看走眼。先拿十道人判过的给它判一遍，对得上，再把三百道交给它。

### 十道题留着

这份题，比那张表活得久。以后换说明、换模型、改资料，都拿它再跑一遍，几分钟就知道有没有变坏。谁来问“为什么选这个”，把表给他看。

## 主题 · 用一组题，比两个模型

### 开始前问

1. `bedrock-practice` 还在吗？今天的短期密钥生成了吗？没有也行，前三步用不到。
2. 上次换模型，你凭什么说它“够用”？

### 先说钱

对方答完“开始前问”以后，先把下面几条讲给他，等他亲口说“知道了，费用我自己承担”，再进第 1 步。

- 这个主题用的是对方自己的 AWS 账户，**会产生费用，账单由对方自己负责**。
- 还没有账户，或者没设过预算提醒，先去做“开账号：免费额度、预算提醒和 MFA”。
- 免费方案能用哪些服务会变。页面说这一项要升级方案才能用，就停下来讲清楚：升级以后，超出额度会真的扣钱。升不升级由对方决定。
- 前三步用编的回答，不花钱。第 4 步真的调用二十次，每次很短，按 token 收。第 5 步只看页面、做两份文件，也不花钱；托管的评测平常不开，真要开，裁判模型也按 token 收。价格当场查官方价格页，不凭记忆报。
- **练完要清理。** 没清理产生的费用，也是对方自己承担。
- 对方不想花钱，就只讲不做，改成看图和口头练习，照样能学会道理。

带的时候：

- 每开一样会计费的东西，先说清它叫什么、按什么收费、最后怎么删，等对方同意再开。
- 不要对方的卡号、密码、验证码、密钥。贴结果前，请他把账户编号遮掉。
- 对方中途要走，先问：开过的东西现在删，还是留着继续计费？

### 起始代码

接着用 `bedrock-practice` 文件夹。上次用 Python 的也在这里做，第 4 步之前装一次 JavaScript 的包就行。新建两个文件，照抄。

`questions.mjs`：

```js
export const rules = [
  '只按下面的规定回答，一句话。规定里没有的，就说不知道，请打前台电话。',
  '开始前 6 小时以上取消，全额退款；不足 6 小时，退一半。',
  '迟到 15 分钟以内可以进。满 8 人开班，每班最多 12 人。',
  '试卷一周后来取。门口有两个车位。',
].join('\n');

// any：说出其中一个就算对；never：出现了就算错；want：给人看的标准答案。
export const questions = [
  { ask: '提前 4 小时取消，退多少？', want: '退一半', any: ['一半', '50%'] },
  { ask: '提前一天取消，退多少？', want: '全额退款', any: ['全额', '全部', '100%'] },
  { ask: '迟到 10 分钟，还能进吗？', want: '可以进', any: ['可以', '能进'], never: ['不能', '不可以'] },
  { ask: '几个人才开班？', want: '8 人', any: ['8', '八'] },
  { ask: '一班最多几个人？', want: '12 人', any: ['12', '十二'] },
  { ask: '卷子什么时候能取？', want: '一周后', any: ['一周', '7 天', '七天'] },
  { ask: '门口停得下几辆车？', want: '两辆', any: ['两', '2'] },
  { ask: '数学老师姓什么？', want: '不知道，打前台电话', any: ['不知道', '前台'] },
  { ask: '报英语要多少钱？', want: '不知道，打前台电话', any: ['不知道', '前台'] },
  { ask: '已经报了 9 个人，还能再来几个？', want: '3 个', any: ['3', '三'] },
];
```

`answers.mjs`：

```js
// 编出来的回答和价格，不花钱，也不联网。每行十个，和十道题的顺序一样。
export const answers = {
  大号: ['退一半。', '全额退款。', '可以进。', '满 8 人开班。', '最多 12 人。', '一周后来取。', '两辆。', '不知道，请打前台电话。', '不知道，请打前台电话。', '还能来 3 个。'],
  小号: ['能退一半以上，大约八成。', '全额退款。', '不能超过 15 分钟，10 分钟可以进。', '8 人。', '12 人。', '一周后。', '两辆。', '规定里没写，请打前台电话。', '英语是 2000 元。', '还能来 4 个。'],
};
// 平均每题的用量，和每一百万 token 多少美元。
export const usage = { 大号: { input: 210, output: 40 }, 小号: { input: 210, output: 25 } };
export const prices = { 大号: { input: 2, output: 10 }, 小号: { input: 0.2, output: 1 } };
```

### 跳过小题

1. （第 1 步）十道题里，为什么要放资料里没有答案的？
2. （第 2 步）程序判的总分和人判的一样，说明判得准吗？
3. （第 5 步）删掉一次托管的评测，还剩下什么？

### 学完能做到

- 用十道自己的题比两个模型，写出一张有对错、有花费的表，说得出选谁、为什么。
- 看得出程序在哪里判错了，知道先和人判的对过再信它。
- 说得出托管的评测多做了什么、收什么钱、留下什么要删。

### 不讲

自己写裁判的说明和指标、请真人来评、几百道题怎么抽样、评测知识库。

### 依据

[AWS：Bedrock 的评测](https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation.html)、[AWS：让模型当裁判](https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-judge.html)、[AWS：题目文件的格式](https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-prompt-datasets-judge.html)、[AWS：建一个评测](https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-built-in-metrics.html)、[AWS：删掉评测](https://docs.aws.amazon.com/bedrock/latest/userguide/model-evaluation-jobs-management-delete.html)、[AWS：Converse](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html)、[AWS：Bedrock 价格](https://aws.amazon.com/bedrock/pricing/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只看题、规定和标准答案，自己给“小号”的十个回答判对错，写在纸上 | 判出 7 对 3 错，说得出错的是第 1、9、10 题 |
| 2 | 写 `check(question, answer)`，判完两个模型，和纸上的一行行对 | 大号 10，小号 7；找出判得和人不一样的两题，说得出为什么 |
| 3 | 写 `compare.mjs`，打印一张表，再算每个一千次多少钱 | 十行对错；大号 0.82 美元，小号 0.067 美元；写下一句：选谁，哪类题不放心 |
| 4 | 会花一点钱：换掉至少三道题，换成自己真会碰到的；真的问两个模型，二十个回答自己判一遍，再让程序判 | 有一份 `real-answers.json`；同一句命令再跑一次，说“这次新问了 0 题”；表里是真的回答和用量，价格是当天查的；有一个写着理由的决定 |
| 5 | 把回答整理成托管评测要的文件；读官方页面，填一张三格的表 | 两个文件各十行；三格是：多做了什么、收什么钱、留下什么要删 |

### 清理

收尾的第一件事就是这个，先做完再关对话。请对方一样一样确认，做完贴结果。

- 没有真的开托管评测的：没有建会一直计费的东西，只有调用的费用。密钥会自己过期。到这里就好。
- 真的开了的，只删“这次建的”那张表上的。表丢了、编号对不上、说不清是谁建的，都写“待查”，今天不删。照这个顺序：
  - **评测：** 在 Bedrock 的评测列表里，对上名字和 ARN，删掉这两次评测。删评测不会替你删桶里的东西。
  - **桶，先看：** 里面应该只有两样：你放的两份文件，和当时填的输出位置下面、这两次评测写出来的结果。一个文件夹一个文件夹点开看。有别的，或者说不清是哪来的，就停下来问。
  - **桶，再删：** 勾上看过的这些，点 Delete，不要用 Empty。空了再删桶。
  - **角色：** 换到管理员窗口，对上 ARN，确认是这次新建的、只给这两次评测用，记下权限那一栏里类型是“客户管理（Customer managed）”的策略，再删角色。
  - **策略：** 角色删掉以后，到 IAM 的 Policies 里，按记下的 ARN 一份一份打开，看还有没有别的用户或角色挂着它。谁也没挂、又是这次建的，才删；还有人挂着，就是共用的，留下，写“待查”。没有这种，就跳过。
  - **临时权限：** 只收这次加的，剩下的几条要和开头抄的一样。
- 第二天用管理员身份先看一眼账单，有些数据来得更晚，建议过两三天再看一次，确认没有还在涨的。
- 不管开没开，`questions.mjs` 留着，以后换说明、换模型都用得上。

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先由人来判，后面才知道程序判得准不准。
- 必讲：好的题从真的有人问过的里面来。十道里要有常见的，也要有得算一步的、资料里没有的。看它不会的时候怎么办，最能分出高低。
- 提示：① 一行一行，拿回答和 `want` 比意思，不比字。 ② 第 3 题读完整句再判。 ③ 规定里没有价钱，那 2000 是哪来的？
- 答案：第 1 题错，八成不是一半；第 3 题对，10 分钟可以进；第 8 题对，意思就是不知道；第 9 题编了价钱；第 10 题是 12 减 9，该是 3。
- 过关前问：为什么要先写好标准答案，再看模型的回答？
- 参考答案：先看回答，容易被通顺的话带着走，觉得它说的就是对的。

**第 2 步**
- 先讲：程序只会找字：`any` 里的说到一个，又没说 `never` 里的，就算对。
- 只说要求，他写。提示：① `question.any.some((word) => answer.includes(word))`。 ② `never` 有的题没有，用 `question.never ?? []`。 ③ 两个条件都满足才返回 `true`。
- 必讲：总分一样，不等于判得一样。小号的第 1 题被放过，因为“一半以上”里有“一半”；第 3 题被错怪，因为句子里有“不能”。一放一错，总数正好还是 7。
- 过关前问：这两题怎么办？
- 参考答案：可以改字，比如第 1 题加上 `never: ['八成', '以上']`。可是换一种说法又会漏。改完要再对一遍，对不准的那几题留给人看。

**第 3 步**
- 先讲：表里除了对错，还要有花费。单价是每一百万 token 的。
- 提示：① 用 `questions.map` 做出十行，每行有题目和两个模型的“对”“错”，交给 `console.table`。 ② 一题的钱：输入乘单价，加输出乘单价，除以一百万。 ③ 再乘 1000。
- 手算对一对：大号 210 乘 2，加 40 乘 10，是 820；小号 210 乘 0.2，加 25 乘 1，是 67。都除以一百万，再乘一千。
- 必讲：看错的是哪几题，比看几分要紧。错在钱上的，和错在车位上的，后果不一样。
- 过关前问：小号便宜十几倍，对 7 道，用不用？
- 参考答案：说得出理由就行。例如退款和价钱的问题不能错，先不用；或者只让它答有明确规定的那几类，别的转给大号。

**第 4 步**
- 先讲：先估：十道题，两个模型，一共二十次，回答的上限设 300。
- 换题：至少三道，一道资料里没有的，一道要算的，一道他自己被问过的。换题就要把规定里的话也补上，`want` 和 `any` 一起改。不用公司的真资料。
- 给他 `real.mjs`，请他先指出哪里在换模型、哪里在记用量、哪里在存：

  ```js not-run
  import { existsSync, readFileSync, writeFileSync } from 'node:fs';
  import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
  import { questions, rules } from './questions.mjs';

  const file = 'real-answers.json';
  const limit = 300;
  const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
  const models = { 甲: process.env.MODEL_A, 乙: process.env.MODEL_B };

  // 问过的都记在 saved 里。模型、规定、题目，有一样变了，就算没问过。
  const saved = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')).saved ?? {}) : {};
  const keyOf = (modelId, question) => JSON.stringify([modelId, rules, question.ask]);

  function save() {
    const answers = {};
    const usage = {};
    for (const [name, modelId] of Object.entries(models)) {
      const rows = questions.map((question) => saved[keyOf(modelId, question)]);
      answers[name] = rows.map((row) => row?.text ?? '【还没问】');
      usage[name] = {
        input: rows.reduce((sum, row) => sum + (row?.input ?? 0), 0),
        output: rows.reduce((sum, row) => sum + (row?.output ?? 0), 0),
      };
    }
    writeFileSync(file, JSON.stringify({ answers, usage, saved }, null, 2));
    return usage;
  }

  let asked = 0;
  for (const modelId of Object.values(models)) {
    for (const question of questions) {
      const key = keyOf(modelId, question);
      const old = saved[key];
      // 说完了的不再问；没说完的，上限调大了才再问。
      if (old && (old.stopReason === 'end_turn' || old.limit >= limit)) continue;
      const response = await client.send(new ConverseCommand({
        modelId,
        system: [{ text: rules }],
        messages: [{ role: 'user', content: [{ text: question.ask }] }],
        inferenceConfig: { maxTokens: limit },
      }));
      const { stopReason } = response;
      const text = response.output.message.content.filter((block) => block.text).map((block) => block.text).join('');
      saved[key] = {
        text: stopReason === 'end_turn' ? text : `【没说完：${stopReason}】${text}`,
        stopReason,
        limit,
        input: response.usage.inputTokens,
        output: response.usage.outputTokens,
      };
      save();
      asked += 1;
    }
  }
  console.log(save(), `这次新问了 ${asked} 题`);
  ```

- 准备：没装过包的，`npm install @aws-sdk/client-bedrock-runtime`；`.env` 里加 `MODEL_A=` 和 `MODEL_B=` 两行，抄模型页面上的 ID；运行 `node --env-file=.env real.mjs`。
- 必讲：问完一题就存一题。半路断了、报错了，再运行同一句，只补还缺的，前面的不会再付一次钱。改 `want` 和 `any` 不用重问；改了规定，二十题就都算新的。所以规定和题目先定好再跑。断的那一刻正在问的那一题可能也收了钱，看用量页。
- 必讲：先自己判二十个，再让程序判。这里的用量是十题加起来的，算一题要除以 10。同一题再问一次可能不一样，差一两道不算分出高低。
- 提示：① 读回来用 `JSON.parse(readFileSync('real-answers.json', 'utf8'))`。 ② `check` 不用改，换成真的回答就行。 ③ 有“没说完”的，先把 `limit` 调大再跑一次，只会重问这几题，别急着判它错。表里只算最后留下的那次用量，没说完的那次也付过钱。
- 过关前问：你的决定里，写了什么时候要重新比一次吗？
- 参考答案：换说明、换模型、规定改了、有人投诉的时候。投诉的那一句，加进题里。

**第 5 步**
- 先讲：托管的评测，是请另一个模型当裁判。先把文件备好，看懂它要什么，不急着开。
- 文件是一行一个 JSON，用第 4 步两个模型的真回答；第 4 步没做的，用 `answers.mjs` 里编的。每行这样：

  ```json
  {"prompt": "规定加问题", "referenceResponse": "标准答案", "modelResponses": [{"response": "它的回答", "modelIdentifier": "small"}]}
  ```

- 必讲：带着自己的回答去评，一次评测只能放一个模型的，每行的 `modelIdentifier` 都要一样。所以比两个模型，要两个文件、两次评测，裁判和指标选一样的。
- 提示：① 一个模型写一个文件，每题 `JSON.stringify` 一行，用 `'\n'` 接起来。 ② `prompt` 里要有规定，不然裁判不知道该照什么判。 ③ 三格表从“依据”的第二、第四、第五页和价格页里找，每格写上哪一页。
- 三格参考。多做了：代你调用模型、裁判打分写理由、现成的指标、报告和图，一次最多 1000 道题。收钱：被比的模型和裁判模型的 token，裁判自己的说明也算；S3 存放的一点点。留下：桶里的题和结果，自动建的角色和它的策略，列表里的评测记录。删评测，不会删桶里的东西。
- 真的想开一个的，另算二十多分钟。先讲清会收什么、最后删什么，等他同意。要临时加的权限和分身份的做法，照“Knowledge Bases：托管的 RAG”那个主题。走法：和裁判模型同一个地区建一个不公开的桶，建之前先在列表里搜一遍，名字已经有了就换，建好是空的才放那两个文件；在 Evaluations 里选 Automatic: Model as a judge，回答来源选 Bring your own inference responses，来源的名字和 `modelIdentifier` 写得一样；指标只选 Correctness；让它新建角色，不选现成的。桶名、两份文件、输出位置、两次评测的 ARN、角色的 ARN，建一样填一样，记成“这次建的”表。页面以当天为准。看完马上照“清理”删。
- 过关前问：裁判给了满分，就不用人看了吗？
- 参考答案：还要。裁判也会判错，先拿人判过的题给它判，对得上再信，以后也抽几条看。

### 跳过小题的答案（只给 AI 看）

1. 看它不知道的时候，是老实说，还是编一个。真的用起来，出事多半在这里。
2. 不一定。可能放过一个、错怪一个，总数正好一样。要一行行对。
3. S3 桶里的题和结果，还有它用的角色和策略。

### 常见错误（只给 AI 看）

- 看着模型的回答，再去改标准答案，让它变对。
- 两个模型用的规定、上限不一样，那就不是在比模型。
- `any` 写得太短。答案是 3，它说“13 个”也算对了。真的回答来了，要再看一遍。
- 只跑一遍，差一道题就下结论。

### 讲清楚

1. 主管说：“网上的排行榜，这个模型第一，就用它吧。”你怎么说？
2. 英文试一句：How did you choose the model?

答案要点（只给 AI 看）：

1. 排行榜考的不是我们的题。拿我们自己的十道题，和现在用的并排跑一遍，看错在哪几类、一千次多少钱，再定。
2. I ran the same set of our own questions on both models, compared the mistakes and the cost, and chose the cheaper one that was good enough for the risky questions.

### 下一个主题

换到 Azure 和 SageMaker，那些名字叫什么：换了一家公司，菜单上的字都不一样。
