---
name: 变量和基本类型
line: 名额写成 10，还是写成 “10”？差很多。
need: 会用 `node` 运行一个文件
time: 约 25 分钟
out: 一句会跟着名额变的话
where: js-practice
checked: 2026-12-24
---
## 讲解

你在柜台上留了张纸条，写着“还差 6 个”。

下午来接班的人也留了张纸条。“什么东西？”

给程序起名字，最需要照顾的差不多就是这个人。过了个周末，来接班的多半是你自己。

### 起一次名字，往后用这个名字找

周六去野餐，说好每人带点东西。你负责记还差几个杯子。另建一个 `picnic.mjs`，放进下面这几行，在同一个文件夹里运行 `node picnic.mjs`。`.mjs` 也是 JavaScript 文件，眼下当它跟 `.js` 一样就行。后面每段都能单独跑，试新的一段，先换掉旧的。

```js
const item = 'cups';
let missing = 6;
console.log(item, missing);
missing = missing - 4;
console.log(item, missing);
```

打印出来：

```text
cups 6
cups 2
```

`item` 和 `missing` 是两个变量名。第一次写，用 `const` 或 `let` 声明这个名字，再用等号把右边的值交给它。`console.log` 把括号里的东西打到终端，逗号隔开两样东西，这里打印时中间有个空格。

有人送来四个杯子。`missing = missing - 4` 看上去像道怎么都算不平的算术题。试试先拿手挡住等号左边。右边取出当时的 6，减掉 4，得到 2。把手拿开，这个 2 就是往后再叫 `missing` 时拿到的值。上面已经印出来的那行还在，程序不会回头把它涂掉。

改值时不用再写 `let`。同一处已经有了这个名字，再声明一遍，连第一次打印都等不到。把开头的 `let` 换成 `const`，情形又不同。前面能跑，等到重新赋值那一行才出错。`const` 声明的名字不能改指别的值。拿不准时先用它，确实要重新赋值，再用 `let`。

### 两张看上去完全一样的纸条

有人说还差几个，他已经填到网页里了。你把读到的数打印一下，也对。又来了两个人，得多预备两个杯子。

```js
const count = 6;
const entry = '6';
console.log(count, entry);
console.log(count + 2, entry + 2);
console.log(typeof count, typeof entry);
console.log(Number(entry) + 2);
```

打印出来：

```text
6 6
8 62
number string
8
```

第一行看不出区别。第二行差了五十多个杯子。

`6` 是数字，`'6'` 是一小段文字，也叫字符串。跟引号里的 `'cups'` 一样，换成一串电话号码也还是文字。这里加号的两边都是数字，它做加法；有一边是文字，它就把两段接起来。第三行的 `typeof` 问的是值的类型，能把第一行没交代的事问出来。

普通网页输入框的 `value` 读出来是字符串，哪怕人家只敲了一位数字。已经确认填的是数，可以像最后一行那样用 `Number` 转一下再算。电话号码呢？最好先想想，有一天你会不会把两个电话号码加起来。

### “没带”和“还没问”要分两栏

```js
const packed = false;
let driver;
console.log(packed, 'false');
console.log(typeof packed, typeof 'false');
console.log(driver);
driver = null;
console.log(driver);
```

打印出来：

```text
false false
boolean string
undefined
null
```

`packed` 记杯子装车了没有。布尔值（boolean）只有 `true` 和 `false` 两种，适合记这种有明确回答的事。给 `false` 加一对引号，就成了五个字母。看它们打印出来一模一样，查类型却是两回事。

`let driver;` 这行已经把名字登记了，暂时没给值，所以读到 `undefined`。这跟把名字拼错、压根儿没声明过不同，后者直接读会报错。

最后你打听清楚了，没人开车，大家坐火车去。这里特地写了 `null` 表示“问过了，没有”。这层意思是约定出来的，程序不会替你打电话。换到别人的数据里，看到 `null`，还得先弄清他们拿它记什么。

野餐那天，杯子到底够不够，得看 `missing`。要是刚好一个也不差，那个零尤其要好好留着。学到条件判断的时候，会碰上一种很顺手的写法，能把它弄丢。

## 主题 · 变量和基本类型

### 开始前问

1. 写过任何一种程序吗？
2. `node -v` 能打出版本号吗？打不出来，先去做“电脑环境和命令行”。

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。对方在跟着做报名页的，开始时就告诉他：这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`seats.mjs`：

```js
const name = '英语';
let seats = 10;
console.log(name, seats);
```

运行：`node seats.mjs`

### 跳过小题

1. （第 1 步）`const` 和 `let` 有什么不同？
2. （第 2 步）`'10' + 1` 得到什么？
3. （第 3 步）一个变量还没赋值，它是什么？

### 学完能做到

- 给一个值起名字，需要时再改它。
- 分得清文字、数字、真假，和“还没有”。

### 不讲

`var`、大整数、符号（symbol）。

### 依据

[MDN：语法与数据类型](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Grammar_and_types)、[MDN：typeof](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/typeof)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先不动原来那几行，在下面把名额改成 9，再打印一次 | 打印出 10 和 9；再把 `let` 换成 `const` 试一次，见过那个报错，然后改回 `let` |
| 2 | 先算 `seats + 1`，再把名额写成 `'10'` 算一次 | 两次结果都见过，说得出为什么不一样 |
| 3 | 用 `typeof` 看四样东西：课名、名额、开没开放、还没定的老师 | 说得出四个结果各是什么意思 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：变量就是给一个值起名字，以后用名字找它。
- 必讲：先用 `const`，要重新赋值才用 `let`。
- 提示：① 改的时候不用再写 `let`。 ② `seats = 9;`，放在第一次打印的下面。 ③ 换成 `const` 后，找报错里的 `Assignment to constant variable`。
- 过关前问：课名不会变，该用哪个？
- 参考答案：`const`，别人一看就知道它不会再指向别的。

**第 2 步**
- 先讲：有引号的是文字（string），没引号的是数字（number）。先猜，再运行。
- 必讲：加号只要有一边是文字，就会把两边接起来，不是相加。
- 提示：① 写两行 `console.log`，各算一次。 ② 引号要用英文的。 ③ 想把文字变回数字，用 `Number('10')`。
- 过关前问：网页输入框拿到的 `'3'`，直接加 1 会怎样？
- 参考答案：得到 `'31'`。输入框给的都是文字，要先用 `Number` 转。

**第 3 步**
- 先讲：真假只有两个值：`true` 和 `false`，叫布尔值（boolean）。
- 必讲：还没赋值的变量是 `undefined`；`null` 是人自己写上去的“没有”。
- 提示：① `const open = true;` 不加引号。 ② `let teacher;` 后面什么都不写。 ③ `console.log(typeof teacher);`
- 过关前问：`'false'` 和 `false` 是一样的吗？
- 参考答案：不一样，加了引号就是一段文字。

### 跳过小题的答案（只给 AI 看）

1. `const` 不能重新赋值，`let` 可以。平时先用 `const`。
2. `'101'`，因为 `'10'` 是文字，加号把它们接在一起。
3. `undefined`。

### 常见错误（只给 AI 看）

- 一行写错了不要紧，先读报错的第一行。
- 用了中文引号，会看到 `Invalid or unexpected token`。
- `typeof null` 打出 `object`，这是很早留下来的老问题，不是对方写错了。

### 讲清楚

1. 为什么名额要存成数字，不存成文字？
2. 英文试一句：When do you use let instead of const?

答案要点（只给 AI 看）：

1. 要拿它加减、比大小，存成文字容易接成 `101`。
2. I use const by default, and let only when I need to assign a new value later.

### 下一个主题

条件判断，和 === 的坑。
