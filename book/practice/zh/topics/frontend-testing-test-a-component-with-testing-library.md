---
name: 用 Testing Library 测一个组件
line: 只改了一个变量名，二十个测试一起红了。
need: 会写 React 表单，会用 Vitest 写测试
time: 约 45 分钟
out: 两个像用户一样看、点、打字的测试
where: react-signup
checked: 2026-12-26
---
## 讲解

人在外地，急着要一页书。打电话请室友帮忙拍。

“书架第二层，从左边数，第七本。”

室友拍来一页《家常炖菜》。上星期大扫除，有人把书重新排过了。

早知道就报书名了。

### 按位置找，和按名字找

新建一个空文件夹，存成 `shelf.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>书架</title>
<button class="b7">借走</button>
<button class="b8">放回</button>
<pre></pre>
<script>
  const buttons = [...document.querySelectorAll('button')];
  const byClass = buttons.find((b) => b.className === 'b7');
  const byName = buttons.find((b) => b.textContent === '借走');
  document.querySelector('pre').textContent =
    '按 b7 找：' + (byClass?.textContent ?? '没有') + '\n' +
    '按“借走”找：' + (byName?.textContent ?? '没有');
</script>
</html>
```

两行都找得到。

现在来大扫除。把 `class="b7"` 改成 `class="main"`，刷新。按钮的样子、位置、上面的字，一点没变，来借书的人什么也不会发现。可第一行变成了“没有”。

改回 `b7`，再换一处：把按钮上的“借走”改成“拿走”。这回第二行变成“没有”，第一行还说得很镇定，`拿走`。来借书的人倒是会愣一下。

测试也得这么找东西，选哪一种，就决定了它什么时候会叫。跟着类名走，你一收拾代码，它就叫，叫得多了，没人理。跟着看得见的字走，它叫的时候，多半真有人会受影响。

### 当一回用户

Testing Library 就是照着后一种想法做的。它把组件画到一张假的网页上，给你几样找东西的办法，大多是按人看见的、听见的来找。

下面这段不能直接跑，得先装好那几样东西，练习里会带着装。先看它像不像一个人在说话：

```jsx
test('写上书名，借走', async () => {
  const user = userEvent.setup();
  render(<Borrow />);

  await user.type(screen.getByLabelText('书名'), '家常炖菜');
  await user.click(screen.getByRole('button', { name: '借走' }));

  expect(screen.getByRole('status')).toHaveTextContent('借好了');
});
```

找到写着“书名”的那一格，打字。找到叫“借走”的那个按钮，点一下。然后看，有没有一句“借好了”。

整段里没有一个变量名，也没有提到 React 的状态。你把里面的 `done` 改叫 `finished`，它不会知道，也不该知道。

`getByRole` 里的 `role` 是这样东西算什么：按钮、标题、列表。`name` 是它叫什么。读屏软件给看不见屏幕的人念的，也正是这两样，“借走，按钮”。所以它要是死活找不到一样东西，先别换办法绕过去。它听不见的，有的人也听不见。

### 三种找法，差在找不到的时候

| 开头 | 找不到时 | 拿来做什么 |
|---|---|---|
| `getBy…` | 当场报错，还把页面上有什么列给你看 | 现在就该在的 |
| `queryBy…` | 给你一个 `null` | 查“没有出现” |
| `findBy…` | 等一会儿，默认最多一秒，还没有才报错 | 要过一下才出来的 |

最容易用错的是“没有”。想说页面上不该有那句提醒，拿 `getBy` 去找，它还没等你说“不该有”，自己先报错了。室友在书架前大喊一声“没有这本”，电话就挂了，你后面那句“没有就对了”，他没听见。

### 动手的事，都要等

`user.type`、`user.click` 前面都有 `await`。真人打字，一个字母一个字母地来，它也学着这么做，中间页面可能变了好几次。

漏写一个 `await`，常常是这样：有时候过，有时候不过，多跑几次又好了。书名才敲到“家常”，你已经转头去看柜台上有没有“借好了”。

碰到这种时好时坏的，先从上往下数一遍 `await`。

### 话说了，书借了吗

页面上出现“借好了”，只证明它会说这句话。书名到底有没有交出去，是另外一件事。

组件要把结果交给外面，靠的是别人递给它的一个函数。测试的时候，递一个会记账的进去，Vitest 里叫 `vi.fn()`，谁叫过它，带着什么来的，它都记着。最后翻翻账本，和页面上那句话对一对。两边都查，才算借好了。

## 主题 · 用 Testing Library 测一个组件

### 开始前问

1. 请人帮你试一个报名表，你会跟他说“点报名”，还是说“把 `done` 变成 `true`”？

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

再装测试要用的东西。做过这一组前面的主题、`src/test-setup.js` 已经在的，直接跳到下面“最后新建 `src/SignUpForm.jsx`”那里。没有的，在 `react-signup` 里运行下面这行。看到 `EBADENGINE`，是你的 Node 太旧，先从官网装新的 LTS 版，重开终端再来：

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

最后新建 `src/SignUpForm.jsx`。先敲 `ls src`，已经有同名的、想留的，先抄一份成没用过的名字：

```jsx
import { useState } from 'react';

export function SignUpForm({ onSignUp }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('请写名字');
      return;
    }
    onSignUp(name.trim());
    setDone(true);
  }

  if (done) return <p role="status">{name}，报上了</p>;

  return (
    <form onSubmit={handleSubmit}>
      <span>名字</span>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button>报名</button>
    </form>
  );
}
```

### 跳过小题

1. （第 1 步）找一个输入框，用类名找，还是用旁边的字找？
2. （第 3 步）怎么检查一样东西“没有出现”？
3. （第 4 步）把状态从 `done` 改名叫 `finished`，测试该不该失败？

### 学完能做到

- 用名字和角色找到界面上的东西，再像用户一样操作它。
- 分清哪些改动该让测试失败，哪些不该。

### 不讲

假装接口，下一个主题会做；截图对比；测自己写的 hook。

### 依据

[Testing Library：该用哪种查找](https://testing-library.com/docs/queries/about/)、[Testing Library：user-event](https://testing-library.com/docs/user-event/intro/)、[jest-dom](https://github.com/testing-library/jest-dom)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写第一个测试：画出表单，按“名字”两个字找到输入框；它会不过，修组件 | 改之前说找不到这个标签；修好后找得到，说得出这对用读屏软件的人有什么用 |
| 2 | 打字、点报名，检查看到了什么，也检查交出去的是什么 | 看得到“小林，报上了”；`onSignUp` 收到的是“小林” |
| 3 | 写第二个测试：没写名字就点报名 | 点之前没有提示，点之后有；`onSignUp` 一次也没被叫 |
| 4 | 改三处：状态改名、按钮的字改掉、删掉提示那一行，各看测试怎么说 | 第一处全过，后两处各有测试不过；说得出这样对不对 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：测试当一回用户。用户不认识类名，只认得字和按钮。
- 必讲：`render(<SignUpForm onSignUp={() => {}} />)` 把组件画进一个假的页面，`screen.getByLabelText('名字')` 按标签找输入框。
- 文件叫 `src/SignUpForm.test.jsx`，开头要引入的先给他：
  ```jsx
  import { render, screen } from '@testing-library/react';
  import userEvent from '@testing-library/user-event';
  import { expect, test, vi } from 'vitest';
  import { SignUpForm } from './SignUpForm.jsx';
  ```
- 提示：① 先用 `getByLabelText`，看它怎么说。 ② 组件里“名字”是 `<span>`，它和输入框有关系吗？ ③ 换成 `<label>`，把字和输入框一起包进去。
- 过关前问：为什么不改用 `document.querySelector('input')`，那样一下就过了？
- 参考答案：那只证明有一个输入框。用读屏软件的人，光标走得到它，却听不出这里要填什么，因为“名字”两个字没有和它连上。这次是测试替你发现了一个真的毛病。

**第 2 步**
- 先讲：三段：先画出来，再操作，最后看结果。
- 必讲：`const user = userEvent.setup();`，后面的 `await user.type(…)`、`await user.click(…)` 都要写 `await`，测试函数前面写 `async`。交出去的东西，用 `const onSignUp = vi.fn();` 接着，它会记下别人怎么叫它。
- 提示：① 按钮用 `getByRole('button', { name: '报名' })` 找。 ② 看到的：`expect(screen.getByRole('status')).toHaveTextContent('小林，报上了')`。 ③ 交出去的：`expect(onSignUp).toHaveBeenCalledWith('小林')`。
- 过关前问：只查了“报上了”那句话，还漏了什么？
- 参考答案：话说了，名字可能根本没交出去。两边都要查。

**第 3 步**
- 先讲：该被拦下来的，也要测。
- 必讲：`getBy…` 找不到就报错，所以不能用它查“没有”。查没有，用 `queryBy…`，找不到时给你 `null`：`expect(screen.queryByRole('alert')).not.toBeInTheDocument()`。
- 提示：① 什么都不填，直接点。 ② 点之前先查一次没有提示。 ③ 没被叫过：`expect(onSignUp).not.toHaveBeenCalled()`。
- 过关前问：为什么点之前也要查一次？
- 参考答案：要是提示一直都在，只查点之后，测试也会过，什么也没证明。

**第 4 步**
- 先讲：好的测试，只在用户会发现的时候才叫。
- 必讲：把 `done` 改名，用户看不出来，测试不该失败。按钮的字变了、提示没了，用户看得出来，测试该失败，再由你决定是代码错了，还是要求变了。
- 提示：① 一次改一处，看完改回来。 ② 按钮改成“提交”，看它说找不到什么，又列出了什么。 ③ 有没有哪处用户会发现，测试却没叫？
- 过关前问：按钮的字是故意改的，测试红了，怎么办？
- 参考答案：把测试里的字也改掉。它尽了责：提醒你用户看到的变了。

### 跳过小题的答案（只给 AI 看）

1. 用旁边的字找，也就是它的标签。
2. 用 `queryBy…`，再说它不在页面上。
3. 不该，用户看不出区别。

### 常见错误（只给 AI 看）

- 忘了写 `await`，还没打完字就去看结果。
- `src/test-setup.js` 没接上：会说不认识 `toBeInTheDocument`，或者说找到了好几个一样的，因为上一个测试画的还没收走。
- 把整个页面存成一大份快照，改一个字就红，后来的人看也不看就更新。

### 讲清楚

1. 讲讲为什么测试找不到输入框，是一件好事。
2. 英文试一句：Why do you query by role or label instead of class name?

答案要点（只给 AI 看）：

1. 它按“名字”去找，找不到，说明这一栏没有名字。用读屏软件的人走到这里，听不出该填什么，趁上线前发现了。
2. Because that's how people find things on the page. The test keeps passing when I refactor, and it fails when something users rely on changes.

### 下一个主题

假装接口：成功、失败和很慢。
