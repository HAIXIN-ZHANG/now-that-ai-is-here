---
name: 颜色对比和不只靠颜色
line: “红色的是满员。”可是他分不出红和绿。
need: 会写 CSS 的颜色
time: 约 25 分钟
out: 一张黑白打印出来也看得懂的课程表
checked: 2026-12-25
---
## 讲解

充电器上有个小灯。红的，正在充。绿的，满了。

爸爸用了两年，说：“它不是一直都是那个颜色吗？”

### 一直是那个颜色

新建一个空文件夹，存成 `charger.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>充电器</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; background: #ffffff; }
  .light { display: inline-block; width: 24px; height: 24px; border-radius: 12px; }
  .busy { background: #c8453b; }
  .done { background: #3b8a4a; }
  small { color: #9aa3ab; }
</style>
<p><span class="light busy"></span> 手机</p>
<p><span class="light done"></span> 耳机</p>
<p><small>充满以后请拔掉插头</small></p>
</html>
```

一眼就看出哪个满了。现在在 `body` 那一行里加上 `filter: grayscale(1);`，刷新，整页变成黑白的。

两个灯，差不多一样灰。

有的人分不清红和绿，男性里更多见，自己也未必知道。黑白的不等于他们看到的样子，可是能帮你想起来：这盏灯只说了一句话，而且只用颜色说。

### 再说一遍，换个说法

颜色不用拿掉，它对很多人都很快。再添一样就行：红灯一闪一闪，绿灯不闪；或者干脆在旁边写上，“正在充”，“满了”。

页面上只靠颜色说话的地方，比想的多：图表里五条线，哪条是哪条；日历上变红的那几天；文章里混在字中间的链接。找它们有个快办法，就是上面这一行黑白，看完记得删掉。

### 那行小字

再看最下面，“充满以后请拔掉插头”。看是看得见，就是得凑近一点。到了太阳底下，就没有了。

字和底色差多少，有个数可以算，叫对比度。一模一样是 1，黑字白底是 21。算法是公开的，写出来不长。存成 `ratio.mjs`，敲 `node ratio.mjs`：

```js
function light(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}
function show(name, a, b) {
  const exact = ratio(a, b);
  console.log(name, exact.toFixed(2), exact >= 4.5 ? '够' : '不够');
}

show('小字：', '#9aa3ab', '#ffffff');
show('深一点：', '#656e76', '#ffffff');
console.log('红灯和绿灯：', ratio('#c8453b', '#3b8a4a').toFixed(2));
```

打印出来：

```text
小字： 2.56 不够
深一点： 5.19 够
红灯和绿灯： 1.13
```

`light` 算一种颜色有多亮。红绿蓝三份加起来，绿的那份最重，因为人眼对绿最敏感。`ratio` 拿亮的除以暗的。

普通大小的字，标准要求[至少 4.5](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)，大字可以松一点，3。小字只有 2.56，差了一大截。深一点的那个够了，看上去仍然是灰的，仍然不抢眼。

最后一行是个意外的收获：红灯和绿灯，亮度几乎一样。难怪一变黑白就分不出来，它们的差别，全在颜色上。

平时不用自己算。在“检查”里选中那行字，点 `color` 前面的小方块，里面就写着。

### 差一点点

算出来 4.47，能不能当 4.5？不能，标准上写明了，不许凑整。再调深一丁点就过了，跟它较什么劲。

有的更气人。`#777777` 的字放在 `#070707` 上，印出来是 4.50，其实只有 4.498。所以上面那段是拿原来的数去比，比完了才取两位给你看。

也别只看平平常常的样子。鼠标移上去变浅的，写在照片上面的，都是同一行字，换了颜色，就要另算一次。真的按不了的按钮，标准不要求它，可人家也想知道，那儿写的是什么。

说到底，那个数算的是最起码。够了 4.5，字太小、太细，还是看不清。走到窗户边上，把屏幕亮度调低，看一眼，也算是一种量法。

## 主题 · 颜色对比和不只靠颜色

### 开始前问

1. 在太阳底下看手机，哪些字最先看不清？

### 起始代码

请对方新建一个文件夹 `a11y-colour`，用 VS Code 打开，在里面新建 `index.html`，原样复制：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程表</title>
    <style>
      body { background: #ffffff; color: #1c2733; font-size: 16px; }
      .time { color: #a9b4be; }
      .dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; }
      .open { background: #4c9a52; }
      .full { background: #c0504d; }
      a { color: #1f5a96; text-decoration: none; }
      button { background: #7fb2e5; color: #ffffff; border: 0; padding: 12px 20px; font-size: 16px; }
      input.wrong { border: 2px solid #c0504d; }
    </style>
  </head>
  <body>
    <h1>课程表</h1>
    <p><span class="dot open"></span> 英语 <span class="time">周日 10:00</span></p>
    <p><span class="dot full"></span> 编程 <span class="time">周六 10:00</span></p>
    <p>报名前请先看一下取消的规矩，写在 <a href="#rules">这一页</a> 的最下面。</p>
    <label for="name">名字</label> <input id="name" class="wrong">
    <button>报名</button>
    <p id="rules">开课前一天可以取消。</p>
  </body>
</html>
```

### 跳过小题

1. （第 1 步）普通大小的字，和底色的对比度至少要多少？
2. （第 2 步）只用红点和绿点表示满没满，哪些人看不懂？
3. （第 3 步）怎么很快查出一页里有没有只靠颜色的地方？

### 学完能做到

- 量出文字和底色的对比度，不够就调。
- 用颜色时，再加一样别的：字、形状或线。

### 不讲

配色的理论、图表怎么选颜色、品牌规范。

### 依据

[W3C：对比度的最低要求](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)、[W3C：不只靠颜色](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 量四处文字的对比度，把不够的调到 4.5 以上 | 四个数字都记下来，改过的两处都到了 4.5 |
| 2 | 找出三处只靠颜色的地方，各加一样别的 | 三处都改了，不看颜色也知道是什么意思 |
| 3 | 把页面变成黑白的，再读一遍 | 哪门满了、哪里能点、哪格填错了，都说得出来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：看不看得清，有一个数可以量：两种颜色的明暗差多少。一样是 1 比 1，黑和白是 21 比 1。
- 必讲：普通大小的字至少 4.5 比 1，大字至少 3 比 1。大字大约是 24px 以上，或者加粗的 18.66px 以上。
- 提示：① 四处是正文、上课时间、链接、按钮上的字。 ② 在“检查”里选中它，点 `color` 前面的小方块，会显示 Contrast ratio。 ③ 不够的，把字调深，或者把按钮的底色调深，每次调一点再看。
- 过关前问：时间写得浅，是想说它“不那么重要”。不靠颜色浅，还能怎么表达？
- 参考答案：字小一点、放在后面、不加粗。不重要，也要看得清。
- 不够的两处：上课时间大约 2.1，按钮上的字大约 2.2。

**第 2 步**
- 先讲：不少人分不清某些颜色，男性里更多，最常见的是红和绿。
- 必讲：颜色可以用，但不能只有它。再加一样：一个字、一个形状，或者一条线。
- 提示：① 两个圆点，除了颜色还有什么不同？直接写“有位”和“已满”最省事。 ② “这一页”三个字夹在一句话里，除了颜色，看得出能点吗？ ③ 输入框的红边框，说清了哪里错吗？下面加一句“名字还没填”，再用 `aria-describedby` 连到这句话。
- 过关前问：把红点换成叉，绿点换成勾，够不够？
- 参考答案：看得见的人够了。图案对读屏软件还是没有名称，写字更稳，图案可以一起留着。

**第 3 步**
- 先讲：不用找人来看，自己就能试。
- 必讲：在“检查”里可以模拟：按 Ctrl 或 Command 加 Shift 加 P，打 `vision`，选 achromatopsia，整页变成黑白。这只是帮你找问题，不等于真的知道别人看到的样子。
- 提示：① 切到黑白，从上往下读一遍。 ② 遮住课名旁边的字，还分得出哪门满了吗？ ③ 看完记得关掉。
- 过关前问：同事说：“点绿色的按钮。”这句话要怎么改？
- 参考答案：说按钮上的字：“点‘报名’。”

### 跳过小题的答案（只给 AI 看）

1. 4.5 比 1。
2. 分不清红绿的人、看黑白打印的人、听读屏的人。
3. 把页面变成黑白，再读一遍。

### 常见错误（只给 AI 看）

- 四舍五入，4.47 当成 4.5。不够就是不够。
- 只查了平时的样子，忘了鼠标移上去、不能点的时候。
- 链接去掉下划线，靠颜色区分，在一段话中间尤其难认。

### 讲清楚

1. 设计师说灰一点更高级，对比度只有 3，你怎么跟他谈？
2. 英文试一句：Why shouldn't you rely on colour alone?

答案要点（只给 AI 看）：

1. 说清谁会看不见，拿出数字；提出别的办法，比如换字号、换位置，一起试一个够 4.5 的。
2. Some people cannot tell certain colours apart, and colour disappears in print or for a screen reader. So I add text, a shape or an underline too.
