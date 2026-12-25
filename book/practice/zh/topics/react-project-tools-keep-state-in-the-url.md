---
name: 把地址栏当状态用
line: 筛好了周末的课，看一眼再返回，又得重新筛。
need: 会用 React Router 做两个页面
time: 约 35 分钟
out: 一份刷新、返回、发给朋友都不会变的筛选结果
checked: 2026-12-25
---
## 主题 · 把地址栏当状态用

### 开始前问

1. 在购物网站筛了半天，点进一件再返回，条件全没了，遇到过吗？

### 起始代码

这一组接着用 React 那一组的项目 `react-signup`。它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

`npm run dev` 占着一个终端，在 VS Code 里再开一个。还没装过 React Router 的，先敲 `node -v`，写这份时它要 22.22 以上，够了再运行 `npm install react-router`。

`src/main.jsx` 和 `src/App.jsx` 都要换。里面有自己写的、想留的，先各抄一份：敲 `ls src` 看哪些名字用过了，再挑没用过的，比如 `cp src/main.jsx src/main-1.jsx` 和 `cp src/App.jsx src/App-1.jsx`，看到新文件了再换。

把 `src/main.jsx` 换成：

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
```

再把 `src/App.jsx` 换成：

```jsx
import { useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router';

const courses = [
  { id: 'c1', name: '陶艺入门', day: 'weekend' },
  { id: 'c2', name: '水彩', day: 'weekday' },
  { id: 'c3', name: '摄影', day: 'weekend' },
  { id: 'c4', name: '陶艺拉坯', day: 'weekday' },
];

function CourseList() {
  const [day, setDay] = useState('');
  const [keyword, setKeyword] = useState('');

  const shown = courses.filter(
    (course) => (day === '' || course.day === day) && course.name.includes(keyword),
  );

  function handleSearch(event) {
    event.preventDefault();
    setKeyword(new FormData(event.currentTarget).get('q').trim());
  }

  return (
    <main>
      <h1>全部课程</h1>
      <label>
        哪天上课
        <select value={day} onChange={(event) => setDay(event.target.value)}>
          <option value="">都可以</option>
          <option value="weekend">周末</option>
          <option value="weekday">平时</option>
        </select>
      </label>
      <form onSubmit={handleSearch}>
        <label>
          课名
          <input name="q" defaultValue={keyword} />
        </label>
        <button type="submit">找</button>
      </form>
      <ul>
        {shown.map((course) => (
          <li key={course.id}>
            <Link to={`/courses/${course.id}`}>{course.name}</Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p>没有这样的课</p>}
    </main>
  );
}

function CoursePage() {
  const { id } = useParams();
  const course = courses.find((item) => item.id === id);
  return <h1>{course ? course.name : '没有这门课'}</h1>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CourseList />} />
      <Route path="/courses/:id" element={<CoursePage />} />
    </Routes>
  );
}
```

### 跳过小题

1. （第 1 步）从课程页返回，筛选为什么没了？
2. （第 2 步）网址里问号后面的东西，怎么读、怎么写？
3. （第 4 步）“弹窗开没开”要不要放进网址？

### 学完能做到

- 把筛选条件放进网址，不另外存一份。
- 判断哪些状态该进网址，哪些不该。

### 不讲

很多条件的复杂筛选、分页怎么向服务器要。

### 依据

[React Router：网址里的值](https://reactrouter.com/start/declarative/url-values)、[React Router：useSearchParams](https://reactrouter.com/api/hooks/useSearchParams)、[MDN：URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 选“周末”，搜“陶”，点进陶艺入门，再按返回 | 四门课又都出来了；说得出两个条件去了哪里 |
| 2 | 把“哪天上课”改成从网址读、往网址写 | 改好后刷新页面，选周末，网址变成 `/?day=weekend`；再刷新、点进课再返回，都还在 |
| 3 | 课名也放进网址，两个条件不会互相冲掉 | 网址里同时有 `day` 和 `q`；换成“都可以”，`day` 就从网址里消失 |
| 4 | 手动把网址改成 `/?day=abc`，让页面照常能用；再给五样状态分类 | 当成“都可以”来显示；五样都有答案和理由 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他照着点一遍。
- 必讲：换到课程页，`CourseList` 就被拿掉了，它记着的 `day` 和 `keyword` 也跟着没了。返回时，是一个全新的 `CourseList`。
- 提示：① 两个条件是谁记着的？ ② 点进课程页以后，它还在页面上吗？ ③ 返回时，网址里有没有写着周末？
- 过关前问：把两个状态搬到 `App` 里，能解决吗？
- 参考答案：返回时能，刷新和发给朋友还是不行。

**第 2 步**
- 先讲：网址问号后面可以放一串名字和值，正好拿来记筛选。
- 必讲：`const [params, setParams] = useSearchParams();`。读用 `params.get('day') ?? ''`，写用 `setParams`。网址就是这份状态，原来的 `useState` 要删掉。
- 提示：① 从 `react-router` 引入。 ② 选了以后 `setParams({ day: event.target.value })`。 ③ 按返回，看下拉框有没有跟着变。
- 过关前问：为什么不能留着 `useState`，再用 Effect 和网址同步？
- 参考答案：同一件事记了两份，返回时网址变了，状态没变，就对不上了。

**第 3 步**
- 先讲：先请他照第 2 步写课名，再看“周末”还在不在。
- 必讲：`setParams({ q: '陶' })` 会把整串换掉，`day` 就没了。要先抄一份，再改其中一个：`const next = new URLSearchParams(params);`，有值就 `next.set(…)`，没值就 `next.delete(…)`，最后 `setParams(next)`。
- 提示：① 写一个 `change(name, value)`，两处都用它。 ② 课名在按“找”时才写进网址。 ③ 输入框加 `key={keyword}`，这样按返回时，框里的字也会跟着换。
- 过关前问：要是每打一个字就写一次网址，按返回会怎样？
- 参考答案：要按好多次，一个字一个字地退。真要边打边搜，字先用普通的状态记，网址用 `setParams(next, { replace: true })` 替换，不多留一步。

**第 4 步**
- 五样：① 第几页。② 弹窗开没开。③ 正在填的手机号。④ 按价格还是按时间排。⑤ 从服务器拿来的课程名单。
- 先讲：网址人人都能改，也可能是一年前收藏的，所以读出来先看认不认得。
- 必讲：判断时问三句：刷新后该不该还在？发给朋友，该不该看到一样的？给别人看到要不要紧？
- 提示：① 只认 `weekend` 和 `weekday`，别的都当成空的。 ② 网址会留在浏览记录和服务器的日志里。 ③ 名单能不能从别处再拿到？
- 过关前问：③ 为什么绝对不能放？
- 参考答案：① 放。② 通常不放，除非弹窗本身就是值得分享的内容。③ 不放，个人信息会留在记录和日志里。④ 放。⑤ 不放，网址只写条件，名单照条件去拿。

### 跳过小题的答案（只给 AI 看）

1. 名单组件被拿掉了，它的状态也没了。
2. `useSearchParams()`，用 `get` 读，用 `setParams` 写。
3. 通常不用。

### 常见错误（只给 AI 看）

- `setParams({ q })` 把别的条件冲掉了。
- 留下空的 `?day=&q=`。能用，但不好看，也不好比较。
- 直接相信网址里的值，拿去当数字算，得到 `NaN`。

### 讲清楚

1. 同事把筛选条件存在 `localStorage` 里。和放在网址里比，差在哪？
2. 英文试一句：What kind of state belongs in the URL?

答案要点（只给 AI 看）：

1. `localStorage` 只在这一台电脑上，发给朋友没用，开两个窗口还会互相影响。网址能分享，也能返回。
2. State you'd want to keep after a refresh or share with someone, like filters, sorting and the page number. Never private data.

### 下一个主题

表单校验和错误提示。
