---
name: 三块看板，三个数：先提上去，再说要不要 Redux
line: 上面三台，左边两台，右边四台。店里到底有几台？
need: 会写 React 组件、useState 和 props，会开 Git 分支、提交
time: 约 60 分钟
out: 两种都对的写法，一份 Redux Toolkit 的 store 和测试，和一句说得出口的取舍
where: repair-shop
checked: 2026-12-30
---
## 讲解

“家里还有几个鸡蛋？”

爸爸说六个，早上他看过。妈妈说四个，她中午炒了两个。你说三个，你刚煎了一个，没跟谁说。

三个人都没有乱讲，每个人说的都是自己最后看见的那个数。

### 一块白板

冰箱门上挂块白板，写着有几个。谁拿了，谁去改。要知道，都去看白板，不问人。

三个人就再也不会吵了，不是谁记性变好了，是只剩下一个地方可以记。

组件也一样。三块地方各用 `useState` 存一份名单，开头都一样，谁动了自己那份，别人不知道。把名单往上提一层，放在它们共同的父组件里，往下传，数就只有一个了。多半到这里就够了。

### 写发生了什么，别只写结果

家里人多起来，光写个数字又不够用。早上还是六，晚上变成二，中间怎么了？

那就换个写法，每次写一句发生了什么，数字由这些话算出来：

```js
const next = (eggs, what) => {
  if (what.type === '买了') return eggs + what.n;
  if (what.type === '吃了') return eggs - what.n;
  return eggs;
};

const today = [{ type: '吃了', n: 2 }, { type: '买了', n: 10 }, { type: '吃了', n: 1 }];
console.log(today.reduce(next, 6));
```

打印出来：

```text
13
```

这就是 Redux 的全部意思。那句话叫 **action**，算下一个数的函数叫 **reducer**，白板叫 **store**。Redux Toolkit 是官方推荐的写法，把以前要写四五个文件的东西收到一处。

好处在人多的时候才看得出来：哪块地方都能直接看白板，不用一层一层往下传；数不对了，翻一翻今天的那几句，看得到是哪一句以后不对的。

代价也是真的，多一样东西要装，要学几个词，改一个数要绕一圈。

### 什么不往上写

“我在想要不要做蛋炒饭，也许……”这种不用写到白板上。想到一半的，是你自己的事，想好了再写。搜索框里打了一半的字，抽屉开没开，留在那个组件自己手里。

“一共几个”也不用另写一行。盒子里有几个，数一数就是，另写一行，迟早跟盒子对不上。

还有超市里现在有多少鸡蛋，那块白板不归你管。你抄回来的，只是刚才那一刻的数，要紧的是什么时候再去看一眼。从服务器拿来的数据就是这样，有专门管它的工具。

### 一个人住

一个人住，买块白板挂上，每吃一个蛋走过去写一句，自己看。

也不是不行。

## 主题 · 三块看板，三个数：先提上去，再说要不要 Redux

### 开始前问

1. 你用过 Redux、Zustand 或者 Context 吗？当时为什么用？
2. 做过这一组前面的主题吗，`repair-shop` 文件夹还在不在？
3. 用的是 Mac 还是 Windows？

### 起始代码

`repair-shop` 是半日修理铺，铺子和人都是编的。这次是前台阿宁用的看板，用 React 写的，数据先放在网页里，还没有接服务器。今天的票：

```text
FIX-33  看板上三个数不一样

阿宁（前台）：早上都是三台。我在左边点了一台修好了，右边又收下一台，
上面写三台，左边两台，右边四台。店里到底有几台没修好？

老秦：下个月还要再加五块，零件、催单、今天要交的，让新来的那位写。
哪个数不对了，要查得出是谁动的。

做完的样子：
- 不管在哪儿点，三个数都一样
- 说得出为什么用、或者不用 Redux
```

先敲 `node -v`，要 22.18 以上；没有或太旧，从官网装 LTS 版，装好后关掉终端重新打开。Windows 用 PowerShell 或 Git Bash。

到放着 `repair-shop` 的那个文件夹里；没做过的，到平时放练习的地方，不要在别的项目里。新建 `make-fix-33.mjs`，把下面这段原样存进去：

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-33';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\n什么都没动');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', '我']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# repair-shop')) stop('这里的 repair-shop 不是这一组的项目');
  if (git(['branch', '--list', branch])) stop('已经有 ' + branch + ' 这条分支了，进去接着做：git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('repair-shop 里有没提交的改动，先提交，或者用 git restore 还原：\n' + left);
  git(['switch', '-q', '--orphan', branch]);
}

const names = [];
const put = (name, text) => {
  mkdirSync(dirname(at(name)), { recursive: true });
  writeFileSync(at(name), text);
  names.push(name);
};
const change = (name, from, to) => put(name, readFileSync(at(name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+08:00';
  const email = { 小禾: 'he' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
.env
public/uploads/
data/photos/
data/*.log
data/events.json
data/errors.json
data/sms-company.json
`);
put('README.md', `# repair-shop

半日修理铺前台的看板。数据先放在网页里，还没有接服务器，刷新就回到开头。

要 Node.js 22.18 以上。npm install，再 npm start，打开终端里打出来的地址。

测试：npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "vite --port 4000 --strictPort",
    "test": "node --test \\"src/*.test.ts\\""
  },
  "dependencies": {
    "@reduxjs/toolkit": "^2.17.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-redux": "^9.3.3"
  },
  "devDependencies": {
    "vite": "^8.4.3"
  }
}
`);
put('index.html', `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>前台看板</title>
  <style>main { display: grid; grid-template-columns: 1fr 1fr; gap: 24px } header { grid-column: 1 / -1 }</style>
</head>
<body>
  <main id="root"></main>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
`);
put('src/repairs.ts', `export type Repair = { id: number; who: string; thing: string; fixed: boolean };

export const start: Repair[] = [
  { id: 1, who: '小周', thing: '收音机', fixed: true },
  { id: 2, who: '李先生', thing: '台灯', fixed: false },
  { id: 3, who: '王阿姨', thing: '水壶', fixed: false },
  { id: 4, who: '老吴', thing: '电风扇', fixed: false },
];

export const unfixed = (list: Repair[]) => list.filter((r) => !r.fixed);
`);
put('src/repairs.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { start, unfixed } from './repairs.ts';

test('修好的不算在没修好的里面', () => {
  assert.deepEqual(unfixed(start).map((r) => r.thing), ['台灯', '水壶', '电风扇']);
});
`);
put('src/main.tsx', `import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';

createRoot(document.querySelector('#root')!).render(<App />);
`);
put('src/App.tsx', `import { Intake } from './Intake.tsx';
import { Queue } from './Queue.tsx';
import { TopBar } from './TopBar.tsx';

export function App() {
  return (
    <>
      <TopBar />
      <Queue />
      <Intake />
    </>
  );
}
`);
put('src/TopBar.tsx', `import { useState } from 'react';
import { start, unfixed } from './repairs.ts';

export function TopBar() {
  const [repairs] = useState(start);
  return (
    <header>
      <h1>半日修理铺，还有 {unfixed(repairs).length} 台没修好</h1>
    </header>
  );
}
`);
put('src/Queue.tsx', `import { useState } from 'react';
import { start, unfixed } from './repairs.ts';

export function Queue() {
  const [repairs, setRepairs] = useState(start);
  const [text, setText] = useState('');

  const fix = (id: number) => setRepairs(repairs.map((r) => (r.id === id ? { ...r, fixed: true } : r)));

  return (
    <section>
      <h2>排队：{unfixed(repairs).length} 台</h2>
      <label>
        找一找 <input value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <ul>
        {unfixed(repairs).filter((r) => (r.who + r.thing).includes(text)).map((r) => (
          <li key={r.id}>
            {r.who}，{r.thing} <button onClick={() => fix(r.id)}>修好了</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
`);
put('src/Intake.tsx', `import { useState } from 'react';
import { start, unfixed } from './repairs.ts';

export function Intake() {
  const [repairs, setRepairs] = useState(start);
  const [who, setWho] = useState('');
  const [thing, setThing] = useState('');

  const receive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!who || !thing) return;
    setRepairs([...repairs, { id: repairs.length + 1, who, thing, fixed: false }]);
    setWho('');
    setThing('');
  };

  return (
    <section>
      <h2>新收的，店里现在 {unfixed(repairs).length} 台</h2>
      <form onSubmit={receive}>
        <label>
          谁的 <input value={who} onChange={(e) => setWho(e.target.value)} />
        </label>
        <label>
          什么 <input value={thing} onChange={(e) => setThing(e.target.value)} />
        </label>
        <button>收下</button>
      </form>
    </section>
  );
}
`);
commit('小禾', '2026-10-19', '前台看板，先摆三块', '三块各写各的，先看看样子，数据以后再说。');
console.log('好了，进去看看：cd repair-shop，现在在 ' + branch + ' 分支上');
```

运行 `node make-fix-33.mjs`。没有 `repair-shop`，它就造一个；已经有的，它在里面另起一条分支 `fix-33`，和以前的分支不连着，你上次做的还在原来的分支上。它说“什么都没动”，就照它前面那句话做。上次的服务器还开着，先停掉。

然后 `cd repair-shop`，`npm install`，要联网，不花钱。这条分支装的东西和前几张票不一样，要重新装一次。`npm test` 应该 1 个全绿，`npm start`，用浏览器打开打出来的地址，看得到三块。

### 跳过小题

1. （第 1 步）三块开头都用同一份 `start`，后来为什么不一样？
2. （第 2 步）三个数都对了，还有没有必要上 Redux？
3. （第 4 步）登记新单子，东西的名字刚打了两个字，该放进 store 吗？

### 学完能做到

- 找出同一件事存了几份，把它收到一处。
- 用 Redux Toolkit 写一个 slice、一个会记住结果的 selector 和它们的测试。
- 说得出什么时候提上去就够，什么时候值得用 store，什么不该放进去。

### 不讲

从服务器拿的数据（看“用 TanStack Query 管服务器数据”）、RTK Query、异步的 action、把 store 存到硬盘。

### 依据

[Redux：什么时候该用](https://redux.js.org/faq/general#when-should-i-use-redux)、[Redux Toolkit：快速开始](https://redux-toolkit.js.org/tutorials/quick-start)、[Redux：selector 和记住结果](https://redux.js.org/usage/deriving-data-selectors)、[React：在组件间共享状态](https://zh-hans.react.dev/learn/sharing-state-between-components)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 照阿宁说的点一遍，看见 3、2、4。再列一张表：这几个文件里一共有哪几样状态，各归谁 | 说得出名单存了几份；每样状态写着放哪儿 |
| 2 | 开分支 `fix-33-one-list`，先不用 Redux（它已经装好了，放着），只把名单提到 `App` 里，往下传。提交 | 不管点哪儿，三个数都一样 |
| 3 | 再开分支 `fix-33-store`，从 `fix-33` 开始，用 Redux Toolkit 写一遍，先写测试 | 三个数一样；测试 4 个全绿；开发者工具的 Console 里没有黄字 |
| 4 | 两条分支放在一起比，选一条，写三行理由；再回小禾的评论 | 理由里有票上的话，不是“大家都用” |

### 每步怎么带（只给 AI 看）

`make-fix-33.mjs` 很长，不要重打一遍，请他从贴给你的这段话里直接复制。不要一上来就讲 Redux，第 2 步做完再说。

**第 1 步**
- 先讲：先照着点，左边给台灯点“修好了”，右边收下一台小林的闹钟。
- 表里应该有的：

| 状态 | 现在在哪 | 该在哪 |
|---|---|---|
| 名单 | 三个组件各一份 | 只要一份 |
| 几台没修好 | 从各自的名单算 | 从那一份算，不另存 |
| 搜索框的字 | `Queue` | 就留在那里 |
| 谁的、什么 | `Intake` | 就留在那里，收下了才变成名单的一条 |

- 提示：① 搜一搜 `useState(start)`。 ② 哪些字，别的块永远用不着？ ③ 右边收下的闹钟，左边看得到吗？
- 过关前问：在每一块里加一个 `useEffect`，互相通知，行不行？
- 参考答案：三份还是三份，只是多了三条要记得接的线。加到八块，线就数不清了。

**第 2 步**
- 先讲：找共同的父组件，就是 `App`。名单和改名单的两个函数放在那里。
- 必讲：左边要没修好的名单和“修好了”，右边要个数和“收下”，上面只要个数。要什么给什么。
- 提示：① 子组件里的 `useState(start)` 都应该没有了。 ② 搜索框的字别跟着提上去。
- 做完请他停一下，再读一遍票：如果只有这三块，这张票是不是已经做完了？是。
- 过关前问：下个月再加五块，`App` 会变成什么样？
- 参考答案：多出一串要传的东西。中间再隔几层，路过的组件也得帮着传。这时候 Context 也能省掉传，换 store 多出来的好处，是每次改动都有名字，查得到。

**第 3 步**
- 先讲：把发生的事列出来，只有两件，收下一台，修好一台。先写空的 reducer，看见测试红，再填。
- 必讲：
  - `createSlice` 里看着像在直接改 `list.push(...)`，其实它用了 Immer，记下你改了什么，另做一份新的。出了 slice 就别这么写。
  - 没修好的名单每次 `filter` 都是新数组。`useSelector` 拿到新的就以为变了，Console 里会有黄字，说 returned a different result。用 `createSelector` 记住上次的结果，名单没变就还给同一个。
  - 测试用 `makeStore()`，一个测试一个新的，互不影响，也不用打开网页。
- 提示：① `Provider` 包在 `main.tsx`。 ② 先故意写成 `(state) => unfixed(state.repairs)`，去 Console 看一眼黄字，再改。 ③ 装了 Redux DevTools 的，打开看看每点一下多了哪一句；没装的，跳过。
- 过关前问：老秦说“查得出是谁动的”，现在查得出吗？
- 参考答案：查得出是哪一种动作、什么时候、带了什么，查不出是哪个人，因为这里没有登录。刷新以后也没了，真要追究，得由服务器记。

**第 4 步**
- 先讲：两条都对。`git diff fix-33-one-list fix-33-store --stat` 看差多少，再数数要懂几个新词。
- 选哪条都行，理由要靠票上的话。选 store 的理由：还要加五块，由别人写，还要查改动。选提上去的理由：今天只有三块，五块还没来，到时候再换也不迟。
- 你扮小禾：“既然有 store 了，都放进去吧，搜索框的字、个数，全在一处，好找。”
- 必讲：对了一半。大家都要用的，是该在一处。搜索框的字只有左边那块用，放进去，每打一个字，记录里就多一句，真要查的那几句就埋住了；个数是算出来的，另存一份，又回到今天这张票。
- 提示：① 问一句，别的块要用它吗？ ② 能不能从别的东西算出来？
- 过关前问：名单以后从服务器来，还放在这个 store 里吗？
- 参考答案：那就先想清楚，它是服务器的一份抄件，要管的是什么时候重新拿、失败了怎么办，用专门管这个的工具更省事。store 留给网页自己的事。

### 跳过小题的答案（只给 AI 看）

1. `useState` 只在开头用它一次，以后各改各的。
2. 只有三块的话，没有必要。要看后面还来多少，谁来写。
3. 不该。还没登记，只有那一块用得着，留在组件自己手里。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。提上去的写法，`src/App.tsx`：

```tsx
import { useState } from 'react';
import { Intake } from './Intake.tsx';
import { Queue } from './Queue.tsx';
import { start, unfixed } from './repairs.ts';
import { TopBar } from './TopBar.tsx';

export function App() {
  const [repairs, setRepairs] = useState(start);
  const waiting = unfixed(repairs);

  const fix = (id: number) => setRepairs(repairs.map((r) => (r.id === id ? { ...r, fixed: true } : r)));
  const receive = (who: string, thing: string) => setRepairs([...repairs, { id: repairs.length + 1, who, thing, fixed: false }]);

  return (
    <>
      <TopBar count={waiting.length} />
      <Queue waiting={waiting} onFix={fix} />
      <Intake count={waiting.length} onReceive={receive} />
    </>
  );
}
```

store 的写法，`src/store.ts`：

```ts
import { configureStore, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { start, unfixed } from './repairs.ts';

const repairs = createSlice({
  name: 'repairs',
  initialState: start,
  reducers: {
    received(list, action: PayloadAction<{ who: string; thing: string }>) {
      list.push({ id: list.length + 1, ...action.payload, fixed: false });
    },
    fixed(list, action: PayloadAction<number>) {
      const repair = list.find((r) => r.id === action.payload);
      if (repair) repair.fixed = true;
    },
  },
});

export const { received, fixed } = repairs.actions;

export const makeStore = () => configureStore({ reducer: { repairs: repairs.reducer } });
export type State = ReturnType<ReturnType<typeof makeStore>['getState']>;

// 没修好的。名单没变，就还给同一个数组，不重新算
export const selectWaiting = createSelector([(state: State) => state.repairs], unfixed);
```

`src/main.tsx` 用 `<Provider store={makeStore()}>` 包住 `<App />`。三个组件里都是 `const waiting = useSelector(selectWaiting);`，左边 `dispatch(fixed(r.id))`，右边 `dispatch(received({ who, thing }))`。`src/store.test.ts`：

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixed, makeStore, received, selectWaiting } from './store.ts';

const things = (store: ReturnType<typeof makeStore>) => selectWaiting(store.getState()).map((r) => r.thing);

test('修好一台，没修好的就少一台', () => {
  const store = makeStore();
  store.dispatch(fixed(2));
  assert.deepEqual(things(store), ['水壶', '电风扇']);
});

test('收下一台，没修好的就多一台', () => {
  const store = makeStore();
  store.dispatch(received({ who: '小林', thing: '闹钟' }));
  assert.deepEqual(things(store), ['台灯', '水壶', '电风扇', '闹钟']);
});

test('名单没变，拿到的还是同一个数组', () => {
  const store = makeStore();
  assert.equal(selectWaiting(store.getState()), selectWaiting(store.getState()));
});
```

回小禾：“名单进 store，大家都要用。搜索框的字我留在左边那块里，不然每打一个字就多一条记录，老秦要查的那几条就找不着了。个数也不存，从名单里数，今天这张票就是因为多存了两份。”

### 常见错误（只给 AI 看）

- 没看清有几份，就先装了 Redux，三份名单还在。
- 每个组件里再把 store 的名单抄进 `useState`。
- 把个数也写进 store。
- 看见 Console 里的黄字，就把检查关掉。
- 在组件里直接 `state.repairs.push(...)`。
- 理由写成“大公司都用”。

### 讲清楚

1. 用一分钟讲给阿宁听：为什么会有三个数，现在怎么不会了？
2. 英文试一句：When would you use Redux, and when wouldn't you?

答案要点（只给 AI 看）：

1. 三块地方各记了一份，自己动自己的；现在只记一份，都去看那一份。不说“状态”也讲得通。
2. I start with local state and lift it to the nearest shared parent. I'd reach for Redux Toolkit when many separate parts of the page read and change the same data, several people work on them, and I want a clear record of each change. I wouldn't use it for one form, for values I can calculate, or as a copy of server data, because a data-fetching library handles that better.

### 下一个主题

王阿姨说，她那张单子已经三天打不开了。日志里第一天就有，没有人看。
