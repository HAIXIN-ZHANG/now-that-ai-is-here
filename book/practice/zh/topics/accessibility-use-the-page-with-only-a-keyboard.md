---
name: 只用键盘走一遍
line: 把鼠标收起来，你的页面还能用吗？
need: 会写 HTML、CSS 和点击事件
time: 约 30 分钟
out: 一个不用鼠标也报得上名的页面
checked: 2026-12-25
---
## 讲解

停电了。你扶着墙，往厕所走。

摸到一个门框，是卧室。再往前，又一个，是书房。

平时三步就到的地方，这回要一扇一扇地数过去。

### 一扇一扇地数

不用鼠标的人，在网页上就是这么走的。按一下 Tab，到下一样能用的东西。Shift 加 Tab，往回退一样。走到了，回车或者空格，推门。

新建一个空文件夹，存成 `hall.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>走廊</title>
<style>
  body { margin: 40px; font-family: system-ui, sans-serif; }
  .hall { display: flex; gap: 16px; }
  .hall > * {
    padding: 40px 16px; border: 2px solid #5a4632;
    background: #f1e7da; color: #2e2419; font: inherit;
  }
  .toilet { order: -1; }
</style>
<div class="hall">
  <button>卧室</button>
  <div class="painted">储藏室</div>
  <button>书房</button>
  <button class="toilet">厕所</button>
</div>
<pre>还没开始走</pre>
<script>
  const painted = document.querySelector('.painted');
  painted.onclick = () => alert('进去了');
  document.addEventListener('focusin', (event) => {
    document.querySelector('pre').textContent =
      '摸到：' + event.target.textContent;
  });
</script>
</html>
```

点一下地址栏，把手从鼠标上拿开，一直按 Tab。下面那行字，会说你摸到了哪一扇。（在 Mac 上用 Chrome 试，Safari 平时会跳过一些东西。）

现在摸到的这一样，叫焦点（focus）。浏览器在它外面画了一圈框，等于是黑地里手指头碰到的那一下凉。

### 有一扇门是画上去的

卧室，书房，厕所。少了一扇，储藏室。

用鼠标点它，好好的，弹出一句“进去了”。用手摸过去，是平的。那不是门，是有人在墙上画了一扇，画得很像。

`<div>` 就是墙。给它涂上颜色，加上边框，再加一个点击，看着和旁边的门没有差别，可 Tab 从它上面滑过去，停都不停。

画的人自己不会发现，因为他一直开着灯。

要一扇真的门，最省事的是别自己画。能推的，就用本来就是门的东西，网页上现成的那扇叫 `<button>`。

### 厕所在左边，手却最后才摸到

还有一件怪事。屏幕上，厕所在最左边，头一个。按 Tab，它最后才来。

样式里那句 `order: -1`，把它挪到了最前面，挪的只是看上去的位置。Tab 不看样子，它照着 HTML 里写的先后走，那里厕所排在末尾。

眼睛说往左，手往右去了。走廊里只有四扇，还能忍。一页上有四十样东西，焦点一会儿跳到这儿，一会儿跳到那儿，人就晕了。

所以想让什么先来，就在 HTML 里把它写在前面，样式不要去插队。

### 把那圈框去掉的人

那圈框，有人嫌不好看，在样式里写一句 `outline: none`，就没了。

门都还在，也推得开，只是手指头麻了，摸到什么都没感觉。你按了七下 Tab，不知道自己在哪一扇前面，也就不敢推。

嫌它丑，换一个好看的框，别拿走。

### 停电的不只你一个

有人手抖，鼠标停不住。有人看不见屏幕上的箭头。有人胳膊吊着石膏，下个月就好了。也有人手快，填表的时候，懒得把手从键盘上挪开。

检查起来也不费事，五分钟，从地址栏开始，一路按到底。每按一下，问自己三句：

- 我现在在哪儿，看得出来吗？
- 该到的，都到得了吗？
- 到了，推得开吗？

第三句常常被忘掉。摸到门就走了，没有试过把手。

## 主题 · 只用键盘走一遍

### 开始前问

1. 手受伤、或者触控板坏了的时候，你怎么用电脑？

### 起始代码

请对方新建一个文件夹 `a11y-keyboard`，用 VS Code 打开，在里面新建 `index.html`，原样复制。只告诉他：用鼠标一切正常，用键盘有三处不对。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程报名</title>
    <style>
      :focus { outline: none; }
      .button { display: inline-block; background: #1f5a96; color: white; padding: 12px 20px; cursor: pointer; }
    </style>
  </head>
  <body>
    <h1>课程报名</h1>
    <a href="#rules" tabindex="3">先看规矩</a>
    <p><label for="name">名字</label> <input id="name" tabindex="1"></p>
    <p><label for="phone">分机</label> <input id="phone" tabindex="2"></p>
    <div class="button" id="join">报名</div>
    <p id="message" role="status"></p>
    <h2 id="rules">规矩</h2>
    <p>开课前一天可以取消。</p>
    <script>
      document.querySelector('#join').addEventListener('click', () => {
        document.querySelector('#message').textContent = '报上了';
      });
    </script>
  </body>
</html>
```

### 跳过小题

1. （第 1 步）键盘上，用哪些键走到一个按钮、再按下去？
2. （第 2 步）给 `<div>` 加了点击事件，为什么键盘还是用不了？
3. （第 3 步）为什么不该写 `tabindex="3"`？

### 学完能做到

- 用键盘走完自己的页面，记下卡住的地方。
- 修好最常见的三种：到不了、看不见在哪、顺序乱。

### 不讲

弹窗的焦点（下一个主题）、自己做复杂的组件、快捷键。

### 依据

[W3C：键盘可以操作](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)、[W3C：看得见焦点](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)、[MDN：tabindex](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Global_attributes/tabindex)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 不碰鼠标，从地址栏开始，试着填名字、报名，记下卡在哪 | 三处不对都写下来了，还没开始改 |
| 2 | 让“报名”用键盘按得到 | Tab 走得到，回车和空格都能按，出现“报上了” |
| 3 | 让人看得见自己在哪，顺序和页面上看到的一样 | 从头 Tab 到尾：先看规矩、名字、分机、报名，每一处都看得见框 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：有人手抖，有人看不见鼠标在哪，有人只是更喜欢键盘。Tab 往后走，Shift 加 Tab 往回走，回车打开链接，回车或空格按下按钮。
- 必讲：现在“走到”的那个地方叫焦点（focus）。Mac 上的 Safari 默认不会走到链接，用 Chrome 做这个练习。
- 提示：① 点一下地址栏，再开始按 Tab。 ② 每按一次，问自己：现在在哪？看得出来吗？ ③ 走到最后，有没有哪样东西，一直没走到？
- 过关前问：三处里，哪一处让人完全报不了名？
- 参考答案：报名按钮走不到。另外两处是难用，这一处是用不了。
- 三处是：报名走不到；看不出焦点在哪；先跳进名字框，最后才到链接。

**第 2 步**
- 先讲：`<div>` 只是一个盒子，浏览器不知道它能按。
- 必讲：换成 `<button>`，走得到、回车和空格能按、读屏软件说得出“按钮”，全是自带的。
- 提示：① 哪个标签天生就是按钮？ ② 换标签，`id` 留着，点击的代码一个字都不用改。 ③ 样子变了一点，加 `border: 0; font: inherit;`。
- 过关前问：给 `<div>` 加上 `tabindex="0"`，够不够？
- 参考答案：不够。走得到了，可是回车和空格没反应，读屏软件也不知道它是按钮，都要自己补。

**第 3 步**
- 先讲：`outline: none` 把那圈框去掉了。有人觉得丑，可是用键盘的人就靠它。
- 必讲：不要去掉，嫌丑就换一个更好看、一样清楚的。`:focus-visible` 是浏览器觉得需要时才显示，用鼠标点按钮时通常不出现。顺序跟着 HTML 走，不写大于 0 的 `tabindex`。
- 提示：① 删掉 `:focus { outline: none; }`。 ② 想自己定样子：`:focus-visible { outline: 3px solid #1f5a96; outline-offset: 2px; }`。 ③ 三个 `tabindex` 都删掉，再走一遍。
- 过关前问：以后在中间加一格，用 `tabindex` 排顺序会怎样？
- 参考答案：后面的号都要重排，漏一个就乱。把 HTML 的顺序写对，就不用管。

### 跳过小题的答案（只给 AI 看）

1. Tab 走过去，回车或空格按下去。
2. 焦点到不了它，也没有自带的按键反应。
3. 它会排到所有正常顺序的前面，页面一改就乱。

### 常见错误（只给 AI 看）

- 从页面中间点了一下再按 Tab，以为前面的走不到。
- 所有东西都加上 `tabindex="0"`，一段普通文字也要停一下，走起来很累。
- 只试了 Tab，没试回车和空格。

### 讲清楚

1. 你怎么在五分钟里检查一个页面能不能用键盘？
2. 英文试一句：How do you check that a page works with a keyboard?

答案要点（只给 AI 看）：

1. 从地址栏开始按 Tab：走不走得到、看不看得见、顺序对不对、按不按得下去。
2. I put the mouse away and press Tab through the page. I check that I can reach everything, see where I am, follow a sensible order, and use Enter or Space.

### 下一个主题

焦点该去哪里。
