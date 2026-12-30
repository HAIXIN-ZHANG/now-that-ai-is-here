---
name: 路由：多个页面
line: 正看着英语课，一刷新，又回到了全部课程。
need: 会用 useState 和 props，会渲染列表
time: 约 40 分钟
out: 每门课都有自己网址的小网站
where: react-signup
checked: 2026-12-25
---
## 讲解

外公的电视，最怕停电。

他看到十八台，戏唱了一半。灯一黑，再亮起来，电视自己开了，在一台，播广告。他得拿起遥控器，从一往上按，按过头，再按回来。

隔壁那台新的，来了电，还是十八台。

### 看到哪儿了，得记在外面

用一个 `useState` 记着现在开着哪一页，点一下换一页，看上去和换台一样。可刷新就是停电，状态从头来，又回到第一页。

浏览器手里有一样东西，刷新以后还在，就是地址栏里的网址。把“现在看哪一页”写在那里，刷新、收藏、发给别人、按返回，就都有了着落。

网址是什么，就显示什么。这张对照表，叫路由（routing）。

### 自己接一台

真实项目里用现成的路由库，练习里装的是 React Router。先不装，用浏览器自带的几样东西接一台小的，看看里面在做什么：

```jsx
import { useEffect, useState } from 'react';

const shows = { '/': '广告', '/8': '新闻', '/18': '戏曲' };

function Channel({ to, onGo, children }) {
  function click(event) {
    event.preventDefault();
    window.history.pushState(null, '', to);
    onGo();
  }
  return <a href={to} onClick={click}>{children}</a>;
}

export default function Television() {
  const [path, setPath] = useState(window.location.pathname);
  const look = () => setPath(window.location.pathname);

  useEffect(() => {
    const back = () => setPath(window.location.pathname);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  return (
    <main>
      <h1>{shows[path] ?? '没有这个台'}</h1>
      <Channel to="/8" onGo={look}>八台</Channel>{' '}
      <Channel to="/18" onGo={look}>十八台</Channel>
    </main>
  );
}
```

存成 `react-signup` 里的 `src/Television.jsx`，`main.jsx` 里的 `./App.jsx` 换成 `./Television.jsx`。点“十八台”，网址后面多了 `/18`，页面变成戏曲。刷新，还是戏曲。按浏览器的返回，回到广告。看完把 `main.jsx` 换回来，网址也改回 `/`。

### 拦住，改网址，再换画面

普通的 `<a>`，点了以后浏览器去要一整张新的网页，旧的整个扔掉，页面上打了一半的字也一起没了。`Channel` 拦了一下：

1. `preventDefault()`，先别去要新网页。
2. `pushState`，只改地址栏，顺便在“返回”的那叠纸上加一张。
3. 告诉 React 网址变了，照着新的画。

按返回，浏览器自己把网址改回去，然后喊一声 `popstate`，我们听见了，再看一眼网址。

它仍旧是一个 `<a>`，`href` 也是真的，没有换成按钮，这是故意的，练习第二步会问为什么。不过上面这台很简陋，按着 Command 或 Ctrl 去点，本该开一个新标签，它也给拦了。现成的库把这些都想到了，这就是用它的理由。

### 台太多了

一门课一个网址，总不能写两百行对照表。路由库让你在路上留一个空位，写成 `/channels/:number`，冒号后面是空位的名字，网址里填了什么，组件就能拿到什么。

拿到手的是地址栏里的字，谁都能改。填一个没有的台，页面也得有话说。

### 谁在接电话

刷新 `/18`，浏览器是真的去要一个叫 `/18` 的东西。可 `src` 里从来没有过这样一个文件。

本机上，有人替你接了这个电话，把页面交了出来。上线以后，换了一个接电话的，它知不知道该交什么？练习最后一步会问你。

## 主题 · 路由：多个页面

### 开始前问

1. 把一门课的网址发给朋友，你希望朋友打开时看到什么？

### 起始代码

这一组接着用 React 那一组的项目 `react-signup`。它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就用 VS Code 打开它接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

先不装别的。先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`，看到新文件了再换。换了以后页面没变，就看 `src/main.jsx` 里引的是不是 `./App.jsx`。看好了，把 `src/App.jsx` 整个换成下面这样：

```jsx
import { useState } from 'react';

const courses = [
  { id: 'c1', name: '英语', day: '周六', left: 3 },
  { id: 'c2', name: '数学', day: '周三', left: 0 },
  { id: 'c3', name: '物理', day: '周日', left: 8 },
];

function CourseList({ onOpen }) {
  return (
    <>
      <h1>全部课程</h1>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            <button onClick={() => onOpen(course.id)}>{course.name}</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function CoursePage({ id, onBack }) {
  const course = courses.find((item) => item.id === id);
  return (
    <>
      <h1>{course.name}</h1>
      <p>{course.day}上课，还剩 {course.left} 位</p>
      <button onClick={onBack}>回到全部课程</button>
    </>
  );
}

export default function App() {
  const [openId, setOpenId] = useState(null);

  return (
    <>
      <header>
        <label>
          随手记：
          <input />
        </label>
      </header>
      <main>
        {openId ? (
          <CoursePage id={openId} onBack={() => setOpenId(null)} />
        ) : (
          <CourseList onOpen={setOpenId} />
        )}
      </main>
    </>
  );
}
```

### 跳过小题

1. （第 1 步）为什么刷新以后，又回到了全部课程？
2. （第 2 步）`<Link>` 和普通的 `<a>`，点了以后有什么不同？
3. （第 3 步）网址是 `/courses/c2`，组件怎么拿到 `c2`？

### 学完能做到

- 让每个页面有自己的网址，刷新、返回、分享都对。
- 处理好写错的网址，不留白页。

### 不讲

由路由来取数据、要登录才能看的页面、Next.js 的路由。

### 依据

[React Router：安装](https://reactrouter.com/start/declarative/installation)、[React Router：路由](https://reactrouter.com/start/declarative/routing)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 点进英语课，看地址栏；再刷新，再试浏览器的返回 | 说得出地址一直没变，所以刷新和返回都不对 |
| 2 | 装上 React Router，给名单和课程页各一个网址；先用 `<a>`，再换成 `<Link>` | 点课名，网址变成 `/courses/c1`；换成 `<Link>`、刷新页面以后，写好随手记再点课名，字不会丢 |
| 3 | 按网址里的 `id` 找到那门课，写错的 `id` 和写错的网址都有话说 | `/courses/c2` 刷新还是数学课；`/courses/c99` 和 `/nope` 各有一句提示 |
| 4 | 把页头搬进共用的外框，加一条导航；说出上线以后刷新可能出什么事 | 三个页面共用一个页头；说得出服务器要怎样配合 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他点，边点边看地址栏。
- 必讲：开着哪门课，只记在 `openId` 这个状态里。刷新后状态从头来，网址里又什么都没写，所以回到开头。
- 提示：① 点进英语课以后，地址变了吗？ ② 刷新时，浏览器手里只有什么？ ③ 把这个地址发给朋友，对方看到什么？
- 过关前问：这里按浏览器的返回，会去哪？
- 参考答案：离开这个网站，或者回到打开它以前的那一页。浏览器不知道你点进过一门课。

**第 2 步**
- 先讲：路由就是一张对照表：什么网址，显示什么组件。
- 必讲：在另一个终端运行 `npm install react-router`，再到 `src/main.jsx` 里用 `<BrowserRouter>` 包住 `<App />`，已经包过的不用再包。`App` 里写 `<Routes>`，每一行 `<Route path="…" element={…} />`。先用 `<a href>` 点一次，整页重新加载，随手记的字没了；`<Link to>` 只换网址和内容，不重新加载。
- 提示：① 都从 `react-router` 引入。 ② 两条：`/` 是名单，`/courses/:id` 是课程页。 ③ `` <Link to={`/courses/${course.id}`}> ``。
- 过关前问：为什么不用 `<button>` 加 `useNavigate` 来换页面？
- 参考答案：链接可以在新窗口打开、复制地址，键盘和读屏软件也认得。`useNavigate` 留给不是人点链接的时候，比如报完名自动去下一页。
- 装之前先敲 `node -v`。写这份时，React Router 8 要 Node 22.22 以上，不够就先从官网装新的 LTS 版，再重开终端。装好后页面还说找不到它，就重新启动 `npm run dev`。网上教程写着 `react-router-dom` 的，是旧的包名，第 8 版起都从 `react-router` 引入。

**第 3 步**
- 先讲：冒号后面的 `id` 是一个空位，网址填什么，它就是什么。
- 必讲：`const { id } = useParams();`。拿到的是用户能随便改的字，所以找不到的情况一定会发生。都不匹配的网址，用 `path="*"` 接住。
- 提示：① 用 `find` 找，先看有没有找到。 ② 找不到时写一句话，再给一个回名单的链接。 ③ `*` 那条放在最后，写“没有这个页面”。
- 过关前问：网址里的 `id` 是数字，比如 `/courses/12`，拿到的是数字吗？
- 参考答案：是文字 `'12'`。和数字比之前，要先换过来。

**第 4 步**
- 先讲：每个页面都写一遍页头，改一处就要改三处。
- 必讲：写一个 `Layout`，里面放页头和 `<Outlet />`，再用一条没有 `path` 的 `<Route element={<Layout />}>` 包住其他几条。`<Outlet />` 就是放当前页面的位置。导航用 `<NavLink>`，在哪一页，哪个就会带上 `active`。
- 提示：① 名单那条改写成 `index`。 ② 指向 `/` 的，只在首页才算在；指向 `/courses` 的，到了 `/courses/c1` 也算在，不想这样就加 `end`。 ③ 上线后，直接打开 `/courses/c2`，服务器上有这个文件吗？
- 过关前问：本机刷新没事，上线后刷新却是 404，为什么？
- 参考答案：打包后只有一个 `index.html`。服务器要设成：找不到文件时，就交出 `index.html`，让 React Router 去认网址。Vite 的开发服务器已经替你这么做了。

### 跳过小题的答案（只给 AI 看）

1. 开着哪门课只在状态里，网址没记，刷新就没了。
2. `<a>` 会重新加载整页，`<Link>` 只换网址和内容。
3. `useParams()`。

### 常见错误（只给 AI 看）

- 忘了包 `<BrowserRouter>`，整页空白，Console 说 `useRoutes()` 只能用在 `<Router>` 里面。
- 把 `<Route>` 写在 `<Routes>` 外面，也是整页空白，Console 会直接说要包上 `<Routes>`。
- 网址变了，还另外存一个 `openId`，两边对不上。

### 讲清楚

1. 给不写代码的人讲：为什么每个页面都该有自己的网址？
2. 英文试一句：What does a router do in a React app?

答案要点（只给 AI 看）：

1. 有网址才能刷新、返回、收藏，发给别人也看到同一页。没有网址，就像书没有页码。
2. It looks at the URL and decides which component to show. Links change the URL without reloading the whole page.

### 下一个主题

把地址栏当状态用。
