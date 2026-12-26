---
name: 什么时候不需要 useEffect
line: 什么都没点，刷新一下，确认邮件又发了一封。
need: 会用 useEffect，会用 key
time: 约 35 分钟
out: 一个从三个 Effect 减到零个、还不会重复发邮件的组件
where: react-signup
checked: 2026-12-25
---
## 主题 · 什么时候不需要 useEffect

### 开始前问

1. 看到要“某个东西变了，就做另一件事”，你第一个想到的是什么写法？

### 起始代码

这一组共用一个项目 `react-signup`，它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`。然后把 `src/App.jsx` 整个换成下面这样。

```jsx
import { useEffect, useState } from 'react';

const courses = [
  { id: 'c1', name: '陶艺', seats: 10, signed: 7 },
  { id: 'c2', name: '水彩', seats: 8, signed: 5 },
];

function SignUp({ course }) {
  const [left, setLeft] = useState(0);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(localStorage.getItem('sent') === 'yes');

  console.log('算了一次，还剩', left);

  useEffect(() => {
    setLeft(course.seats - course.signed);
  }, [course]);

  useEffect(() => {
    setNote('');
  }, [course]);

  useEffect(() => {
    if (sent) {
      localStorage.setItem('sent', 'yes');
      console.log('发一封确认邮件');
    }
  }, [sent]);

  return (
    <section>
      <h2>{course.name}，还剩 {left} 位</h2>
      <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="备注" />
      <button onClick={() => setSent(true)}>{sent ? '已报名' : '报名'}</button>
    </section>
  );
}

export default function App() {
  const [course, setCourse] = useState(courses[0]);

  return (
    <main>
      {courses.map((item) => (
        <button key={item.id} onClick={() => setCourse(item)}>{item.name}</button>
      ))}
      <SignUp course={course} />
    </main>
  );
}
```

“发一封确认邮件”只是打印一句话，不会真的发。想从头再试，在 Console 里运行 `localStorage.removeItem('sent')`，再刷新。

开发时，组件里的打印每次都会出现两遍，刚打开页面时是这样，点了按钮重新算也是这样。这是正常的：`src/main.jsx` 里的 `StrictMode` 会故意多算一遍，帮你找错。数的时候，连着几句一样的算一次；Chrome 可能把它们并成一行，旁边标个数字。这一页点一下，有时会连着四句，没做错，做到第 3 步就知道为什么了。只有写在点击函数里的打印，点一次才只出现一遍。Effect 也一样，刚打开页面时会多跑一次。

### 跳过小题

1. （第 1 步）能算出来的值，用 Effect 存起来，坏处是什么？
2. （第 2 步）“点了报名就发邮件”，写在哪里？
3. （第 4 步）去服务器取数据，算不算和外面同步？

### 学完能做到

- 看到一个 Effect，先问它在和谁同步。
- 把多余的 Effect 换成直接算、点击函数或 `key`。

### 不讲

取数据怎么写，下一个主题讲；`useSyncExternalStore`。

### 依据

[React：你可能不需要 Effect](https://react.dev/learn/you-might-not-need-an-effect)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 刷新，看 Console 里“还剩”先后是几；把名额改成直接算，再刷新看一次 | 改之前先是 0 再是 3，改之后一开始就是 3（每句都出现两遍，算一次） |
| 2 | 点一次“报名”，再刷新，看邮件那句；把发邮件搬到该去的地方。改好后先清掉 `sent` 再刷新，从头点一次 | 改之后只有点的那一下会打印一句，刷新不再发 |
| 3 | 换课清空备注，不用 Effect 做到 | 换到水彩，备注是空的；代码里没有 `useEffect` 了 |
| 4 | 给下面第 4 步的五件事分类，说出各写在哪里 | 五件都有答案和理由，拿不准的说出拿不准在哪 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先看打印的先后，不急着改。
- 必讲：用 Effect 存，就要先拿旧的值画一遍，再改状态，再画一遍，多跑一趟，还会闪一下错的数。写成 `const left = course.seats - course.signed;`，当场就对。
- 提示：① 0 是从哪来的？ ② 名额靠哪两个数算？ ③ 删掉那个状态和它的 Effect。
- 过关前问：它在和 React 外面的什么东西同步？
- 参考答案：什么都没有。都是自己手里的数据，所以不需要 Effect。

**第 2 步**
- 先讲：先请他试出来，再问为什么刷新会发。刷新时那句会出现两遍，因为开发时 Effect 多跑了一次。
- 必讲：Effect 问的是“现在是不是这个样子”，刷新以后还是“已报名”，它就又跑。发邮件的原因是“这个人点了”，所以写在点击函数里。
- 提示：① 什么时候该发：看到这个页面时，还是点按钮时？ ② 写一个 `signUp()`，三件事放一起：改状态、存下来、发邮件。 ③ 已经报过的，先 `return`。
- 过关前问：真的发邮件，光靠网页拦住重复够吗？
- 参考答案：不够。人可能开两个窗口，也可能网络断了重试。服务器那边也要认得出这是同一次报名。

**第 3 步**
- 先讲：先请他回想上次怎么清空一个组件。
- 必讲：给 `<SignUp key={course.id} … />`。换课就是换一个新的，从头开始，不会先闪一下旧的备注。前面点一下会连着四句，就是因为那个 Effect 画完又改了一次状态，组件多算了一趟；去掉以后，每次都是两句。
- 提示：① “这是另一门课了”怎么告诉 React？ ② 加在 `App` 里。 ③ 最后把没用到的 `useEffect` 引入也删掉。
- 过关前问：换了 `key`，`sent` 为什么还在？
- 参考答案：它开始时会从 `localStorage` 读一次，新的组件也读到了同一份。

**第 4 步**
- 五件事：① 按关键字筛名单。② 页面开着时，听浏览器的断网通知。③ 点“删除”后弹一句“删好了”。④ 组件出现时，把地图放进一个 `div`。⑤ 输入的字变了，去服务器搜。
- 先讲：先自己分，再对。
- 必讲：先问“原因是什么”。能算的，直接算；因为点了，写在点击里；因为这个组件正显示着，要和外面对齐，才用 Effect。
- 提示：① 哪几件碰到了 React 外面的东西？ ② 哪件是因为人点了？ ③ 哪件只是换个样子看同一份数据？
- 过关前问：⑤ 为什么有争议？
- 参考答案：① 直接算。② Effect。③ 点击里。④ Effect。⑤ 可以用 Effect，要防着旧结果盖掉新的；真实项目里多半交给专门取数据的工具。

### 跳过小题的答案（只给 AI 看）

1. 多画一遍，还会先显示旧的。
2. 点击函数里。
3. 算，但要处理好先后和失败。

### 常见错误（只给 AI 看）

- 几个 Effect 接力：改了甲，触发乙，乙又改丙，谁也说不清顺序。
- 状态变了，用 Effect 去通知上面的组件。应该在点击里一起做。
- AI 很爱写 `useEffect`。看到就问一句：它在和谁同步？

### 讲清楚

1. 给同事一句话的判断办法：什么时候才用 Effect？
2. 英文试一句：When should you not use useEffect?

答案要点（只给 AI 看）：

1. 要和 React 外面的东西保持一致，而且原因是“它正显示在页面上”，才用。
2. When I can calculate the value while rendering, or when something should happen because of a click. Effects are for syncing with things outside React.

### 下一个主题

取数据：加载、失败、空和竞争。
