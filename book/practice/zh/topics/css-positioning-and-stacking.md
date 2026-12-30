---
name: 定位和层级
line: 写了 z-index: 9999，它还是躲在后面。
need: 会用盒模型和类选择器
time: 约 30 分钟
out: 一个贴在角上的标签，和一条跟着走的顶栏
checked: 2026-12-25
---
## 讲解

箱子里是一套茶具，你要了一张“易碎”的贴纸。

贴的时候箱子已经在传送带上动了，手一滑，贴在了传送带上。箱子被人领走了。那张“易碎”还在转，提醒每一个路过的人，小心这条传送带。

### 贴在谁身上

存成 `case.html`，用浏览器打开：

```html
<!doctype html>
<meta charset="utf-8">
<style>
  body { margin: 0; }
  .belt { padding: 20px; }
  .bag { width: 260px; height: 120px; margin-bottom: 20px; background: #dfe6ec; }
  .fragile { position: absolute; top: 0; right: 0; background: #b3261e; color: white; }
</style>
<div class="belt">
  <div class="bag">SYD 0417</div>
  <div class="bag">SYD 0418 <span class="fragile">易碎</span></div>
</div>
```

HTML 里，“易碎”明明写在第二只箱子里面。打开一看，它在整张页面的右上角。

`position: absolute` 的意思是，离开队伍，自己说待在哪儿。`top: 0; right: 0` 是贴着上边和右边。谁的上边和右边？它会从自己往外找，找到第一个定过位的，就拿它当墙。两只箱子都没定过位，传送带也没有，一路找到最外面，只好贴在页面上。

给箱子加一句：

```css
.bag { position: relative; }
```

贴纸回到了第二只箱子的右上角。箱子自己一步也没动，`relative` 又没说要挪多少。写它只是为了举个手，说“从我这儿量”。

贴纸不占地方。箱子不知道身上有它，里面的字要是写得长，会从它底下穿过去。给它留出空，得自己来。

### 跟着走一段，再停住

传送带很长，往下滚，想让“行李提取”四个字一直留在上面。把 `<div class="bar">行李提取</div>` 加在 `belt` 前面，样式里加两行：

```css
.bar { position: sticky; top: 0; background: #ffffff; padding: 12px; }
.belt { height: 1500px; }
```

`sticky` 平时老老实实排在队里，滚到离窗口上边 0 的地方，就停住不走了。`top: 0` 是那条停下来的线，不写，它不知道在哪儿停，就跟着大家一起滚出去。

它能停多久，要看外面那层。它只在那一层里面停，那一层滚走了，它也跟着走。给它单独套一个盒子，高矮刚好装下它，那就怎么写都不停。

还有一个 `fixed`，一开始就离开队伍，钉在窗口上。它的位子没人替它留着，后面的东西会往上补，把开头那一截藏到它底下。

### 滚着滚着，贴纸盖住了招牌

现在往下滚，等第二只箱子从招牌底下过。箱子是过去了，“易碎”两个字却从招牌上面滑过去。

招牌和贴纸都定过位，又都没说谁高谁低，那就看谁写在后面，后面的在上面。贴纸写在后面。

`z-index` 就是说高低的，数大的在上：

```css
.bar { z-index: 1; }
```

好了，从底下走。

### 一万也出不了文件夹

接着做一件看上去不相干的事，给箱子也写上层级，再把贴纸的数字加到很大：

```css
.bag { z-index: 0; }
.fragile { z-index: 9999; }
```

再滚。贴纸还是从招牌底下走。

想象一叠文件夹。招牌夹在写着 1 的那个里，箱子夹在写着 0 的那个里。贴纸在箱子那个文件夹里排第 9999，是里面最上面的一张纸，可整个文件夹压在下面，它跟着在下面。

这样一个文件夹，叫层叠上下文（stacking context）。`z-index` 只在同一个文件夹里比。把 `.bag` 那行去掉，箱子就不再是文件夹，贴纸直接跟招牌比，9999 对 1，它又跑到上面去了。

不写 `z-index` 也会变成文件夹。给箱子加上 `opacity: 0.9`，只是想让它淡一点，贴纸也被关进去了。`transform` 也会。

### 盖不住，或者停不下

| 看到的 | 先查 |
|---|---|
| 小标签跑到页面角上去了 | 该当墙的那一层，写了 `position: relative` 没有。 |
| `z-index` 很大，还是被盖住 | 别加数字了。从它往外一层一层看，哪一层自己有 `z-index`、`opacity` 或 `transform`，拿那一层去比。 |
| 写了 `z-index`，一点反应没有 | 它没定过位，也不在 Flexbox 或 Grid 里，这个数不算。 |
| `sticky` 不停 | 写了 `top` 没有；外面那层是不是太矮；再外面有没有谁写了 `overflow: hidden`。 |

## 主题 · 定位和层级

### 开始前问

1. 想把“已满”两个字贴在卡片右上角，你会怎么写？

### 起始代码

请对方新建一个文件夹 `css-position`，用 VS Code 打开，照下面建好两个文件：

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
    <header>课程报名</header>
    <main>
      <article><h2>英语</h2><p>还剩 10 个位子</p></article>
      <article><h2>编程</h2><p>周六 10:00</p><span class="badge">已满</span></article>
      <article><h2>数学</h2><p>还剩 3 个位子</p></article>
      <article><h2>历史</h2><p>还剩 5 个位子</p></article>
      <article><h2>地理</h2><p>还剩 6 个位子</p></article>
    </main>
  </body>
</html>
```

`style.css`：

```css
* { box-sizing: border-box; }
body { margin: 0; }
header { background: #e8eef4; padding: 16px; }
main { padding: 16px; }
article { border: 2px solid #ccc; padding: 20px; margin-bottom: 16px; min-height: 200px; }
.badge { background: #b3261e; color: white; padding: 4px 8px; }
```

### 跳过小题

1. （第 1 步）`position: absolute` 是相对谁来定位的？
2. （第 2 步）`sticky` 和 `fixed` 差在哪？
3. （第 3 步）`z-index` 很大，为什么还是盖不住别人？

### 学完能做到

- 把一个小东西贴在另一个东西的角上。
- 做一条滚动时停在上面的顶栏。
- 盖不住的时候，知道查哪一层。

### 不讲

用定位来排整个页面（那是 Flexbox 和 Grid 的事）、锚点定位、`float`。

### 依据

[MDN：定位](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/CSS_layout/Positioning)、[MDN：层叠上下文](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Positioned_layout/Stacking_context)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把“已满”贴到编程那张卡片的右上角 | 贴在卡片角上，不在整页的角上；卡片里的字没被它挤动 |
| 2 | 让顶栏在往下滚的时候停在最上面 | 滚动时一直看得到“课程报名”，第一张卡片没被它盖住 |
| 3 | 滚动时“已满”会盖到顶栏上面，先找出原因再修好 | “已满”从顶栏下面滑过去；换一种写法试过 `z-index: 9999` 也没用，说得出为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：平时东西一个接一个往下排。`position: absolute` 把它从队伍里拿出来，自己说待在哪。
- 必讲：它从最近的一个“定过位的”外层算起。一个都没有，就从整页算起。所以要在卡片上写 `position: relative`，卡片自己不会动，只是给里面的当参照。
- 提示：① 先只给 `.badge` 写 `position: absolute; top: 8px; right: 8px;`，看它跑到哪去了。 ② 它为什么跑到那里？谁是它的参照？ ③ 给 `article` 加上 `position: relative;`。
- 过关前问：课名特别长时，会和“已满”叠在一起吗？
- 参考答案：会，它不占地方，别人不知道它在那。要给课名留出右边的空。

**第 2 步**
- 先讲：`sticky` 平时在队伍里，滚到边上就停住。
- 必讲：要写清停在哪：`top: 0`，不写就不会停。`fixed` 是一开始就离开队伍，钉在窗口上，下面的内容会钻到它底下，要自己留空。
- 提示：① 写在 `header` 上。 ② `position: sticky; top: 0;` ③ 滚动看看，窗口矮一点更明显。
- 过关前问：换成 `fixed`，第一张卡片会怎样？试一下再改回来。
- 参考答案：会往上挪，被顶栏盖住一截。

**第 3 步**
- 先讲：滚动时看编程那张：“已满”会盖在顶栏上面。都定过位、又都没说层级时，写在后面的在上面。
- 必讲：`z-index` 说谁在上面，数大的在上。但它只在同一组里比。外面那一层自己有了 `z-index`，里面的再大，也出不了这一层。
- 提示：① 给 `header` 写 `z-index: 1;`，看好了没有。 ② 再做个试验：给 `article` 写 `z-index: 0;`，给 `.badge` 写 `z-index: 9999;`，它盖得过顶栏吗？ ③ `article` 是 0，`header` 是 1，先比外面这一层。
- 过关前问：弹窗被别的东西盖住了，你先加大它的数字，还是先看什么？
- 参考答案：先看它外面有没有哪一层自己成了一组。不是数字不够大，是它出不来。

### 跳过小题的答案（只给 AI 看）

1. 最近的一个定过位的外层，没有就从整页算。
2. `sticky` 平时占着自己的位置，滚到边上才停住；`fixed` 一直钉在窗口上，不占位置。
3. 它外面那一层已经输了，里面的数字再大也没用。

### 常见错误（只给 AI 看）

- `sticky` 不停：忘了写 `top`，或者外面某一层写了 `overflow: hidden`。
- 用 `absolute` 排整个页面，窗口一变就全乱了。
- `z-index` 写在没有定位的普通元素上，没有用。排在 Flexbox 或 Grid 里的除外。
- 透明度小于 1、`transform` 也会让一层自己成为一组。

### 讲清楚

1. “已满”是怎么贴到卡片角上的？
2. 英文试一句：Why might a large z-index not work?

答案要点（只给 AI 看）：

1. 它自己是 `absolute`，卡片是 `relative`，所以从卡片的角算起。
2. Because z-index is only compared inside the same stacking context. If the parent is behind, the child is behind too.

### 下一个主题

CSS 变量和深色模式。
