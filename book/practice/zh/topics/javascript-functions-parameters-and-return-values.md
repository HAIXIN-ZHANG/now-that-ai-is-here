---
name: 函数：参数和返回值
line: 同一条规矩，不要在三个地方各写一遍。
need: 会用对象和 `if`
time: 约 30 分钟
out: 两个能反复用的函数
where: js-practice
checked: 2026-12-24
---
## 讲解

洗衣店把价目牌擦掉了，换了块新的。“烘干，每筐四块。”

收银台改了。手机上预约也改了。月底给旅馆结账，旅馆老板乐了，还是老价钱。

同一条规矩抄了三份，改价的时候总有一份藏得特别好。

### 同一个问题，换一筐衣服再问

先给烘干费的算法起个名字。每段代码都可以单独存进 `laundry.mjs`，在文件所在的文件夹里运行 `node laundry.mjs`。

```js
function dryerFee(order) {
  return order.baskets * 4;
}
const home = { baskets: 2 };
const hotel = { baskets: 9 };
const bill = dryerFee(home);
console.log(bill + 3);
console.log(dryerFee(hotel));
```

打印出来：

```text
11
36
```

从 `function` 开始，到第一对大括号合上，定义了一个函数。`dryerFee` 是名字，括号里的 `order` 是参数。定义的时候还不知道是哪笔生意，先给将来送进来的那份订单留个名字。

写到 `dryerFee(home)`，才真的叫它干一次活儿，这叫调用。括号里这回给的是 `home`，进到函数里面，就用 `order` 称呼这笔订单。读出两筐，乘以四，`return` 把算好的 8 送回原来调用的地方。于是外面的 `bill` 拿到了这个数，还能接着加上三块钱的取件费。

第二次送进去的是旅馆的订单。函数里面还叫 `order`，这回读到的却是九筐。每次调用都有自己这一回的参数。你可以把两行调用对调一下，看看旅馆会不会因此少付钱。

### 在收银台喊一声，不等于交钱

有天你嫌外面的打印写了好几遍，把打印挪进函数里，顺便把 `return` 拿掉。终端上清清楚楚地出现了 8。再往下看一行。

```js
function dryerFee(order) {
  console.log(order.baskets * 4);
}
const bill = dryerFee({ baskets: 2 });
console.log(bill);
```

打印出来：

```text
8
undefined
```

头一行是函数里的 `console.log` 印的。打印这件事已经发生了，站在收银台旁边的人都看得见。可等右边那次调用结束，左边的 `bill` 拿到了什么？函数一路走到末尾都没有交回值，调用的结果就是 `undefined`。

查这类问题，有个办法比盯着那一排数字方便。给外面的打印加个记号，写成 `console.log('bill', bill)`。你就看得出哪一声是店员喊的，哪一声才是账本里记下来的。

算钱的函数只管算好交出来，收银台可以打印，手机可以显示，月底还可以把数加在一起。只要这几处用的是同一个函数，往后改价，就知道该去哪儿改了。

### 羊毛衫要不要进去

价钱算得再清楚，也不能什么都往烘干机里放。店里这台机器一次最多六公斤，有几种料子还得另找地方晾。店员想先问一句，这一袋能烘吗？

```js
function canDry(machine, load) {
  if (load.kg > machine.limit) {
    return false;
  }
  if (machine.avoid.includes(load.fabric)) {
    return false;
  }
  return true;
}
const dryer = { limit: 6, avoid: ['wool', 'silk'] };
console.log(canDry(dryer, { kg: 6, fabric: 'cotton' }));
console.log(canDry(dryer, { kg: 7, fabric: 'cotton' }));
console.log(canDry(dryer, { kg: 3, fabric: 'wool' }));
console.log(canDry(dryer, { kg: 8, fabric: 'wool' }));
```

打印出来：

```text
true
false
false
false
```

这回有两个参数，靠位置对上。第一个收机器的资料，第二个收衣物的资料。把它们传反了，程序不会看见 `fabric` 这个词就好心把两个位置换回来。

第一道先看重量，超了，马上 `return false`。这一回函数到此为止，后头连料子也不查。没超重的才轮到第二道。`includes` 问的是，这个料子的名字在清单里吗？在，也到此为止。能走到最后一行的，才交回 `true`。这里交回的是布尔值，外面还可以拿它做 `if` 判断。

末尾那袋羊毛衫又重又怕烘。只试这一袋，哪怕把查料子那行整个忘了，结果还是对的。所以再挑一袋轻的羊毛衫来。你得让它过了秤，才知道第二道究竟有没有人在看。

## 主题 · 函数：参数和返回值

### 开始前问

1. 算剩余名额的写法，要是出现在三个页面里，规矩改了怎么办？

### 起始代码

请对方用 VS Code 打开用户文件夹里的 `js-practice`：没有就新建，有就先用 `ls` 看一眼里面，再接着用。跟着报名页做的，这些小文件不要放进 `course-signup`，也不用接到网页上；网页要用的，“DOM 是什么，怎么找到和修改元素”那个主题里会另外写。

照下面建好文件：

`rules.mjs`：

```js
const english = { name: '英语', seats: 2, signed: ['小林'] };
const maths = { name: '数学', seats: 1, signed: ['阿明'] };

console.log(english.seats - english.signed.length);
console.log(maths.seats - maths.signed.length);
```

运行：`node rules.mjs`

### 跳过小题

1. （第 1 步）参数是什么？
2. （第 2 步）`return` 和 `console.log` 有什么不同？
3. （第 3 步）`return` 后面的那几行还会执行吗？

### 学完能做到

- 把一条规矩写成函数，交进去不同的东西。
- 说得清 `return` 和 `console.log` 的区别。

### 不讲

`this`、递归、箭头函数的细节。

### 依据

[MDN：函数](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Functions)、[MDN：return](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/return)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写函数 `seatsLeft(course)`，两门课都用它算 | 打印出 1 和 0，减法只写了一次 |
| 2 | 把 `return` 换成 `console.log`，再写 `const left = seatsLeft(english)` 并打印 `left` | 看到 `left` 是 `undefined`，说得出为什么，然后改回来 |
| 3 | 自己写 `canSignUp(course, name)`：满员不行，已经报过也不行，其余可以 | 四种情况都试过：有位、满员、报过的、满员又报过的，只有第一种是 `true` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：函数有进有出。进来的叫参数（parameter），出去的是 `return` 的值。
- 提示：① 先照抄一门课的算法，再把课换成参数。 ② `function seatsLeft(course) { return …; }` ③ 调用：`seatsLeft(english)`。
- 过关前问：函数里的 `course`，是哪门课？
- 参考答案：调用时交进去的那门，每次可以不一样。

**第 2 步**
- 先讲：打印是给人看的，返回是给程序用的。
- 必讲：没写 `return` 的函数，调用的人拿到 `undefined`。
- 提示：① 先猜会打印几行，各是什么。 ② 第一行是函数里面打的。 ③ 第二行是外面打的。
- 过关前问：想用这个结果去判断满没满，要哪一种？
- 参考答案：要 `return`，打印出来的字，程序拿不到。

**第 3 步**
- 先讲：这一步只说要求。返回真或假就行。
- 必讲：`return` 会马上结束函数，所以可以先把不行的情况一个个挡掉。
- 提示：① 先用上一步的 `seatsLeft`。 ② 数组有没有某一项，用 `course.signed.includes(name)`。 ③ 不行就 `return false`，走到最后才 `return true`。
- 过关前问：只看到 `false`，页面说得出是满员还是报过了吗？
- 参考答案：说不出。要告诉用户原因，就得返回更多，后面讲错误时再改。

### 跳过小题的答案（只给 AI 看）

1. 函数要用到、由调用的人交进来的东西。
2. `return` 把结果交给调用的人，`console.log` 只是打印给人看。
3. 不会，函数到这里就结束了。

### 常见错误（只给 AI 看）

- 调用时忘了写括号，打印出 `[Function: seatsLeft]`。
- 参数的顺序交反了，不会报错，结果却不对。

### 讲清楚

1. 为什么把规矩写成函数？
2. 英文试一句：What is the difference between return and console.log?

答案要点（只给 AI 看）：

1. 改规矩只改一处，也可以单独拿出来试。
2. return gives a value back to the caller. console.log only prints it.

### 下一个主题

跟着报名页做的，下一个是“表单：输入框、标签和按钮”，回到 `course-signup` 那个页面。按 JavaScript 清单做的，下一个是“map、filter、find”。
