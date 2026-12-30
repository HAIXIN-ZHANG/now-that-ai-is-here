---
name: 选择器和优先级
line: 明明写了绿色，按钮就是不绿。
need: 写过一张网页，会连上 `style.css`
time: 约 30 分钟
out: 一份不用 !important 也听话的样式
checked: 2026-12-25
---
## 讲解

公司冰箱上贴着三张条子。

“里面的东西，谁饿了谁吃。”

“写了名字的，别动。”

“三号格，老周的饺子，真的别动。”

新来的同事头一天就看懂了，拿了个橘子。没人教过他三张条子打架听谁的，他也不会先去问哪张是后贴的。

### 条子写给谁看

存成 `fridge.html`，先别打开：

```html
<!doctype html>
<meta charset="utf-8">
<style>
  li { color: green; }
  .named { color: black; }
  #shelf-3 .named { color: red; }
  li { color: blue; }
</style>
<ul id="shelf-2">
  <li>橘子</li>
  <li class="named">阿雅的酸奶</li>
</ul>
<ul id="shelf-3">
  <li class="named">老周的饺子</li>
</ul>
```

花括号前面那一截叫选择器，说的是这条规矩管谁。`li` 管所有的列表项。前面有点的，管类名叫这个的。前面有井号的，管 `id` 是这个的，一张页面上只该有一个。

几个凑在一起，中间有没有空格，意思差很多：

| 写法 | 管的是谁 |
|---|---|
| `#shelf-3 .named` | 三号格里面，写了名字的。空格就是“里面的”，隔几层都算。 |
| `#shelf-3 > .named` | 同上，只管紧挨着的那一层。 |
| `li.named` | 又是 `li`，又写了名字的。没有空格，说的是同一样东西。 |
| `.named, .open` | 两种都管，逗号是“还有”。 |

现在猜一猜，三样东西各是什么颜色，再打开看。

### 先比谁说得细

橘子是蓝的，酸奶是黑的，饺子是红的。

饺子最说明问题。四条规矩全都管得到它，浏览器只听一条。它给每个选择器数三个数：几个 `id`，几个类，几个标签。

| 选择器 | `id` | 类 | 标签 |
|---|---|---|---|
| `li` | 0 | 0 | 1 |
| `.named` | 0 | 1 | 0 |
| `#shelf-3 .named` | 1 | 1 | 0 |

从左往右比，头一个数大的就赢了，后面不用看。这叫优先级（specificity）。它不进位，写上四个标签，`html body ul li`，照样输给一个 `.named`。

三个数全一样，才轮到先后，听后写的。两条 `li` 就是这么分出来的，所以橘子是蓝的，不是绿的。最后那条 `li` 写在最底下，也只赢得了另一条 `li`。

### 贴在格子上的，不算贴在橘子上

再加一条：

```css
#shelf-2 { color: orange; }
```

有 `id`，够厉害了吧。橘子还是蓝的。

因为这一条管的是二号格，不是橘子。字的颜色会从外面往里传，叫继承，可继承来的，只在自己身上一条规矩也没有的时候才算数。把两条 `li` 都删掉，橘子才变成橙色。酸奶还是黑的，它身上贴着 `.named`。

### 越吵越大声

哪天想把饺子改成灰的，写一条 `.named { color: gray; }`，不管用。这时候手边有两个更响的喇叭，都不太好使。

直接写在标签上的 `style="color: gray"`，比上面所有的选择器都大。`!important` 又比它大。用过一次，下回想改的人，只好也写 `!important`。冰箱门上最后全是大红字，谁也不看了。

反过来，把前面那条说轻一点。三号格那条用了 `id`，其实没必要，换成类：

```css
.shelf .named { color: red; }
```

HTML 里把 `id="shelf-3"` 换成 `class="shelf"`，颜色一个没变，这条的三个数从 1、1、0 降到了 0、2、0。以后要改，再写一条两个类的，放在后面就行，不用喊。

### 写了，没反应

右键点那样东西，选“检查”，看 Styles 那一栏。管得到它的规矩全在那里，赢的在上面。

- **你那条被划掉了：** 选中了，输了。往上看，压着它的是谁，是说得更细，还是写在后面。
- **根本找不到你那条：** 没选中。类名差一个字母，该有空格的地方没有，或者忘了存盘。
- **那条在，前面有个小警告：** 属性名或者值写错了，比如 `colour`。浏览器读不懂，当没看见，酸奶就跟橘子一起变蓝了。

## 主题 · 选择器和优先级

### 开始前问

1. 遇到过写了样式却不生效吗？最后怎么解决的？

### 起始代码

请对方新建一个文件夹 `css-rules`，用 VS Code 打开，照下面建好两个文件：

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
    <main id="courses">
      <article class="course">
        <h2>英语</h2>
        <p class="note">还剩 10 个位子</p>
        <button>报名</button>
      </article>
      <article class="course full">
        <h2>编程</h2>
        <p class="note">已满</p>
        <button>报名</button>
      </article>
    </main>
    <p class="note">练习用的页面，不是真的课</p>
  </body>
</html>
```

`style.css`：

```css
#courses .course .note { color: gray; }
button { color: white; background: green; }
.full .note { color: red; }
button { background: navy; }
```

### 跳过小题

1. （第 1 步）`.course p` 和 `.course > p` 差在哪？
2. （第 2 步）两条规矩一样具体，听谁的？
3. （第 3 步）为什么尽量不用 `!important`？

### 学完能做到

- 用标签、类和“里面的”选出要管的东西。
- 样式不生效时，看得出是被谁盖掉的。

### 不讲

`@layer`、`:has()`、预处理器、命名规范。

### 依据

[MDN：选择器](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Basic_selectors)、[MDN：处理冲突](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core/Styling_basics/Handling_conflicts)、[MDN：优先级](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Guides/Cascade/Specificity)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新写三条规矩：只管课名；只管课里面的说明；只管满员那门课的按钮 | 三条各只改到该改的；最下面那句说明没有跟着变 |
| 2 | 先猜按钮是什么底色、“已满”是什么颜色，再用“检查”看是谁赢了 | 指得出赢的那条和被划掉的那条，说得出为什么 |
| 3 | 让“已满”变成红色，不用 `!important`，也不加 `id` | “已满”是红的，“还剩 10 个位子”还是灰的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：选择器说的是“管谁”。`p` 管所有的段落，`.note` 管所有类名是 `note` 的，中间空一格是“里面的”。
- 必讲：类名前面有一个点，`id` 前面是井号。能用类就用类，因为一个页面里 `id` 只能有一个，换个地方就用不上了。
- 提示：① 课名：`.course h2`。 ② 课里面的说明，和最下面那句都叫 `note`，怎么只选里面的？ ③ 满员那门的按钮：`.full button`。每条先随便写一个样式，比如 `font-weight: bold;`。
- 过关前问：只写 `button`，和写 `.full button`，以后再加一门课，哪个更不容易误伤？
- 参考答案：后一个。它只管满员的课。

**第 2 步**
- 先讲：几条规矩管同一样东西，浏览器不会把它们混在一起，只听一条的。
- 必讲：先比谁更具体：有 `id` 的大过有类的，有类的大过只写标签的。一样具体，才听写在后面的。
- 提示：① 两条都是 `button`，一样具体，看先后。 ② `.full .note` 有两个类。上面那条有一个 `id` 加两个类。 ③ 在“检查”的 Styles 里，被盖掉的会划一条线。
- 过关前问：把 `.full .note` 挪到文件最后，“已满”会变红吗？
- 参考答案：不会。先比具体，不是先比先后。
- 答案：按钮是 `navy`，“已满”是灰的。

**第 3 步**
- 先讲：有两条路：把红的加重，或者把灰的写轻。
- 必讲：越加越重，后面的人就得更重，最后没人敢改。先想能不能把前面那条写轻。`!important` 会盖过普通的规矩，用了一次，下次也只能用它。
- 提示：① 灰色那条为什么要写 `#courses`？去掉它，页面会变吗？ ② 改成 `.course .note` 以后，和 `.full .note` 一样具体了。 ③ 一样具体，就看谁在后面。
- 过关前问：什么时候可以用 `!important`？
- 参考答案：要盖过自己改不了的样式，比如别人的组件，而且试过别的办法。用了就写一句注释说明为什么。

### 跳过小题的答案（只给 AI 看）

1. 前一个管里面所有的 `p`，后一个只管直接下一层的。
2. 写在后面的。
3. 它盖过普通的规矩，以后想改，也只能用它，越改越乱。

### 常见错误（只给 AI 看）

- `.course.full` 和 `.course .full` 差一个空格，意思不一样：前一个是同时有两个类，后一个是在里面。
- 类名打错了，浏览器不会报错，只是什么都不发生。
- 在 Styles 里试好了，忘了抄回文件，一刷新就没了。

### 讲清楚

1. 样式不生效，你按什么顺序查？
2. 英文试一句：What is CSS specificity?

答案要点（只给 AI 看）：

1. 选中了没有；有没有被划掉；是谁盖的，是更具体，还是写在后面。
2. It is how the browser decides which rule wins. IDs beat classes, classes beat tags, and if two rules are equal the later one wins.

### 下一个主题

盒模型。
