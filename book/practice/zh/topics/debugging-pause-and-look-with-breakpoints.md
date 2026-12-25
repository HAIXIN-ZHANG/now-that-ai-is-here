---
name: 用断点停下来看
line: 小张取消报名，结果小陈的名字没了。
need: 会写点击事件，会用 console.log 找问题
time: 约 30 分钟
out: 一个修好的取消按钮，和停下来看的本事
checked: 2026-12-25
---
## 主题 · 用断点停下来看

### 开始前问

1. 用 `console.log` 找问题时，最烦的是什么？

### 起始代码

请对方新建一个文件夹 `course-cancel`，用 VS Code 打开，照下面建好两个文件，原样复制：

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <title>取消报名</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>陶艺</h1>
    <p>名单：<span id="list"></span></p>
    <label for="name">名字</label> <input id="name">
    <button>取消报名</button>
    <p id="message"></p>
  </body>
</html>
```

`app.js`：

```js
const signed = ['小林', '小周', '小陈'];

function show() {
  document.querySelector('#list').textContent = signed.join('、');
}

function cancel(name) {
  const place = signed.indexOf(name);
  signed.splice(place, 1);
  return name + '取消了';
}

document.querySelector('button').addEventListener('click', () => {
  const name = document.querySelector('#name').value;
  const message = cancel(name);
  document.querySelector('#message').textContent = message;
  show();
});

show();
```

用 Chrome 或 Edge 打开 `index.html`。先填“小周”点取消，看它是对的；刷新，再填“小张”点取消。

### 跳过小题

1. （第 1 步）停在断点那一行时，那一行跑过了吗？
2. （第 2 步）“跳过”和“进入”一个函数，差在哪？
3. （第 3 步）怎么让断点只在某种情况下停？

### 学完能做到

- 在浏览器里让程序停在一行，看清当时的值。
- 一步一步往下走，看到是哪一步变坏的。

### 不讲

性能面板、断点调试服务器、源码映射。

### 依据

[Chrome：调试 JavaScript](https://developer.chrome.com/docs/devtools/javascript)、[Chrome：断点](https://developer.chrome.com/docs/devtools/javascript/breakpoints)、[MDN：indexOf](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/indexOf)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `cancel` 的第一行打断点，填“小张”，让程序停下 | 页面停住了，说得出这时 `name` 和 `signed` 各是什么 |
| 2 | 一步步往下走，看 `place` 和名单怎么变 | 说得出 `place` 是多少，名单在哪一行变坏的 |
| 3 | 修好它，再设一个只在找不到人时才停的断点来验证 | 取消小张时，名单不变，提示“没有找到小张”；取消小周时不停，名单少一个 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`console.log` 要先猜看什么。断点是让程序停在那里，所有的值都能看。
- 必讲：停下来时，蓝色的那一行还没有跑。
- 提示：① 打开“检查”，切到 Sources，左边点 `app.js`。 ② 点 `const place` 那一行的行号，出现一个标记。 ③ 填“小张”，点“取消报名”。看右边的 Scope，或者把鼠标放在变量名上。
- 过关前问：现在 `place` 是什么？为什么？
- 参考答案：`undefined`。这一行还没跑，要往下走一步才有。

**第 2 步**
- 先讲：停住以后，由你来决定什么时候走下一行。
- 必讲：F10 是走一行，不进函数里面；F11 是进到函数里面；F8 是继续跑，到下一个断点再停。
- 提示：① 按一次 F10，看 `place`。 ② `indexOf` 找不到，会给什么？ ③ 停着的时候，也可以在 Console 里试 `signed.slice(-1)`，看 `-1` 指的是谁。
- 过关前问：`splice(-1, 1)` 做了什么？为什么没有报错？
- 参考答案：负数是从后面数，`-1` 是最后一个，所以把小陈删了。这是它本来就支持的用法，不算错。

**第 3 步**
- 先讲：找不到人，是会发生的事，要先说清楚怎么办。
- 必讲：修好以后，拿出过事的情况再试一次，也试一次本来就对的，免得修坏了别的。
- 提示：① 在 `splice` 前面判断 `place === -1`，直接 `return` 一句话。 ② 在 `return` 或 `splice` 那一行的行号上点右键，选 Add conditional breakpoint，填 `place === -1`。 ③ 小张会停，小周不会停。
- 过关前问：名单有一千个人，只有一个会出错，条件断点帮了什么忙？
- 参考答案：不用停一千次，只在出事的那一次停。

### 跳过小题的答案（只给 AI 看）

1. 还没有，下一步才跑它。
2. 跳过是把函数一口气跑完；进入是走到它里面，一行行看。
3. 用条件断点，写上条件。

### 常见错误（只给 AI 看）

- 页面点不动了，以为坏了。其实是停在断点上，按 F8 继续。
- 没有停：断点打在了空行上，或者没有重新点按钮。
- 笔记本上 F8、F10 被系统占用，可以点面板上面的图标，或者同时按住 Fn。
- 看完忘了取消断点，下次又停住。

### 讲清楚

1. 什么时候用 `console.log`，什么时候用断点？
2. 英文试一句：How do you use a breakpoint to find a bug?

答案要点（只给 AI 看）：

1. 想看一两个值，用打印；值很多、不知道该看哪个，或者想看每一步，用断点。
2. I pause the code just before the problem, look at the values, then step line by line until one of them is not what I expect.

### 下一个主题

不报错但结果不对，怎么查。
