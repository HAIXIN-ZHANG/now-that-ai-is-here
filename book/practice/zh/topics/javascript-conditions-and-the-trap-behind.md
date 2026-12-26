---
name: 条件判断，和 === 的坑
line: 还剩 0 个名额，程序却说“没填名额”。
need: 会用变量和字符串
time: 约 25 分钟
out: 一段分得清“满员”和“没填”的判断
where: js-practice
checked: 2026-12-24
---
## 主题 · 条件判断，和 === 的坑

### 开始前问

1. 写过 `if` 吗？哪种语言？

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`check.mjs`：

```js
const left = 0;
if (left > 0) {
  console.log('还能报');
}
```

运行：`node check.mjs`

### 跳过小题

1. （第 1 步）`if`、`else if`、`else` 怎么走？
2. （第 2 步）`'0' == 0` 和 `'0' === 0` 各是什么？
3. （第 3 步）哪些值在 `if` 里算假？

### 学完能做到

- 用 `if` 分出几种情况。
- 说得出为什么用 `===`。
- 不让 0 被当成“没有”。

### 不讲

`switch`、嵌套的三元写法。

### 依据

[MDN：控制流与错误处理](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Control_flow_and_error_handling)、[MDN：相等比较](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness)、[MDN：空值合并 ??](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 分三种情况打印：满员、只剩一两个、还很多 | 把 `left` 换成 0、2、8，三次都对 |
| 2 | 先猜，再运行：`'0' == 0`、`'' == 0`、`'0' === 0` | 三个结果都见过，说得出为什么以后用 `===` |
| 3 | `seats` 可能是数字，也可能还没填（`undefined`）。没填时用 10，填了 0 就是 0 | `undefined` 得到 10，`0` 得到 0，`5` 得到 5 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`if` 从上往下问，第一个成立的就走进去，后面的不再问。
- 提示：① 先处理“满员”。 ② `else if (left <= 2)`。 ③ 剩下的放进 `else`。
- 过关前问：把 `left <= 2` 写在最前面，`left` 是 0 时会说什么？
- 参考答案：会说“只剩一两个”，后面的“满员”轮不到。

**第 2 步**
- 先讲：`==` 会先把两边换成同一种再比，`===` 不换。
- 必讲：比较用 `===` 和 `!==`。
- 提示：① 三行 `console.log`。 ② `''` 是空的文字，中间没有空格。 ③ 哪两个结果，和你想的不一样？
- 过关前问：一个 `=` 是什么？
- 参考答案：赋值，不是比较。写在 `if` 里会改掉变量。

**第 3 步**
- 先讲：先试 `if (seats)`，看 0 会走到哪里。
- 必讲：在 `if` 里，`0` 和空文字也算假，所以不能用它判断“有没有填”。
- 提示：① 0 是一个真的答案，“没填”才是没有答案。 ② 可以直接问 `seats === undefined`。 ③ 更短的写法是 `seats ?? 10`，只在左边是 `null` 或 `undefined` 时用右边。
- 过关前问：换成 `seats || 10`，0 会变成什么？
- 参考答案：变成 10，满员的课就多出了十个假名额。

### 跳过小题的答案（只给 AI 看）

1. 从上往下，走第一个成立的，其余不看。
2. 前一个是 `true`，后一个是 `false`。`===` 不会偷偷换类型。
3. 常见的有 `false`、`0`、`''`、`null`、`undefined`、`NaN`。

### 常见错误（只给 AI 看）

- 在 `if` 里写成了一个 `=`。
- 漏了大括号，只有紧跟着的一行归 `if` 管。

### 讲清楚

1. 用户填了 0，和用户没填，为什么要分开？
2. 英文试一句：Why do you use === instead of ==?

答案要点（只给 AI 看）：

1. 0 是一个答案，没填要去问或给默认值，混在一起就会算错。
2. Because === does not convert types, so there are fewer surprises.

### 下一个主题

数组和循环。
