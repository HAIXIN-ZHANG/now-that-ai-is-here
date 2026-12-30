---
name: 焦点该去哪里
line: 弹窗关上了，用键盘的人被扔回了页面最上面。
need: 会用键盘走完一个页面，会写点击事件
time: 约 35 分钟
out: 一个打开、关上都不迷路的弹窗
checked: 2026-12-25
---
## 讲解

看电影看到一半，出去上厕所。

推门回来，里面漆黑。站在过道上，想，哪一排来着？

### 座位没了

用键盘的人，在网页上也占着一个座位。现在停在哪个按钮上，下一下 Tab 就从哪儿接着走。这个位置，叫焦点。

有时候，他还坐着，椅子被搬走了。新建一个空文件夹，存成 `seats.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>座位</title>
<h1>今晚的票</h1>
<p>7 排 5 座 <button>退票</button></p>
<p>7 排 6 座 <button>退票</button></p>
<p>7 排 7 座 <button>退票</button></p>
<pre></pre>
<script>
  for (const button of document.querySelectorAll('button')) {
    button.onclick = () => {
      button.closest('p').remove();
      const now = document.activeElement;
      document.querySelector('pre').textContent =
        '退掉了。现在坐在：' + now.tagName;
    };
  }
</script>
</html>
```

按 Tab，走到 7 排 6 座的“退票”，按回车。票没了，下面写着：

```text
退掉了。现在坐在：BODY
```

`document.activeElement` 是浏览器记着的那个位置。按钮跟着那一行一起没了，他没处可坐，浏览器就说，那你坐在整个页面上吧。等于站在过道里。

再按一下 Tab，会去哪儿？有的浏览器记得他刚才大概在哪儿，有的从最上面重新数。用鼠标的人什么也没察觉，眼睛还看着刚才那个地方。

### 领到一个座位上

页面自己变了，就得有人打个手电，领他过去。领人的话只有一句，`元素.focus()`。

先试试领到标题那儿。在 `button.closest('p').remove();` 下面加一行：

```js not-run
document.querySelector('h1').focus();
```

刷新，再退一张。下面还是写着 `BODY`。

没报错，也没领过去。标题是墙上的字，平时不是座位，坐不下。要在 HTML 里给它加一把：

```html
<h1 tabindex="-1">今晚的票</h1>
```

再试，写的是 `H1` 了。`-1` 的意思是，领位的人可以把他带过来，他自己按 Tab 走，不会停在这儿。标题本来也用不着每次都停一下。

不过，退了中间那张，就把人领到最前面的标题，合适吗？旁边的 7 座还空着呢。领到哪儿最好，要是连旁边的也退了呢？这个留给练习。

### 出去，和回来

更常见的一种，是中间弹出来一个小窗：确定要退吗？

这就像散场前有人来叫你，出去说句话。有两件事要办好：

- **出去的时候，人真的出去。** 小窗开了，焦点要进到小窗里。不然他对着“确定要退吗”按回车，按到的是后面黑地里的什么东西。
- **回来的时候，坐回原来那个座位。** 小窗关了，焦点要回到刚才按的那个按钮，再往下走。

自己从头写，这两件都得自己记着。浏览器自带的 `<dialog>`，用 `showModal()` 打开，这两件它都做，还多送一件：按 Esc 就能关。

只剩一种情况它也没办法。他出去说完话，回来一看，那个座位就是他刚刚退掉的。

### 别老来拍肩膀

知道了 `focus()`，手就容易痒。来了条新消息，领过去看看。搜索结果出来了，领过去看看。

人家正在打字，打到一半，光标没了，剩下的半句话打进了另一个格子。

人自己没动，就别去动他。只是想说一声的，写在页面上，加个 `role="status"`，读屏软件会找个空当念给他听，他还坐在原来的地方。

该领的只有这么几回：他自己打开了什么，关上了什么，或者他坐的那把椅子没了。

## 主题 · 焦点该去哪里

### 开始前问

1. 用键盘走过自己的页面吗？弹窗打开以后，下一次按 Tab 会去哪？

### 起始代码

请对方新建一个文件夹 `a11y-focus`，用 VS Code 打开，在里面新建 `index.html`，原样复制：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>课程报名</title>
    <style>
      .box { position: fixed; inset: 20% 20px auto; background: white; border: 2px solid #1c2733; padding: 20px; }
    </style>
  </head>
  <body>
    <h1>我的报名</h1>
    <ul>
      <li>英语 <button data-name="英语">取消</button></li>
      <li>数学 <button data-name="数学">取消</button></li>
      <li>编程 <button data-name="编程">取消</button></li>
    </ul>
    <p id="message" role="status"></p>
    <a href="#top">回到顶上</a>

    <div class="box" id="ask" hidden>
      <h2 id="question">要取消吗？</h2>
      <button id="yes">取消报名</button>
      <button id="no">先不取消</button>
    </div>

    <script>
      const ask = document.querySelector('#ask');
      let current;
      for (const button of document.querySelectorAll('li button')) {
        button.addEventListener('click', () => {
          current = button;
          document.querySelector('#question').textContent = '要取消' + button.dataset.name + '吗？';
          ask.hidden = false;
        });
      }
      document.querySelector('#no').addEventListener('click', () => {
        ask.hidden = true;
      });
      document.querySelector('#yes').addEventListener('click', () => {
        ask.hidden = true;
        current.closest('li').remove();
        document.querySelector('#message').textContent = current.dataset.name + '取消了';
      });
    </script>
  </body>
</html>
```

### 跳过小题

1. （第 1 步）弹窗打开时，焦点该去哪？
2. （第 2 步）弹窗关上时，焦点该回哪？
3. （第 3 步）被按的那个按钮自己被删掉了，焦点怎么办？

### 学完能做到

- 用 `<dialog>` 做一个键盘能用的弹窗。
- 东西出现、关上、删掉以后，把人放在合理的地方。

### 不讲

自己从头写一个弹窗、单页应用换页时的焦点、复杂的菜单。

### 依据

[MDN：dialog](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/dialog)、[W3C：弹窗的做法](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)、[W3C：焦点顺序](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用键盘打开弹窗，看焦点在哪；再换成 `<dialog>` | 打开以后焦点在弹窗里，走不到后面的页面 |
| 2 | 关上弹窗，看焦点回到哪 | 点“先不取消”、按 Esc，两种关法都回到刚才那个“取消” |
| 3 | 真的取消一门课以后，把焦点放到合理的地方 | 删掉以后再按 Tab，不会从页面最上面重来；三门都删掉也不出错 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：弹窗盖住了页面，可是焦点还在后面。用键盘的人看着弹窗，按的却是底下的东西。
- 必讲：弹窗打开，焦点要进去；没关上之前，走不到后面。浏览器自带的 `<dialog>` 用 `showModal()` 打开，这两件都替你做了，还能按 Esc 关。
- 提示：① 先只用键盘试现在的样子：在英语的“取消”上按回车，再按 Tab，去了哪？ ② 把 `<div class="box" id="ask" hidden>` 换成 `<dialog id="ask" aria-labelledby="question">`，结尾也换，`.box` 的样式不要了。 ③ `ask.hidden = false` 换成 `ask.showModal()`，`ask.hidden = true` 换成 `ask.close()`。
- 过关前问：打开以后，焦点落在“取消报名”上。手快的人连按两下回车，会怎样？
- 参考答案：直接就取消了。可以把“先不取消”放在前面，或者给它加上 `autofocus`，让焦点先落在安全的那个上。

**第 2 步**
- 先讲：关上以后，人该回到刚才的地方，接着往下走。
- 必讲：`<dialog>` 关上时，会把焦点还给打开它之前的那个元素。自己写的弹窗，就要自己记住，再还回去。
- 提示：① 走到数学的“取消”，打开，点“先不取消”，看焦点在哪。 ② 再打开一次，按 Esc。 ③ 在 Console 里敲 `document.activeElement`，就知道现在在谁身上。
- 过关前问：旧的写法用 `hidden` 把弹窗藏起来，焦点会去哪？
- 参考答案：焦点所在的按钮不见了，浏览器只好把它放回整页，下一次 Tab 去哪，说不准，常常要从头来。

**第 3 步**
- 先讲：取消成功以后，那一行没了，“取消”按钮也没了，没有地方可以还。这时要自己决定放在哪。
- 必讲：放在离刚才最近、又说得通的地方。`元素.focus()` 可以把焦点放过去。标题和段落平时不能有焦点，要加 `tabindex="-1"`，意思是代码能放，Tab 走不到。
- 提示：① 删之前，先记住下一行的按钮：`const next = current.closest('li').nextElementSibling;`。 ② 有下一行，就放到它的按钮上，没有就放到标题上：`(next?.querySelector('button') ?? title).focus();`。 ③ `title` 是 `h1`，给它加上 `tabindex="-1"`；焦点要在弹窗关上、删完以后再放。
- 过关前问：为什么不放到“数学取消了”那句话上？
- 参考答案：那句话有 `role="status"`，读屏软件自己会念。焦点放在人下一步要做事的地方更有用。

### 跳过小题的答案（只给 AI 看）

1. 进到弹窗里。
2. 回到打开它的那个按钮。
3. 放到附近说得通的地方，比如下一行的按钮，或者这一块的标题。

### 常见错误（只给 AI 看）

- 用了 `ask.show()`，不是 `showModal()`，后面的页面还走得到，Esc 也关不掉。
- 先放焦点，再关弹窗，关的时候又被还回去了。
- 每次页面一变就抢焦点，人正在打字，光标忽然跑了。

### 讲清楚

1. 弹窗打开、关上、删掉东西，三个时候焦点各去哪？
2. 英文试一句：What should happen to focus when a dialog opens and closes?

答案要点（只给 AI 看）：

1. 打开时进弹窗；关上时回到打开它的按钮；按钮没了，就去附近说得通的地方。
2. Focus should move into the dialog and stay there while it is open. When it closes, focus should go back to the button that opened it.

### 下一个主题

标签、名称和 ARIA 的第一条规矩。
