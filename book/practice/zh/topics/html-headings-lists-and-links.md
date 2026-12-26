---
name: 标题、列表和链接
line: 字放大了，它就是标题了吗？
need: 写过一个网页的骨架
time: 约 25 分钟
out: 一张有目录、点得动的课程页
where: course-signup
checked: 2026-12-24
---
## 主题 · 标题、列表和链接

### 开始前问

1. `index.html` 现在能在浏览器里打开吗？里面有一门课吗？

### 起始代码

对方做过上一个主题，就接着改他自己的 `index.html`，不要换成下面这份。没有就请他新建 `course-signup` 文件夹，在里面新建 `index.html`，写进这段：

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
      <article>
        <p>陶艺</p>
        <p>周日 10:00</p>
        <p>活动室二楼</p>
        <p>还剩 10 个位子</p>
      </article>
    </main>
    <footer>
      <p>练习用的页面，不是真的课</p>
    </footer>
  </body>
</html>
```

### 跳过小题

1. （第 1 步）想让字大一点，用 `<h2>` 对吗？
2. （第 2 步）什么时候用 `<ol>`，什么时候用 `<ul>`？
3. （第 3 步）`href="#pottery"` 会去哪？

### 学完能做到

- 给页面排好标题的层级。
- 用列表写一组并列的东西。
- 写出去页面里某一处的链接，和去别的网站的链接。

### 不讲

按钮和表单、多个页面、导航栏的样子、CSS。

### 依据

[MDN：标题与段落](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Structuring_content/Headings_and_paragraphs)、[MDN：列表](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Structuring_content/Lists)、[MDN：创建链接](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Structuring_content/Creating_links)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把课程名改成小标题，再加两门课 | 一共三门课，每门一个 `article`，课程名都是 `h2`，整页只有一个 `h1` |
| 2 | 在三门课的前面加一份目录 | 浏览器里看得到三行课程名，代码里是一个 `ul` 和三个 `li` |
| 3 | 让目录点得动，再加一个去别的网站的链接 | 点目录里的课程名，地址栏末尾跟着变；去别的网站的链接打得开 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`h1` 到 `h6` 是标题的层级，像书名、章名、小节名。读屏软件的用户常常靠标题跳着看。
- 必讲：选哪一级看它在第几层，不看字多大。字的大小以后用 CSS 调。
- 提示：① 把 `<p>陶艺</p>` 换成 `<h2>陶艺</h2>`。 ② 再写两个 `article`：水彩，周六 14:00，还剩 3 个；木工，周六 10:00，已满。地点自己定。 ③ 数一数，`h1` 一个，`h2` 三个。
- 过关前问：“还剩 3 个位子”想显眼一点，能不能也用 `h2`？
- 参考答案：不该用。它不是一段内容的标题，想显眼用 CSS。

**第 2 步**
- 先讲：几样并列的东西用列表。顺序换了也没关系，用 `ul`；顺序不能换，用 `ol`。里面每一项是 `li`。
- 必讲：用了列表，读屏软件就知道这几样是一组，很多会先报一共几项，听的人心里有数。
- 提示：① 目录放在 `main` 里、第一门课的前面。 ② `<ul>` 里面直接放 `<li>`，不放别的。 ③ 先只写三个名字，还不用能点。
- 过关前问：“怎么报名”分三步走，该用哪种列表？
- 参考答案：`ol`，因为顺序不能换。

**第 3 步**
- 先讲：链接写成 `<a href="去哪">看得见的字</a>`。`href` 以 `#` 开头，就是去这一页里 `id` 叫这个名字的地方。
- 必讲：链接上的字要自己说得清去哪，因为有人会把一页的链接单独列出来听。别写“点这里”。
- 提示：① 给陶艺那个 `article` 加上 `id="pottery"`，目录里写 `<a href="#pottery">陶艺</a>`。另外两门自己来，写完一对一对核对：`#` 后面的字，和那门课的 `id` 一模一样。 ② 去别的网站要写全 `https://`，比如在 `footer` 里放一个讲陶艺的网页。 ③ 页面太短，点了可能看不出滚动，就看地址栏末尾有没有变，或者把窗口拉矮再点。
- 过关前问：写成 `href="www.example.com"`，点了会怎样？先猜，再试。
- 参考答案：浏览器会把它当成同一个文件夹里的文件去找，结果打不开。要写 `https://`。

### 跳过小题的答案（只给 AI 看）

1. 不对。标题级别说的是层级，字的大小用 CSS。
2. 顺序不能换用 `ol`，能换用 `ul`。
3. 这一页里 `id` 是 `pottery` 的地方。

### 常见错误（只给 AI 看）

- 两门课写了同一个 `id`，点了总去第一个。
- `href` 里写了 `#`，`id` 里也写了 `#`。`id` 里不写。
- `li` 写在了 `ul` 外面。
- 把真人的电话、邮箱或住址写进了页面。这一页几步以后要公开，请对方换成编的。

### 讲清楚

1. 标题的级别该怎么选？
2. 英文试一句：What makes good link text?

答案要点（只给 AI 看）：

1. 看它在内容里是第几层，不看想要多大的字。
2. It tells you where the link goes, even when you read it on its own.

### 下一个主题

第一次提交。
