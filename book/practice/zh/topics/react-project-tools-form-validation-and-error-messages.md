---
name: 表单校验和错误提示
line: 它只说“填写有误”，不说错在哪。
need: 会做受控表单
time: 约 45 分钟
out: 一张哪里错、怎么改都说得清的报名表
where: react-signup
checked: 2026-12-25
---
## 讲解

寄出去的包裹，四天以后回来了。

盒子上贴着一张条，盖着章，写着：“信息有误，退回。”

哪里有误？电话少写了一位，还是门牌？你对着盒子看了很久，把整张单子重新抄了一遍，又寄了出去。

过四天，它又回来了。

### 那张条子该写什么

页面上的“填写有误”，就是这张条子。人知道自己错了，不知道错在哪，更不知道怎么改。

| 退回的条子 | 换一种写 |
|---|---|
| 信息有误 | 电话要 11 位，现在是 10 位 |
| 格式不正确 | 日期写成 2026-12-30 这样 |
| 必填 | 请写收件人的名字 |
| 重量非法 | 这个柜台最重收 20 公斤 |

右边每一句，都说了是哪一栏、要什么样。写的时候想象对面站着一个人，你会跟他说“重量非法”吗？

### 浏览器自己就会退

有些检查不用写代码，浏览器本来就会：

```jsx
import { useState } from 'react';

export default function Parcel() {
  const [sent, setSent] = useState(false);

  function send(event) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <form onSubmit={send}>
      <label>
        收件人 <input name="to" required />
      </label>
      <label>
        几公斤{' '}
        <input name="kg" type="number" min="1" max="20" required />
      </label>
      <button>寄出</button>
      {sent && <p>寄出去了</p>}
    </form>
  );
}
```

存成 `react-signup` 的 `src/Parcel.jsx`，`main.jsx` 里的 `./App.jsx` 换成它，看完换回来。没建过项目的，练习开头会建。

空着按“寄出”，`send` 根本不会跑，光标跳到收件人那一栏，旁边冒出一个小气泡。写 30 公斤，也一样被拦下。

小项目用它就够了。不过气泡里的话是浏览器写的，说中文还是英文，要看各人的浏览器；一次只冒一个，点到别处就没了。想自己定说什么、摆在哪儿、几时说，就在 `<form>` 上写 `noValidate`，请它歇着，自己来。练习做的是后一种。

### 秤上放的是字

自己来，第一个要当心的，是输入框里拿到的都是文字，哪怕写的是数。换成数字时，有几个结果不太像你想的。存成 `weigh.mjs`，敲 `node weigh.mjs`：

```js
for (const text of ['3', '', '  ', '3 公斤']) {
  console.log(JSON.stringify(text), Number(text));
}
```

打印出来：

```text
"3" 3
"" 0
"  " 0
"3 公斤" NaN
```

什么都没填，换出来是 0，不是“没有”。`NaN` 更怪，拿它和谁比大小都不成立，`NaN > 20` 是假，`NaN < 1` 也是假，一条“太重就拦下”的规矩，就这么放它过去了。

所以先问填了没有，再问是不是数，最后才问大小。

### 什么时候开口

刚打开页面，每一栏都红着，像是还没进门就挨了骂。一个字刚打了一半，就说“太短”，也烦人。等到全填完、按了寄出，才说第一栏就错了，又太晚。

什么时候开口最合适？想想你站在柜台边上，看着一个人填单子，会在哪一刻出声。练习第三步就是写这个。

开口也不能只靠颜色。把框变红，有的人分不清红和灰，有的人是用耳朵听页面的。话要写出来，还要让读屏软件知道，这句话是说哪一栏的。

### 有的条子，是仓库贴的

有些事，柜台上看不出来，只有东西送到了，服务器才知道，比如这个邮箱是不是已经用过了。它退回来的条子，也该好好地贴到那一栏旁边，别写成一句“提交失败”。

## 主题 · 表单校验和错误提示

### 开始前问

1. 填表时，最近一次被错误提示气到，是因为什么？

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

先看 `src/App.jsx`。里面有自己写的、想留的，就抄一份：`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/App.jsx src/App-1.jsx`，看到新文件了再换。换了以后页面没变，就看 `src/main.jsx` 里引的是不是 `./App.jsx`。看好了，把 `src/App.jsx` 整个换成下面这样：

```jsx
import { useState } from 'react';

// 假装是服务器：lin@example.com 已经报过了
async function signUp(values) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  if (values.email === 'lin@example.com') {
    return { ok: false, field: 'email', message: '这个邮箱报过了' };
  }
  return { ok: true };
}

export default function App() {
  const [values, setValues] = useState({ name: '', email: '', people: '1' });
  const [message, setMessage] = useState('');

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.name || !values.email.includes('@') || values.people > 4) {
      setMessage('填写有误');
      return;
    }
    await signUp(values);
    setMessage('报上了');
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p>
        <label htmlFor="name">名字</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} />
      </p>
      <p>
        <label htmlFor="email">邮箱</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} />
      </p>
      <p>
        <label htmlFor="people">几个人（最多 4 个）</label>
        <input id="people" name="people" inputMode="numeric" value={values.people} onChange={handleChange} />
      </p>
      <button type="submit">报名</button>
      <p>{message}</p>
    </form>
  );
}
```

### 跳过小题

1. （第 1 步）别的都填好了，只有人数写 0，现在会怎样？
2. （第 3 步）刚打开页面，就把三个红字都亮出来，好不好？
3. （第 4 步）网页上查过了，服务器还要再查吗？

### 学完能做到

- 把校验写成一个单独的函数，能自己测。
- 让每条提示出现在对的地方、对的时候。

### 不讲

React Hook Form 和 Zod 怎么用、分几步填的长表单、验证邮箱真假。

### 依据

[W3C：表单里的提示](https://www.w3.org/WAI/tutorials/forms/notifications/)、[W3C：检查填写的内容](https://www.w3.org/WAI/tutorials/forms/validation/)、[MDN：aria-invalid](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 试下面第 1 步的五种填法，记下哪几种该拦没拦；再写出每一栏的规矩和要说的话 | 找到至少三种漏掉的；三栏各有一条规矩和一句提示 |
| 2 | 新建 `src/validate.js`，写好 `validate(values)`；再新建 `src/try-validate.js`，用 `node` 试 | 全对时返回空的对象；人数写空、0、1.5、5、“两个”，都会被拦下 |
| 3 | 提示放到每一栏旁边，离开那一栏以后才出现，改对了就消失 | 改好后刷新页面，刚打开时没有提示；跳过名字，名字旁边才出现“请写名字” |
| 4 | 提交时有错，光标跳到第一处；服务器说邮箱报过了，也显示在邮箱旁边 | 改好后刷新页面，空着提交，光标在名字；三栏都填好，邮箱用 `lin@example.com`，邮箱旁边说“这个邮箱报过了” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 底稿：名字写“小林”，邮箱写 `xiaolin@example.com`，人数写 1。每试一种，只改说到的那几栏，别的照底稿填好。
- 五种填法：① 名字只打一个空格，邮箱 `a@b`，人数空着。② 人数写 0。③ 邮箱写 `lin`。④ 人数写 5。⑤ 邮箱写 `lin@example.com`，它其实报过了。
- 先讲：先试，记下页面怎么说。
- 必讲：①②⑤ 都显示“报上了”，③④ 只说“填写有误”，不知道错在哪一栏。
- 提示：① 空格算不算写了名字？ ② 空的和 5 比大小，是什么结果？ ③ 服务器回的 `ok` 是 `false`，代码看了没有？
- 过关前问：“人数错误”和“人数写 1 到 4”，哪句更有用？
- 参考答案：第二句。好的提示说清怎么改，不只说错了。

**第 2 步**
- 先讲：规矩单独放，不碰页面，就能很快地试很多种。
- 必讲：收下填的内容，返回一个对象，哪一栏有错就写哪一栏，没有错就是 `{}`。输入框里拿到的都是文字，人数要先换成数字，再看是不是整数。
- 怎么试：两个文件都用 `export` 和 `import`，引入时写全名 `./validate.js`。在 `react-signup` 里另开一个终端，运行 `node src/try-validate.js`。
- 提示：① 名字先 `trim()`。 ② 邮箱只查大概的样子：有 `@`，后面有点。 ③ 人数用 `Number.isInteger`，再看 1 到 4。
- 过关前问：邮箱规矩写得很严，会有什么坏处？
- 参考答案：会把真的邮箱挡在外面。只拦明显写错的，真假要靠发一封信去确认。

**第 3 步**
- 先讲：先问他，什么时候说最合适。
- 必讲：正在打字就说错，很烦；全填完再说，又太晚。常用的办法是：离开那一栏（`onBlur`）才说，说过以后，边改边更新。错误不用存，每次用 `validate(values)` 算；只存“哪几栏离开过”。
- 提示：① 加一个状态 `left`，离开时记下这一栏。 ② 只有离开过，又有错，才显示。 ③ 提示放在输入框后面，给它一个 `id`，输入框写上 `aria-invalid` 和 `aria-describedby`。
- 过关前问：那两个 `aria-` 是给谁的？
- 参考答案：读屏软件。有了它们，读到这一栏时，才说得出这里有错、该怎么改。只把边框变红，看不见的人和分不清颜色的人都不知道。

**第 4 步**
- 先讲：先试空着直接点报名，光标在哪。
- 必讲：提交时，把三栏都当成离开过，再找第一处错，`event.currentTarget.elements.name.focus()` 这样跳过去。服务器说的错另外存，合到同一个地方显示；一改那一栏，就清掉它。
- 提示：① 按钮不要因为有错就变灰，让人能点，点了告诉他。 ② `await` 之前，先把表单存进一个变量，之后 `event.currentTarget` 就没了。 ③ 看 `result.ok`，不对就按 `result.field` 放提示。
- 过关前问：网页上都查过了，服务器为什么还要查？
- 参考答案：别人可以不经过你的网页，直接把内容发给服务器。网页上的检查是为了方便人，服务器的检查才是把关。
- 补一句：真实项目里，栏目多了，常用 React Hook Form 管填写，用 Zod 写规矩。它们省的就是这几步的手工。

### 跳过小题的答案（只给 AI 看）

1. 会显示“报上了”。
2. 不好，人还没开始填。
3. 要。

### 常见错误（只给 AI 看）

- 用占位文字写规矩，一打字就看不见了。
- 提交失败，把填好的内容都清空。
- 只用红色表示错，没有文字。

### 讲清楚

1. 设计师想让按钮在填好之前一直是灰的。你会怎么说？
2. 英文试一句：When should a form show an error message?

答案要点（只给 AI 看）：

1. 灰着的按钮不会说还差什么，有人会卡住。可以让人点，点了就跳到第一处，说清怎么改。
2. After the user leaves the field or tries to submit, not while they're still typing. Once it's shown, it should go away as soon as it's fixed.

### 下一个主题

用 TanStack Query 管服务器数据。
