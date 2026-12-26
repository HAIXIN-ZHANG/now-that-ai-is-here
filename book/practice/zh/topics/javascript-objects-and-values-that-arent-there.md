---
name: 对象，和取不到值的时候
line: 老师还没定，页面就打不开了。
need: 会用数组和循环
time: 约 25 分钟
out: 一门课的完整记录，缺了老师也不崩
where: js-practice
checked: 2026-12-24
---
## 主题 · 对象，和取不到值的时候

### 开始前问

1. 一门课要记哪几样？先说说看。

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`course.mjs`：

```js
const course = { id: 1, name: '陶艺', seats: 10 };
console.log(course.name);
```

运行：`node course.mjs`

### 跳过小题

1. （第 1 步）怎么取对象里的课名？怎么改名额？
2. （第 2 步）`Cannot read properties of undefined (reading 'name')` 在说什么？
3. （第 3 步）`?.` 和 `??` 各做什么？

### 学完能做到

- 用对象表示一件有好几个特点的东西。
- 读懂“从 undefined 上取值”的报错，知道往哪找。

### 不讲

class、原型、`this`。

### 依据

[MDN：使用对象](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Working_with_objects)、[MDN：可选链 ?.](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Optional_chaining)、[MDN：空值合并 ??](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 给这门课加上老师 `{ name: '王老师' }`，打印老师的名字，再把名额改成 8 | 看到“王老师”，再打印整门课，名额是 8 |
| 2 | 再写一门没有老师的课，先打印 `course2.teacher`，再打印 `course2.teacher.name` | 见过 `undefined`，也见过那个 `TypeError`，说得出是哪个点号出的事 |
| 3 | 没有老师时，打印“老师待定” | 两门课都能打印，一门是“王老师”，一门是“老师待定” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：对象（object）把一件东西的几个特点放在一起，每个特点有名字。
- 提示：① `teacher: { name: '王老师' }`，和前一项用逗号隔开。 ② 一层一层取：`course.teacher.name`。 ③ 改：`course.seats = 8`。
- 过关前问：为什么不用数组 `[1, '陶艺', 10]` 存一门课？
- 参考答案：要记住第几个是什么，换了顺序就错。对象有名字，看得懂。

**第 2 步**
- 先讲：先猜这两行各会怎样，再运行。
- 必讲：取一个没有的特点，得到 `undefined`；再从 `undefined` 往下取，就报错。
- 提示：① 第一行不会报错。 ② 报错里的 `reading 'name'`，说的是它正要取什么。 ③ 所以出问题的是它前面那个。
- 过关前问：看到 `reading 'seats'`，你先去查什么？
- 参考答案：查点 `.seats` 前面的那个变量，为什么是空的。

**第 3 步**
- 先讲：有些东西本来就可能没有，那就提前想好没有时怎么办。
- 必讲：`?.` 只用在真的可能没有的地方。到处都加，会把真的错误藏起来。
- 提示：① `course2.teacher?.name` 会得到什么？ ② `??` 后面写后备的话。 ③ `course.teacher?.name ?? '老师待定'`
- 过关前问：课名也要写成 `course.name ?? '未命名'` 吗？
- 参考答案：不一定。课名本来就该有，没有就说明数据坏了，该早点发现。

### 跳过小题的答案（只给 AI 看）

1. `course.name`；`course.seats = 8`。
2. 点号前面那个东西是 `undefined`，从它身上取不到 `name`。
3. `?.` 前面没有就停下，给 `undefined`；`??` 在没有时换上后备的值。

### 常见错误（只给 AI 看）

- 两项之间漏了逗号，会看到 `Unexpected identifier`。
- 特点的名字拼错了，不会报错，只会得到 `undefined`。

### 讲清楚

1. 英文试一句：What does "Cannot read properties of undefined" mean?

答案要点（只给 AI 看）：

1. The thing before the dot is undefined, so I check where that value should have come from.

### 下一个主题

函数：参数和返回值。
