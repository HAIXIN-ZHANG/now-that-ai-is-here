---
name: 抛出错误和接住错误
line: 没报上，程序却说“报名成功”。
need: 会写函数，会用对象
time: 约 30 分钟
out: 一个说得清为什么没报上的报名
checked: 2026-12-24
---
## 讲解

两点开会，你请同事去三楼借投影仪。

他回来了，坐下，接着写自己的东西。两点整，你带着客人走进会议室，对着一面白墙。

“哦，借走了。”

办不成不要紧。他没说。

### 没说，就当是成了

程序里也有这位同事。`borrow` 发现东西不在，自己嘟囔了一句，然后照常往下走。每段都能单独存成 `meet.mjs`，用 `node meet.mjs` 跑：

```js
function borrow(room, what) {
  if (!room.includes(what)) {
    console.log('（小声）借走了');
  }
  return `${what}一台`;
}

const got = borrow(['白板', '音箱'], '投影仪');
console.log('开会，用' + got);
```

打印出来：

```text
（小声）借走了
开会，用投影仪一台
```

`console.log` 是说给坐在终端前面的人听的。叫它的那行代码听不见，它拿到了“投影仪一台”，高高兴兴地去开会了。

### 喊出来，后面的就不做了

办不到的时候，用 `throw` 抛出一个错误：

```js
function borrow(room, what) {
  if (!room.includes(what)) {
    throw new Error(`${what}借走了`);
  }
  return `${what}一台`;
}

try {
  const got = borrow(['白板', '音箱'], '投影仪');
  console.log('开会，用' + got);
} catch (error) {
  console.log('念稿子，因为' + error.message);
}
console.log('三点散会');
```

打印出来：

```text
念稿子，因为投影仪借走了
三点散会
```

`throw` 一喊，`borrow` 当场停下，后面的 `return` 不做了。`try` 里剩下的“开会”也不做了，直接跳到 `catch`，那里写着碰上这种事怎么办。办完，从大括号后面接着往下走。

`new Error(…)` 会顺便记下是在哪个文件的哪一行喊的。所以抛它，别图省事 `throw '借走了'`。光抛一段字，`error.message` 是空的，出事的地点也没有。

### 没人接，就一层一层往上传

喊的那个人和接的那个人，中间可以隔着好几层：

```js
function bulb() {
  throw new Error('灯泡烧了');
}
function projector() {
  bulb();
  console.log('画面有了');
}
function host() {
  try {
    projector();
  } catch (error) {
    console.log('改成聊天，因为' + error.message);
  }
}
host();
```

打印出来：

```text
改成聊天，因为灯泡烧了
```

灯泡那儿喊了一声，`projector` 手上没有 `try`，它的活也就停在那儿，“画面有了”没有印出来。声音接着往上，到了主持人。

投影仪不用接。它接住了也没有办法，换不了灯泡，也决定不了这会还开不开。谁能拿个主意，谁来接。要是一路都没有人接，Node.js 会把错误印出来，整个程序停下。

### 听清楚喊的是什么，再办

`catch` 有个毛病，什么都接。借走了它接，你自己把字打错了，它也接。

```js
function meet(borrow) {
  try {
    return borrow();
  } catch (error) {
    return '念稿子，投影仪借走了';
  }
}
console.log(meet(() => room.first));
```

打印出来：

```text
念稿子，投影仪借走了
```

真正的原因是，根本没有 `room` 这个变量。它却一口咬定是借走了。你会去查是谁借的，查一个下午。

预料得到的失败，给它挂个牌子；没挂牌子的，不认得，原样再抛出去：

```js
function meet(borrow) {
  try {
    return borrow();
  } catch (error) {
    if (error.name !== 'Taken') throw error;
    return '念稿子';
  }
}

function taken() {
  const error = new Error('借走了');
  error.name = 'Taken';
  throw error;
}

console.log(meet(taken));
try {
  meet(() => room.first);
} catch (error) {
  console.log(error.name, error.message);
}
```

打印出来：

```text
念稿子
ReferenceError room is not defined
```

这回打错的字，自己跑出来说了真话。认牌子，不要认 `message` 里的话，话是写给人看的，哪天有人把“借走了”改成“已外借”，判断就悄悄失灵了。

最糟的是空着的 `catch {}`。喊了，也有人听见了，听见的那个人决定当作没听见。

### 该抛，还是该说一声“没有”

不是每次不如意都要喊。看你答应的是什么。

“看看周五有没有空的会议室”，没有，是一个正常的答案，交回 `undefined` 就好。“把周五那间订下来”，订不上，就是没做到答应的事，要抛。

| 看到的 | 多半是 |
|---|---|
| 失败了，页面还说成功 | 报喜的那句写在了 `try…catch` 外面，或者里面只打印，没有抛。 |
| 没做成，也没有任何动静 | 有个空的 `catch`，或者接住以后忘了告诉用户。 |
| 只有 `借走了` 三个字，没有行号 | 抛的是文字，不是 `new Error`。 |

## 主题 · 抛出错误和接住错误

### 开始前问

1. 程序里出了错，你希望用户看到什么？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`signup.mjs`：

```js
const course = { name: '英语', seats: 1, signed: ['小林'] };

function signUp(course, name) {
  if (course.signed.length >= course.seats) {
    console.log('满员');
  }
  course.signed.push(name);
}

signUp(course, '阿明');
console.log('报名成功', course.signed);
```

运行：`node signup.mjs`

### 跳过小题

1. （第 1 步）`throw` 以后，下面的几行还会执行吗？
2. （第 2 步）`catch` 接住以后，程序还会往下走吗？
3. （第 3 步）`catch` 里什么都不写，有什么不好？

### 学完能做到

- 做不到时抛出错误，不假装成功。
- 接住错误，告诉用户一句人话。
- 分得清预料中的失败和写错的代码。

### 不讲

自定义错误类、`finally`、错误上报。

### 依据

[MDN：控制流与错误处理](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Control_flow_and_error_handling)、[MDN：throw](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/throw)、[MDN：try...catch](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/try...catch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先运行，看它错在哪；再把“满员”那行改成 `throw` | 阿明没有进名单，程序停下，报错里看得到“满员” |
| 2 | 在调用的地方用 `try…catch` 接住，打印“没报上：满员” | 满员时说没报上，把名额改成 2 时说报名成功 |
| 3 | 把 `course.signed` 故意写错成 `course.signd`，看会显示什么；再改成只接“满员”，别的错误继续往外抛 | 写错代码时，看得到真正的报错和行号 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：打印“满员”以后，函数照样往下走，所以人还是加进去了。
- 必讲：做不到时用 `throw`，调用的人才会知道。
- 提示：① `throw new Error('满员');` ② 放在原来打印的位置。 ③ 看“报名成功”那行有没有打印出来。
- 过关前问：为什么“报名成功”这行也没打印？
- 参考答案：没有人接住这个错误，整个程序停下了。

**第 2 步**
- 先讲：`try` 里放可能失败的事，`catch` 里放失败以后怎么办。
- 必讲：接住以后要处理，不能空着。
- 提示：① `signUp` 和“报名成功”都放进 `try`。 ② `catch (error)`，说明在 `error.message` 里。 ③ 两种情况各跑一次。
- 过关前问：“报名成功”为什么要放在 `try` 里面？
- 参考答案：放外面，没报上也会打印。

**第 3 步**
- 先讲：有两种失败：一种是预料中的，例如满员；一种是代码写错了。
- 必讲：`catch` 只处理自己认得的，不认得的再 `throw` 出去。
- 提示：① 先看用户会看到什么怪话。 ② 给满员的错误加个记号：先建好错误，`error.code = 'FULL'`，再 `throw error`。 ③ `catch` 里：`if (error.code !== 'FULL') throw error;`
- 过关前问：为什么不直接看 `error.message` 是不是“满员”？
- 参考答案：说明的文字以后会改，或者换成英文，记号不会。

### 跳过小题的答案（只给 AI 看）

1. 不会，当前函数马上停下。
2. 会，从 `try…catch` 后面接着走。
3. 错误被藏起来了，出了事没人知道。

### 常见错误（只给 AI 看）

- 写成 `throw '满员'`，抛出去的是一段文字，没有出错的位置。要用 `new Error`。
- 把整个程序包进一个大的 `try`，分不清是哪一步失败。

### 讲清楚

1. 打印“满员”，和抛出“满员”，对调用的人有什么不同？
2. 英文试一句：When do you throw an error?

答案要点（只给 AI 看）：

1. 打印只有人看得到，调用的人以为成功了；抛出会停下，并交给能处理的人。
2. When the function cannot do what it promised, so the caller has to know.
