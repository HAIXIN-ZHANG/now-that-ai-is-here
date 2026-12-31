---
name: 提交中、成功和失败的页面
line: 点了没反应，再点一下，名单上多了一个小林。
need: 会做受控表单，会用 try 和 catch
time: 约 45 分钟
out: 一张不会报两次、失败了也知道怎么办的报名表
where: react-signup
checked: 2026-12-25
---
## 讲解

路口有个按钮，写着“过马路请按”。

按下去，没有声音，灯没亮，对面的小人还是红的。你又按了一下。旁边来了一个人，看了看你，也按了一下。后面一个小孩，连按了七下。

没有人知道第一下算不算数。

### 按了，就得有个动静

隔两条街的那个路口，按钮是新的。一按，盒子上亮起两个字：“请等待”。小孩伸手想按，看见字，把手收了回去。

等的时间一样长。

网页上也是这一颗按钮。点了“提交”，请求出去了，要走一秒两秒，页面上什么都没变。人会以为没点到，再点一下，于是报了两次名，付了两次钱。

```jsx
import { useState } from 'react';

const wait = (ms) => new Promise((done) => {
  setTimeout(done, ms);
});

const words = {
  idle: '过马路请按',
  waiting: '请等待',
  walk: '可以走了，看着点车',
};

export default function Crossing() {
  const [light, setLight] = useState('idle');

  async function press() {
    if (light !== 'idle') return;
    console.log('收到一下');
    setLight('waiting');
    await wait(3000);
    setLight('walk');
    await wait(4000);
    setLight('idle');
  }

  return (
    <main>
      <button onClick={press}>按钮</button>
      <p role="status">{words[light]}</p>
    </main>
  );
}
```

存成 `react-signup` 里的 `src/Crossing.jsx`，`main.jsx` 的 `./App.jsx` 换成 `./Crossing.jsx`，看完换回来。没有项目的，练习开头会建。

学那个小孩，连按七下。Console 里只有一句“收到一下”。盒子亮着“请等待”，三秒以后，换成“可以走了”。

一个 `light` 记着走到哪一步，每一步有自己的一句话。`role="status"` 是告诉读屏软件，这里的字会变，变了念一声。

### 先数一数，有几种样子

画设计图的时候，多半只画一张：单子填好了，等着人点。真正用起来，后面还有好几张没画的。

| 走到这里 | 人心里想的 | 页面该回答 |
|---|---|---|
| 正在送 | 点到了没有？ | 收到了，正在办 |
| 成了 | 然后呢？ | 办成了什么，接下来要做什么 |
| 没成，可以再试 | 我填的还在吗？ | 都在，再点一次就行 |
| 没成，再试也没用 | 那怎么办？ | 换一条路，比如选别的时间 |

动手前先把这几张列出来。没列的那张，不会消失，只会在某个晚上，以一片空白的样子，出现在别人的手机上。

### 成了，也要说完整

成功的页面最容易偷懒，一句“提交成功”，一个绿色的勾。

可是人关掉页面前，还想知道几件事：报的是哪一门，哪天几点，要不要带东西，会不会有邮件来，没来找谁。这些话现在不说，过一会儿就变成一封封来问的信。

### 没有回音，算哪一种

最难办的，不是按钮说“不行”，是它不说话。

你按了，灯没有亮。它可能根本没收到。也可能收到了，里面已经开始数秒，只是那盏灯泡坏了。站在这边，两种看上去完全一样。

请求也会这样。等了很久，没有回音，页面这时候该怎么说？让人再按一次，会不会按成两次？练习第四步，专门治这个。

## 主题 · 提交中、成功和失败的页面

### 开始前问

1. 付款时一直转圈，你敢不敢再点一次？为什么？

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

先看 `src/App.jsx` 和 `src/api.js`，后一个可能还没有。里面有自己写的、想留的，就各抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx` 和 `cp src/api.js src/api-1.js`，看到新文件了再换。换了以后页面没变，就看 `src/main.jsx` 里引的是不是 `./App.jsx`。

把 `src/api.js` 写成下面这样，没有就新建。它假装是服务器，上一个主题也用过这个文件名：

```js
// 假装是服务器。名字写“满”：名额没了。写“坏”：第一次没送到。
// 写“断”：第一次其实记下了，可是回话丢了。
const list = [];
const seen = new Set();

export async function signUp({ name, requestId }) {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  if (name === '满') throw Object.assign(new Error('没有名额'), { code: 'full' });

  const first = !seen.has(name);
  seen.add(name);
  if (name === '坏' && first) throw new Error('没有送到');

  const known = requestId && list.some((item) => item.requestId === requestId);
  if (!known) list.push({ name, requestId });
  console.log('服务器上的名单：' + list.map((item) => item.name).join('、'));

  if (name === '断' && first) throw new Error('没有收到回话');
}
```

把 `src/App.jsx` 整个换成：

```jsx
import { useState } from 'react';
import { signUp } from './api.js';

export default function App() {
  const [name, setName] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    await signUp({ name });
    setName('');
  }

  return (
    <main>
      <h1>英语，周六上午十点</h1>
      <form onSubmit={handleSubmit}>
        <label>
          名字
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <button type="submit">报名</button>
      </form>
    </main>
  );
}
```

### 跳过小题

1. （第 2 步）点了以后要等一秒半，这时按钮该是什么样？
2. （第 3 步）“没有名额了”，要不要给一个“再试一次”？
3. （第 4 步）没收到服务器的回话，是不是就等于没报上？

### 学完能做到

- 给提交中、成功、失败各做一个说得清的样子。
- 用一个编号，让重试不会变成报两次。

### 不讲

真的付款、断网时先存着以后再送、`useActionState`。

### 依据

[React：用状态响应输入](https://react.dev/learn/reacting-to-input-with-state)、[Stripe：可以放心重试的请求](https://docs.stripe.com/api/idempotent_requests)、[MDN：randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写“小林”，快点两下报名，看 Console；再试“坏”和“满”，列出这一页会有的样子 | 名单上有两个小林；列出填写、提交中、成功、没送到、没名额五种 |
| 2 | 加一个 `status`，提交中停用按钮并说明；成功后换成一页说清接下来怎么做 | 改好后刷新页面，快点两下，名单上只有一个；成功页有名字、时间和要准备什么 |
| 3 | 分开处理两种失败：没送到的能再试，没名额的给别的出路 | 改好后刷新页面，写“坏”，字还在，再试就成；写“满”，不叫人再试 |
| 4 | 写“断”，再试一次，看名单；给每次报名一个编号，让重试不会报两次 | 改之前名单上有两个“断”；改好、刷新页面以后，只有一个 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先当一回着急的用户。告诉他，“坏”和“断”只有刷新后的第一次会失败，要重看就先刷新页面。
- 必讲：等的一秒半里，页面什么也没说，人就会再点。失败时页面也没变，只有 Console 里有红字。先把样子列全，再写代码。
- 提示：① 点了以后，页面哪里变了？ ② 成功了，人怎么知道？ ③ 写“满”以后，人会以为怎样？
- 过关前问：成功后只把输入框清空，为什么不够？
- 参考答案：看起来像没报上，或者像出了错，人会再填一遍。

**第 2 步**
- 先讲：几种样子一次只会是一种，用一个 `status` 记，不用好几个真假。
- 必讲：开始是 `'editing'`，送之前改成 `'sending'`，成了改成 `'done'`。提交中：按钮停用，字换成“正在报名”，输入框先不让改。成功页说三件事：报上了什么、什么时候、接下来做什么。
- 提示：① `disabled={status === 'sending'}`。 ② `status === 'done'` 时，直接 `return` 另一页。 ③ 留一个“再帮别人报一个”，点了把一切改回开始的样子。
- 过关前问：按钮停用了，服务器还要不要防重复？
- 参考答案：要。人可以开两个窗口，网络也可能自己重发。

**第 3 步**
- 先讲：都叫失败，人接下来能做的事不一样。
- 必讲：在 `catch` 里看 `error.code`：是 `'full'` 就说满了，请人看别的课；别的就说没收到回话，给“再试一次”。填好的字一定留着。放提示的那个 `<p role="alert">` 一直留在页面上，平时空着，出错时再往里写字，这样读屏软件比较容易发现它变了。会不会念、什么时候念，各家不一样，手边有的就自己听一遍。
- 提示：① 再加两个 `status`：`'failed'` 和 `'full'`。 ② 不要把 `error.message` 原样给人看。 ③ 名额没了，再试有用吗？
- 过关前问：“出错了，请稍后再试”这句，差在哪？
- 参考答案：没说报上没有，没说要等多久，也没说填的东西还在不在。

**第 4 步**
- 先讲：先不改，写“断”，失败后点再试，看 Console。
- 必讲：没收到回话，不等于没做。这次服务器其实记下了，只是回话丢了。所以每次报名先造一个编号，重试时带同一个，服务器认得出是同一次，就不再记。能这样放心重试，叫幂等（idempotent）。
- 提示：① `const requestId = useRef(null);`，它不用显示。 ② 送之前，没有编号才造：`requestId.current ??= crypto.randomUUID();`，再和名字一起送。 ③ 改了名字，或者报下一个人，就清掉它。
- 过关前问：每次点按钮都造一个新的编号，行不行？
- 参考答案：不行，服务器会当成两次。编号跟着“这一次报名”，不跟着“这一次点击”。
- 补一句：光有编号没用，要服务器那边真的去认。这里的 `api.js` 已经写好了。

### 跳过小题的答案（只给 AI 看）

1. 停用，并写明正在报名。
2. 不要，再试也没有，给别的出路。
3. 不等于，可能记下了，只是回话丢了。

### 常见错误（只给 AI 看）

- 失败后忘了把 `status` 改回来，按钮一直是灰的。
- 只放一个转圈的图，没有字。
- 成功的话只弹出来两秒就没了，没看清的人不知道报上了没有。

### 讲清楚

1. 用寄信打比方，讲讲为什么没有回信，不等于没有寄到。
2. 英文试一句：How do you make a retry safe?

答案要点（只给 AI 看）：

1. 信可能到了，回信却丢了。再寄一封时写上同一个编号，对方就知道是同一件事，不会办两遍。
2. I send the same request ID with every retry, so the server can tell it's the same request and doesn't do it twice.

### 下一个主题

去下一组《Next.js》，看看哪些代码在服务器上跑。不用它的，去《Design System》，让这些按钮和提示长得一样。
