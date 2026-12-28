---
name: 用 console.log 找问题
line: 没有一行红字，总数却是 1068。
need: 会写函数和循环，读得懂报错
time: 约 25 分钟
out: 一个修好的小程序，和一套找问题的顺序
where: js-practice
checked: 2026-12-25
---
## 主题 · 用 console.log 找问题

### 开始前问

1. 程序不报错，结果却不对，你一般怎么找？

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件，原样复制：

`total.mjs`：

```js
const courses = [
  { name: '英语', seats: 10 },
  { name: '数学', seats: '6' },
  { name: '编程', seats: 8 },
];

function totalSeats(list) {
  let total = 0;
  for (const course of list) {
    total = total + course.seats;
  }
  return total;
}

function bigCourses(list) {
  const result = [];
  for (const course of list) {
    if (course.seats >= 8) {
      result.push(course.name);
    }
    return result;
  }
}

console.log('一共', totalSeats(courses));
console.log('8 个位子以上', bigCourses(courses));
```

运行：`node total.mjs`

### 跳过小题

1. （第 1 步）“总数不对”和“三门课 10、6、8，应该是 24，却打印 1068”，哪句更好查？
2. （第 2 步）`console.log({ total })` 比 `console.log(total)` 多告诉你什么？
3. （第 3 步）循环里的打印只出现了一次，说明什么？

### 学完能做到

- 先说清应该怎样、实际怎样，再动手。
- 在合适的地方打印，看出值从哪一步开始不对。
- 找完以后，把打印收拾干净。

### 不讲

断点（“用断点停下来看”那个主题讲）、写日志的工具、自动化测试。

### 依据

[MDN：console.log](https://developer.mozilla.org/zh-CN/docs/Web/API/console/log_static)、[MDN：查找并解决 JavaScript 代码的错误](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Scripting/What_went_wrong)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不看函数，只看数据，写下两行各应该打印什么，再运行比一比 | 写得出两组“应该”和“实际”，还没开始改 |
| 2 | 在 `totalSeats` 的循环里打印，找出从哪一圈开始不对，修好 | 说得出是第几圈、因为哪个值；一共是 24 |
| 3 | 这一步自己来：找出 `bigCourses` 哪里不对，修好，再删掉所有找问题用的打印 | 打印出英语和编程；程序最后只打印两行 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：没有红字，不等于对。没人提醒你，就得先知道对的是什么样。
- 必讲：写下“应该”和“实际”。它们的差别，就是最好的线索。
- 提示：① 三门课一共几个位子，自己加一遍。 ② 8 个以上，8 算不算？这里算。 ③ 1068 这个数，像是加出来的，还是接出来的？
- 过关前问：为什么要先写“应该”，再运行？
- 参考答案：先看到结果，人容易觉得它有道理。先写下来，才看得出差在哪。

**第 2 步**
- 先讲：从头到尾有好几步，在中间打印一下，就知道是前面坏的还是后面坏的。这里在循环里打印，一圈看一次。
- 必讲：用大括号包起来打印：`console.log({ total, seats: course.seats })`。它会带上名字，文字还会带引号，一眼就分得出 `6` 和 `'6'`。
- 提示：① 打印放在加法的下一行。 ② 总数从哪一圈开始带上了引号？那一圈的名额长什么样？ ③ 数据里那个 `'6'` 本来就该是数字，改数据最干净。
- 过关前问：如果这些数来自网页输入框，没法改数据，该在哪一步处理？
- 参考答案：在刚拿到的时候，就用 `Number` 转成数字，后面就不用处处提防。

**第 3 步**
- 先讲：这一步只说要求。照刚才的顺序来：应该怎样、实际怎样、猜一句、打印、改一处。
- 提示：① 循环一共该转几圈？在循环里第一行打印课名，数一数。 ② 只转了一圈，是谁让它停的？ ③ `return` 会马上结束整个函数，看看它在循环的大括号里面还是外面。
- 过关前问：修好以后，为什么要把打印删掉？
- 参考答案：下次找问题时，旧的打印会混在里面。放上网的页面里，还可能打印出不该给人看的东西。

### 跳过小题的答案（只给 AI 看）

1. 后一句。知道对的是多少，也知道拿什么去试。
2. 带上了名字，文字还会带引号，看得出类型。
3. 循环只转了一圈，有什么让它提前停了。

### 两个毛病（只给 AI 看）

1. 数学的 `seats` 是文字 `'6'`。10 加 `'6'` 变成 `'106'`，再加 8 变成 `'1068'`。
2. `bigCourses` 的 `return result` 写在循环里面，第一圈就结束了，只得到英语课。应该放到循环外面。

### 常见错误（只给 AI 看）

- 直接打印 `total`，看到 106 就以为是数字。请他用大括号再打印一次。
- 把加法改成 `total + Number(course.seats)`，也算修好。请他说说和改数据比，各适合什么时候。
- 打印加了十几处，自己也看乱了。每次只放一两处，看完就删。

### 讲清楚

1. 你刚才是怎么一步步找到第二个毛病的？
2. 英文试一句：How do you debug code that gives a wrong result but no error?

答案要点（只给 AI 看）：

1. 应该有两门，只有一门；猜循环没转完；打印后只看到一圈；找到循环里的 `return`。
2. I write down what I expect, print the values in the middle, and find the first place where they are wrong.

### 下一个主题

跟着报名页做的，下一个是“localStorage 能存什么，不能存什么”，回到 `course-signup` 那个页面。按调试清单做的，下一个是“用断点停下来看”。
