---
name: 响应点击和输入
line: 还没点，它自己先报了名。
need: 会写组件，会写函数
time: 约 30 分钟
out: 会听点击、输入和提交的一页，提交时不再刷新
where: react-signup
checked: 2026-12-25
---
## 讲解

电工来装门铃，接好线，说行了。你走到门外按了一下，叮咚。

隔壁那家装得早，线接错了。每次停电以后，电一来，它自己先响一声，把狗吓一跳。门口一个人也没有。

React 里的按钮，也常常接成隔壁那样。

### 交出去的，是“怎么响”

```jsx
export default function House() {
  function ring() {
    console.log('叮咚');
  }

  return <button onClick={ring}>门铃</button>;
}
```

存成 `react-signup` 里的 `src/Bell.jsx`，`main.jsx` 里把 `./App.jsx` 换成 `./Bell.jsx`，打开 Console，点一下，一声“叮咚”，看完换回来。没有项目的先读着，练习开头会建。

`onClick` 后面放的是 `ring`，一个函数，没有括号。这就像把线接到铃上：现在不响，等有人按。

加不加括号，交出去的是两样东西。存成 `bell.mjs`，敲 `node bell.mjs` 就看得出来：

```js
const ring = () => '叮咚';
console.log(typeof ring);
console.log(typeof ring());
```

打印出来：

```text
function
string
```

前一个是铃，后一个是已经响完的那一声。画页面的时候，大括号里写了什么就算什么，不会等人来按。隔壁家的线是怎么接的，到这儿大概猜得到了，练习第一步会让你接一次，再改过来。

### 按的人不一定有手指

`<button>` 这个标签自己就懂很多规矩。用键盘按 Tab 走到它上面，敲回车，敲空格，都算按了，`onClick` 一样会响。

换成 `<div onClick={ring}>`，鼠标点得响，键盘却走不到它跟前。所以能点的东西，先用 `<button>`，要去别的页面，用 `<a>`。样子不好看，用 CSS 改，别换标签。

### 铃响了，还想知道更多

React 叫你的函数时，会顺手递进来一样东西，说说刚才是怎么回事。习惯叫它 `event`：

```jsx
export default function Note() {
  function heard(event) {
    console.log(event.type, event.target.value);
  }

  return <input onChange={heard} onBlur={heard} />;
}
```

打一个 `h`，再打一个 `i`，然后点别处，Console 里是：

```text
change h
change hi
blur hi
```

`event.type` 是哪一种动静，`event.target` 是哪个元素。`change` 每变一个字就来一次，`blur` 是光标离开了。这段存成 `Heard.jsx`，跑法一样。

以前写过原生 JavaScript 的人要改个习惯：那里的 `change`，得等光标离开才来，React 的 `onChange` 不等。

常用的几种，名字都是 `on` 加大写开头：`onClick`、`onChange`、`onSubmit`、`onKeyDown`。

### 门铃可以装在别人家

自己写的组件，也能收函数。名字随你起，习惯上还是 `on` 开头：

```jsx
function Doorbell({ name, onRing }) {
  return <button onClick={onRing}>{name}</button>;
}

export default function House() {
  return (
    <main>
      <Doorbell
        name="前门"
        onRing={() => console.log('去开门')}
      />
      <Doorbell
        name="后门"
        onRing={() => console.log('是送菜的')}
      />
    </main>
  );
}
```

`Doorbell` 只管响，响了以后做什么，由装它的人说了算。同一种铃，装在前门和后门，两样反应。存成 `Doorbell.jsx` 可以试。

浏览器只听真正的标签。`onRing` 是你自己起的，得在里面接到一个 `<button>` 的 `onClick` 上，线才算通了。

### 按了不响，或者不按就响

| 看到的 | 多半是 |
|---|---|
| 页面一打开就响了 | 名字后面多了一对括号。 |
| ``Expected `onClick` listener to be a function`` | 同一个毛病。响完那一声交出来的是一段字，它没法拿来按。 |
| ``Invalid event handler property `onclick` `` | 中间的字母要大写，`onClick`。 |
| 给自己的组件写了 `onClick`，没反应 | 组件里面没有接。去看它有没有把这个 prop 放到真正的按钮上。 |
| 点里面的按钮，外面那一层也有反应 | 点击会往外传。怎么拦，练习里有一步专门说它。 |

## 主题 · 响应点击和输入

### 开始前问

1. 用原来的 JavaScript，怎么让一个按钮点了以后做一件事？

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

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。

```jsx
function signUp(name) {
  console.log('报名：', name);
}

export default function App() {
  return (
    <main>
      <section onClick={() => console.log('打开课程介绍')}>
        <h2>英语</h2>
        <button>报名英语</button>
      </section>
      <form>
        <input name="person" placeholder="名字" />
        <button>提交</button>
      </form>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`onClick={signUp()}` 和 `onClick={signUp}` 差在哪？
2. （第 2 步）怎么知道输入框里现在是什么字？
3. （第 3 步）表单里点了按钮，整页为什么会刷新？

### 学完能做到

- 把函数交给按钮，不提前运行它。
- 拦住表单的刷新，也拦住点击往外传。

### 不讲

让页面跟着变，下一个主题讲；键盘操作和触屏的细节。

### 依据

[React：响应事件](https://react.dev/learn/responding-to-events)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先写成 `onClick={signUp('英语')}`，刷新页面看 Console；再改对 | 说得出为什么没点就打印了；改好后，没点就不打印，点一次打印两句：“报名： 英语”和“打开课程介绍”，第二句留到第 2 步 |
| 2 | 点一次“报名英语”，看还多打印了什么；让它只报名，不打开介绍 | 点按钮只有“报名”那句；点卡片别处，还会“打开课程介绍” |
| 3 | 每打一个字，就打印输入框里现在的字 | 打“小林”，最后一行打印的是“小林” |
| 4 | 点“提交”，看地址栏和页面；再拦住刷新 | 看过页面刷新、地址后面多出 `?person=`；改好后不刷新，打印“提交了” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`onClick` 要的是一个函数，等点了再叫它。
- 必讲：后面加了括号，就是现在马上运行，把结果交给 `onClick`。要带参数，就包一层：`onClick={() => signUp('英语')}`。
- 提示：① 画页面的时候，大括号里的东西会不会算？ ② 怎样把“做这件事”交出去，而不是现在就做？ ③ 加上 `() =>`。
- 过关前问：不带参数的函数，还要包一层吗？
- 参考答案：不用，直接写名字。

**第 2 步**
- 先讲：先点一次，数一数打印了几句。
- 必讲：点击会从里往外传：按钮收到了，外面的 `section` 也会收到。处理函数能拿到一个 `event`，叫 `event.stopPropagation()` 就不再往外传。
- 提示：① 是谁打印了“打开课程介绍”？ ② 在箭头函数里接住 `event`。 ③ 先拦住，再报名。
- 过关前问：整张卡片能点，里面还有按钮，有什么别的麻烦？
- 参考答案：只用键盘的人点不到 `section`。更好的做法是让课名本身是一个链接或按钮。

**第 3 步**
- 先讲：输入框每变一次，都会告诉你。
- 必讲：用 `onChange`，字在 `event.target.value` 里。
- 提示：① `onChange={(event) => …}`。 ② `event.target` 就是这个输入框。 ③ 用拼音打字，中间会打印出字母，是正常的。
- 过关前问：拿到的字，类型是什么？输入的是数字呢？
- 参考答案：都是文字。要算数得先转成数字。

**第 4 步**
- 先讲：表单提交时，浏览器本来就会带着内容重新打开一个网址，这是几十年来的规矩。
- 必讲：监听表单的 `onSubmit`，不是按钮的 `onClick`，这样按回车也管用。里面先写 `event.preventDefault()`。
- 提示：① 写在 `<form>` 上。 ② 先拦住，再打印。 ③ 用回车再试一次。
- 过关前问：表单里有一个“清空”按钮，点了也会提交，为什么？
- 参考答案：表单里的按钮默认就是提交。写上 `type="button"` 就不会了。

### 跳过小题的答案（只给 AI 看）

1. 前一个画页面时就运行了，后一个等点了才运行。
2. `onChange` 里的 `event.target.value`。
3. 提交表单时，浏览器默认会重新打开网址。

### 常见错误（只给 AI 看）

- 写成全小写的 `onclick`。
- 把 `stopPropagation` 和 `preventDefault` 弄混：一个不往外传，一个不做浏览器默认的事。
- 到处加 `stopPropagation`，后来外面真的需要知道点击时，收不到了。

### 讲清楚

1. 朋友说：“我的按钮一打开页面就自己执行了。”你先看哪里？
2. 英文试一句：What's the difference between preventDefault and stopPropagation?

答案要点（只给 AI 看）：

1. 看 `onClick` 的大括号里，函数名后面有没有括号。
2. preventDefault stops what the browser would normally do, like reloading on submit. stopPropagation stops the event from reaching parent elements.

### 下一个主题

useState：组件的记忆。
