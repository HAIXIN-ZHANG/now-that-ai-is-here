---
name: Grid：排成网格
line: 三张卡片排得好好的，加到五张，最后两张特别胖。
need: 会用 Flexbox 排成一行
time: 约 30 分钟
out: 一个加多少门课都整齐的网格
checked: 2026-12-25
---
## 讲解

种子铺有一面墙的小抽屉。番茄一格，黄瓜一格，向日葵的种子大，也是一格。

没有哪个木匠会说，最后一排只剩两样了，不如把那两个抽屉做宽一点，占满整面墙。Flexbox 会。

### 先打好格子，再放东西

存成 `seeds.html`，用浏览器打开，窗口宽 800 左右：

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; }
  .drawers {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 10px;
  }
  .drawers > div { border: 1px solid; padding: 8px; }
</style>
<div class="drawers">
  <div>番茄</div>
  <div>黄瓜</div>
  <div>罗勒<br>怕冷，四月再种</div>
  <div>南瓜</div>
  <div>向日葵</div>
  <div>薄荷</div>
  <div>胡萝卜</div>
</div>
```

七样种子，第一排五个，第二排两个。第二排的两个不胖不瘦，跟上面一样宽，正好在番茄和黄瓜底下。

同样七个，用 Flexbox 排，让它们放不下就换行、有多就平分，头一排是四个，各宽 192.5，第二排剩三个，各宽 260，上下对不齐。Flexbox 一排一排各算各的。Grid 先把竖着的线从上到下画好，每一排都用这几条线。

`display: grid` 写在装抽屉的那个盒子上，管的是紧挨着它的那一层。

### 一份是多少

先把 `grid-template-columns` 换成好懂的写法：`120px 1fr 2fr`。这是说，竖着分三列，头一列 120，剩下的地方分成三份，第二列拿一份，第三列拿两份。

宽 800 的时候，先扣掉 120，再扣掉两道缝，每道 10，剩 660。一份 220，两份 440。`fr` 就是“一份”，分的是别人拿完以后剩下的。

写三个 `1fr`，就是三列平分，各 260。第四样东西来了，自动放到下一排，用的还是这三列。

### 有几列，让它自己数

列数写死了，窗口一窄就挤。把 `grid-template-columns` 换回最初那句 `repeat(auto-fill, minmax(150px, 1fr))`。它是另一种说法：我不管你排几列，一列至少 150，放得下几列就放几列，多出来的大家平分。

- `minmax(150px, 1fr)`：最少 150，最多一份。
- `repeat(auto-fill, …)`：照这个样子，一直重复到放不下。

算一下 800 的窗口。五列要 `5 × 150 + 4 × 10`，是 790，放得下。六列要 950，不行。于是五列，剩下的 10 平分，一列 152。

慢慢把窗口收窄。四列要 630，到 629 就只剩三列，每列一下子宽到 203。三列要 470，到 469 剩两列。一句 `@media` 都没写，它自己在那几个数上换。

想要几列换在哪儿，动的是 150 这个数。先看里面最长的那句话，多宽才坐得舒服。

### 只有两样的时候

`auto-fill` 有个兄弟叫 `auto-fit`，东西多的时候一模一样。东西少了才分得出来。把窗口拉回 800，只留番茄和黄瓜，两种各试一次：

| 写的是 | 两个抽屉各宽 |
|---|---|
| `auto-fill` | 152，右边空着三格 |
| `auto-fit` | 395，把空格子收掉，两个平分整排 |

抽屉柜选前一个。店里就两张海报，要撑满一面墙，选后一个。

### 横着也对齐

把拿走的五个抽屉放回来，换回 `auto-fill`，窗口还是 800。第一排里，罗勒多写了一行“怕冷”，那一排五个就都高了一截，量出来是 62。第二排没有话多的，40。每一排的高度，由这一排里最高的那个定，别的排不跟。

有时候也想让一样东西大一点，给它写上：

```css
.drawers > div:first-child { grid-column: span 2; }
```

番茄占了两列，连中间那道缝一起，宽 314。后面的依次往后挪，南瓜排在第一排末尾，向日葵下了楼。窗口很窄、只剩一列的时候，它仍然要两列，浏览器只好在外面再添出一列来，所以这种写法要放进 `@media`，够宽了才用。

### 该用哪个

看你要对齐几个方向。一排按钮、一行链接，每个长短不一，只要排成一行，用 Flexbox。竖着看也得对齐的，用 Grid。抽屉柜用 Grid，抽屉里面，左边写名字、右边写价钱，又可以是 Flexbox。

从 Flexbox 改过来的时候，里面那些 `flex: 1 1 150px` 可以删了。在 Grid 里它们不起作用，留着，只会让下一个人以为有用。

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
