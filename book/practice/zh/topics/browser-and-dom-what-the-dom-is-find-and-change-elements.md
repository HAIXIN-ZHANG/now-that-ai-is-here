---
name: DOM 是什么，怎么找到和修改元素
line: 不改文件，也能把页面上的“10”变成“3”。刷新一下，它又回来了。
need: 会写函数和循环，写过一张网页
time: 约 30 分钟
out: 一张照着数据显示名额的课程页
where: course-signup
checked: 2026-12-25
---
## 讲解

下午四点半，面包店门口的黑板上还写着“肉桂卷，今日特价”。你排到柜台，店员看了一眼空盘子，叫学徒出去，把“今日特价”擦了。学徒出去看了一眼，又回来了。

“外面两块板，擦哪一块？”

### 浏览器手里也有一份

把下面这段存成 `bakery.html`，用浏览器打开。先看页面，再回编辑器看原文。两行“清点中”，浏览器倒是一点也没偷懒。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>今日出炉</title>
<article id="loaf"><h2>吐司</h2><p>清点中</p></article>
<article id="roll"><h2>肉桂卷</h2><p>清点中</p></article>
<script>
  const trays = [
    { key: 'loaf', baked: 12, sold: 8 },
    { key: 'roll', baked: 9, sold: 9 }
  ];

  function showTray(tray) {
    const note = document.querySelector('#' + tray.key + ' p');
    const left = tray.baked - tray.sold;
    note.textContent = left > 0 ? '还剩 ' + left + ' 个' : '售罄';
  }

  for (const tray of trays) showTray(tray);
</script>
</html>
```

打开看到的是“吐司”下面写着“还剩 4 个”，“肉桂卷”下面写着“售罄”。文件里连个 `4` 都找不着。

浏览器读这份文件时，读到一个 `article` 就在内存里给它留个位置，底下有个标题，标题旁边还有一段话。再来一个 `article`，底下也各有一份。这样一层套一层搭起来的一棵树，连同让程序查找、修改它的这套办法，叫作 DOM，文档对象模型。`document` 就是脚本里拿到的这份文档。

浏览器画页面，得看这棵树现在长什么样。脚本在后头，轮到它时，两块板都立好了，它挨个把字换了一遍。你未必来得及看见“清点中”那一刻。

### 学徒只擦找到的第一处

在肉桂卷那行字上右键选“检查”，在开发者工具的元素面板里能看到写着“售罄”的 `p`。切到同一页的 Console，亲手敲 `document.querySelector('p').textContent`，回车。读出来的却是“还剩 4 个”。你刚刚指着肉桂卷，怎么读到吐司去了？

`querySelector` 只照括号里的条件办事。条件跟 CSS 用的选择器一样，`p` 是随便一段，它按文档顺序找，头一段就交差。`#roll p` 则把范围缩到记号为 `roll` 的那一块里面，别漏掉中间的空格。再回头看函数，第二趟拿到的 `tray.key` 恰好是 `roll`，前后一拼，正是这串字。

试着在 Console 里敲 `document.querySelector('#roll p').textContent = '明早再来'`。板上立刻换了字，刷新又成了“售罄”。重来一遍的，是文件里那段脚本。刚才你临时吩咐的那一句，文件里可没有。

### 把刚出炉的一盘算进去

假如又烤好一盘，试着把第二项的 `baked` 改成 `15`，保存文件再刷新。肉桂卷下面变成“还剩 6 个”。`left > 0` 后面的问号把两种写法隔开，条件成立就取冒号前的那句，否则用后面的。算一次，写一处，两块板共用同一个办法。

有两种擦法要当心。选到整个 `article` 再写 `textContent`，标题也会跟着擦掉，因为你换的是它里面的全部内容。反过来，给 `p` 写一串带尖括号的字，它也只老老实实当字摆出来。要显示别人打进来的话，这个脾气倒很好。

还有一种情况，明明有板，却找不到。把选择器里的 `roll` 拼错，没找到时拿到的是 `null`，再给它写字就要报错。拼写分明对着，也看看脚本是不是来早了。以后把这段代码单独放进同一个文件夹里的 `board.js`，去掉原来的脚本，在页头用 `<script src="board.js" defer></script>` 引进来，浏览器就会等 HTML 解析完再跑这份外部脚本。板先立起来，学徒才有地方写。

## 主题 · DOM 是什么，怎么找到和修改元素

### 开始前问

1. 打开过浏览器的“检查”吗？
2. 会写函数、对象和 `for…of` 吗？不会，先去做“变量和基本类型”到“函数”那几个主题。

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`，先看他的页面里有没有三个 `article` 和一张表单。没有就请他新建 `course-signup` 文件夹，在里面新建 `index.html`，写进这段：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程报名</title>
  </head>
  <body>
    <header>
      <h1>课程报名</h1>
    </header>
    <main>
      <article id="english">
        <h2>英语</h2>
        <p>周日 10:00</p>
        <p>还剩 10 个位子</p>
      </article>
      <article id="maths">
        <h2>数学</h2>
        <p>周六 14:00</p>
        <p>还剩 2 个位子</p>
      </article>
      <article id="coding">
        <h2>编程</h2>
        <p>周六 10:00</p>
        <p>已满</p>
      </article>
      <h2>报名</h2>
      <form id="signup">
        <label for="name">名字</label>
        <input id="name" name="name" required>
        <label for="course">课程</label>
        <select id="course" name="course">
          <option value="english">英语</option>
          <option value="maths">数学</option>
          <option value="coding">编程</option>
        </select>
        <button>报名</button>
      </form>
    </main>
  </body>
</html>
```

### 跳过小题

1. （第 1 步）在页面上改了一个字，`index.html` 文件变了吗？
2. （第 2 步）`querySelector` 没找到东西时，得到什么？
3. （第 3 步）用户填的名字要放到页面上，用 `textContent` 还是 `innerHTML`？

### 学完能做到

- 说得清 HTML 文件和 DOM 是两回事。
- 用 `querySelector` 找到一处，用 `textContent` 改掉它。
- 让页面上的名额照着数据显示。

### 不讲

点击和输入（下一个主题）、用代码新建元素、框架、`innerHTML` 的用法。

### 依据

[MDN：DOM 脚本简介](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Scripting/DOM_scripting)、[MDN：querySelector](https://developer.mozilla.org/zh-CN/docs/Web/API/Document/querySelector)、[MDN：textContent](https://developer.mozilla.org/zh-CN/docs/Web/API/Node/textContent)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在浏览器的 Console 里找到“英语”这个标题，把它改成“英语（周日）” | 页面上的字变了；刷新以后又变回来，说得出为什么 |
| 2 | 新建 `app.js`，连上页面，让它打开时就改好数学的名额 | 刷新以后还是改过的样子，`index.html` 里的数字没动 |
| 3 | 把三门课写成数据，用一个函数把三处名额都写到页面上 | 改数据里的名额，刷新，页面跟着变；报满的那门显示“已满” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：浏览器读完 HTML，在内存里建了一棵树，画面是照着这棵树画的。这棵树叫 DOM。改树，画面就变。
- 必讲：`document.querySelector('…')` 用 CSS 选择器的写法找东西，只给第一个找到的。`.textContent` 是它里面的字，可以读，也可以改。
- 没用过的人，先给他看一个别的例子：打开“检查”，切到 Console，敲 `document.querySelector('h1').textContent`，看打印出什么。
- 提示：① 英语那块的 `id` 是 `english`，里面的标题写成 `'#english h2'`。 ② 先读出来，确认找对了，再改。 ③ 改就是赋值：`… .textContent = '英语（周日）'`。
- 过关前问：刷新以后，为什么变回来了？
- 参考答案：改的是内存里的树，文件没变。刷新会重新读文件，重新建一棵。

**第 2 步**
- 先讲：想每次打开都改，就把代码写进文件，让页面自己去跑。
- 必讲：在 `<head>` 里写 `<script src="app.js" defer></script>`。`defer` 是等整页读完再跑，不然代码跑的时候，要找的东西还没出现。
- 提示：① 给三门课写名额的那一行都加上 `class="left"`。 ② 数学那一行就能写成 `'#maths .left'`。 ③ 在 `app.js` 里找到它，把字改成“只剩 1 个位子”。
- 过关前问：把 `defer` 去掉，会怎样？先猜，刷新，看 Console 里的报错，再加回来。
- 参考答案：报 `Cannot set properties of null (setting 'textContent')`。代码跑得太早，没找到，得到的是 `null`。

**第 3 步**
- 先讲：名额不该一处处手改。让数据说了算，页面只负责照着显示。
- 必讲：要放到页面上的文字，用 `textContent`。它把内容当成纯文字。`innerHTML` 会把内容当成代码来读，别人填的东西要是带着代码，就会在页面里跑起来。
- 只给对方这份数据，函数请他自己写：
  ```js
  const courses = [
    { id: 'english', name: '英语', seats: 10, signed: [] },
    { id: 'maths', name: '数学', seats: 3, signed: ['阿明'] },
    { id: 'coding', name: '编程', seats: 2, signed: ['小林', '小周'] },
  ];
  ```
- 提示：① 先写 `seatsLeft(course)`，“函数”那个主题写过。 ② 再写 `showSeats()`，用 `for…of` 一门门来，位置是 `'#' + course.id + ' .left'`。 ③ 剩下的大于 0，写“还剩几个位子”，不然写“已满”；最后别忘了写 `showSeats();` 让它跑。
- 过关前问：把英语课的 `seats` 改成 0 个、12 个各试一次，页面都对吗？你改了几处？
- 参考答案：都对，只改数据那一处。

### 跳过小题的答案（只给 AI 看）

1. 没有，改的是内存里的树。
2. `null`，再往下用就会报错。
3. `textContent`，它只当成文字，不会当成代码。

### 常见错误（只给 AI 看）

- 数据里的 `id` 和页面上 `article` 的 `id` 对不上，找到的是 `null`。对方用了别的 `id`，就把数据改成他的。
- 名额写对了，页面没变：忘了调用 `showSeats()`，或者忘了保存。
- 用了 `<script type="module">`，又是双击打开的文件，浏览器会拦住它。这里用普通的 `defer` 就好。
- 英语课的名额，对方在前面的主题里改成过 12，就照他的数。

### 讲清楚

1. 点了刷新以后，浏览器从文件到画面，做了哪几件事？
2. 英文试一句：What is the DOM?

答案要点（只给 AI 看）：

1. 读 HTML，建一棵树，跑 `app.js`，代码照着数据改树，画面跟着变。
2. It is the browser's in-memory tree of the page. When my code changes it, the screen changes.

### 下一个主题

事件：点击、输入和提交。
