---
name: 抛出错误和接住错误
line: 没报上，程序却说“报名成功”。
need: 会写函数，会用对象
time: 约 30 分钟
out: 一个说得清为什么没报上的报名
checked: 2026-12-24
---
## 主题 · 抛出错误和接住错误

### 开始前问

1. 程序里出了错，你希望用户看到什么？

### 起始代码

请对方新建一个文件夹，用 VS Code 打开，照下面建好文件：

`signup.mjs`：

```js
const course = { name: '陶艺', seats: 1, signed: ['小林'] };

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
