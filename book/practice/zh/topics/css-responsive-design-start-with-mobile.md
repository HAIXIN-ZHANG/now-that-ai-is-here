---
name: 响应式：先写手机
line: 电脑上好好的，朋友用手机打开，要放大了才看得清。
need: 会用 Flexbox 排成一行
time: 约 30 分钟
out: 一张手机和电脑上都好看的课程页
where: course-signup
checked: 2026-12-25
---
## 讲解

快递员打来电话，问从哪扇门进。你把取件说明发给他。过了一会儿，电话又响了。

“麻烦你念一下。”

电脑上明明写着两大行字。你拿手机打开，发现网页很周到，连平时电脑屏幕上左右两大片空地，也一寸不少地带来了。

### 手机以为自己有多宽

另存一份 `gate.html`，用浏览器打开。

```html
<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { margin: 0; padding: 16px; }
  main { display: flex; flex-direction: column; gap: 16px; }
  section { flex: 1; border: 1px solid; padding: 12px; }
  @media (min-width: 560px) {
    main { flex-direction: row; }
  }
</style>
<main>
  <section>取件<br>走东门，按铃。</section>
  <section>退货<br>走西门，找小卖部。</section>
</main>
```

在 Chrome 里打开“检查”，点开发者工具上像手机和平板叠在一起的按钮。选 Responsive，把宽度填成 360，设备类型选 Mobile，刷新。若没看到设备类型，从设备工具栏的菜单里把它显示出来。上面是取件，下面是退货。

先把写着 `viewport` 的整行剪下来，留着，保存文件再刷新。字缩小了，取件和退货竟然并排了。你没动过写排版的那几行，怎么连它们也跟着变了？

手机浏览器遇到一张没交代宽度的老网页，可能会先给它一块挺宽的地方排版，再把排好的整页缩到屏幕里。媒体查询问的正是**排版的时候有多宽**。所以你手里捏着一部小手机，网页却觉得自己有资格用宽屏的排法。

把那行粘回去。`width=device-width` 让布局视口按设备的宽度来，`initial-scale=1` 把起始缩放设为一倍。这里说的宽度用 CSS 像素量，跟手机宣传页上横着有多少个发光的点是两回事。有人还会顺手关掉用户缩放。快递员这会儿正想放大看一眼，给他留着。

### 两块牌子什么时候坐到一起

先不看 `@media` 那一小段。`main` 是弹性容器，`column` 让里面两块牌子从上往下排，中间留 16。就这几句，窄屏已经能用了。

`@media` 里的规矩要等条件满足才参加。这里的 `min-width` 把界线上那个数也算在内。设备工具栏里试试 559 和 560，两块牌子刚好从上下换到左右。宽屏只改了方向，边框、内边距和中间的空全沿用。要是宽屏里又写了一整份，改天东门换了门铃，两边的字号和留白就得各修一回。

为什么挑这个数？在 560 宽的窗口里，两侧各扣 16，中间再扣 16，每块牌子分到 256。把真实地址填进去读一遍。要是“西门”两个字被挤得各站一行，就再晚些并排。挑的是两段话能舒服坐下的地方，换一部新手机也犯不着再写一份。

### 右边多出来的一小截

故意在 `section` 那一行里加上 `width: 400px;`，回到 360 宽。手指往左一推，页面还能挪。选中那块牌子，看“检查”里亮起的范围，顺着右边走，连边框都在屏幕外了。取消刚加的宽度，再推一次。若恢复正常，就找到了这一回的罪魁祸首。

真实页面里可以从最宽的那块往里查。关掉可疑的固定宽度试试，看看有没有一整条断不开的网址，或者一张比盒子还大的图。直接把多出来的部分藏掉，右边的门牌号也可能跟着没了。

最后拿手机点一下页面上的链接。鼠标能精确地点在两个字中间，拇指比较随和，常常连隔壁也一起照顾了。电脑上能试排版，真机上能不能一回点准，得分开记。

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
