---
name: Flexbox：排成一行
line: 三张卡片，说什么也不肯站到一排。
need: 会给元素写边框和内边距
time: 约 30 分钟
out: 三张会自己换行的卡片
where: course-signup
checked: 2026-12-25
---
## 主题 · Flexbox：排成一行

### 开始前问

1. 页面上三门课现在是上下排的吗？`style.css` 连上了吗？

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
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <header>
      <h1>课程报名</h1>
    </header>
    <main>
      <ul>
        <li><a href="#english">英语</a></li>
        <li><a href="#maths">数学</a></li>
        <li><a href="#coding">编程</a></li>
      </ul>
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

`style.css`：

```css
* { box-sizing: border-box; }
main { max-width: 640px; margin: 0 auto; }
article { border: 2px solid #ccc; padding: 20px; margin-bottom: 16px; }
```

### 跳过小题

1. （第 1 步）`display: flex` 写在要排队的几样东西上，还是写在装着它们的那个盒子上？
2. （第 2 步）三张卡片想一样宽，写什么？
3. （第 3 步）一行放不下时，默认会换行吗？

### 学完能做到

- 把几样东西排成一行，隔开一样的空。
- 让它们平分宽度，放不下时自己换行。

### 不讲

Grid、`order`、`flex-shrink` 的算法、不同屏幕宽度换一套排法（下一个主题）。

### 依据

[MDN：弹性盒子](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/CSS_layout/Flexbox)、[MDN：flex](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/flex)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让目录里的三个课名排成一行 | 三个课名在同一行，中间隔开，点了照样能跳 |
| 2 | 让三张卡片排成一行，一样宽 | 窗口够宽时三张并排，一样宽、一样高，目录还在它们上面 |
| 3 | 窗口变窄时，让卡片自己换行 | 慢慢拉窄窗口，看到三张变成两张加一张，最后一张一行，字没有挤成一条 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：平时东西一块块往下摞。给装它们的那个盒子写上 `display: flex`，里面的就排成一行。
- 必讲：`display: flex` 写在外面的盒子上，只管它下面一层的东西。
- 提示：① 装着三个 `li` 的是谁？ ② `ul { display: flex; }` ③ 隔开用 `gap: 24px;`，也写在 `ul` 上。前面的圆点还在，是正常的。
- 过关前问：如果写在 `li` 上，会怎样？先猜，再试，然后改回来。
- 参考答案：三个课名还是上下排，因为它管的是 `li` 里面的东西。

**第 2 步**
- 先讲：现在 `main` 里还有目录。直接让 `main` 排成一行，目录也会被拉进来，所以先把三张卡片单独装进一个盒子。
- 必讲：`flex: 1` 写在卡片上，意思是平分地方。`gap` 只在它们中间留空，两头不会多出来。
- 提示：① 用 `<div class="courses">` 把三个 `article` 包起来。这里只为了排版，没有别的含义，所以用 `div`。 ② 在 CSS 里，类名前面加一个点：`.courses { display: flex; gap: 16px; }` ③ `article { flex: 1; }`，把原来的 `margin-bottom` 去掉，`main` 的 `max-width` 改成 `960px`，不然太挤。
- 过关前问：英语那张的字比别的多一行，三张卡片还会一样高吗？加一行试试。
- 参考答案：会。排成一行时，默认都拉到和最高的那张一样高。

**第 3 步**
- 先讲：先把窗口拉窄，看看现在有多挤，再改。
- 必讲：默认不换行，只会一直挤。换行要自己写上 `flex-wrap: wrap`，还要告诉它一张最少想要多宽。
- 提示：① `flex-wrap: wrap;` 写在 `.courses` 上。 ② 把 `flex: 1` 改成 `flex: 1 1 220px`，意思是先按 220 摆，有多的就平分，不够也能缩。 ③ 慢慢拉窄，留意从哪里开始变成两张加一张。
- 过关前问：两张加一张的时候，下面那张为什么特别宽？
- 参考答案：那一行只有它，多出来的地方都归它。

### 跳过小题的答案（只给 AI 看）

1. 写在装着它们的那个盒子上。
2. `flex: 1`，写在每张卡片上。
3. 不会，要写 `flex-wrap: wrap`。

### 常见错误（只给 AI 看）

- 写了 `courses { }`，忘了前面的点，一点用也没有。
- `<div class="courses">` 忘了关，或者把目录也包了进去。
- 对方的目录不是 `ul`，或者放在 `nav` 里，就照他自己的结构改选择器。
- 一直没换行：`flex-wrap` 写到了 `article` 上。

### 讲清楚

1. 三张卡片从一排变成一列，靠的是哪几句？
2. 英文试一句：When would you use flexbox?

答案要点（只给 AI 看）：

1. `flex-wrap: wrap` 允许换行，`flex: 1 1 220px` 说一张想要多宽。
2. When I want to line things up in a row or a column and share the space between them.

### 下一个主题

跟着报名页做的，下一个是“响应式：先写手机”。按 CSS 清单做的，下一个是“Grid：排成网格”。
