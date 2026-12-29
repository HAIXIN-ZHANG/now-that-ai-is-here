---
name: Flexbox：排成一行
line: 三张卡片，说什么也不肯站到一排。
need: 会给元素写边框和内边距
time: 约 30 分钟
out: 三张会自己换行的卡片
where: course-signup
checked: 2026-12-25
---
## 讲解

车站门口的电子牌换了。以前抬头就能看见四班船，现在只看见一班。往下拉，还有三班。

四条船都没晚点。晚点的是你，刚才光顾着找另外三班了。

### 到底是谁要并排

先做张小牌子。把下面这段存成 `pier.html`，用浏览器打开。

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; }
  .sailings {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  .sailings > div {
    box-sizing: border-box;
    flex: 1 1 140px;
    border: 1px solid;
    padding: 8px;
  }
</style>
<h1>南码头</h1>
<div class="sailings">
  <div>08:15<br>带自行车请排左队</div>
  <div>08:45</div>
  <div>09:15</div>
  <div>09:45</div>
</div>
```

打开“检查”，选中带 `class="sailings"` 的那一层，在样式里取消 `display: flex` 前面的勾。四班船立刻竖着排了。这几个 `div` 平常都是块级元素，各自另起一行。勾上，那一层就成了弹性容器，里面紧挨着它的四个盒子成了弹性项目。这里用默认的横向排列。

顺着页面的层次往上看一眼。“南码头”和弹性容器平级，所以标题还在上面。往下看一眼，首班船里的小字也没挤到隔壁去跟别的船争位置。要是把整页的 `body` 设成弹性容器，排到一起的会是标题和整块船期牌。写排版的时候，挑错一层，结果有时还挺好看，就是跟你想的不一样。

样式里那个点表示按类名找。`.sailings > div` 里的尖括号读作“直接在它里面的”。哪天把时刻改成可点的链接，放在各自的小盒子里，排队的还是这四个盒子，链接照旧能用。

### 先扣掉三道缝

窗口宽 680 像素时，四班船各占多少？一班 170，听起来很公道。可四个 170 用光了整扇窗，船与船之间只好贴着。

`gap` 给相邻的两项之间留一条缝，两头不留。这里四项之间有三条缝，先扣掉 36，剩下 644。量出来一项宽 161，边框和里面的空都算在内。想让牌子两头也空一点，可以给外层加内边距。若原来每项自己还带外边距，记得那也占地方。

决定怎么分的是 `flex: 1 1 140px`。先读末尾，每项打算用 140 像素。前面的两个数，一个管有富余时怎么长，一个管紧张时能不能缩。四项起点一样，长的份额也一样，字又都放得下，分完自然等宽。只求同排平分，内容也够短，常见的简写是 `flex: 1`。这里特意留下 140，过一会儿就用到了。

首班船多一行自行车的提醒。别的班次下面也空出了一行。这里没有给牌子定高度，同一行里矮的盒子默认会拉到这一行的高度。下一行要多高，得另算。

### 只差一个像素，末班船下楼了

四项照原打算摆，得有 `4 × 140 + 3 × 12`，刚好 596 像素。在浏览器里慢慢收窄，596 还排得下，595 时前三项留在上面，末班船独占下面一行，宽足 595。它也按规矩分了，碰巧没人跟它分。

这里起作用的是 `flex-wrap: wrap`，允许放不下的项目另起一行。暂时把它关掉，默认大家得待在同一行，140 也可以往下缩。再窄，碰上拆不开的长串文字，还有可能撑出去。

有些牌子就喜欢这种排法，尽量多摆几班。要是要求更古怪一点，宽的时候四班一排，窄的时候只许一班一行，中间两班三班都不许出现，那就得请媒体查询出面了，后面会碰到它。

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
- 提示：① `flex-wrap: wrap;` 写在 `.courses` 上。 ② 把 `flex: 1` 改成 `flex: 1 1 220px`，意思是先按 220 摆，有多的就平分，不够也能缩。 ③ 慢慢拉窄，留意从哪里开始变成两张加一张。窗口拉不到一张一行那么窄，就让“检查”停在右边，拖它和网页中间的分界线。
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
