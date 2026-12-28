---
name: 表单：输入框、标签和按钮
line: 框里写着“请输入姓名”，一打字，就忘了这格要填什么。
need: 写过一个有几门课的网页
time: 约 30 分钟
out: 一张点得准、会提醒漏填的报名表
where: course-signup
checked: 2026-12-25
---
## 主题 · 表单：输入框、标签和按钮

### 开始前问

1. 你最近填过的表单里，哪一个最烦？烦在哪？

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`。没有就请他新建 `course-signup` 文件夹，在里面新建 `index.html`，写进这段：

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
        <p>还剩 3 个位子</p>
      </article>
      <article id="coding">
        <h2>编程</h2>
        <p>周六 10:00</p>
        <p>已满</p>
      </article>
    </main>
  </body>
</html>
```

### 跳过小题

1. （第 1 步）`<label>` 的 `for`，要和谁对上？
2. （第 2 步）`<select>` 里，`value` 和看得见的字各有什么用？
3. （第 3 步）不写 `method`，表单里填的东西会出现在哪？

### 学完能做到

- 给每个输入框配上对得上的标签。
- 用浏览器自带的检查，拦住漏填的。
- 说得出表单提交时，送出去的是哪些东西。

### 不讲

用 JavaScript 处理提交（后面讲）、把数据存到服务器、上传文件、表单的样子。

### 依据

[MDN：我的第一个表单](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Extensions/Forms/Your_first_form)、[MDN：label](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/label)、[MDN：form](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/form)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在三门课下面写一张表单：一个名字框，一个“报名”按钮 | 点“名字”两个字，光标就进了框里；只用键盘的 Tab 也走得到框和按钮 |
| 2 | 加一个选课的下拉框，名字不填就不让交 | 三门课都选得到；空着点“报名”，浏览器自己提醒要填 |
| 3 | 填好交一次，看浏览器把什么送出去了 | 在地址栏里找到课程和名字；再把名字框的 `name` 删掉试一次，说得出少了什么，然后加回来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`<form>` 把要一起交的东西包在一起。`<input>` 是输入框，它没有关闭标签。`<label>` 是框的名字。
- 必讲：每个框都要有 `<label>`。`label` 的 `for` 和框的 `id` 写成一样，它们才算一对。这样点字也能进框，读屏软件念到框时也说得出要填什么。
- 没写过的人，先给他看一个别的例子：`<label for="city">城市</label> <input id="city">`，请他照着写名字这一格。
- 提示：① 表单放在 `main` 里、三门课的下面，前面加一个 `<h2>报名</h2>`。 ② 表单写成 `<form id="signup">`，名字框的 `id` 用 `name`，后面的主题要用这两个名字找它们。 ③ 按钮写 `<button>报名</button>`，放在表单里面。
- 过关前问：只用 `placeholder` 在框里写灰色的“请输入名字”，不写 `label`，行不行？
- 参考答案：不行。一打字它就没了，填的人会忘，颜色也常常太浅。它只能当补充的例子。

**第 2 步**
- 先讲：能让人选的，就别让人打。下拉框是 `<select>`，里面每一项是 `<option>`。
- 必讲：`<option value="english">英语</option>` 里，“英语”给人看，`english` 给程序用。
- 提示：① 下拉框也要有 `label`，框的 `id` 用 `course`。 ② 三个 `value` 用 `english`、`maths`、`coding`；对方的三门课用了别的 `id`，就照他的，要和 `article` 的 `id` 一样。 ③ 名字框加上 `required`，空着就交不出去。
- 过关前问：有了 `required`，只打一个空格，交得出去吗？先猜，再试。
- 参考答案：交得出去。它只管空没空，空格也算填了。这个漏洞后面用 JavaScript 补上。

**第 3 步**
- 先讲：交之前先提醒他，名字用编的，因为等一下会出现在地址栏里。
- 必讲：框上写了 `name` 的才会送出去，没写的，浏览器就当它不存在。不写 `method`，填的东西会放进地址栏，所以密码这类东西不能这样交。
- 提示：① 名字框加 `name="name"`，下拉框加 `name="course"`。 ② 点“报名”，页面会重新打开一次，看地址栏 `?` 后面多了什么。中文可能变成一串 `%E5…`，那是它在网址里的写法。 ③ 删掉名字框的 `name`，再交一次，比一比。
- 过关前问：交完以后，课程的位子少了吗？为什么？
- 参考答案：没少。表单只是把东西送出去，还没有人来处理它。后面几个主题就做这件事。

### 跳过小题的答案（只给 AI 看）

1. 和框的 `id` 对上。
2. `value` 是送出去给程序用的，看得见的字是给人看的。
3. 在地址栏的 `?` 后面。

### 常见错误（只给 AI 看）

- `for` 对着框的 `name` 写了，没对着 `id`，点字没反应。
- 按钮写在了 `</form>` 外面，点了什么也不发生。
- 地址栏没变化：框上没写 `name`，或者名字没填，被 `required` 拦住了。

### 讲清楚

1. `id`、`name` 和 `label` 的 `for`，各管什么？
2. 英文试一句：Why does every input need a label?

答案要点（只给 AI 看）：

1. `id` 让标签和代码找得到它，`for` 指着这个 `id`，`name` 是送出去时用的名字。
2. So people know what to type, including people who use a screen reader, and the label is easier to click.

### 下一个主题

跟着报名页做的，下一个是“DOM 是什么，怎么找到和修改元素”。按 HTML 清单做的，下一个是“图片和替代文字”。
