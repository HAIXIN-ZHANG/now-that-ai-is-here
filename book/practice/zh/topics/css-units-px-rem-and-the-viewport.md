---
name: 单位：px、rem、% 和视口
line: 爷爷把浏览器的字调大了，你的页面一点反应也没有。
need: 会写宽度、内边距和字号
time: 约 25 分钟
out: 一个字调大以后也不散架的页面
checked: 2026-12-25
---
## 主题 · 单位：px、rem、% 和视口

### 开始前问

1. 除了 `px`，用过别的单位吗？为什么选它？

### 起始代码

请对方新建一个文件夹 `css-units`，用 VS Code 打开，照下面建好两个文件：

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
    <header><h1>课程报名</h1></header>
    <main>
      <article>
        <h2>陶艺</h2>
        <p>周日 10:00，活动室二楼。请提前十分钟到，穿不怕弄脏的衣服。</p>
      </article>
    </main>
  </body>
</html>
```

`style.css`：

```css
* { box-sizing: border-box; }
body { margin: 0; font-size: 16px; }
header { height: 100px; background: #e8eef4; }
h1 { font-size: 32px; }
main { width: 800px; padding: 16px; }
article { height: 120px; border: 2px solid #ccc; padding: 16px; }
```

### 跳过小题

1. （第 1 步）`1rem` 是多大？由谁定？
2. （第 2 步）`width: 50%`，是谁的一半？
3. （第 3 步）`100vh` 是多高？

### 学完能做到

- 字号用 `rem`，跟着用户的设置走。
- 宽度用 `%` 和 `max-width`，高度让内容自己撑开。

### 不讲

`em` 层层相乘的细节、`clamp()`、容器单位。

### 依据

[MDN：值和单位](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Values_and_units)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在浏览器设置里把默认字号调大，看页面动不动；把字号改成 `rem` | 改之前不动，改之后跟着变大 |
| 2 | 把写死的宽度改成会伸缩的 | 宽 375 时不能左右拖动，宽 1200 时内容不超过 800 |
| 3 | 字调到最大，找出哪里装不下，修好；再让开头那一块至少占半个屏幕高 | 没有字跑出框外；换窗口高度，开头那块跟着变 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：有人看不清小字，会在浏览器里把默认字号调大。用 `px` 写死的字号不理会这个设置。
- 必讲：`rem` 跟着整个页面最外层的字号走。没人改过时，浏览器默认通常是 16，所以 `1rem` 通常等于 16px，`2rem` 是 32。
- 提示：① Chrome 在设置的“外观”里有“字号”，改成“特大”；各家位置不一样。 ② `body` 改成 `1rem`，`h1` 是 32，改成几个 `rem`？ ③ 不要去给 `html` 写死 `font-size: 16px`，那又把用户的设置盖掉了。
- 过关前问：按 Ctrl 或 Command 加加号放大页面，`px` 的字也会变大，那为什么还要用 `rem`？
- 参考答案：那是整页放大。改默认字号是另一种用法，`px` 不理它。两种人都要照顾。

**第 2 步**
- 先讲：`%` 是相对外面那个盒子算的，不是相对屏幕。
- 必讲：`width: 100%` 加 `max-width: 800px`：平时占满，最多到 800。
- 提示：① 是哪一行让手机上能左右拖动？ ② `main` 本来就会占满，其实只要写 `max-width`。 ③ 上限也可以用 `rem`，字大了，一行也跟着宽一点：`50rem` 是多少？
- 过关前问：把 `main` 放进一个宽 400 的盒子里，写 `width: 50%`，它多宽？
- 参考答案：200，是外面那个盒子的一半。

**第 3 步**
- 先讲：字变大了，写死的高度装不下，字就跑到框外面。
- 必讲：高度尽量不写死，让内容撑开；真的需要，写 `min-height`，最少这么高，不够还能长。`vh` 是窗口高度的百分之一。
- 提示：① 把浏览器字号调到“特大”，看卡片下面。 ② `article` 的 `height` 去掉。 ③ 开头那块写 `min-height: 50vh;`。
- 过关前问：边框 `2px` 要不要也改成 `rem`？
- 参考答案：不用。边框粗细不影响看不看得清，用 `px` 很合适。不是哪个单位更高级，是看它该跟着谁变。

### 跳过小题的答案（只给 AI 看）

1. 最外层 `html` 的字号，默认由浏览器和用户的设置定，通常是 16px。
2. 外面那个盒子的一半。
3. 整个窗口的高度。

### 常见错误（只给 AI 看）

- 试完忘了把浏览器的字号改回来。
- 写成 `2 rem`，中间多了空格，整条不生效。
- 手机上 `100vh` 可能比看得见的地方高一截，因为地址栏会收起来。对方问到，告诉他有 `dvh`。

### 讲清楚

1. 字号、卡片宽度、边框，你各用什么单位，为什么？
2. 英文试一句：Why use rem instead of px for font sizes?

答案要点（只给 AI 看）：

1. 字号跟着用户，用 `rem`；宽度跟着外面的盒子，用 `%` 加上限；边框不用变，用 `px`。
2. Because rem follows the text size the user has chosen in the browser, and px ignores it.

### 下一个主题

响应式：先写手机。
