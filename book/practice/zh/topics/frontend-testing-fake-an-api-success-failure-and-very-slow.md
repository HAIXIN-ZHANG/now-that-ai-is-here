---
name: 假装接口：成功、失败和很慢
line: 服务器一出错，整页白了。平时谁也没见过。
need: 会用 fetch 和 useEffect，会用 Testing Library 测组件
time: 约 45 分钟
out: 五个测试，把成功、断网、出错、很慢和空名单都走一遍
where: react-signup
checked: 2026-12-26
---
## 讲解

想跟房东商量，房租能不能少一点。不敢直接打电话，先请朋友扮一回房东。

第一遍，朋友说，行啊。第二遍，朋友说，不行。第三遍，他一句话不说，看着你。

第三遍最有用。你发现自己准备的话，全是给“行啊”准备的。

### 请人来扮

页面跟服务器要东西，平时听到的都是“行啊”。对方出错的样子，你可能一次也没见过。总不能为了看一眼，去把真的服务器弄坏。

那就找人扮。存成 `landlord.mjs`，敲 `node landlord.mjs`，后面几段都接着它往下写：

```js
async function askRent() {
  const response = await fetch('http://127.0.0.1/rent');
  const data = await response.json();
  return `房租 ${data.rent} 元`;
}

globalThis.fetch = async () => Response.json({ rent: 900 });
console.log(await askRent());
```

打印出来：

```text
房租 900 元
```

没有服务器，也没有联网。`fetch` 不过是个名字，在全局放着，谁叫它，就找到谁。把它换成你自己写的，`askRent` 毫不知情，还以为真的去问了一趟。

放一个听话的假货在那儿，叫模拟（mock）。Vitest 里写起来短一些，`vi.spyOn(globalThis, 'fetch')`，后面再接一句它该怎么答。道理是一样的。

### 两种“不行”

连不上，和连上了、对方说不行，是两回事。接在后面：

```js continues
globalThis.fetch = async () => {
  throw new TypeError('fetch failed');
};
console.log(await askRent().catch((e) => '没打通：' + e.message));

globalThis.fetch = async () =>
  Response.json({ message: '忙着呢' }, { status: 500 });
console.log(await askRent().catch((e) => '没打通：' + e.message));
```

打印出来：

```text
没打通：fetch failed
房租 undefined 元
```

第一种，`fetch` 自己会抛出错误，`catch` 接得住。第二种，电话通了，对方回了一句“忙着呢”。`fetch` 觉得这也算有人接，高高兴兴把话带了回来，于是房租是 `undefined` 元。

要不要当成失败，得你自己看一眼 `response.ok`。写页面的人多半都忘过这一下，平时看不出来，因为平时都是“行啊”。

### 他不说话的时候

想看页面等人的样子，“正在问……”，又不想真的等。写一个五秒才答的，每跑一次测试就白坐五秒，一天跑两百次。

办法是把“什么时候开口”攥在自己手里：

```js continues
let speak;
globalThis.fetch = () => new Promise((resolve) => { speak = resolve; });

let screen = '正在问……';
const done = askRent().then((text) => { screen = text; });
console.log(screen);

speak(Response.json({ rent: 850 }));
await done;
console.log(screen);
```

打印出来：

```text
正在问……
房租 850 元
```

`new Promise` 交给你一个 `resolve`，叫它一声，才算有了结果。平时这个开关藏在里面，这里把它拿出来，存进 `speak`。于是朋友就坐在对面不说话，你想看多久看多久，看够了，点点头，他才开口。

全程没有真的等过一秒。

### 演完了，把人送走

上面每一段，都是直接把 `fetch` 换掉，没有换回来。只跑这一个文件没关系。几十个测试排着队跑，前一位请来的假房东还坐在沙发上，后一位进门，问什么他都说 850。

于是有一种怪事：单独跑，过；一起跑，不过；换个顺序，又过了。碰到这样的，先看看是谁没走。Vitest 里 `vi.restoreAllMocks()` 能把 `vi.spyOn` 换掉的都放回原样，每个测试完了叫一次。

请人也要请在前头。页面都画出来了，电话已经拨给真的那位了，你才把朋友领进门，晚了。

### 朋友不是房东

三遍都练熟了，你能说的是：他要是这么答，我知道怎么接。

他会不会这么答，不知道。这些台词是你写给朋友的。真的房东可能根本不提“房租”，他管那个叫“租金”。那边把 `rent` 改成了 `price`，你的测试照样全过，朋友还在背着老词。

所以排练归排练，电话总得有人真打一次。哪一通值得真打，是下一个主题的事。

## 主题 · 假装接口：成功、失败和很慢

### 开始前问

1. 你的页面在“服务器出错”时长什么样，亲眼见过吗？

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

再装测试要用的东西。做过这一组前面的主题、`src/test-setup.js` 已经在的，直接跳到下面“最后新建 `src/CourseList.jsx`”那里。没有的，在 `react-signup` 里运行下面这行。看到 `EBADENGINE`，是你的 Node 太旧，先从官网装新的 LTS 版，重开终端再来：

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
```

在 `package.json` 的 `scripts` 里，把 `"test": "vitest",` 加成第一行；已经有了就不用加。加在最后一行，多出来的逗号会让它出错。把 `vite.config.js` 改成这样，里面有自己加过的，只补 `test` 那一段：

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
```

再新建 `src/test-setup.js`：

```js
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());
```

最后新建 `src/CourseList.jsx`。先敲 `ls src`，已经有同名的、想留的，先抄一份成没用过的名字：

```jsx
import { useEffect, useState } from 'react';

export function CourseList() {
  const [status, setStatus] = useState('loading');
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    let ignore = false;
    fetch('/api/courses')
      .then((response) => response.json())
      .then((data) => {
        if (ignore) return;
        setCourses(data);
        setStatus('done');
      })
      .catch(() => {
        if (!ignore) setStatus('failed');
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (status === 'loading') return <p>正在拿课程…</p>;
  if (status === 'failed') return <p role="alert">课程没拿到，请刷新再试。</p>;

  return (
    <ul>
      {courses.map((course) => (
        <li key={course.id}>{course.name}</li>
      ))}
    </ul>
  );
}
```

### 跳过小题

1. （第 1 步）数据要等一会儿才来，用 `getByText` 找得到吗？
2. （第 2 步）断网那条测试通过了，服务器回 503 时页面说什么，它证明了吗？
3. （第 3 步）“正在保存…”只闪一下就没了，测试怎么稳稳地看到它？

### 学完能做到

- 在测试里让接口成功、失败、变慢，由你说了算。
- 说出假接口证明不了什么，剩下的靠什么补。

### 不讲

用 MSW 假装一整套接口、测真的服务器、画面多久出来才算快。

### 依据

[Vitest：假的函数](https://vitest.dev/api/vi)、[Testing Library：会等的查找](https://testing-library.com/docs/dom-testing-library/api-async/)、[MDN：使用 fetch](https://developer.mozilla.org/zh-CN/docs/Web/API/Fetch_API/Using_Fetch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 假装接口成功，给一门英语课；先用 `getByText`，再换 `findByText` | 页面上找得到“英语”；说得出前一种为什么太早 |
| 2 | 假装断网，再假装服务器回 500，修好组件 | 断网那条一开始就过；500 那条先不过，修好后也看得到“没拿到” |
| 3 | 假装很慢：由你决定什么时候给，看“正在拿课程…”来了又走 | 不用真的等；给之前有那句话，给之后没有 |
| 4 | 假装名单是空的，修好组件；再列出假接口证明不了的事 | 空名单时有一句话；列得出至少两件还没证明的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：测试不该去找真的服务器：它会慢，会断，数据也会变。先换一个听你话的。
- 必讲：`vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json([{ id: 'c1', name: '英语' }]));`，意思是：谁叫 `fetch`，就给他这个。要写在 `render` 之前。每个测试完了要放回去，不然会影响下一个：`afterEach(() => vi.restoreAllMocks());`。
- 文件叫 `src/CourseList.test.jsx`，`afterEach`、`expect`、`test`、`vi` 都从 `vitest` 引入，`render` 和 `screen` 从 `@testing-library/react` 引入。
- 提示：① 先写 `screen.getByText('英语')`，看它不过时页面上是什么。 ② `getBy` 只看一眼，`findBy` 会等一会儿，默认最多一秒。 ③ `await screen.findByText('英语')`，测试函数前面加 `async`。
- 过关前问：还该查一查，它问的是哪个地址吗？
- 参考答案：该。`expect(fetch).toHaveBeenCalledWith('/api/courses')`，不然地址写错了，测试也看不出来。

**第 2 步**
- 先讲：失败有两种：没连上，和连上了、对方说不行。
- 必讲：断网时 `fetch` 会失败，进 `catch`。服务器回 500 时，它算是拿到了回应，不会进 `catch`，要自己看 `response.ok`。
- 提示：① 断网：`.mockRejectedValue(new TypeError('Failed to fetch'))`。 ② 出错：`Response.json({ message: '坏了' }, { status: 500 })`。 ③ 组件里拿到 `response` 先看一眼：不 `ok` 就 `throw new Error(…)`，后面的 `catch` 会接住。
- 过关前问：没修之前，500 时页面上是什么？
- 参考答案：一片空白。它把那句错误当成名单去 `map`，整个组件都坏了。

**第 3 步**
- 先讲：想看等的样子，不用真等。把“什么时候给”攥在自己手里。
- 必讲：给 `fetch` 一个还没有结果的 Promise，把它的开关存下来：
  ```js
  let answer;
  vi.spyOn(globalThis, 'fetch').mockReturnValue(
    new Promise((resolve) => { answer = resolve; }),
  );
  ```
  画出来以后先看等的样子，再调用 `answer(Response.json([…]))`，这才算服务器回话了。
- 提示：① 给之前，`getByText('正在拿课程…')` 该找得到。 ② 给之后，先 `await` 等到“英语”。 ③ 再用 `queryByText` 查那句话已经没了。
- 过关前问：为什么不写“等两秒再看”？
- 参考答案：每跑一次都要白等两秒，电脑忙的时候还可能不够，时好时坏。

**第 4 步**
- 先讲：没出错，也没有东西，这也是一种样子。
- 必讲：假接口的回答是你编的。它证明的是“要是服务器这样回，页面就那样做”，不证明服务器真的这样回。
- 提示：① 给一个空的 `[]`，看页面上有什么。 ② 在 `return` 名单之前先看长度，写一句“这周还没有课。”。 ③ 要是服务器把 `name` 改叫 `title`，这些测试会红吗？
- 过关前问：那怎么发现服务器改了名字？
- 参考答案：假的都还会过。要靠一条真的从头走到尾的测试，或者前后端共用一份约定。
- 要假装的接口多了，每个测试都写一遍会很烦，可以去看 MSW，它在网络那一层假装，组件不用改。

### 跳过小题的答案（只给 AI 看）

1. 找不到，那时还在等。用 `findByText`，它会等。
2. 没有。断网会进 `catch`，503 不会，要另写一条。
3. 给它一个由你来开关的 Promise，看过了再放行。

### 常见错误（只给 AI 看）

- 先 `render`，后面才假装，真的 `fetch` 已经跑出去了。
- 一个 `Response` 只能读一次。组件要拿两次的，每次都得给新的：`.mockImplementation(async () => Response.json([…]))`。
- 忘了放回去，这个测试过不过，要看前面跑过谁。

### 讲清楚

1. 用消防演习打比方，讲讲为什么要假装接口坏了。
2. 英文试一句：What does a mocked API test not prove?

答案要点（只给 AI 看）：

1. 不用真着火，也能看清人往哪里走、门开不开。真着火时怎么样，还是有不知道的。
2. It proves how my page reacts to a given response. It doesn't prove the real server sends that response, so I still keep one end-to-end test.

### 下一个主题

用 Playwright 走完一次报名。
