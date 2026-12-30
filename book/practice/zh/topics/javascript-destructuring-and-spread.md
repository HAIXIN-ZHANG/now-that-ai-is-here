---
name: 解构和展开
line: 一次拿出三样，不用写三遍 course。
need: 懂引用和复制
time: 约 25 分钟
out: 一个写得更短、也更好读的函数
checked: 2026-12-24
---
## 讲解

出差两天，到了酒店，你打开箱子，拿出牙刷和睡衣。别的都还在箱子里躺着。

没有人会把整个箱子扛进浴室，要刷牙的时候翻一次，要毛巾的时候再翻一次。

代码里倒是常见：`bag.brush`，`bag.pyjamas`，`bag.umbrella`，每要一样，就把箱子提起来一回。

### 要哪几样，一次拿出来

存成 `bag.mjs`，敲 `node bag.mjs`。后面几段也这么跑，跑之前换掉前一段：

```js
const bag = {
  brush: '牙刷', pyjamas: '睡衣', umbrella: '雨伞',
};
const { brush, pyjamas } = bag;
console.log(brush, pyjamas);
```

打印出来：

```text
牙刷 睡衣
```

大括号跑到等号左边去了，头一回看有点别扭。它不是在做一个对象，是在开箱子：里面叫 `brush` 的，拿出来，放进一个也叫 `brush` 的变量；叫 `pyjamas` 的，也一样。这叫解构（destructuring）。

它认的是名字，不是次序。写成 `{ pyjamas, brush }`，拿到的照旧。箱子本身没动过，里面还是三样。

### 箱子里没有，也不会告诉你

```js
const bag = { umbrella: '雨伞' };
const { charger, plug = '跟前台借' } = bag;
const { umbrella: rain } = bag;
console.log(charger, plug, rain);
```

打印出来：

```text
undefined 跟前台借 雨伞
```

`charger` 没带，拿到的是 `undefined`，不报错。名字拼错了也是这个下场，所以解构出来的东西一片空白，先对一对拼写。

`plug` 也没带，可是写了等号，等号后面就是备用的。箱子里那一格是 `undefined` 才用得上它；要是写着 `null`，就当你故意留空，照样给你 `null`。

第三样用了冒号，意思是拿出来，换个名字叫。`umbrella: rain` 读作“`umbrella` 那一样，我叫它 `rain`”。外面已经有一个 `umbrella` 的时候用得上。

数组也能这么拆，换成方括号就行，React 里天天见。它没有名字可认，就按位子：写在最前面的，拿到最前面那一件。

### 在门口就拆开

函数收到一个对象，可以在圆括号里直接拆：

```js
function shirts({ days, spare = 0 }) {
  return `${days + spare} 件衬衫`;
}
console.log(shirts({ days: 2 }));
console.log(shirts({ spare: 1, days: 3 }));
```

打印出来：

```text
2 件衬衫
4 件衬衫
```

好处有两个。看函数的人，读第一行就知道它要什么，不用往下找哪里写了 `trip.days`。叫它的人，也不用记次序。比一比 `shirts(3, 1)`：三天加一件，还是三件加一天？过两个礼拜，写的人自己也说不清。

### 跟上次一样，多带把伞

下个礼拜又要出差。你不会从头列一张单子，你会说，跟上次一样，换成杭州，多带把伞：

```js
const last = { city: '苏州', days: 2, shirts: 2 };
const next = { ...last, city: '杭州', rain: true };
console.log(next);
console.log(last.city);
```

打印出来：

```text
{ city: '杭州', days: 2, shirts: 2, rain: true }
苏州
```

三个点叫展开（spread），把 `last` 里的每一样都倒进新箱子。后写的盖住先写的，所以改动要跟在它后面。上次那张单子还是苏州，没有人动它。

盖住这件事，它做得很认真，连空的也盖：

```js
const last = { city: '苏州', days: 2 };
const form = { city: undefined, days: 3 };
console.log({ ...last, ...form });
```

打印出来：

```text
{ city: undefined, days: 3 }
```

表单里城市那一格没填，交上来一个 `undefined`，它就用这个“没填”盖掉了苏州。只想盖填过的，得先把空的挑掉。

### 电脑随身带，其余托运

同样三个点，写在等号左边，就反过来，成了“剩下的全归它”：

```js
const bag = { laptop: '电脑', book: '书', shoes: '鞋' };
const { laptop, ...checked } = bag;
console.log(checked);
```

打印出来：

```text
{ book: '书', shoes: '鞋' }
```

想从一个对象里去掉一样，这是最顺手的写法：把不要的单独拿出来，剩下的就是要的。把用户资料交给网页之前拿掉密码，常常这么写。不过更稳的是反过来，只挑要给的那几样。不然哪天资料里多了一栏身份证号，它会很听话地跟着“剩下的”一起出去。

怎么分得清是收还是放？看它在哪一边。在等号左边，或者函数的参数里，是把剩下的收起来；在别处，是把里面的倒出来。

### 拆坏了的样子

| 看到的 | 多半是 |
|---|---|
| `Cannot destructure property 'days' of 'undefined' as it is undefined.` | 箱子就没来。整个对象是空的，多半是调用的时候忘了交，或者数据还没到。 |
| 拿出来是 `undefined`，没有报错 | 名字拼错了，或者它在更里面一层。 |
| `Rest element must be last element` | 左边的 `...` 后面又写了别的。“剩下的”只能放在最后。 |
| 改了新的，旧的里面也变了 | 三个点只倒最外面一层。里层的数组和对象，两边还是共用一份。 |

## 主题 · 解构和展开

### 开始前问

1. 见过 `const { name } = course` 这种写法吗？猜得出意思吗？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`unpack.mjs`：

```js
const course = { name: '英语', seats: 10, teacher: '王老师' };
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
| 2 | 写函数 `describe({ name, seats })`，返回“英语，10 个名额” | 调用 `describe(course)` 得到这句话，函数里没有出现 `course.` |
| 3 | 自己写：得到一门名额是 20 的新课；得到一个加了“历史”的新课名数组 | 原来的对象和数组都没变 |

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
- 提示：① `{ ...course, … }` ② `[...names, '历史']` ③ 打印原来的，确认没变。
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
