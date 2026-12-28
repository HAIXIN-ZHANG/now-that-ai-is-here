---
name: 事件：点击、输入和提交
line: 点了“报名”，页面闪一下，填的字全没了。
need: 会找到和修改页面上的元素
time: 约 30 分钟
out: 一个有反应的报名页
where: course-signup
checked: 2026-12-25
---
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
