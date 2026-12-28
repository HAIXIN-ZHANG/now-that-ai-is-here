---
name: Grid：排成网格
line: 三张卡片排得好好的，加到五张，最后两张特别胖。
need: 会用 Flexbox 排成一行
time: 约 30 分钟
out: 一个加多少门课都整齐的网格
checked: 2026-12-25
---
## 主题 · Grid：排成网格

### 开始前问

1. 用 Flexbox 排过几张卡片吗？最后一行没排满时，是什么样子？

### 起始代码

请对方新建一个文件夹 `css-grid`，用 VS Code 打开，照下面建好两个文件：

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程报名</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <main class="courses">
      <article><h2>英语</h2><p>周日 10:00</p></article>
      <article><h2>数学</h2><p>周六 14:00</p></article>
      <article><h2>编程</h2><p>周六 10:00</p></article>
      <article><h2>历史</h2><p>周五 19:00</p></article>
      <article><h2>从零开始做一个能用很多年的记账网页</h2><p>周日 14:00</p></article>
    </main>
  </body>
</html>
```

`style.css`：

```css
* { box-sizing: border-box; }
.courses { display: flex; flex-wrap: wrap; gap: 16px; }
article { flex: 1 1 220px; border: 2px solid #ccc; padding: 20px; }
```

### 跳过小题

1. （第 1 步）`1fr` 是什么意思？
2. （第 2 步）`repeat(auto-fill, minmax(220px, 1fr))` 说的是什么？
3. （第 3 步）什么时候用 Flexbox，什么时候用 Grid？

### 学完能做到

- 用 Grid 排出整齐的格子，不写媒体查询也会跟着屏幕变。
- 说得出 Flexbox 和 Grid 各适合什么。

### 不讲

`grid-template-areas`、子网格、瀑布流。

### 依据

[MDN：网格布局](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/CSS_layout/Grids)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把现在的样子记下来，再改成三列的网格 | 五张卡片一样宽，第二行的两张和上面对齐 |
| 2 | 让列数跟着屏幕变，窄的时候一列，不写媒体查询 | 慢慢拉窄，列数一列一列减少，宽 320 时是一列，不能左右拖动 |
| 3 | 让第一门课占两列，再说清这一页哪里用 Grid、哪里用 Flexbox | 宽的时候英语占两列；窄到一列时，也没有东西跑出屏幕 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：Flexbox 一行一行各排各的，最后一行有多的地方就分掉，所以会特别胖。Grid 先画好格子，再把东西放进去，每一行都用同一套格子。
- 必讲：`grid-template-columns` 说有几列、各多宽。`1fr` 是把剩下的地方分成份，各拿一份。
- 提示：① `.courses` 改成 `display: grid;`，`flex-wrap` 去掉，`gap` 留着。 ② `grid-template-columns: 1fr 1fr 1fr;` ③ `article` 上的 `flex` 去掉，用不着了。
- 过关前问：`1fr 1fr 1fr` 换成 `2fr 1fr 1fr`，会怎样？
- 参考答案：第一列大约是别的列的两倍宽，下面几行也跟着。

**第 2 步**
- 先讲：不说有几列，只说一列最少要多宽，放得下几列就放几列。
- 必讲：`repeat(auto-fill, minmax(220px, 1fr))`：重复放；每列最少 220，多的大家平分。
- 提示：① 换掉 `grid-template-columns` 的值。 ② 拉窄窗口，数一数从几列变成几列。 ③ 窗口左右贴着边，给 `body` 加一点 `margin`。
- 过关前问：把 220 改成 400，在 320 宽的手机上会怎样？先猜，再试。
- 参考答案：一列最少 400，比屏幕宽，要左右拖着看。

**第 3 步**
- 先讲：想让一格占两列，写在那一格上：`grid-column: span 2;`。
- 必讲：跨两列的那一格，在只放得下一列时会多撑出一列来。所以要放进媒体查询，够宽了才跨。
- 提示：① 给英语那一格加一个类 `wide`。 ② 先直接写 `.wide { grid-column: span 2; }`，拉窄看出了什么事。 ③ 再包进 `@media (min-width: 600px) { … }`。
- 过关前问：顶上那一排目录链接，用 Flexbox 还是 Grid？这些卡片呢？
- 参考答案：目录是一排，每个宽度不一样，用 Flexbox。卡片要横竖都对齐，用 Grid。两个可以一起用。

### 跳过小题的答案（只给 AI 看）

1. 剩下的地方里的一份。
2. 每列最少 220，放得下几列就放几列，多的平分。
3. 排成一行或一列，用 Flexbox；横竖都要对齐，用 Grid。

### 常见错误（只给 AI 看）

- `display: grid` 写在了卡片上，不是装卡片的那个盒子上。
- 课名太长，撑宽了一列：`1fr` 不会小于里面最长的那个词。中文会自己换行，长网址和英文长词才会。对方遇到了，用 `minmax(0, 1fr)` 或者允许断开长词。
- 还留着 `flex: 1 1 220px`，以为它在起作用。Grid 里它没有用。

### 讲清楚

1. 为什么这五张卡片换成 Grid 更整齐？
2. 英文试一句：When do you use Grid instead of Flexbox?

答案要点（只给 AI 看）：

1. 每一行用同一套格子，最后一行不会被拉宽。
2. I use Grid when things need to line up in both rows and columns, and Flexbox for a single row or column.

### 下一个主题

单位：px、rem、% 和视口。
