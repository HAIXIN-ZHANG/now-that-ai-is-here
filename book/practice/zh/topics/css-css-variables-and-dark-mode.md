---
name: CSS 变量和深色模式
line: 要把蓝色改深一点，搜出来五十处。
need: 会用类选择器写样式
time: 约 30 分钟
out: 一个跟着系统变深变浅的页面
checked: 2026-12-25
---
## 主题 · CSS 变量和深色模式

### 开始前问

1. 你的手机是一直深色，还是天黑才变？在哪里设的？

### 起始代码

请对方新建一个文件夹 `css-dark`，用 VS Code 打开，照下面建好两个文件：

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
        <p class="note">周日 10:00</p>
        <button>报名</button>
      </article>
      <article>
        <h2>水彩</h2>
        <p class="note">周六 14:00</p>
        <button>报名</button>
      </article>
    </main>
  </body>
</html>
```

`style.css`：

```css
body { margin: 0; padding: 16px; background: #ffffff; color: #1c2733; }
h1 { color: #1f5a96; }
article { background: #f2f5f8; border: 1px solid #c9d3dd; padding: 16px; margin-bottom: 16px; }
.note { color: #55636f; }
button { background: #1f5a96; color: #ffffff; border: 0; padding: 12px 20px; }
```

### 跳过小题

1. （第 1 步）变量该叫 `--blue`，还是叫 `--accent`？
2. （第 2 步）怎么知道用户的系统选了深色？
3. （第 3 步）深色模式就是把黑白反过来吗？

### 学完能做到

- 把反复用的颜色起个名字，改一处就全变。
- 跟着系统设置换一套颜色，两套都看得清。

### 不讲

自己做切换按钮、记住用户的选择、一整套设计系统。

### 依据

[MDN：使用 CSS 自定义属性](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties)、[MDN：prefers-color-scheme](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/At-rules/@media/prefers-color-scheme)、[W3C：对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把颜色都换成变量，样子先不变 | 除了最上面那一块，文件里再也找不到 `#`；改一处，标题和按钮一起变 |
| 2 | 系统是深色时，换一套值 | 在“检查”里切到深色，整页变深，下面的规矩一条没改 |
| 3 | 在两种模式下查文字清不清楚，修好不够的 | 四处文字在两种模式下的对比度都到了 4.5，数字记下来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：给颜色起名字，用的地方只写名字。名字的内容只写一处。
- 必讲：写在 `:root` 里，整页都能用；名字用两条短横开头，用的时候写 `var(--名字)`。名字说它做什么用，不说它是什么颜色，因为到了深色模式，颜色会换，用处不变。
- 没用过的人，先给他看写法：
  ```css
  :root { --page: #ffffff; }
  body { background: var(--page); }
  ```
- 提示：① 先数一数，现在一共几种颜色，各用在哪。 ② 名字比如 `--page`、`--text`、`--quiet`、`--card`、`--line`、`--accent`、`--on-accent`。 ③ 换完，把 `--accent` 临时改成别的颜色，看几处跟着变。
- 过关前问：白色用了两次，页面底色和按钮上的字，要用同一个变量吗？
- 参考答案：不要。它们只是现在碰巧一样，到了深色模式，底色会变黑，按钮上的字不一定。

**第 2 步**
- 先讲：用户在系统里选过深色，浏览器知道。用一个媒体查询去问就行。
- 必讲：深色里只换变量的内容，下面的规矩一条都不重写。`color-scheme: light dark` 写在 `:root` 里，让滚动条和输入框也跟着变。
- 提示：① 在“检查”里按 Ctrl 或 Command 加 Shift 加 P，打 `dark`，选模拟 `prefers-color-scheme: dark`。 ② `@media (prefers-color-scheme: dark) { :root { … } }`，放在第一个 `:root` 后面。 ③ 先只换底色和字，看清了再换别的。
- 过关前问：要是有一处还是写死的颜色，深色时会怎样？
- 参考答案：它不变，可能变成深底上的深字，看不见。

**第 3 步**
- 先讲：好不好看各有各的看法，看不看得清有个数。
- 必讲：普通大小的字，和底色的对比度至少 4.5 比 1，大字可以到 3 比 1。深色不是简单反过来：纯黑配纯白有人觉得刺眼，强调色在深底上常常要调亮。
- 提示：① 四处是正文、说明、标题和按钮上的字。 ② 在“检查”里选中那段字，点 `color` 前面的小方块，会显示对比度。 ③ 不够，浅色模式就调深，深色模式就调亮，只改变量。
- 过关前问：蓝色在白底上够清楚，放到深底上为什么可能不够？
- 参考答案：对比度看的是两种颜色差多少，底色变了，就要重新算。

### 跳过小题的答案（只给 AI 看）

1. `--accent`，说用处，不说颜色。
2. 用媒体查询 `prefers-color-scheme: dark`。
3. 不是。要重新挑，两套都要看得清。

### 常见错误（只给 AI 看）

- 写成 `color: --text`，忘了 `var()`，不生效，也不报错。
- 深色那一块写在了前面，被后面的 `:root` 盖回去了。
- 模拟完忘了关，以为自己的系统坏了。

### 讲清楚

1. 你的页面从浅色变成深色，一共改了哪几处？为什么这么少？
2. 英文试一句：How did you add dark mode?

答案要点（只给 AI 看）：

1. 只改了变量的内容，用的地方都写着名字。
2. I named the colours with CSS variables, then changed only their values inside a prefers-color-scheme media query, and checked the contrast in both.

### 下一个主题

过渡和动画，照顾怕晕的人。
