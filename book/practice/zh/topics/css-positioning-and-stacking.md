---
name: 定位和层级
line: 写了 z-index: 9999，它还是躲在后面。
need: 会用盒模型和类选择器
time: 约 30 分钟
out: 一个贴在角上的标签，和一条跟着走的顶栏
checked: 2026-12-25
---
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
      <article><h2>陶艺</h2><p>还剩 10 个位子</p></article>
      <article><h2>木工</h2><p>周六 10:00</p><span class="badge">已满</span></article>
      <article><h2>水彩</h2><p>还剩 3 个位子</p></article>
      <article><h2>插花</h2><p>还剩 5 个位子</p></article>
      <article><h2>书法</h2><p>还剩 6 个位子</p></article>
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
| 1 | 把“已满”贴到木工那张卡片的右上角 | 贴在卡片角上，不在整页的角上；卡片里的字没被它挤动 |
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
- 先讲：滚动时看木工那张：“已满”会盖在顶栏上面。都定过位、又都没说层级时，写在后面的在上面。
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
