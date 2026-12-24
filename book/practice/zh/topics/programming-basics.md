---
name: 合起来做：查名额、报名、取消
line: 前面学的，拼成一个能用的小程序。
need: 做过这组里的函数、数组方法、抛出错误
time: 约 45 分钟
out: 一个能查名额、能报名、能取消的小程序
checked: 2026-12-24
---
## 主题 · 合起来做：查名额、报名、取消

### 开始前问

1. 这组前面的主题，哪几个还不太稳？
2. 打算一次做完，还是分两次？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`courses.mjs`：

```js
export const courses = [
  { id: 1, name: '陶艺', seats: 2, signed: ['小林', '阿明'] },
  { id: 2, name: '水彩', seats: 3, signed: ['小林'] },
  { id: 3, name: '木工', seats: 1, signed: [] },
];
```

`main.mjs`：

```js
import { courses } from './courses.mjs';
```

运行：`node main.mjs`

### 跳过小题

1. （第 1 步）剩余名额要不要单独存成一项？
2. （第 2 步）报名失败，用打印还是 `throw`？
3. （第 3 步）取消一个没报过名的人，用 `splice(indexOf(name), 1)` 会怎样？

### 学完能做到

- 把一个要求拆成几个小函数。
- 失败的情况也试过，不只试顺利的。
- 不看提示写出一个新功能。

### 不讲

网页、数据库、TypeScript。

### 依据

[MDN：函数](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Functions)、[MDN：索引集合](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Indexed_collections)、[MDN：控制流与错误处理](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Control_flow_and_error_handling)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打印每门课剩几个名额，没有的写“满员” | 陶艺满员，水彩剩 2 个，木工剩 1 个 |
| 2 | 写 `signUp(id, name)`：找不到课、满员、已经报过，都要说得出原因 | 四种都跑过：报上、找不到、满员、报过 |
| 3 | 写 `cancel(id, name)`。这一步不给提示，对方卡住十分钟以后才给 | 取消以后名额多一个；取消一个没报过的人，名单不变，并且说得出原因 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先说一遍要做哪几件小事，再动手。
- 提示：① 算剩余名额写成一个函数。 ② 循环里先处理满员。 ③ 用模板字符串拼那句话。
- 过关前问：要是名单里的人比名额还多，你的程序会说什么？
- 参考答案：答案开放，要真的试一次。

**第 2 步**
- 先讲：这一步只说要求。先挡掉不行的，最后才加名字。
- 必讲：每一种失败，都用 `throw` 交给调用的人。
- 提示：① 找课用 `find`，先判断找没找到。 ② 三个 `if`，各抛一个说明不同的错误。 ③ 调用的地方用 `try…catch`，打印 `error.message`。
- 过关前问：三个判断的顺序，换一换会不会出事？
- 参考答案：找不到课必须最先判断，不然取 `signed` 就报错。

**第 3 步**
- 先讲：只说要求，不讲写法。
- 提示：① 要从名单里去掉一个名字，有哪些办法？ ② 没报过的人，`indexOf` 会给回什么？ ③ 也可以用 `filter` 留下其他人。
- 过关前问：请他当场运行：取消一个没报过名的人，名单变了吗？
- 参考答案：不该变。用了 `splice(indexOf(...), 1)` 又没判断的，最后一个人会被误删。

### 跳过小题的答案（只给 AI 看）

1. 不要，用名额减去已报名人数算出来，单独存容易对不上。
2. `throw`，调用的人才知道没报上。
3. `indexOf` 给 `-1`，会把最后一个人误删。

### 常见错误（只给 AI 看）

- `splice(indexOf(name), 1)` 没判断 `-1`，误删了最后一个人。第 3 步一定要试这种情况。
- 只试了顺利的那一次，就说做完了。

### 讲清楚

1. 为什么失败时用 `throw`，不是打印一句？
2. 英文试一句：How do you know your program works?

答案要点（只给 AI 看）：

1. 调用的人要知道没成功，才能停下，或者告诉用户。
2. I ran the normal case and the failing ones: a full course, a missing course, and a name that was never signed up.
