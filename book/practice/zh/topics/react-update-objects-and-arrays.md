---
name: 更新对象和数组
line: 名字改了，页面不理你。
need: 会用 useState，会用数组的 map 和 filter
time: 约 35 分钟
out: 五个按钮都管用、不改动旧数据的一页
where: react-signup
checked: 2026-12-25
---
## 主题 · 更新对象和数组

### 开始前问

1. `const a = { n: 1 }; const b = a; b.n = 2;`，`a.n` 现在是几？为什么？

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
import { useState } from 'react';

export default function App() {
  const [person, setPerson] = useState({
    name: '小林',
    contact: { city: '珀斯', phone: '0400 000 000' },
  });
  const [courses, setCourses] = useState([
    { id: 'c1', name: '陶艺', left: 3 },
    { id: 'c2', name: '水彩', left: 1 },
  ]);

  function rename() {
    person.name = '小周';
    setPerson(person);
  }

  function move() {}
  function addCourse() {}
  function removeCourse(id) {}
  function signUp(id) {}

  return (
    <main>
      <p>{person.name}，{person.contact.city}，{person.contact.phone}</p>
      <button onClick={rename}>改名叫小周</button>
      <button onClick={move}>搬到墨尔本</button>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            {course.name}，还剩 {course.left} 位
            <button onClick={() => signUp(course.id)}>报名</button>
            <button onClick={() => removeCourse(course.id)}>删掉</button>
          </li>
        ))}
      </ul>
      <button onClick={addCourse}>加一门摄影</button>
    </main>
  );
}
```

### 跳过小题

1. （第 1 步）直接改对象里的一项，再 `setPerson(person)`，为什么没反应？
2. （第 2 步）只想改 `contact` 里的城市，要抄几层？
3. （第 3 步）加、删、改一项，各用什么写法？

### 学完能做到

- 改对象和数组时，总是交出一份新的。
- 改很里面的一项，也不碰旧数据。

### 不讲

Immer 这类帮忙的工具，很深的数据怎么重新整理。

### 依据

[React：更新对象](https://react.dev/learn/updating-objects-in-state)、[React：更新数组](https://react.dev/learn/updating-arrays-in-state)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点“改名叫小周”，看页面；找出原因，改好；刷新页面，再点一次 | 说得出 React 为什么没理；改好后先刷新页面，看到“小林”，再点一次，变成“小周” |
| 2 | 写好 `move`：城市变成墨尔本，电话还在 | 显示“小周，墨尔本，0400 000 000”，一样没丢 |
| 3 | 写好加一门、删掉、报名三个函数 | 加了摄影 5 位；水彩报名后是 0 位，陶艺不变；删掉陶艺后只剩另外两门 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先点，再到 Console 里想一想：名字真的没改吗？
- 必讲：改了，但交回去的还是同一个对象。React 比的是“是不是同一个”，一样就不重新画。所以要造一个新的：`setPerson({ ...person, name: '小周' })`。
- 提示：① `setPerson` 收到的，和原来的是不是同一个？ ② `...person` 是把里面的东西都抄过来。 ③ 要改的那一项写在后面，后写的算数。
- 过关前问：把 `name` 写在 `...person` 的前面，会怎样？
- 参考答案：又被旧的名字盖掉，等于没改。

**第 2 步**
- 先讲：先请他照第 1 步的样子写一次，看丢了什么。
- 必讲：`...` 只抄最外面一层，里面的 `contact` 还是同一个。改里面，就两层都抄：`contact: { ...person.contact, city: '墨尔本' }`。
- 提示：① 要是写成 `contact: { city: '墨尔本' }`，电话去哪了？ ② 外面一层抄 `person`。 ③ 里面一层抄 `person.contact`。
- 过关前问：要抄四五层时，说明什么？
- 参考答案：数据套得太深了，可以考虑拆平，比如把城市直接放在最外面。

**第 3 步**
- 先讲：不许用会改动原数组的办法，比如 `push`、`splice`、`sort`。
- 必讲：加用 `[...courses, 新的]`，删用 `filter` 留下别的，改用 `map`：是它就换一份新的，不是就原样返回。
- 提示：① 摄影的 `id` 用 `'c3'`。 ② 删掉的条件是“留下 `id` 不一样的”。 ③ 报名：`course.id === id ? { ...course, left: course.left - 1 } : course`。
- 过关前问：“加一门摄影”点两次，Console 会说什么？
- 参考答案：两个 `c3`，`key` 重复了。真的加课时，每门要有自己的编号。

### 跳过小题的答案（只给 AI 看）

1. 还是同一个对象，React 以为没变。
2. 两层：`person` 和 `contact`。
3. 加用 `...`，删用 `filter`，改用 `map`。

### 常见错误（只给 AI 看）

- `const copy = person;` 当成抄了一份。它只是多了一个名字。
- `courses.push(...)` 以后再 `setCourses(courses)`。
- `[...courses]` 以后直接改 `copy[0].left`。外面是新的，里面那门课还是旧的那个。

### 讲清楚

1. 为什么不能直接改，非要造一份新的？
2. 英文试一句：How do you update one item in an array in state?

答案要点（只给 AI 看）：

1. React 靠“是不是同一个”来判断变了没有。旧的留着不动，也方便比较和撤销。
2. I use map to make a new array. For the matching item I return a copy with the change, and I return the others as they are.

### 下一个主题

渲染到底发生了什么。
