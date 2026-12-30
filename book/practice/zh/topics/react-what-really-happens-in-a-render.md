---
name: 渲染到底发生了什么
line: 只少了一个名额，React 动了页面上的几处？
need: 会用 useState，会用 Console
time: 约 30 分钟
out: 一条从点击到页面变化的时间线
where: react-signup
checked: 2026-12-25
---
## 讲解

裤子长了三公分，拿去给裁缝。

他没有重做一条。你穿上，他拿软尺量一遍，用粉笔画条线，和现在的裤脚比一比，咔嚓，剪掉多的。口袋、腰头、拉链，碰都没碰。

页面上变一个数字，React 走的也是这几步。

### 有人提，量一遍，才动剪子

1. **有人提出来**，叫触发。第一次打开页面算一次，后来每次叫 `set某某` 也算。
2. **量一遍**，叫渲染（render）。React 去叫你的组件函数，得到一份“应该是什么样”。
3. **动剪子**，叫提交（commit）。新旧两份一比，只改页面上不同的地方。

容易误会的是第二步。平时说“渲染”，像是在往屏幕上画，React 说的渲染，只是在**算**。这时候页面还一点没动，剪刀还在桌上。

全部剪完，浏览器再把结果画到屏幕上，那是它的事了。

### 比一比，再下手

“量一遍”交出来的就是一份普通的数据，比较起来不难。做一个最小的，存成 `tailor.mjs`，敲 `node tailor.mjs`：

```js
function measure(length) {
  return { 腰头: 78, 口袋: '斜插', 裤长: length };
}

const before = measure(105);
const after = measure(102);

for (const part of Object.keys(after)) {
  if (after[part] === before[part]) continue;
  console.log('剪', part, before[part], '→', after[part]);
}
```

打印出来：

```text
剪 裤长 105 → 102
```

三样都量了，只剪了一样。React 比的是一棵标签树，里面讲究多得多，道理还是这个。

### 在真的页面上看

```jsx
import { useState } from 'react';

export default function Trousers() {
  const [length, setLength] = useState(105);
  console.log('量一遍，裤长', length);

  function cut() {
    setLength(length - 1);
    const shown = document.querySelector('p').textContent;
    console.log('这时候页面上写着', shown);
  }

  return (
    <main>
      <h1>一条裤子</h1>
      <p>裤长 {length}</p>
      <button onClick={cut}>剪一公分</button>
    </main>
  );
}
```

存成 `react-signup` 里的 `src/Trousers.jsx`，`main.jsx` 里的 `./App.jsx` 换成 `./Trousers.jsx`，看完换回来。还没有这个项目，练习开头会建。

点一次，Console 新添三句：

```text
这时候页面上写着 裤长 105
量一遍，裤长 104
量一遍，裤长 104
```

先看第一句。`setLength` 已经叫过了，页面上还是 105。它只是提出来，裁缝得等你把话说完才开始量。

后两句是量。开发时 `StrictMode` 故意多量一回，看两回对不对得上，当成一次就好。

再点开“检查”，盯着 `<p>` 点一下，只有里面那个数字闪了一闪。标题没动，按钮也没动。你要是在标题上选中了几个字，点完还选着。

### 量得勤，不等于剪得勤

看到自己的组件一遍遍地跑，新手会着急，觉得页面在一遍遍地重画。量十次，每次都一样，剪刀一下也不会动。

那谁会跟着一起量？这条裤子只有一个组件，看不出来。练习里有两张卡片，动一张，猜猜另一张。

### 分得清是哪一步的毛病

| 看到的 | 去看哪一步 |
|---|---|
| 点了，连“量一遍”都没打印 | 没有人提。看看 `set某某` 到底叫到了没有。 |
| 量了，页面没变 | 量出来的和上次一样。看看 `return` 里到底有没有用到那个状态。 |
| 点完马上去读页面，读到旧的 | 还没剪。要等画完再做的事，放进 Effect。 |
| 一打开就不停地量，直到报错 | 量的过程里又提了一次。`set某某` 写在了组件里、点击函数外。 |

## 主题 · 渲染到底发生了什么

### 开始前问

1. “重新渲染”这个词，你觉得是整页重画，还是只改一点？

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
import { useState } from 'react';

function CourseCard({ name, left }) {
  console.log('算卡片：', name);
  return (
    <section>
      <h2>{name}</h2>
      <p>还剩 {left} 位</p>
      <input placeholder="备注" />
    </section>
  );
}

export default function App() {
  const [left, setLeft] = useState(3);
  console.log('算 App');

  return (
    <main>
      <button onClick={() => setLeft(left - 1)}>报名英语</button>
      <button onClick={() => setLeft(3)}>改回 3 位</button>
      <CourseCard name="英语" left={left} />
      <CourseCard name="数学" left={5} />
    </main>
  );
}
```

开发时，组件里的打印每次都会出现两遍，刚打开页面时是这样，点了按钮重新算也是这样。这是正常的：`src/main.jsx` 里的 `StrictMode` 会故意多算一遍，帮你找错。数的时候，连着两句一样的算一次；Chrome 可能把它们并成一行，旁边标个 2。只有写在点击函数里的打印，点一次才只出现一遍。

### 跳过小题

1. （第 1 步）点了英语的报名，数学那张卡片会重新算吗？
2. （第 2 步）重新算了，页面上的东西就一定会变吗？
3. （第 3 步）把状态改成和现在一样的值，会怎样？

### 学完能做到

- 说出触发、渲染、提交三件事的先后。
- 分清“组件又算了一遍”和“页面真的改了”。

### 不讲

怎么少算几次，这一组最后一个主题讲。

### 依据

[React：渲染和提交](https://react.dev/learn/render-and-commit)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 清空 Console，猜点一次“报名英语”会打印哪几句、什么顺序，再点 | 猜的写下来了；看到 `App` 和两张卡片都算了；每句出现两遍，算一次 |
| 2 | 在英语课的备注里写几个字，在 Console 里存下标题，再点报名，看它们还在不在 | 备注还在，标题还是原来那一个；说得出页面真正改了哪里 |
| 3 | 名额是 3 时点“改回 3 位”，看打印；最后画出从点击到页面变化的时间线 | 卡片没有重新算；时间线上有触发、渲染、提交三段 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：多数人猜只算英语那张。
- 必讲：谁的状态变了，就从谁开始算，再算它下面的所有组件。`left` 在 `App` 里，所以全都算了。这一步叫渲染（render），就是调用你的函数。
- 提示：① `left` 是谁的状态？ ② 数学那张卡片是谁画出来的？ ③ 它的 props 没变，算了没有？
- 过关前问：把 `left` 放回 `CourseCard` 自己里面，再点，会算谁？
- 参考答案：只算那一张卡片。

**第 2 步**
- 先讲：先写备注，再在 Console 里运行 `const title = document.querySelector('h2')`，点报名，再运行 `title === document.querySelector('h2')`。
- 必讲：算完以后，React 拿新的和上次的比，只改不一样的地方，这叫提交（commit）。这里只改了那一个数字，标题和输入框都没动。
- 提示：① 答案是 `true`，说明什么？ ② 要是整页重画，备注还在吗？ ③ 打开 Elements 面板再点一次，看哪个字变了。输入框那一行也可能闪一下，那是 React 顺手核对它，内容没换。
- 过关前问：那重新算是不是白算了？
- 参考答案：不算就不知道有没有变。算通常很快，改页面才贵。

**第 3 步**
- 先讲：先请他确认现在是 3 位，再点“改回 3 位”。
- 必讲：值和原来一样，React 就不往下算了。有时它会把 `App` 自己再算一次来确认，但不会算下面的卡片，也不改页面。
- 提示：① 看有没有“算卡片”。 ② 触发是谁？点击里的 `setLeft`。 ③ 时间线：点击 → `setLeft` → 算 `App` 和卡片 → 比较 → 改那个数字 → 浏览器画出来。
- 过关前问：刚打开页面的第一次，是谁触发的？
- 参考答案：`main.jsx` 里的 `render(...)`。那次没有旧的可以比，所以全部放上去。

### 跳过小题的答案（只给 AI 看）

1. 会，因为状态在它上面的 `App` 里。
2. 不一定，没有不同就不改。
3. 不会往下算，页面不变。

### 常见错误（只给 AI 看）

- 听到“重新渲染”就觉得慢，急着去优化。
- 以为 props 没变就不会重新算。默认会算。
- 把打印两次当成算错了，那是 `StrictMode`。

### 讲清楚

1. 用餐厅打比方，讲讲触发、渲染、提交。
2. 英文试一句：Does a re-render mean the whole page is redrawn?

答案要点（只给 AI 看）：

1. 客人点单，厨房照单做菜，服务员端上桌。端的时候，只换那盘变了的。
2. No. React calls the components again and compares the result. Then it only changes the parts of the page that are different.

### 下一个主题

受控表单。
