---
name: 页面的骨架和语义化标签
line: 看起来一样的两张页面，有一张听不懂。
need: 装好了 VS Code，会用浏览器
time: 约 25 分钟
out: 一个浏览器打得开的 index.html
where: course-signup
checked: 2026-12-24
---
## 主题 · 页面的骨架和语义化标签

### 开始前问

1. 写过 HTML 吗？
2. `course-signup` 这个文件夹在哪，能用 VS Code 打开吗？

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`，里面现在是空的。没有就请他新建一个 `course-signup` 文件夹，用 VS Code 打开。

### 跳过小题

1. （第 1 步）写在 `<head>` 里的东西，会出现在页面正文里吗？
2. （第 2 步）全用 `<div>` 也能做得一模一样，为什么还要用 `<main>`、`<header>`？
3. （第 3 步）`<article>` 该包住什么？

### 学完能做到

- 自己写出一个网页的骨架，在浏览器里打开。
- 用 `header`、`main`、`footer`、`article` 分清页面的几块。
- 说得清标签管的是含义，不是样子。

### 不讲

标题分级、列表和链接（下一个主题）、CSS、表单、放到网上。

### 依据

[MDN：基本的 HTML 语法](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax)、[MDN：文档的结构](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Structuring_content/Structuring_documents)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建 `index.html`，写出骨架，用浏览器打开 | 浏览器标签上是“课程报名”，页面里有一行大字，中文没有乱码 |
| 2 | 把页面分成头、中间、底三块 | 贴得出代码，`header`、`main`、`footer` 各一个，都在 `body` 里 |
| 3 | 在 `main` 里写一门课：名字、时间、地点、还剩几个位子 | 浏览器里从上往下念一遍，不看别处也听得懂是哪门课、什么时候、还能不能报 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：HTML 用标签把内容包起来，告诉浏览器“这是什么”。大多数标签有开有关，像 `<p>一段话</p>`。
- 必讲：`<head>` 里写给浏览器看的信息，`<body>` 里写给人看的内容。`<meta charset="utf-8">` 说明文字的编码，少了它中文可能变成乱码。
- 没写过的人，先给他看下面这份骨架，请他自己敲一遍，不复制，标题和大字由他填：
  ```html
  <!doctype html>
  <html lang="zh-CN">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title></title>
    </head>
    <body>
      <h1></h1>
    </body>
  </html>
  ```
- 提示：① 两处都填“课程报名”。 ② 保存以后，在文件夹里双击 `index.html`，用浏览器打开。 ③ 改了没变化，先看保存了没有，再刷新浏览器。
- 过关前问：`<title>` 和 `<h1>` 都写着“课程报名”，它们分别出现在哪？
- 参考答案：`title` 在浏览器标签上，`h1` 在页面里。

**第 2 步**
- 先讲：`header` 是开头，`main` 是这一页的正事，`footer` 是收尾。写上去以后样子几乎不变。
- 必讲：样子没变，但含义清楚了。读屏软件能直接跳到 `main`，下一个改代码的人也一眼看得懂。
- 提示：① `h1` 放进 `header`。 ② `main` 先空着，`footer` 里写一句“练习用的页面，不是真的课”。 ③ 标签要一层套一层，不能交叉着关。
- 过关前问：既然样子没变，全换成 `<div>` 行不行？会少了什么？
- 参考答案：能显示，但少了含义，读屏软件和看代码的人都不知道哪块是正文。

**第 3 步**
- 先讲：一门课自己就是完整的一块，单独拿出去也读得懂，适合用 `<article>`。里面每一行先都用 `<p>`。
- 必讲：先想内容的顺序，再想样子。写的顺序就是读屏软件念的顺序。
- 只说要求，不给写法：陶艺，周日 10:00，活动室二楼，还剩 10 个位子。
- 提示：① 先把这门课大声念一遍，念的顺序就是写的顺序。 ② `<article>` 放在 `<main>` 里面，四行四个 `<p>`。 ③ 全挤在一行，多半是忘了用 `<p>` 分开。
- 过关前问：第二门课该写在同一个 `<article>` 里，还是另开一个？
- 参考答案：另开一个，一门课一个。

### 跳过小题的答案（只给 AI 看）

1. 不会。`title` 会显示在浏览器标签上。
2. 样子可以一样，含义不一样，读屏软件和改代码的人靠它分清哪里是正文。
3. 单独拿出去也读得懂的一块，比如一门课。

### 常见错误（只给 AI 看）

- Windows 存成了 `index.html.txt`，双击打开的是记事本。
- 把看得见的内容写进了 `<head>`。
- 忘了写关闭标签，后面的内容全被包进去了。
- 用了全角的尖括号或引号。

### 讲清楚

1. 为什么不全用 `<div>`？
2. 英文试一句：What is semantic HTML?

答案要点（只给 AI 看）：

1. `div` 没有含义。用对标签，读屏软件、搜索引擎和同事都知道每块是什么。
2. Using elements that say what the content is, not just how it looks.

### 下一个主题

标题、列表和链接。
