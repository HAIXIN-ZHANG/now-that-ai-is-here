---
name: 按字找，也按意思找，再排一次
line: 问错误码的，和问“什么时候能拿”的，要用两种找法。
need: 做过最小的 RAG，知道相似搜索
time: 约 50 分钟
out: 一张四种找法的成绩单，和一个有理由的选择
checked: 2026-12-25
---
## 主题 · 按字找，也按意思找，再排一次

### 开始前问

1. 按意思找，什么样的问题会找错？猜一个。
2. 会用对象来累加分数吗？

### 起始代码

请对方新建一个文件夹 `better-search`，用 VS Code 打开，建好 `data.mjs`。不用调用 AI，按意思找的名次和逐条读过的分数都写好了：

```js
export const docs = {
  a: '改好的卷子一周后来取',
  b: '投影仪的错误码 E17：灯泡太烫，先断电',
  c: '投影仪的错误码 E71：信号线没插好',
  d: '6 小时以内取消，退一半',
  e: '门口有两个车位',
};
// want 是对的那条；meaning 是按意思找的名次；read 是把前几名逐条读过以后打的分。
export const questions = [
  { text: '试卷多久能拿', want: 'a', meaning: ['a', 'd', 'e'], read: { a: 9, d: 2, e: 0 } },
  { text: 'E17 怎么办', want: 'b', meaning: ['c', 'b', 'a'], read: { b: 9, c: 3, a: 0 } },
  { text: '来不了能拿回钱吗', want: 'd', meaning: ['d', 'a', 'e'], read: { d: 9, a: 1, e: 0 } },
  { text: '开过来停哪里', want: 'e', meaning: ['e', 'd', 'a'], read: { e: 9, d: 0, a: 0 } },
  { text: '6 小时后能来取吗', want: 'a', meaning: ['d', 'a', 'e'], read: { a: 8, d: 4, e: 0 } },
];
```

再建一个 `search.mjs`：

```js
import { docs, questions } from './data.mjs';

// 按字找：相邻两个字一样，就算一处。一处都没有的不要。
export function byWord(text) {
  const clean = text.replace(/\s/g, '');
  const pairs = [...clean].slice(1).map((char, i) => clean[i] + char);
  return Object.entries(docs)
    .map(([id, doc]) => [id, pairs.filter(pair => doc.replace(/\s/g, '').includes(pair)).length])
    .filter(([, count]) => count > 0)
    .sort((x, y) => y[1] - x[1])
    .map(([id]) => id);
}

for (const question of questions) console.log(question.text, byWord(question.text));
```

运行：`node search.mjs`

### 跳过小题

1. （第 1 步）“E17”和“E71”，按意思找为什么容易混？
2. （第 3 步）两种找法的分数，能不能直接相加？
3. （第 4 步）逐条细读那么准，为什么不对所有资料都做？

### 学完能做到

- 说得出按字和按意思各擅长什么，会把两份名次合成一份。
- 用成绩决定要不要加一步，不凭感觉。

### 不讲

BM25 的公式、搜索引擎怎么装、怎么训练排序模型。

### 依据

[Anthropic：带上下文的检索](https://www.anthropic.com/research/contextual-retrieval)、[Postgres：全文搜索](https://www.postgresql.org/docs/current/textsearch-intro.html)、[pgvector](https://github.com/pgvector/pgvector)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 算出按字找，有几题第一名是对的 | 5 题里对 1 题；说得出哪一类问题它最拿手 |
| 2 | 算出按意思找，有几题第一名是对的 | 5 题里对 3 题；错的两题说得出原因 |
| 3 | 用名次把两份合起来 | 5 题里对 4 题，`E17` 那题救回来了 |
| 4 | 取合起来的前三名，用 `read` 的分数再排一次 | 5 题全对；说得出多花了什么 |
| 5 | 写下自己的项目会用到哪一层，凭什么 | 有选择、有成绩、有代价，还写了什么时候再改 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先立一把尺：第一名对不对。后面四种找法都用同一把尺量。
- 必讲：按字找，碰到编号、人名、型号很准，换个说法就空了。
- 提示：① 写一个 `score(rank)`，`rank` 是一个函数，交进去一道题，还回来一排编号。 ② 对的条件：`rank(question)[0] === question.want`。 ③ 先把 `question => byWord(question.text)` 交给它。
- 过关前问：“试卷多久能拿”为什么一条都没找到？
- 参考答案：资料里写的是“卷子”和“来取”，一处都不一样。

**第 2 步**
- 先讲：按意思找的名次已经写在 `meaning` 里了，直接用。
- 必讲：编号没有什么“意思”，E17 和 E71 在它看来差不多。这正是它的短处。
- 提示：① `score(question => question.meaning)`。 ② 打印错的那几题。 ③ 看它把谁排在了前面。
- 过关前问：师傅照着 E71 去修 E17，会怎样？
- 参考答案：去插信号线，没有断电，可能烫伤。所以这一题错不起。

**第 3 步**
- 先讲：两份名单，谁在两边都靠前，谁就更可信。
- 必讲：两边的分数单位不同，不能直接加，所以只用名次。每份名单里，第 1 名得 1/61 分，第 2 名得 1/62 分，这样往下，再把两边加起来。这叫 RRF，61 是从常用的 60 加 1 来的，写法先给他看。
- 提示：① `const points = {}`。 ② 对两份名单各走一遍：`points[id] = (points[id] ?? 0) + 1 / (61 + index)`。 ③ 按分数排，取出编号。
- 过关前问：还错的那一题，为什么合起来也没救回来？
- 参考答案：“6 小时后能来取吗”和取消规定的字也像、意思也近，两边都把它排在前面。

**第 4 步**
- 先讲：前面是粗选，快，但只看个大概。现在把前三名和问题放在一起，逐条细读，再排一次，叫 rerank。
- 必讲：细读由另一个模型来做，每条都要时间和钱，所以只给它看粗选过的几条。粗选里没有的，它救不回来。
- 提示：① 先取合起来的前三名。 ② 按 `question.read[id] ?? 0` 从大到小排。 ③ 再量一次成绩。
- 过关前问：对的那条在粗选里排第 20，只细读前 3 条，会怎样？
- 参考答案：永远看不到它。要么多取几条，要么先把粗选做好。

**第 5 步**
- 先讲：多一层就多一份慢、一份钱、一样要照看的东西。
- 必讲：五道题只是练习。真的要用几十道自己的题，再量一次。
- 提示：① 你的资料里有没有编号、型号、人名？ ② 现在的找法，错的是哪一类？ ③ 加哪一层正好治它？
- 过关前问：现有的找法已经 50 题对 49 题，还要不要加？
- 参考答案：先看错的那一题后果重不重。多半不用加。

### 跳过小题的答案（只给 AI 看）

1. 编号没有意思可比，长得像、说的事也像。
2. 不能，单位不同。用名次来合。
3. 太慢、太贵。

### 常见错误（只给 AI 看）

- 改一处看一题，没有五题一起量。
- 合名单时只算了两边都有的，漏了只在一边出现的。
- 把练习里的 5 比 4 当成结论，说“加了就一定更好”。

### 讲清楚

1. 为什么大家说“先粗选，再细读”？
2. 英文试一句：Why combine keyword and vector search?

答案要点（只给 AI 看）：

1. 细读准但慢，粗选快但糙。先少后精，才又快又准。
2. Keyword search is good at exact codes and names, and vector search is good at different wording. Together they miss less.

### 下一个主题

找不到答案时怎么说：资料里没有的，别让它硬答。
