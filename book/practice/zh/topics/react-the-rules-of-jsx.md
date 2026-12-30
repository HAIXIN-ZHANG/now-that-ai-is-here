---
name: JSX 的规则
line: 看着就是 HTML，贴进来却一片红。
need: 会写一个 React 组件
time: 约 25 分钟
out: 一段从 HTML 改好、Console 里没有警告的 JSX
where: react-signup
checked: 2026-12-25
---
## 讲解

巷口修鞋的老师傅，听得懂半句话。你把鞋往小板凳上一放，说“后面那个”，他就知道是鞋跟。

地铁站的售票机不行。站名少选一个字，它就停在那一页，等你重来。

浏览器读 HTML，是那位老师傅。JSX 要过的，是售票机。

### 老师傅会替你补上

这段 HTML 缺了两个收尾的标签，存成 `shoes.html` 用浏览器打开，列表照样好好的：

```html
<ul>
  <li>换鞋跟
  <li>配鞋带
</ul>
```

浏览器猜到了你的意思，自己补上了 `</li>`，也不跟你提这件事。

同样几行放进 React，页面根本出不来。不是 React 脾气差，是 JSX 走的不是那条路。

### 它其实是 JavaScript

写下这么一行：

```jsx
const work = <li className="soft">配鞋带</li>;
```

在到浏览器之前，工具先把它翻译了一遍，变成大约这个样子：

```js not-run
const work = jsx('li', {
  className: 'soft',
  children: '配鞋带',
});
```

标签没有了，剩下一次函数调用。标签名是第一样，属性和里面的内容收进了一个对象。

看过这个样子，JSX 那几条规矩就不用死记了，都是从这里长出来的：

- **标签都要关。** 函数的括号总得有另一半。没有内容的，自己关上：`<img />`。
- **属性是对象里的名字。** 几个词连着写，后面的词大写开头，像 `tabIndex`。有几个 HTML 的旧名字，和 JavaScript 自己的词撞了，也得换。
- **属性的值可以是任何东西。** 不一定是一段字。`style` 就偏不要一段字，练习里会碰到它。

### 一次只交一样

`work` 是一个变量，装得下一样东西。`return` 也一样，一次只能交出一个。可有时候，手里就是有两样，谁也不在谁里面。

比如价目表里的一行，要交两个格子。外面随手包一层 `<div>`，页面看着没事，Console 却说表格的行里不许放 `<div>`。这时候用一对空标签：

```jsx
function HeelCells() {
  return (
    <>
      <td>换鞋跟</td>
      <td>25 元</td>
    </>
  );
}

export default function PriceList() {
  return (
    <table>
      <tbody>
        <tr><HeelCells /></tr>
      </tbody>
    </table>
  );
}
```

`<>` 和 `</>` 像一根橡皮筋，把两样东西捆成一样交出来，到了页面上，橡皮筋就不见了，`<tr>` 里正好是两个 `<td>`。它的名字叫 Fragment。

想看它跑，在 `react-signup` 的 `src` 里存成 `Shoes.jsx`，把 `main.jsx` 里的 `./App.jsx` 换成 `./Shoes.jsx`，看完换回来。还没有这个项目，练习开头会带你建。

### 红字指的地方，常常在后面

售票机不会说“你站名选错了”，它只在最后一步告诉你出不了票。翻译 JSX 的工具也这样：一个标签忘了关，它会一直往下读，读到实在读不通了才停，指着的是停下来的那一行。

所以那一行看着没有错，就往上找，找最近一个没关好的。改掉一处就存一次，后面跟着的好几条，常常一起没了。

也不是每条毛病都这么凶。语法不通，整个文件翻译不了，页面盖上一层红字。名字写错只是警告，页面照样出来，话留在 Console 里，还顺便告诉你该写什么：

```text
Invalid DOM property `tabindex`. Did you mean `tabIndex`?
```

页面看着好好的，也往 Console 里瞟一眼。

### 搬 HTML 进来的时候

| HTML 里 | JSX 里 |
|---|---|
| `<img src="heel.png">` | `<img src="heel.png" />` |
| `tabindex`、`colspan`、`readonly` | `tabIndex`、`colSpan`、`readOnly` |
| `onclick="…"` | `onClick={…}`，里面放函数，不是一段字 |
| `<!-- 先不收雨靴 -->` | `{/* 先不收雨靴 */}` |
| `aria-label`、`data-size` | 照旧，横线留着 |

## 主题 · JSX 的规则

### 开始前问

1. 把一段 HTML 贴进 React，遇到过报错吗？记得是哪一句吗？

### 起始代码

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就用 VS Code 打开它接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。里面的 HTML 是从旧网页抄来的，会报错，先别改：

```jsx
export default function App() {
  return (
    <h1>课程报名</h1>
    <form class="signup">
      <label for="name">名字</label>
      <input id="name" type="text" maxlength="20">
      <p style="color: teal; font-weight: bold">还剩 3 位<br>先到先得</p>
    </form>
  );
}
```

### 跳过小题

1. （第 1 步）`return` 里并排放两个标签，为什么不行？
2. （第 2 步）JSX 里的 `style`，等号后面放的是什么？
3. （第 3 步）`class` 和 `for`，在 JSX 里要写成什么？

### 学完能做到

- 把一段 HTML 改成能用的 JSX。
- 看到 JSX 的报错，说得出是哪条规则。

### 不讲

大括号里能写什么，下一个主题讲；CSS 的各种写法。

### 依据

[React：用 JSX 写标签](https://react.dev/learn/writing-markup-with-jsx)、[React：常用的属性](https://react.dev/reference/react-dom/components/common)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照报错改，直到红色的报错消失：先包起来，再把标签关好 | 说得出两条规则；屏幕上不再有红色的报错，但页面是空的 |
| 2 | 看 Console 里说 `style` 的那一句，把它改对 | 页面出来了，字是蓝绿色、加粗的 |
| 3 | 看 Console 里剩下的三条警告，一条条改完 | Console 里没有这几条警告了；点“名字”两个字，光标会跳进输入框 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：JSX 长得像 HTML，其实是 JavaScript 的一种写法，会先翻译成函数调用，所以更严。
- 必讲：一次只能返回一个东西，并排的要包起来，不想多一层 `div` 就用 `<>…</>`。每个标签都要关，`<input>` 写成 `<input />`，`<br>` 写成 `<br />`。
- 提示：① 第一条报错里有 `Adjacent`，是“挨着的”意思。 ② 包好以后会冒出三条报错，第一条 `Unexpected token` 指的那一行没有错。找写着 `closing tag for` 的，先看靠前的那一条，是哪个标签没有关。 ③ 只有开头、没有结尾的标签有两个。
- 过关前问：为什么函数不能一次返回两个标签？
- 参考答案：标签翻译出来是一个值，函数一次只能返回一个值，就像不能写 `return 1 2`。

**第 2 步**
- 先讲：没有红色报错了，页面却是空的，那就去看 Console。
- 必讲：HTML 里的 `style` 是一串字，JSX 里要一个对象：`style={{ color: 'teal', fontWeight: 'bold' }}`。外面的大括号是“这里写 JavaScript”，里面的是对象。
- 提示：① 报错里说要的是 mapping，不是 string。 ② 带横线的名字，改成第二个词大写。 ③ 中间用逗号，不用分号。
- 过关前问：为什么写错一个 `style`，整页都空了？
- 参考答案：画的时候出了错，又没人接住，React 就把整页拿掉了。后面“错误边界”会讲怎么接。

**第 3 步**
- 先讲：警告不拦你，但说明写得不对。React 通常会告诉你该写什么。
- 必讲：`class` 改 `className`，`for` 改 `htmlFor`，因为那两个是 JavaScript 自己的词。多个词的属性用小驼峰：`maxLength`。`aria-` 和 `data-` 开头的照旧，带横线。
- 提示：① 读 `Did you mean` 后面的词。 ② 一条改一处，保存再看。 ③ 点一下“名字”，试试 `htmlFor` 有没有用。
- 过关前问：以后有一大段 HTML 要搬，会一处处手改吗？
- 参考答案：可以用编辑器或转换工具，也可以请 AI 改，但改完要自己看一遍 Console。

### 跳过小题的答案（只给 AI 看）

1. 函数一次只能返回一个值，要包起来。
2. 一个 JavaScript 对象。
3. `className` 和 `htmlFor`。

### 常见错误（只给 AI 看）

- 到处加 `<div>` 来包，页面多出很多没用的层。用 `<>`。
- 写成 `style={color: 'teal'}`，少了一层大括号。
- 只看页面，不看 Console，警告越积越多。

### 讲清楚

1. JSX 比 HTML 严在哪几处？
2. 英文试一句：Why do we write className instead of class in JSX?

答案要点（只给 AI 看）：

1. 只能返回一个最外层，标签都要关，属性名用小驼峰，`style` 要对象。
2. JSX is JavaScript, and class is already a reserved word there. So React uses className.

### 下一个主题

在 JSX 里写 JavaScript。
