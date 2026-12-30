---
name: 合起来做：换个浏览器，名单还在
line: 在这边报的名，那边打开也少一个位子。
need: 会用 useEffect 取数据，会做提交中、成功和失败的页面，有一个能报名的接口
time: 约 75 分钟
out: 一个问得到真名单的报名页，两个浏览器看到同样的位子
where: react-signup
checked: 2026-12-30
---
## 讲解

食堂有东西两个窗口，后厨是同一个。每个窗口挂一块牌子，今天还有什么，早上去后厨问一遍，写在上面。

十二点二十，东窗口卖掉了最后一份红烧肉，阿姨随手把牌子翻了过去。

你排在西窗口。牌子上还有。

### 牌子不是锅

西窗口的阿姨没骗你。那块牌子写的时候，锅里确实有。

下面这段存成 `canteen.mjs`，用 `node canteen.mjs` 跑一下。锅只有一口，牌子有两块。

```js
let pot = 1;

function openWindow(name) {
  let board = pot;
  return {
    show() {
      console.log(name + '的牌子：' + board);
    },
    order() {
      const answer = pot > 0 ? '盛好了' : '卖完了';
      if (pot > 0) pot -= 1;
      board = pot;
      console.log(name + '：' + answer);
    },
  };
}

const east = openWindow('东窗口');
const west = openWindow('西窗口');
east.order();
east.show();
west.show();
west.order();
west.show();
```

打印出来：

```text
东窗口：盛好了
东窗口的牌子：0
西窗口的牌子：1
西窗口：卖完了
西窗口的牌子：0
```

看第三行。东边已经是 0，西边还写着 1，没有人去改它。等到真的点了菜，喊到后厨，才知道没有了，牌子也才跟着改过来。

浏览器里的“还剩 1 个位子”也是一块牌子。它可以旧一点，这不算坏。坏的是照着牌子就把菜卖了。有没有位子，得后厨说了算，页面只管问，和把听到的话说清楚。

### 喊了一声，没有回音

点菜会听见几种话。“好嘞”，是收到了。“没了”，也是收到了，只是没有。

还有一种，你喊完，后厨没声音。

门关着，没听见？还是听见了，正在盛，只是回你那句被抽油烟机盖住了？这时候写“点菜失败，请重试”，等于替后厨编了一句话。老实一点，就说没有听到回话，不知道记上没有。

那人再喊一遍，会不会盛两份？要看后厨。上次你在名单上写过一条规矩，同一门课、同一个名字只有一行，这时候它就派上用场了。可要是改了名字再点，在名单眼里，那是另一个人。

### 门口的传话人

页面开在一个端口上，接口开在另一个端口上。浏览器眼里，端口不一样，就是两家人，这家的网页不能随便去看那家的回话。

开发的时候有个省事的办法。请给你送网页的 Vite 顺便当传话人：凡是 `/api` 开头的，它转身去问后面的接口，再把话带回来。浏览器从头到尾只跟一家打交道。接口没开，传话人两手空空回来，也会给一个五百多的状态码，所以“没拿到”那一页一定要做。

这个传话人只在开发时上班。以后放到网上，得另外请人站这个位置。

### 两个浏览器，算不算两台电脑

第 1 版说过，手机上报的名，电脑上看不到，两边各存各的。这一版要的正好反过来。

可是你的接口只听自己这台电脑，手机还连不上。就拿第二个浏览器来当另一台电脑。Chrome 不知道 Safari 里存了什么，它们各过各的，能让它们看见同一个数字的，只有后面那份名单。

它没试到的也要说清楚：网断了会怎样，手机上好不好按，陌生人打不打得开，都没试。真要换一台电脑来开，得把它放到网上，那是第 3 版，要另外花钱。

## 主题 · 合起来做：换个浏览器，名单还在

### 开始前问

1. 报名接口在你电脑上吗？开起来，`curl` 问得到三门课吗？
2. 你电脑上有几个浏览器？只有一个，会开无痕窗口吗？
3. 第 1 版的名单存在哪里？换个浏览器打开，看得见吗？

### 起始代码

这次用两个文件夹。接口在 `signup-api`，照上次那样开着，不改它。新写的都在 `react-signup`。

**接口这边。** 开一个终端，进到 `signup-api`，照上次那样把数据库接进来：运行 `source ../signup-db/pg.sh`，走 Docker 那条路的，再把那几个 `PG` 开头的变量设一遍。用 `psql -Atc 'SELECT current_database()'` 看清连的是练习的那个库，然后跑一次 `psql -f desk.sql`（Docker 是 `psql < desk.sql`），名单回到开头，再运行 `node desk.ts`。用 `curl http://127.0.0.1:3000/api/courses` 问一句，看得到三门课和 `left`，就通了，让它一直开着。

没有这个接口的，先去做“合起来做：报名接口”，那边从空文件夹讲起。只想先练页面，就在 `react-signup` 里新建 `desk-lite.mjs`，用 `node desk-lite.mjs` 顶一下。它只记在变量里，一停就忘，所以第 3 步的第四件事做不成：

```js
import { createServer } from 'node:http';

const courses = [
  { id: 1, name: '英语', time: '周日 10:00', seats: 10, signed: [] },
  { id: 2, name: '数学', time: '周六 14:00', seats: 3, signed: ['阿明'] },
  { id: 3, name: '编程', time: '周六 10:00', seats: 2, signed: ['小林', '小周'] },
];

function signUp(text) {
  const { courseId, name } = JSON.parse(text);
  const course = courses.find((item) => item.id === courseId);
  const who = String(name ?? '').trim();
  if (who === '') return [400, { error: '名字还没填' }];
  if (!course) return [404, { error: '没有这门课' }];
  if (course.signed.includes(who)) return [409, { error: who + '已经报过' + course.name + '了' }];
  if (course.signed.length >= course.seats) return [409, { error: course.name + '满了，看看别的课' }];
  course.signed.push(who);
  return [201, { course: course.name, left: course.seats - course.signed.length }];
}

const server = createServer(async (req, res) => {
  let answer = [404, { error: '没有这个地址' }];
  if (req.method === 'GET' && req.url === '/api/courses') {
    answer = [200, courses.map(({ id, name, time, seats, signed }) => ({ id, name, time, left: seats - signed.length }))];
  }
  if (req.method === 'POST' && req.url === '/api/signups') {
    let text = '';
    for await (const part of req) text += part;
    answer = signUp(text);
  }
  res.writeHead(answer[0], { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(answer[1]));
});

server.listen(3000, '127.0.0.1', () => console.log('开了：http://127.0.0.1:3000/api/courses'));
```

**页面这边。** 再开一个终端。电脑上已经有 `react-signup` 的，进到里面接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段：

```bash
mkdir react-signup &&
cd react-signup &&
npm create vite@latest . -- --template react --no-interactive &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

终端说 `File exists`，是这里已经有一个 `react-signup`。后面的命令都没跑，里面的文件没动。用 `ls react-signup` 看有什么：是上次练的，就进去接着用；不是，就换个新名字，把那段里的两处 `react-signup` 都换掉。

都在 `react-signup` 里了，运行 `npm install --save-dev typescript`，装过的再敲一次也没关系。项目最外层还没有 `tsconfig.json` 的，新建一个：

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "target": "esnext",
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "types": ["vite/client"]
  },
  "include": ["src/SignupPage.tsx", "src/desk-api.ts"]
}
```

已经有的，只把 `include` 那一行换成上面这样，这次只查这两个文件。

不动 `src/App.jsx`，新建两个文件。已经有同名的，先看是不是要留的，要留就换个名字。

`src/desk-api.ts`，所有跟接口说话的，都放在这里：

```ts
export type Course = { id: number; name: string; time: string; left: number };

export async function loadCourses(): Promise<Course[]> {
  const response = await fetch('/api/courses');
  if (!response.ok) throw new Error('没拿到课程，状态码 ' + response.status);
  return response.json();
}
```

`src/SignupPage.tsx`，长得已经像个报名页，只是数字是写死的，按钮也没有用：

```tsx
import { useState, type SubmitEvent } from 'react';
import type { Course } from './desk-api.ts';

const courses: Course[] = [
  { id: 1, name: '英语', time: '周日 10:00', left: 99 },
  { id: 2, name: '数学', time: '周六 14:00', left: 99 },
];

export default function SignupPage() {
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState(1);
  const [message, setMessage] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('还没真的交出去');
  }

  return (
    <main>
      <h1>课程报名</h1>
      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            {course.name}，{course.time}，{course.left > 0 ? `还剩 ${course.left} 个位子` : '已满'}
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <label>
          名字 <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label>
          课程{' '}
          <select value={courseId} onChange={(event) => setCourseId(Number(event.target.value))}>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
        </label>
        <button>报名</button>
      </form>
      <p role="status">{message}</p>
    </main>
  );
}
```

把 `src/main.jsx` 里的 `./App.jsx` 改成 `./SignupPage.tsx`，再运行 `npm run dev`，用浏览器打开它给的地址，开发者工具一直开着。做完以后，或者中途想去做别的主题，把那一行改回 `./App.jsx`，别的主题用的还是它。

名字都用编的。

### 跳过小题

1. （第 1 步）页面在 5173，接口在 3000，浏览器为什么拿不到？开发时怎么办？
2. （第 2 步）交出去了，没有收到回话，能说“报名失败”吗？
3. （第 3 步）另一个浏览器上写着还剩 1 个，点了报名，一定报得上吗？

### 学完能做到

- 让页面和接口接上，说得出一次报名经过了哪几站。
- 正在拿、没拿到、满了、报上了、没有回话，各有各的话。
- 说得出两个浏览器为什么看见同一个数字，也说得出这样还没试到什么。

### 不讲

放到网上、登录、页面自己跟着变、样子好不好看。

### 依据

[Vite：server.proxy](https://vite.dev/config/server-options)、[React：useEffect](https://zh-hans.react.dev/reference/react/useEffect)、[MDN：使用 Fetch](https://developer.mozilla.org/zh-CN/docs/Web/API/Fetch_API/Using_Fetch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 请 Vite 传话，页面一打开就去拿课程；正在拿、没拿到，都有话说 | 三门课，位子和 `curl` 说的一样；停掉接口再刷新，看到“没拿到”和“再试一次”；接口开回来，点一下就好 |
| 2 | 让“报名”真的交过去：交的时候按钮不能点；报上了、没报上、没有回话，各说各的；说完再去拿一次课程 | 小林报英语，10 变成 9；再报一次，看到的是接口说的那句“已经报过”；接口停着的时候交，看到“没有收到回话”，开回来再拿一次，名字还在框里 |
| 3 | 开第二个浏览器，照单子试四件事，记下来 | 四件都有结果；刷新以后，两边的数字一样；位子刚没的那次，看到的是“满了” |
| 4 | 跑 `npx tsc`；写一页 `README.md`：要开哪几样、先开哪个、还做不到什么；照着它从头开一次 | `npx tsc` 什么都不说；只看自己写的那页，从全关着到报上一个名 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先不改页面，在浏览器地址栏打开 `npm run dev` 给的地址，后面加上 `/api/courses`，看拿到的是什么。
- 必讲：在 `vite.config.js` 的 `plugins` 后面加一行 `server: { proxy: { '/api': 'http://127.0.0.1:3000' } },`。页面里只写 `/api/courses`，不写端口。接口换过端口的，改这一行。
- 传话以前，那个地址给的是网页本身，状态码还是 200，所以会去把网页当 JSON 拆。先看过这个，再加那一行。
- 提示：① `useEffect` 里叫 `loadCourses()`，放进状态；用一个 `status` 记着是正在拿、好了，还是没拿到。 ② 离开以后才到的回答不要：清理函数里把一个 `ignore` 改成 `true`。 ③ “再试一次”，让 `useEffect` 盯着一个数字，点一下就加 1。
- 过关前问：接口没开，浏览器收到的那个五百多，是谁回的？
- 参考答案：是 Vite。它去问了，没人应，自己回了一个。接口那边什么也不知道。

**第 2 步**
- 先讲：先数一数，点完以后有几种结局。只有成功和失败两种，就少了一种。
- 必讲：接口说得出话的（400、404、409），把它的 `error` 原样给人看，不在页面里再编一套。五百多，或者 `fetch` 自己抛错，才是没有回话：说不知道记上没有，名字不改，再点一次也不会记两回。名字改了再点，就算另一个人，前面那次要是记上了，名单上就有两行。
- 提示：① 在 `desk-api.ts` 里写 `signUp(courseId, name)`，用 `POST`，带上 `Content-Type`。报上了还空的文字，没报上还原因，没有回话就抛错。 ② 交之前 `setSending(true)`，不管哪种结局，最后都改回来。 ③ 不管报没报上，都再去拿一次课程，满了的那门马上就写“已满”。
- 不要在页面上自己减 1。数字只从接口来。
- 过关前问：“已经报过了”，页面自己也能查，为什么还要听接口的？
- 参考答案：页面手里没有名单，也不该有。就算有，也是刚打开时的那份，会旧。

**第 3 步**
- 先讲：两个浏览器各存各的，谁也看不见谁，所以拿第二个来当另一台电脑。只有一个浏览器的，开一个无痕窗口，也是分开的。
- 请他一件件试，把看到的写下来。两边叫甲和乙：
  1. 甲已经报过小林，乙第一次打开，英语还剩几个？
  2. 甲再报一个阿雅，英语。乙不刷新，是几？刷新以后呢？
  3. 把数学报到只剩 1 个，乙刷新，停在“还剩 1 个”。甲把它报走，乙这时候再报。
  4. 停掉接口，再开，不重跑 `desk.sql`。两边刷新，还是刚才的数吗？
- 必讲：第 2 件里，乙那边旧了不算坏，它是上次问到的。要紧的是第 3 件：旧的数字骗不过接口，也没多报进去一个人。
- 提示：① 第一次是 9，第二次不刷新还是 9，刷新是 8。 ② 第 3 件看到“数学满了”，数字也跟着变成“已满”。 ③ 两边不一样，先看两边开的是不是同一个地址。
- 说清楚试到哪里：这是一台电脑上的两个浏览器，不是两台电脑。手机现在打不开它，接口和页面都只听自己这台。要放到网上才行，那是第 3 版，要另外花钱。
- 过关前问：在开发者工具里看这个页面的 `localStorage`，名单在里面吗？那它记在哪儿？
- 参考答案：不在。记在 Postgres 的表里，页面每次都去问。清掉浏览器，名单也不会少。

**第 4 步**
- 先讲：过两个星期再打开，你自己也会忘了先开哪个。这一页先写给那时候的自己。
- 必讲：开的次序是数据库、接口、页面。写清在哪个文件夹、敲哪一句、看到什么算开了。密码不写进去，只写“会问你密码”。
- 提示：① 三个终端里，倒着往上翻，就是要抄的命令。 ② 还做不到的，从这几样里想：别人打不开，两个同名的人分不清，没有取消，位子不会自己变。 ③ 写完把三样都关掉，只看这一页，从头开。
- 过关前问：点一次“报名”，它经过了哪几站？
- 参考答案：页面，Vite 传话，接口查一遍，Postgres 记下来，再原路把话带回来，页面再问一次还剩几个。

### 跳过小题的答案（只给 AI 看）

1. 端口不一样，浏览器当成两家。开发时让 Vite 把 `/api` 转过去。
2. 不能。可能已经记上了，只是回话没到。
3. 不一定，那是上次问到的数，接口说了算。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`vite.config.js`：

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:3000' } },
})
```

`src/desk-api.ts` 里多一个函数：

```ts
// 报上了，还空的文字；没报上，还接口说的原因；没有回话，就抛错。
export async function signUp(courseId: number, name: string): Promise<string> {
  const response = await fetch('/api/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseId, name }),
  });
  if (response.ok) return '';
  if (response.status >= 500) throw new Error('没有回话，状态码 ' + response.status);
  const answer: { error: string } = await response.json();
  return answer.error;
}
```

`src/SignupPage.tsx`：

```tsx
import { useEffect, useState, type SubmitEvent } from 'react';
import { loadCourses, signUp, type Course } from './desk-api.ts';

export default function SignupPage() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [courses, setCourses] = useState<Course[]>([]);
  const [round, setRound] = useState(0);
  const [name, setName] = useState('');
  const [courseId, setCourseId] = useState(1);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let ignore = false;
    loadCourses()
      .then((list) => {
        if (ignore) return;
        setCourses(list);
        setStatus('ready');
      })
      .catch(() => {
        if (!ignore) setStatus('failed');
      });
    return () => {
      ignore = true;
    };
  }, [round]);

  function tryAgain() {
    setStatus('loading');
    setRound(round + 1);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage('');
    try {
      const problem = await signUp(courseId, name);
      if (problem === '') {
        const course = courses.find((item) => item.id === courseId);
        setMessage(`${name.trim()}，报上${course?.name}了`);
        setName('');
      } else {
        setMessage(problem);
      }
    } catch {
      setMessage('没有收到回话，不知道记上没有。等一下再点一次，同一个名字不会记两回。');
    }
    setSending(false);
    setRound(round + 1);
  }

  return (
    <main>
      <h1>课程报名</h1>
      {status === 'loading' && <p>正在拿课程…</p>}
      {status === 'failed' && (
        <p>
          没拿到课程，名单那头可能没开。 <button onClick={tryAgain}>再试一次</button>
        </p>
      )}
      {status === 'ready' && (
        <>
          <ul>
            {courses.map((course) => (
              <li key={course.id}>
                {course.name}，{course.time}，{course.left > 0 ? `还剩 ${course.left} 个位子` : '已满'}
              </li>
            ))}
          </ul>
          <form onSubmit={handleSubmit}>
            <label>
              名字 <input value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>
              课程{' '}
              <select value={courseId} onChange={(event) => setCourseId(Number(event.target.value))}>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </select>
            </label>
            <button disabled={sending}>{sending ? '正在报…' : '报名'}</button>
          </form>
        </>
      )}
      <p role="status">{message}</p>
    </main>
  );
}
```

### 常见错误（只给 AI 看）

- 说 `Unexpected token '<'`：拿到的是网页，不是课程。`vite.config.js` 没改对，或者改了没存。
- 一直是没拿到：接口没开，或者开在别的端口上。先用 `curl` 问接口，再问 Vite 给的地址加 `/api/courses`，看断在哪一段。
- 把地址写成 `http://127.0.0.1:3000/api/courses`，Console 里说被 CORS 拦了。改回 `/api/courses`。
- 页面没变：看 `src/main.jsx` 里引的是不是 `./SignupPage.tsx`。
- 报完以后按钮一直不能点：`setSending(false)` 只写在成功那一路。
- 为了让手机打开，把接口改成听 `0.0.0.0`。这个接口谁来都收，也没有登录，先不要对外开。

### 讲清楚

1. 朋友说：“第 1 版刷新也还在，第 2 版折腾这么多，多了什么？”你怎么说？
2. 英文试一句：What happens when two people have the page open and one of them signs up?

答案要点（只给 AI 看）：

1. 第 1 版记在自己的浏览器里，换一个打开就从头开始。现在只有一份名单，谁来问都是它，满了就是满了。
2. The other page still shows the old number until it asks again. If they try to take a seat that has gone, the API says the course is full, and the page shows that and updates.

### 下一个主题

现在改一行代码，得把刚才那些再点一遍。下一个主题，把它们写成测试。
