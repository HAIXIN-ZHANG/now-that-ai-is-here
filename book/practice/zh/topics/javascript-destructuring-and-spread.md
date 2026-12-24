---
name: 解构和展开
line: 一次拿出三样，不用写三遍 course。
need: 懂引用和复制
time: 约 25 分钟
out: 一个写得更短、也更好读的函数
checked: 2026-12-24
---
## 主题 · 解构和展开

### 开始前问

1. 见过 `const { name } = course` 这种写法吗？猜得出意思吗？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`unpack.mjs`：

```js
const course = { name: '陶艺', seats: 10, teacher: '王老师' };
const name = course.name;
const seats = course.seats;
console.log(name, seats);
```

运行：`node unpack.mjs`

### 跳过小题

1. （第 1 步）`const { name, seats } = course` 做了什么？
2. （第 2 步）函数的参数里能直接解构吗？
3. （第 3 步）`{ ...course, seats: 20 }` 里，名额是多少？

### 学完能做到

- 用解构取出要用的几样。
- 用展开改其中一样，其余照旧。

### 不讲

很深的嵌套解构。

### 依据

[MDN：解构](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Destructuring)、[MDN：展开语法](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Spread_syntax)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把中间两行改成一行解构，再多取一个没有的 `room`，默认写“待定” | 打印出课名、名额和“待定” |
| 2 | 写函数 `describe({ name, seats })`，返回“陶艺，10 个名额” | 调用 `describe(course)` 得到这句话，函数里没有出现 `course.` |
| 3 | 自己写：得到一门名额是 20 的新课；得到一个加了“插花”的新课名数组 | 原来的对象和数组都没变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：解构（destructuring）就是按名字，一次拿出几样。
- 必讲：默认值只在那一样是 `undefined` 时才用，是 `null` 就不用。
- 提示：① 大括号写在等号左边。 ② 名字要和对象里的一样。 ③ 默认值写 `room = '待定'`。
- 过关前问：数组也能解构：`const [first] = names`，按什么取？
- 参考答案：按位置，不按名字。

**第 2 步**
- 先讲：把参数写成解构，一看就知道这个函数要用哪几样。
- 提示：① 先写成 `describe(course)`，跑通了再换。 ② 参数外面有圆括号，里面有大括号。 ③ 调用时照样交整个对象。
- 过关前问：调用时忘了交东西：`describe()`，会怎样？
- 参考答案：报 `TypeError`，因为没法从 `undefined` 里取。

**第 3 步**
- 先讲：同样是三个点，写在右边是展开。这一步只说要求。
- 必讲：对象展开时，后写的盖住先写的，所以顺序要紧。
- 提示：① `{ ...course, … }` ② `[...names, '插花']` ③ 打印原来的，确认没变。
- 过关前问：写成 `{ seats: 20, ...course }`，名额是多少？
- 参考答案：10，后面展开的又把它盖回去了。

### 跳过小题的答案（只给 AI 看）

1. 按名字取出两样，放进两个同名的变量。
2. 能，`function show({ name, seats })`。
3. 20，后写的盖住前面的。

### 常见错误（只给 AI 看）

- 解构的名字拼错了，不报错，得到 `undefined`。
- 把改动写在展开前面，被盖回去了。

### 讲清楚

1. 英文试一句：How do you change one field without touching the original object?

答案要点（只给 AI 看）：

1. I spread the old object into a new one and write the new value after it.
