---
name: 过渡和动画，照顾怕晕的人
line: 你觉得很酷的动画，有人看了会头晕。
need: 会写 CSS 规矩和媒体查询
time: 约 30 分钟
out: 一张有反应、又不闹腾的卡片
checked: 2026-12-25
---
## 主题 · 过渡和动画，照顾怕晕的人

### 开始前问

1. 见过让你觉得烦的网页动画吗？烦在哪？

### 起始代码

请对方新建一个文件夹 `css-motion`，用 VS Code 打开，照下面建好两个文件：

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
    <main>
      <article>
        <h2>陶艺</h2>
        <p>还剩 10 个位子</p>
        <button>报名</button>
      </article>
      <p class="message">小林，报上陶艺了</p>
    </main>
  </body>
</html>
```

`style.css`：

```css
body { margin: 40px; }
article { border: 1px solid #c9d3dd; border-radius: 16px; padding: 24px; max-width: 320px; }
button { background: #1f5a96; color: #ffffff; border: 0; border-radius: 999px; padding: 12px 24px; }
button:hover { background: #174572; }
```

### 跳过小题

1. （第 1 步）`transition` 写在 `button` 上，还是写在 `button:hover` 上？
2. （第 2 步）为什么动画多用 `transform` 和 `opacity`，少用 `width` 和 `top`？
3. （第 3 步）用户在系统里选了“减少动态效果”，你该怎么做？

### 学完能做到

- 给按钮和提示加上短短的变化。
- 听系统的设置，照顾看动画会不舒服的人。

### 不讲

动画库、跟着滚动走的动画、3D。

### 依据

[MDN：使用 CSS 过渡](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Transitions/Using)、[MDN：prefers-reduced-motion](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让按钮的颜色慢慢变，按下去时缩小一点点 | 移上去、移开、按下去都有变化，不突然，也不拖 |
| 2 | 让“报上了”那句话从下面一点的地方淡入 | 刷新时看到它出现，停下以后位置和原来一样 |
| 3 | 系统选了“减少动态效果”时，去掉移动，只留很轻的变化 | 在“检查”里模拟这个设置，没有东西在动，但还看得出按钮有反应 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：样式变了，默认是一下子跳过去。`transition` 说：这几样变的时候，花一点时间走过去。
- 必讲：写在 `button` 自己上，来回都有；只写在 `:hover` 上，移开时会突然跳回。界面上的小反应，一两百毫秒就够，再长人就觉得在等。
- 提示：① `transition: background 150ms ease, transform 150ms ease;` ② 按下去用 `button:active { transform: scale(0.97); }`。 ③ 把 150ms 改成 1500ms，感受一下为什么不能太长。
- 过关前问：为什么不写 `transition: all`？
- 参考答案：以后别的样式一变，也会跟着动，说不清是哪来的。只写要动的。

**第 2 步**
- 先讲：过渡要有一个变化来触发。想一出现就动，用 `@keyframes` 写好从哪到哪。
- 必讲：多用 `transform` 和 `opacity`。它们不会推动旁边的东西，浏览器也省力。改 `width`、`top` 这些，每一下都要重新算位置，容易卡。
- 没用过的人，先给他看一个别的例子：
  ```css
  @keyframes grow { from { transform: scale(0.9); } }
  h2 { animation: grow 300ms ease-out; }
  ```
- 提示：① 起点是看不见，再往下挪 8px：`opacity: 0; transform: translateY(8px);`。 ② 只写 `from`，终点就是它本来的样子。 ③ 用在 `.message` 上，200 到 300 毫秒。
- 过关前问：这个动画告诉了用户什么？要是它什么都没告诉，还留着吗？
- 参考答案：告诉他这里多了一句新的话。什么都没说的，去掉。

**第 3 步**
- 先讲：有的人看到大片东西移动、缩放，会头晕恶心。他们可以在系统里选“减少动态效果”，网页问得到。
- 必讲：减少，不是一律全关。去掉移动和缩放，颜色和淡入这种很轻的可以留，因为变化本身还是有用的。
- 提示：① 在“检查”里按 Ctrl 或 Command 加 Shift 加 P，打 `reduced`，选模拟。 ② `@media (prefers-reduced-motion: reduce) { … }`，放在最后。 ③ 里面让按钮按下去不缩放，淡入去掉往上挪的那一段。
- 过关前问：反过来写也行：平时不动，用户没说要减少时才加动画。这样写有什么好处？
- 参考答案：忘了处理的新动画，不会漏给怕晕的人。

### 跳过小题的答案（只给 AI 看）

1. 写在 `button` 上，来和回都有。
2. 不会推动旁边的东西，也不用每一下重新算位置。
3. 去掉移动和缩放，换成很轻的变化，或者不动。

### 常见错误（只给 AI 看）

- 动画播完又跳回看不见：把起点的样子写到了元素自己身上。
- 第 3 步里只改了 `transform`，动画名字还在用原来那个。可以另写一个只有 `opacity` 的 `@keyframes`。
- 每样东西都动。一次只让一样东西动，人才知道看哪。

### 讲清楚

1. 你怎么决定一处要不要加动画？
2. 英文试一句：How do you make animations safe for people with motion sensitivity?

答案要点（只给 AI 看）：

1. 它帮人看懂了什么变化；短不短；去掉以后会不会少了信息。
2. I check prefers-reduced-motion. If it is on, I remove movement and keep only a gentle fade or colour change.
