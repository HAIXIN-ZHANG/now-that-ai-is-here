---
name: 读懂一段报错
line: 一屏红字，其实只有三行要看。
need: 会用 `node` 运行一个文件，会写函数、对象和循环
time: 约 25 分钟
out: 三段看得懂的报错，和一个修好的小程序
where: js-practice
checked: 2026-12-25
---
## 讲解

打印机刚把快递单吐出来一半，卡住了。你把盖子掀开，看见纸皱在滚轮底下。纸是在哪儿歪的？还得往回看一眼进纸槽。

程序肯告诉你的，也常常只有纸卡在哪儿。好在它还记得这张纸是从谁手里递过来的。

### 先让它卡一次

另建一个 `parcel.mjs`，照抄下面这段，在同一个文件夹里运行 `node parcel.mjs`。仓库要求标签上的目的地全用大写，码头是 `pier`，这一单应当打出 `PIER`。代码里特意留了一处错。

```js not-run
function label(parcel) {
  return parcel.route.toUpperCase();
}

function dispatch() {
  const box = { destination: 'pier' };
  console.log(label(box));
}

dispatch();
```

在 Node.js 24.14.1 上跑，摘出报错中间这一行：

```text
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

一大屏里，先圈三处。第一处是自己文件名后面的 `:2`，第二行。找到下面带小尖号的那行，看看尖号指在哪儿。它停在 `toUpperCase` 开头。要是见到 `:2:23`，后面那个数是列号，不用往下翻到第二十三行。

第二处是冒号前的 `TypeError`。程序已经在干活，手里的值却做不了眼前这个动作。第三处是后半句话，尤其是括号里那一点。它想读 `toUpperCase` 这个属性，伸手去取时，眼前却是 `undefined`。这是 JavaScript 里表示这里没取到值的一种值，跟一串空白的字也有区别。空字符串照样能转大写，只不过转完还是空的。

### 到底是谁没来

容易看反的一点是，报错里点了 `toUpperCase` 的名，于是盯着它数大写字母。可要知道谁没来，得把手指放在它前面的那个点上，往左读。点左边的一整段是 `parcel.route`。倘若连包裹本身都没拿到，程序会更早绊倒，想读的会是 `route`。

往下看那几行 `at`。你机器上的文件夹名会不同，认函数名和行列号就行。这次从上往下，先是 `label` 的 `2:23`，接着是 `dispatch` 的 `7:15`，再来是文件里的 `10:1`。再往下有些 `node:internal`，先把它们搁一边。

这一串叫调用栈。从下面往上读，事情是顺着发生的。第十行叫发货员 `dispatch`，第七行发货员把 `box` 递给写标签的 `label`，到了第二行，笔停了。查错的时候倒着走，从停笔处退回第七行，看看递进去的到底是哪只箱子。

第六行就有箱子的底单。发货员写的是 `destination`，标签这头要的是 `route`。两边说好了按底单来，就只把第二行的 `parcel.route` 改成 `parcel.destination`，保存，再跑刚才那条命令。这回打印出来的是 `PIER`。没换打印机，也没给所有找不到目的地的包裹一律印上码头。

### 下一屏红字换了个姓

也有卡得更早的。给这一份文件少写一个右括号，Node 在读懂整份文件的写法之前就过不去，常会报 `SyntaxError`。哪怕先在第一行安排一句问好，这份文件也还没开始执行。小尖号有时已经走到下一行，回头看看上一行有没有收尾。

再一种是 `ReferenceError`，譬如提示某个名字 `is not defined`。沿着它报出的名字，先看字母有没有抄走样，再看使用它的地方能不能见到那份声明。名字只在函数里面起过，站到函数外面去喊，未必有人答应。

一次只动一处，再拿同一单试。报错换了一句，先比比这回走到了哪里。要是终于吐出一张平平整整的单子，上面却印着另一座码头，程序就没什么可抱怨的了。接下来只好请它沿路报一报，手里拿的究竟是什么。

## 主题 · 读懂一段报错

### 开始前问

1. 上次看到报错，你第一件事做了什么？

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件。要原样复制，先不要改。只告诉他：里面不止一个毛病。

`signup.mjs`：

```js
const courses = [
  { id: 1, name: '英语', seats: 2, signed: ['小林'] },
  { id: 2, name: '数学', seats: 1, signed: ['阿明'] },
];

function seatsLeft(course) {
  return course.seats - course.signed.length;
}

function report(id) {
  const course = courses[id];
  return course.name + '还剩 ' + seatsLeft(course) + ' 个';
}

console.log(report(1);
console.log(raport(2));
```

运行：`node signup.mjs`

应该打印：`英语还剩 1 个`、`数学还剩 0 个`。

### 跳过小题

1. （第 1 步）`SyntaxError` 出现时，程序跑了几行？
2. （第 2 步）`raport is not defined`，通常是哪两种原因？
3. （第 3 步）报错指着第 12 行，错一定写在第 12 行吗？

### 学完能做到

- 从一段报错里找出三样：哪一行、什么类型、那句话说了什么。
- 顺着“谁叫了谁”，往回找坏的值从哪来。

### 不讲

断点、`try…catch`、程序不报错但结果不对（下一个主题）。

### 依据

[MDN：查找并解决 JavaScript 代码的错误](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Scripting/What_went_wrong)、[MDN：JavaScript 错误参考](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Errors)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，先不改，指出三样：哪一行、什么类型、那句话 | 三样都指对，再改一处，重新运行，报错换了一个 |
| 2 | 读第二段报错，先说猜测，再改一处 | 运行以后，报错又换了一个 |
| 3 | 读第三段报错，说出坏的值从哪来，修好它 | 打印出“英语还剩 1 个”和“数学还剩 0 个” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：报错是程序停下来时留的纸条。先看最上面的文件名，冒号后面的数是行号；再看有 `Error` 的那一行，冒号前面是类型，后面是那句话。
- 必讲：`node:internal` 开头的行是 Node 自己的，先不看。真正要看的只有三样。
- 提示：① 请他把整段报错贴过来，自己圈出三样。 ② `^` 指着的地方，往前看几个字。 ③ `missing ) after argument list` 是说少了一个 `)`，数一数这一行的左括号和右括号。
- 过关前问：这一次，连第一门课都没打印出来，为什么？
- 参考答案：`SyntaxError` 是写法不对，程序还没开始跑就停了。

**第 2 步**
- 先讲：这次程序跑起来了，跑到一半才停。
- 必讲：先说猜测，再改；一次只改一处，改完马上再跑。这样才知道是哪一处起了作用。
- 提示：① 这次的类型和行号是什么？ ② `is not defined` 是说，这个名字从来没出现过。 ③ 把报错里的名字和上面函数的名字，一个字母一个字母比。
- 过关前问：报错上面已经打印了一行字，它对吗？和“应该打印”的比一比。
- 参考答案：不对。应该先打印英语，它打印的是数学。先记下来，第 3 步会用到。

**第 3 步**
- 先讲：`Cannot read properties of undefined (reading 'name')` 要倒着读：想取 `name`，可是点号前面的东西是 `undefined`。
- 必讲：报错指的是出事的地方，不一定是写错的地方。下面以 `at` 开头的几行，说的是谁叫了谁，顺着往回找。
- 提示：① 第 12 行里，点号前面是谁？它在哪一行得到的值？ ② 数组从 0 开始数，`courses[1]` 是哪门课？`courses[2]` 呢？ ③ 编号不是位置。用 `for…of` 一门门看，`course.id === id` 的那门才是要找的。
- 过关前问：把第 12 行改成 `course?.name`，报错就没了，这算修好了吗？
- 参考答案：不算。只是把纸条盖住了，打印出来的还是错的，后面算名额时也可能再出事。
- 修法不止一种。能按编号找到课，两行都对，就算过。

### 跳过小题的答案（只给 AI 看）

1. 一行也没跑。写法不对，还没开始就停了。
2. 名字打错了，或者忘了先写好、先引入。
3. 不一定。那是出事的地方，坏的值可能从别处来。

### 三个毛病（只给 AI 看）

1. 第 15 行少一个 `)`：`SyntaxError: missing ) after argument list`。
2. 第 16 行 `raport` 打错了：`ReferenceError: raport is not defined`。
3. 第 11 行把编号当成位置：编号 1 拿到数学，编号 2 拿到 `undefined`，在第 12 行报 `TypeError: Cannot read properties of undefined (reading 'name')`。

不同版本的 Node.js，下面的 `at` 几行会不一样，类型和那句话不变。

### 常见错误（只给 AI 看）

- 把整段红字贴给 AI 要答案，自己一个字没读。先请他说出三样。
- 写成 `courses[id - 1]` 就停下。这次碰巧对，删掉一门课就错位了。请他试试把数学放到第一个。
- 三处一起改，说不出哪一处修好了哪一段。

### 讲清楚

1. 第三段报错指着第 12 行，真正的原因在哪？你怎么找到的？
2. 英文试一句：How do you read an error message?

答案要点（只给 AI 看）：

1. 在第 11 行，用编号当位置去拿。从第 12 行点号前面的 `course`，往回找它的值从哪来。
2. I look at the type, the message, and the first line that points to my own file. Then I check where the bad value came from.

### 下一个主题

用 console.log 找问题。
