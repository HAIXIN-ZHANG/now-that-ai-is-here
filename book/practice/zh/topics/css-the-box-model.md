---
name: 盒模型
line: 说好宽 300，量出来却是 344。
need: 写过一个有几门课的网页
time: 约 30 分钟
out: 三张有边框、有留白的课程卡片
where: course-signup
checked: 2026-12-25
---
## 主题 · 盒模型

### 开始前问

1. 写过 CSS 吗？
2. 在浏览器里点右键，打开过“检查”吗？

### 起始代码

对方做过前面的主题，就接着用他自己的 `course-signup`，先看他的 `index.html` 里有没有三个 `article`。没有就请他新建 `course-signup` 文件夹，在里面新建 `index.html`，写进这段：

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

1. （第 1 步）`padding` 和 `margin`，哪个在边框里面？
2. （第 2 步）写了 `width: 300px`、`padding: 20px`、`border: 2px solid`，默认情况下整个盒子有多宽？
3. （第 3 步）想让整块内容在宽屏幕上居中、又不会太宽，怎么写？

### 学完能做到

- 分得清内容、内边距、边框和外边距，知道该改哪一层。
- 用浏览器的“检查”量出一个盒子真正有多大。
- 让卡片有留白，内容不会拉得太宽。

### 不讲

选择器的优先级、并排摆放（下一个主题）、圆角阴影和配色。

### 依据

[MDN：盒模型](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Box_model)、[MDN：box-sizing](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/box-sizing)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建 `style.css`，连上页面，给三门课加边框和内边距 | 三门课各有一个框，框里的字不贴边；三个框是用一条规矩写的 |
| 2 | 给卡片写 `width: 300px`，先算实际多宽，再用“检查”量，最后改成真的 300 | 先算出 344，量到的也是 344；改完量到 300 |
| 3 | 去掉写死的宽度，让卡片之间有空，整块内容居中、不会太宽 | 窗口拉宽，内容停在中间不再变宽；拉窄，卡片跟着变窄 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：CSS 写在另一个文件里，用 `<link rel="stylesheet" href="style.css">` 连到 `<head>`。一条规矩分两半：前面说管谁，大括号里说怎么管。
- 必讲：每个元素都是一个盒子，从里到外四层：内容、内边距（padding）、边框（border）、外边距（margin）。
- 没写过的人，先给他看写法：`p { color: green; }`，请他试一次，看见字变绿，确认连上了，再删掉。
- 提示：① `article { }` 管所有的课。 ② 边框写成 `border: 2px solid #ccc;`，三样是粗细、线型、颜色。 ③ 内边距写成 `padding: 20px;`。
- 过关前问：字和边框之间的空，是内边距还是外边距？
- 参考答案：内边距，它在边框里面。外边距在边框外面，隔开别的盒子。

**第 2 步**
- 先讲：先算，再量。左右两边都要算进去。
- 必讲：默认情况下，`width` 只管内容那一层，内边距和边框是另外加上去的。写上 `box-sizing: border-box`，`width` 就连内边距和边框一起算。
- 提示：① 300 加上左右内边距、左右边框，是多少？ ② 在卡片上点右键选“检查”，把鼠标放在 `article` 那一行，页面上会显示它的大小。 ③ 在文件最上面加 `* { box-sizing: border-box; }`，`*` 是管所有元素，再量一次。
- 过关前问：改成 `border-box` 以后，留给字的地方是变大了还是变小了？
- 参考答案：变小了，只剩 256，因为内边距和边框占进了 300 里。

**第 3 步**
- 先讲：写死宽度，换个屏幕就不对。这里只定一个上限，其余让它自己伸缩。
- 必讲：`max-width` 是最多这么宽，不够宽时会自己缩。块级元素左右外边距写 `auto`，剩下的空会平分到两边，就居中了。
- 提示：① 删掉 `width: 300px`。 ② `main { max-width: 640px; margin: 0 auto; }` ③ 卡片之间的空，用 `margin-bottom: 16px;`。
- 过关前问：把 `max-width` 换成 `width: 640px`，在手机上会怎样？先猜，再把窗口拉窄试试。
- 参考答案：页面比屏幕宽，要左右拖着看。

### 跳过小题的答案（只给 AI 看）

1. `padding`。
2. 344：300 加左右内边距 40，再加左右边框 4。
3. 给它 `max-width`，左右外边距写 `auto`。

### 常见错误（只给 AI 看）

- 样式一点没变：文件名对不上、`link` 没写进 `<head>`，或者没保存。
- 少了分号，它后面那一条也不管用了。
- 量到的不是 344：先看内边距是不是 20px、边框是不是 2px。换了数，请他用自己的数重算。
- 卡片上下都写了外边距，两张之间却没有加倍。上下相邻的外边距会合成一个，取大的那个。对方问到再讲。

### 讲清楚

1. 一张卡片比你写的宽，你先查什么？
2. 英文试一句：What is the difference between padding and margin?

答案要点（只给 AI 看）：

1. 用“检查”看是哪一层占的地方，再看有没有写 `box-sizing: border-box`。
2. Padding is the space inside the border. Margin is the space outside it.

### 下一个主题

Flexbox：排成一行。
