---
name: 事件：点击、输入和提交
line: 点了“报名”，页面闪一下，填的字全没了。
need: 会找到和修改页面上的元素
time: 约 30 分钟
out: 一个有反应的报名页
where: course-signup
checked: 2026-12-25
---
## 讲解

做枚行李牌，先刻正面。打一个字，样张跟着多一个字。点“看看背面”，背面空白，挺好。再翻回来，按一下回车，整个网页重新开了一遍，刚写的字没了。

这几件事都发生在同一个小框附近。要是只跟程序说一句“有人碰这儿，你就做点什么”，恐怕每敲一个字，它都有可能把牌子翻过来。

### 先把人约好，到时候再叫

浏览器会把发生的事分门别类地通知程序。按钮被按了，叫 `click`。人改了框里的内容，叫 `input`。表单要提交了，叫 `submit`。这样一件有名字的事，叫事件。

下面这家小店只给你看样张。把它存成 `tag.html`，用浏览器打开。拿个虚构的地名试就好。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>行李牌</title>
<form>
  <label for="word">刻字</label>
  <input id="word" required>
  <button type="button" id="flip">翻面</button>
  <button type="submit">定稿</button>
</form>
<p id="proof">正面待刻</p>
<p id="result"></p>
<script>
  const box = document.querySelector('#word');
  const proof = document.querySelector('#proof');
  const result = document.querySelector('#result');
  let back = false;

  function preview() {
    const word = box.value.trim();
    proof.textContent = back ? '背面留白' : (word || '正面待刻');
  }

  function turn() {
    back = !back;
    preview();
  }

  function confirmText(event) {
    event.preventDefault();
    const word = box.value.trim();
    result.textContent = word ? '上次定稿：' + word : '刻字不能全是空格';
  }

  document.querySelector('#flip').addEventListener('click', turn);
  box.addEventListener('input', preview);
  document.querySelector('form').addEventListener('submit', confirmText);
</script>
</html>
```

读到最后三行，程序把活儿交代完就歇了。没有哪一行写着“在这里一直等，等到他点翻面”。你去泡杯茶也行。回来按一下“翻面”，浏览器才叫 `turn` 来干活。

看看 `turn` 里面，倒有一句 `preview()`，带着括号。翻完哪一面朝上，得马上画给你看，所以这一次是 `turn` 亲自叫的。再看倒数第二行，`preview` 光写了名字，浏览器收下这个函数，以后每次输入有变化都能再叫它。要是登记时就加了括号，样张立刻画一次，交出去的却是这次画完的返回值。这个函数没写 `return`，交出去个 `undefined`，下回就没人来了。

### 在背面打字，正面知道吗

先打“云”，翻面，再添一个“湾”。框里已经是“云湾”，样张依然是“背面留白”。翻回来，两个字都在。

这里有两件各自记着的事。`back` 只记朝向，开头是 `false`，每按一次就用 `!` 把真假倒过来。文字一直待在输入框里，随时从 `box.value` 取。删掉、粘贴一整句，也会触发 `input`。要是只数键盘响了几声，粘贴这一手可就算不准了。

`trim()` 给你一份去掉两头空白的字，框里的原样还在。正面要印的字去完空白要是空了，`||` 就给它垫一句“正面待刻”。

### 翻面怎么也差点成了定稿

试着在框里按回车。页面留在原处，样张下面多了一行“上次定稿：云湾”。再添一个“岛”，样张跟着变，定稿那行还停在“云湾”。它俩上一次读框里的字，隔了一次输入。

“翻面”特意写了 `type="button"`。表单里一个普通按钮漏写类型，很可能就成了提交按钮。你只想看看背面，店员却以为这就刻了。

定稿这件事，交给整张表单来听。按“定稿”也好，在这个框里按回车也好，浏览器都先检查必填项。全删光了试试，提醒先来了，连 `confirmText` 都还没叫到。等检查过了，浏览器才把这一次提交的情况作为参数递进来，函数叫它 `event`。

`event.preventDefault()` 赶在浏览器按平常的办法送表、打开目标页之前，拦下了这一步。后面几行照常跑，所以你看得见定稿。刷新试试，那行字也就到此为止了。要让店员明天还记得这件事，得另找地方存。

## 主题 · 事件：点击、输入和提交

### 开始前问

1. 你的页面上，点“报名”现在会发生什么？

### 起始代码

对方做过上一个主题，就接着用他自己的 `course-signup`。没有就请他新建 `course-signup` 文件夹，照下面建好两个文件：

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程报名</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <header>
      <h1>课程报名</h1>
    </header>
    <main>
      <article id="english">
        <h2>英语</h2>
        <p>周日 10:00</p>
        <p class="left">还剩 10 个位子</p>
      </article>
      <article id="maths">
        <h2>数学</h2>
        <p>周六 14:00</p>
        <p class="left">还剩 2 个位子</p>
      </article>
      <article id="coding">
        <h2>编程</h2>
        <p>周六 10:00</p>
        <p class="left">已满</p>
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

`app.js`：

```js
const courses = [
  { id: 'english', name: '英语', seats: 10, signed: [] },
  { id: 'maths', name: '数学', seats: 3, signed: ['阿明'] },
  { id: 'coding', name: '编程', seats: 2, signed: ['小林', '小周'] },
];

function seatsLeft(course) {
  return course.seats - course.signed.length;
}

function showSeats() {
  for (const course of courses) {
    const line = document.querySelector('#' + course.id + ' .left');
    const left = seatsLeft(course);
    if (left > 0) {
      line.textContent = '还剩 ' + left + ' 个位子';
    } else {
      line.textContent = '已满';
    }
  }
}

showSeats();
```

### 跳过小题

1. （第 1 步）`addEventListener('click', update)` 和 `addEventListener('click', update())` 差在哪？
2. （第 2 步）打字的时候，每打一个字都想知道，听哪个事件？
3. （第 3 步）`event.preventDefault()` 在表单提交时拦住了什么？

### 学完能做到

- 让按钮、输入框和表单有反应。
- 说得清写好的函数是谁叫来跑的。
- 接住表单提交，拿到填的东西，页面不重新打开。

### 不讲

事件冒泡、键盘快捷键、把报名真的记下来（后面“合起来做”再做）。

### 依据

[MDN：事件介绍](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Scripting/Events)、[MDN：submit 事件](https://developer.mozilla.org/zh-CN/docs/Web/API/HTMLFormElement/submit_event)、[MDN：preventDefault](https://developer.mozilla.org/zh-CN/docs/Web/API/Event/preventDefault)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 加一个“只看还有位子的”按钮，点一下，藏起报满的课 | 点一下，编程课不见了；再点一下，它又出来 |
| 2 | 名字框下面加一行字，边打边变 | 打“小林”，显示“会用‘小林’报名”；清空，或者只打空格，显示“名字还没填” |
| 3 | 点“报名”时，页面不重新打开，显示收到了谁、报哪门课 | 填“小林”、选英语，页面上出现“收到：小林，英语”；用回车交也一样 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：代码跑完就停了。想在有人点的时候再做事，就先登记：“这个按钮被点了，叫我一声。”
- 必讲：`addEventListener` 要两样：听什么、叫谁。把函数的名字交过去，不加括号，是浏览器来叫它，不是你。
- 没用过的人，先给他看一个别的例子：
  ```js
  const title = document.querySelector('h1');
  function sayHi() {
    console.log('有人点了标题');
  }
  title.addEventListener('click', sayHi);
  ```
- 提示：① 按钮放在三门课上面，写 `<button id="only-open" type="button">只看还有位子的</button>`。 ② 藏起一块，用 `元素.hidden = true`，露出来就是 `false`。 ③ 外面放一个 `let onlyOpen = false;`，每点一次写 `onlyOpen = !onlyOpen;`，`!` 是反过来；再用循环决定每门课藏不藏：`onlyOpen && seatsLeft(course) === 0`，`&&` 是两样都成立。
- 过关前问：页面打开以后，一次都没点，那个函数跑过吗？
- 参考答案：没有，只是登记好了，在等。

**第 2 步**
- 先讲：输入框里的字每变一次，浏览器都会发一个 `input` 事件。框里现在的字在 `.value` 里。
- 必讲：`.trim()` 去掉头尾的空格。只打了空格，去掉以后就是空的。
- 提示：① 名字框后面加 `<p id="name-note">名字还没填</p>`。 ② 听的是 `#name` 的 `input`。 ③ `const name = nameInput.value.trim();`，然后看它是不是 `''`。
- 过关前问：把 `input` 换成 `change`，会有什么不同？试一试。
- 参考答案：`change` 要等离开这个框才来，打字的时候不变。

**第 3 步**
- 先讲：表单交出去时，浏览器会重新打开页面，所以刚填的都没了。要自己接手，就先拦住它。
- 必讲：听表单的 `submit`，不要听按钮的 `click`。用回车交，或者 `required` 没过关，只有 `submit` 分得清。
- 提示：① 浏览器来叫函数时，会带一个东西，说发生了什么：`function handleSubmit(event) { event.preventDefault(); }`，先只写这一句，看页面还闪不闪。 ② 表单下面加 `<p id="message" role="status"></p>`，有了 `role="status"`，读屏软件会念出新的字。 ③ 名字从 `#name` 的 `.value` 拿；下拉框的 `.value` 拿到的是 `english`，用循环找到 `id` 一样的那门课，再取它的 `name`。
- 过关前问：显示“收到”以后，名额会少一个吗？为什么？
- 参考答案：不会。只显示了一句话，没有改数据，也没有再叫 `showSeats()`。后面“合起来做”会补上。

### 跳过小题的答案（只给 AI 看）

1. 第一种把函数交过去，等点了再跑。第二种马上就跑了，交过去的是它的结果。
2. `input`。
3. 拦住浏览器送出表单、重新打开页面。

### 常见错误（只给 AI 看）

- 写成 `addEventListener('click', update())`，一打开就跑了一次，点了却没反应。
- “只看还有位子的”按钮放进了表单里，又没写 `type="button"`，点了会把表单交出去。
- 页面还是会闪：前面的代码先报错了，没走到 `preventDefault()`。把它放在函数的第一行。
- 一打开就报 `null`：`id` 没对上，或者新加的那一行还没保存。

### 讲清楚

1. 从点下“报名”，到页面出现“收到”，中间谁叫了谁？
2. 英文试一句：Why do you call preventDefault in a form's submit handler?

答案要点（只给 AI 看）：

1. 浏览器发出 `submit`，叫来登记好的函数；函数拦住重新打开，读出填的东西，再改页面。
2. By default the browser sends the form and loads the page again. I want to handle it in JavaScript instead.

### 下一个主题

跟着报名页做的，下一个是“读懂一段报错”，先用一个小文件练，再回到这个页面。按浏览器清单做的，下一个是“localStorage 能存什么，不能存什么”。
