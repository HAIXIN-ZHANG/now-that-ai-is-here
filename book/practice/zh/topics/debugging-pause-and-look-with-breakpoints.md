---
name: 用断点停下来看
line: 小张取消报名，结果小陈的名字没了。
need: 会写点击事件，会用 console.log 找问题
time: 约 30 分钟
out: 一个修好的取消按钮，和停下来看的本事
checked: 2026-12-25
---
## 讲解

剧院散场，衣帽间排起了队。第一位递上一号牌，拿走米色大衣，没错。

第二位递上二号牌，拿到一条红围巾。可这位来的时候，穿的是一件黑色雨衣，外面正在下雨。

### 单独试，偏偏是好的

存成 `coat.html`，用 Chrome 或 Edge 打开：

```html
<!doctype html>
<meta charset="utf-8">
<label>牌子号码 <input id="ticket"></label>
<button id="hand">取衣服</button>
<p id="coat"></p>
<script>
  const hooks = ['米色大衣', '黑色雨衣', '红色围巾'];

  function take(ticket) {
    const place = ticket - 1;
    const [coat] = hooks.splice(place, 1);
    return coat;
  }

  document.querySelector('#hand').addEventListener('click', () => {
    const ticket = Number(document.querySelector('#ticket').value);
    document.querySelector('#coat').textContent = take(ticket);
  });
</script>
```

填 1，取，米色大衣。接着填 2，取，红色围巾，错了。刷新一下，直接填 2，黑色雨衣，对的。

所以二号牌没毛病。毛病出在第一位走了以后，衣帽间里变了点什么。光看结果看不出来，得在第二位伸手的那一刻，请所有人站住别动。

### 让它站住

打开“检查”，点 Sources，左边选 `coat.html`。找到 `const [coat]` 那一行，点它的行号，行号上多了个标记，这就是断点（breakpoint）。

刷新，填 1，取。页面停住了，点什么都没反应，那一行亮着。它没坏，在等你。亮着的这一行还没有跑，正要跑。

先放它过去，按 F8，米色大衣出来了。再填 2，取，又停在同一行。这回看右边的 Scope（作用域），眼下能用的东西都列在里面。先找这三样，大致是这样：

```text
ticket: 2
place: 1
hooks: ['黑色雨衣', '红色围巾']
```

`place` 是 1，对的，从 0 数起，雨衣是在第二个。`coat` 先不用找，这一行还没跑，走过去它才有东西。

`hooks` 不对。墙上本来有三个钩子，现在只剩两样，雨衣排到了头一个。找不到 `hooks` 的话，看 Scope 里 Script 那一格，它写在函数外面。

### 走一步，看一眼

按 F10，走一行。这下 `coat` 有了，是红色围巾，`hooks` 只剩雨衣。

前因后果都在这儿了。`splice` 把一样东西从数组里抽走，后面的会往前挪，补上空位。第一位取走大衣以后，雨衣从第二个挪到了第一个，手里拿二号牌的人再来，第二个已经是围巾。牌子上的号码没变，钩子的号码全变了。

停着的时候，切到 Console，还能当场问它：敲 `hooks[0]`，敲 `ticket`，它按此刻的样子回答你。`console.log` 得先猜好要看什么，改代码，存盘，重来；停住了，想看什么都行。

右边还有一栏 Call Stack，写着是谁叫来的。最上面是 `take`，点下面那一条，就退回到点按钮的那段代码，看得见它当时递进来的是什么。值要是一进门就错了，往这里找。

### 别每次都停

衣帽间要是有三百个人，停三百次，谁也受不了。

右键点那个行号，选 Edit breakpoint，填上一句 `hooks.length < 3`。以后走到这一行，它先算一下，答“是”才停。刷新再试，第一位顺顺当当，第二位来了才停。这叫条件断点。

### 把钩子空着

衣服可以拿走，钩子得留在原处：

```js not-run
function take(ticket) {
  const place = ticket - 1;
  const coat = hooks[place];
  hooks[place] = null;
  return coat;
}
```

存盘，关掉断点，刷新，按出事的顺序再来一遍，先 1，后 2，再 3。大衣，雨衣，围巾，一人一件。再填一次 1，什么也没有，那个钩子已经空了。

### 几个键

| 按 | 会怎样 |
|---|---|
| F8 | 接着跑，碰到下一个断点再停 |
| F10 | 走一行。这行里叫了别的函数，就让它一口气跑完 |
| F11 | 走一行。这行里叫了别的函数，就跟进去看 |
| Shift + F11 | 把现在这个函数跑完，回到叫它的地方 |

笔记本上按了没反应，多半是键被系统拿去调音量了，同时按住 Fn，或者点面板上那排图标。看完把断点点掉，不然明天它还在那一行等你。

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
    <h1>英语</h1>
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
