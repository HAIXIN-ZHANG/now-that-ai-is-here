---
name: 用 props 传数据
line: 三张卡片都写着英语课，怎么让它们各写各的？
need: 会写组件，会用大括号
time: 约 25 分钟
out: 同一个组件显示出三门不同的课
where: react-signup
checked: 2026-12-25
---
## 讲解

餐厅的灯忽然暗下来，几个服务员推着蛋糕唱生日歌。前两句声音很大。到了第三句，“祝你——”，全体含糊了一下，又从“生日快乐”接着唱响了。

没有人告诉他们，寿星叫什么。

歌只有一首，一晚上要唱好几桌。每桌不一样的，就是第三句里的那个名字。

### 歌写一遍，名字现场给

```jsx
function Song({ name, candles }) {
  return (
    <section>
      <p>祝你生日快乐，祝你生日快乐</p>
      <p>祝{name}生日快乐</p>
      <p>蜡烛 {candles} 根</p>
    </section>
  );
}

export default function Dinner() {
  return (
    <main>
      <Song name="阿禾" candles={6} />
      <Song name="外婆" candles={8} />
    </main>
  );
}
```

两张桌子，一首歌，页面上是“祝阿禾生日快乐”和“祝外婆生日快乐”。

跑一跑：在 `react-signup` 的 `src` 里存成 `Song.jsx`，把 `main.jsx` 里的 `./App.jsx` 换成 `./Song.jsx`，试完换回来。还没有项目，先往下读，练习开头会建。

写在标签上的 `name` 和 `candles`，叫 props。看着像 HTML 的属性，名字却是你自己定的，浏览器不认识，也不用认识，它们只交给 `Song`。

### 说到底，是函数的参数

把界面拿掉，剩下的就是一次普通的函数调用。存成 `song.mjs`，敲 `node song.mjs`：

```js
function song({ name, candles }) {
  return `祝${name}生日快乐，蜡烛 ${candles} 根`;
}
console.log(song({ name: '阿禾', candles: 6 }));
console.log(song({ name: '外婆', candles: 8 }));
```

打印出来：

```text
祝阿禾生日快乐，蜡烛 6 根
祝外婆生日快乐，蜡烛 8 根
```

React 把标签上的几样收进一个对象，交给你的函数。圆括号里那对大括号，是把对象当场拆开，要哪样拿哪样。

标签上怎么写，要看给的是什么。一段文字，用引号；数字、真假、数组、对象，都用大括号。混着用会出什么事，练习里有一张算错数的卡片等着你。

### 含糊过去的第三句

把 `Dinner` 里的 `name="阿禾"` 写成 `who="阿禾"`，页面上是“祝生日快乐”。没有红字，也没有警告。

`Song` 等的是 `name`，来的叫 `who`，它就当没收到，照样唱下去，跟餐厅里那几位一模一样。所以界面上哪儿空了一块，先把两边的名字念一遍，一边是标签上写的，一边是圆括号里拆的。

### 东西多了，整份递过去

订位本上有一整条记录，不用一项一项抄到标签上：

```jsx
const table9 = { name: '阿禾', candles: 6 };

export default function Dinner() {
  return <Song {...table9} />;
}
```

三个点把对象摊开，里面有什么，就等于在标签上写了什么。把上面的 `Dinner` 换成这几行就能跑。

它省事，也会把不相干的一起捎过去。订位本上要是还有电话号码，`Song` 也收到了。所以只在两边本来就对得上时才这么写。

能递的也不只是数据。函数也行，“蜡烛吹灭以后做什么”，就可以当成一个 prop 递进去。讲到点击的时候会用上。

### 蛋糕上的名字，不归唱歌的人改

props 只往一个方向走，从用它的人，到它自己。

名字写错了，服务员不会拿勺子在蛋糕上抠一个新的。去跟后厨说，后厨重写一张，再端出来。组件也只看收到的东西，不去改。要改，得是上面那一位换一份新的递下来。

自己动手改会怎么样，练习的最后一步可以试一次，React 有话要说。

### 蛋糕推错了桌

最难找的一种，是该有名字的地方空着，哪儿都不报错。八成是两边的名字没对上，外面写的是一个，里面拆的是另一个，拼写差一个字母也算。

唱出来是 `61` 这样的怪数，本来想加一，说明递进来的是带引号的字，没有用大括号。

每一桌都祝同一个人生日快乐，那是名字写死在组件里了，忘了换成 `{name}`。

还有一句红字会吓人一跳：`Objects are not valid as a React child`。多半是圆括号里少了一对大括号，写成了 `Song(name)`。这时候的 `name` 是装着全部 props 的那个对象，React 不知道该怎么把一整个对象唱出来。

## 主题 · 用 props 传数据

### 开始前问

1. 一个函数每次想得到不同的结果，靠什么？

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
function CourseCard() {
  return (
    <section>
      <h2>英语</h2>
      <p>还剩 3 位</p>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>课程报名</h1>
      <CourseCard />
      <CourseCard />
      <CourseCard />
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）`left="3"` 和 `left={3}` 有什么不同？
2. （第 2 步）没有传 `left`，怎么给它一个默认的？
3. （第 3 步）组件能不能改自己收到的 props？

### 学完能做到

- 给组件传文字、数字和对象。
- 说得出为什么 props 只看不改。

### 不讲

`children`，下一个主题讲；让卡片能点，后面讲。

### 依据

[React：给组件传 props](https://react.dev/learn/passing-props-to-a-component)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让 `CourseCard` 收下 `name` 和 `left`，显示英语 3 位、数学 5 位、物理 1 位 | 三张卡片各不相同，`CourseCard` 只有一份 |
| 2 | 加一行“再来一位候补：几位”，算 `left + 1`；把数学那张写成 `left="3"`，物理不传 `left` | 看到数学显示 31，说得出原因；物理没传，显示默认的 0 |
| 3 | 换一种写法收 `props`，在里面写 `props.left = props.left - 1`，看报错 | 看过 `Cannot assign to read only property`；改成另外算一个新的变量 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：props 就是组件的参数。用的人写在标签上，组件从参数里拿。
- 必讲：写 `<CourseCard name="英语" left={3} />`，收的时候写 `function CourseCard({ name, left })`。这里的大括号是把对象拆开。
- 提示：① 先改函数的参数。 ② 再把写死的字换成大括号。 ③ 最后在三个标签上写各自的值。
- 过关前问：所有的 props 其实装在几个参数里？
- 参考答案：一个对象里。`{ name, left }` 只是当场拆开。

**第 2 步**
- 先讲：先猜数学那行会显示几，再看。
- 必讲：引号里的是文字，`"3" + 1` 是把字接起来，成了 `31`。数字、真假、对象都要用大括号。默认值写在拆开的地方：`left = 0`。
- 提示：① 引号和大括号，哪个是数字？ ② 默认值只在没传的时候用。 ③ 传了 `null` 算不算没传，试一下。
- 过关前问：默认值写 `left = 0`，会不会让人误会？
- 参考答案：可能会，让人以为满了。忘了传，最好早点发现，后面用 TypeScript 可以查出来。

**第 3 步**
- 先讲：先改，看它让不让。
- 必讲：数据从上往下走，谁给的由谁来改。组件自己改了收到的东西，上面那位并不知道，两边就对不上了。
- 提示：① 参数写成 `props`，用 `props.left`。 ② 看报错里的 read only。 ③ 想显示减一以后的数，另起一个名字：`const next = left - 1`。
- 过关前问：点“报名”以后要少一位，这个数该归谁管？
- 参考答案：归会变的那一方，用状态来记，后面讲。props 只负责把它传下来。

### 跳过小题的答案（只给 AI 看）

1. 一个是文字，一个是数字。
2. 拆开参数时写 `left = 0`。
3. 不能，只看不改。

### 常见错误（只给 AI 看）

- 参数写成 `(name, left)`，少了大括号，`name` 变成了整个 props 对象。
- 传的时候叫 `seatsLeft`，收的时候叫 `left`，页面空着也不报错。
- props 是对象时，直接改里面的一项。这样改不会报错，但错得更难找。

### 讲清楚

1. 用函数的参数打比方，讲讲 props 是什么。
2. 英文试一句：Can a component change its own props?

答案要点（只给 AI 看）：

1. 函数写一遍，传不同的参数得到不同的结果。组件写一遍，传不同的 props 得到不同的界面。
2. No, props are read-only. If something needs to change, the parent keeps it in state and passes the new value down.

### 下一个主题

children 和组件组合。
