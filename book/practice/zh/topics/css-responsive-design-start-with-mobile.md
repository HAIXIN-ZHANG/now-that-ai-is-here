---
name: 响应式：先写手机
line: 电脑上好好的，朋友用手机打开，要放大了才看得清。
need: 会用 Flexbox 排成一行
time: 约 30 分钟
out: 一张手机和电脑上都好看的课程页
where: course-signup
checked: 2026-12-25
---
## 主题 · 响应式：先写手机

### 开始前问

1. 用手机打开过自己做的页面吗？哪里最别扭？
2. 手边有没有手机？页面放上网了吗？没放也能做。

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
      <div class="courses">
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
      </div>
    </main>
  </body>
</html>
```

`style.css`：

```css
* { box-sizing: border-box; }
main { max-width: 960px; margin: 0 auto; }
ul { display: flex; gap: 24px; }
.courses { display: flex; gap: 16px; flex-wrap: wrap; }
article { flex: 1 1 220px; border: 2px solid #ccc; padding: 20px; }
```

### 跳过小题

1. （第 1 步）少了 `<meta name="viewport">`，手机上会怎样？
2. （第 2 步）“先写手机”，写在媒体查询外面的是哪一套？
3. （第 3 步）页面在手机上能左右拖动，说明什么？

### 学完能做到

- 不用真手机，先在电脑上看手机宽度的样子。
- 先写窄屏的排法，再用媒体查询给宽屏换一套。
- 查出哪里撑出了屏幕。

### 不讲

给每种手机写一套、容器查询、图片在不同屏幕上换大小、单位的细节。

### 依据

[MDN：响应式设计](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/CSS_layout/Responsive_Design)、[MDN：媒体查询](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/CSS_layout/Media_queries)、[Chrome：设备模式](https://developer.chrome.com/docs/devtools/device-mode)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在浏览器里切到手机宽度，再把 `viewport` 那一行拿掉看看 | 见过拿掉以后字变得很小，说得出这一行管什么，然后加了回来 |
| 2 | 改成先写手机：默认一列，宽 700 以上才排成一行 | 宽度 699 是一列，700 是一行，中间没有两张加一张 |
| 3 | 在 320 宽下查一遍，再用真手机看 | 320 宽时不能左右拖动，目录里的课名点得准；真手机上也看过，没有手机就说明没看 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：浏览器自带手机模式。打开“检查”，点左上角画着手机和电脑的图标，就能选宽度。这里用 Chrome 或 Edge 最省事。
- 必讲：没有 `viewport` 那一行，手机浏览器会假装自己有大约 980 宽，把整页缩小塞进屏幕，字就小了。有了它，页面按屏幕真正的宽度排。
- 提示：① 宽度先选 375。 ② 删掉 `<meta name="viewport" …>`，保存，刷新。 ③ 看完马上加回来，再刷新一次。
- 过关前问：把电脑的窗口拉窄，看不出这个毛病，为什么？
- 参考答案：电脑浏览器不会假装更宽，只有手机，或者手机模式，才会这样缩。

**第 2 步**
- 先讲：上一个主题里，换不换行由卡片自己挤出来。这次由你定：窄的时候一列，够宽了才一行。
- 必讲：先写窄屏那一套，它最简单；再用媒体查询，只写宽屏要改的几句。里面没写到的，照旧。
- 没用过的人，先给他看写法：`@media (min-width: 700px) { h1 { color: green; } }`，意思是宽度到了 700，里面的才管用。试过就删掉。
- 提示：① `.courses` 默认写 `flex-direction: column;`，意思是从上往下排，去掉 `flex-wrap`。 ② 媒体查询里把 `.courses` 改回 `flex-direction: row;`。 ③ `flex: 1` 也搬进媒体查询，外面不写，因为一列的时候它管的是高，不是宽。
- 过关前问：为什么不反过来，先写电脑，再用 `max-width` 改成手机？
- 参考答案：也能做，但手机那套本来最简单，几乎不用写。先写电脑，手机上就要一条条撤掉。

**第 3 步**
- 先讲：320 是很窄的屏幕了，这里没问题，大多数手机就没问题。
- 必讲：能左右拖动，说明有东西比屏幕宽。常见的是写死的宽度、很长的网址，或者大图。
- 提示：① 目录里的课名太小太挤，手指点不准，给 `li a` 加 `display: inline-block;` 和 `padding: 12px 0;`。 ② 拖得动，就用“检查”一块块看，哪一块伸到了右边外面。 ③ 放上过网的，提交、推送，等它发布，再用手机打开；没放的，这一次先用手机模式。
- 过关前问：只在手机模式里看过，能说“手机上没问题”吗？
- 参考答案：不能。它只模拟了宽度和触摸，字体、浏览器和手指点按都要真手机才知道。

### 跳过小题的答案（只给 AI 看）

1. 整页会被缩小，字很小，要放大了才看得清。
2. 手机那一套。宽屏的写在 `min-width` 的媒体查询里。
3. 有东西比屏幕宽。

### 常见错误（只给 AI 看）

- 媒体查询写在普通规矩的前面，被后面的盖掉了。放到文件最后。
- 一列的时候卡片高得出奇：`flex: 1 1 220px` 还留在外面，220 变成了高度。
- 大括号少关一个，后面的全都不管用。
- 手机打开还是旧的：没推送，或者浏览器存着旧页面。

### 讲清楚

1. 你的页面从手机到电脑，变的是什么，不变的是什么？
2. 英文试一句：What does mobile-first mean?

答案要点（只给 AI 看）：

1. 内容和顺序不变，变的是排法：窄的一列，宽的一行。
2. I write the styles for small screens first, then add changes for wider ones.

### 下一个主题

跟着报名页做的，下一个是“变量和基本类型”。接下来几个主题先离开这个页面，用几个小文件学 JavaScript，学会了再回来让页面动起来。按 CSS 清单做的，下一个是“定位和层级”。
