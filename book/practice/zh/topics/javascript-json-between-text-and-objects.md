---
name: JSON：文字和对象互相转换
line: 程序之间传来传去的，其实是一段文字。
need: 会用对象和数组，会接住错误
time: 约 25 分钟
out: 一段存得进去、也读得回来的课程数据
checked: 2026-12-24
---
## 主题 · JSON：文字和对象互相转换

### 开始前问

1. 见过一大段有大括号和双引号的文字吗？在哪里见的？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`json.mjs`：

```js
const course = { name: '陶艺', seats: 10 };
const text = JSON.stringify(course);
console.log(text);
```

运行：`node json.mjs`

### 跳过小题

1. （第 1 步）JSON 是对象，还是文字？
2. （第 2 步）JSON 里能用单引号，或者最后多一个逗号吗？
3. （第 3 步）值是 `undefined` 的那一项，转成 JSON 以后还在吗？

### 学完能做到

- 在对象和 JSON 之间来回转。
- 收到坏的 JSON 时，程序不崩。

### 不讲

自定义转换、很大的文件。

### 依据

[MDN：JSON](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/JSON)、[MDN：JSON.parse](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打印 `typeof text` 和 `text.name`；再把它变回对象，取出课名 | 看到 `string`、`undefined`，最后看到“陶艺” |
| 2 | 把 `{ 'name': '陶艺', }` 这段当成 JSON 去读，看报错，再接住它 | 接住以后打印“这段数据读不了”，程序继续；还说得出它错在哪两处 |
| 3 | 先猜再试：对象里放 `undefined`、一个函数、一个 `new Date()`，转过去再转回来，各变成什么 | 说得出哪两样不见了，哪样变成了文字 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：要存进文件、发给别的程序，就得先变成文字。JSON 是大家说好的一种写法。
- 必讲：`JSON.stringify` 变成文字，`JSON.parse` 变回来。
- 提示：① 先看 `typeof`，它是对象还是文字？ ② `const back = JSON.parse(text);` ③ 从 `back` 上取课名。
- 过关前问：`back` 和 `course` 是同一个对象吗？
- 参考答案：不是，是照着文字新做的一个，改它不影响原来的。

**第 2 步**
- 先讲：JSON 比 JavaScript 的写法更严格。
- 必讲：名字和文字都要用双引号，最后一项后面没有逗号。
- 提示：① 外面用反引号包起来：`` JSON.parse(`{ 'name': '陶艺', }`) ``。 ② 找报错里的 `position`，它说的是第几个字。 ③ 放进 `try…catch`。
- 过关前问：别人发来的 JSON，为什么要防着它坏？
- 参考答案：不是自己写的，可能断了一半，也可能根本是一张报错的网页。

**第 3 步**
- 先讲：JSON 只认文字、数字、真假、`null`、数组和对象。
- 必讲：日期会变成文字，读回来以后不会自动变回日期。
- 提示：① 一次放一样，看得更清楚。 ② 比较转之前和转之后有几项。 ③ 对读回来的日期用 `typeof`。
- 过关前问：名额“还没定”，想传给别人，该写 `undefined` 还是 `null`？
- 参考答案：`null`，它会留下来，对方看得出是“没有”。

### 跳过小题的答案（只给 AI 看）

1. 文字。它长得像对象，要转换以后才能取里面的东西。
2. 都不能，`JSON.parse` 会报错。
3. 不在，会被丢掉。

### 常见错误（只给 AI 看）

- 已经是对象了，又 `JSON.parse` 一次，会看到 `"[object Object]" is not valid JSON`。
- 把密码也一起转成 JSON 发出去了。发之前只挑需要的几样。

### 讲清楚

1. 英文试一句：What is JSON?

答案要点（只给 AI 看）：

1. It is a text format for data. Programs turn objects into JSON to store or send them, and parse it to get objects back.
