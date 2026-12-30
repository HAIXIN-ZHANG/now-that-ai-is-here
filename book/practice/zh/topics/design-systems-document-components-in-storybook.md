---
name: 用 Storybook 写组件说明
line: 按钮早就做好了，新来的同事又写了一个。
need: 会写带 props 的 React 组件，会用 npm 装东西
time: 约 45 分钟
out: 一页看得见、点得动，还写着什么时候别用的按钮说明
where: react-signup
checked: 2026-12-26
---
## 讲解

染头发之前，店里会拿出一个铁环，上面系着一小撮一小撮的头发。

栗子棕，蜂蜜棕，冷棕。每撮下面挂个小牌。

没有这个环，两个人就只能对着空气，讨论什么叫“不要太黄”。

### 先做一个铁环

组件也需要这么一个地方，不用打开整个网站，不用登录，不用点到第三页，一眼看见它所有的样子。

不装任何东西，也能做一个。新建一个空文件夹，存成 `ring.html`，用浏览器打开：

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>样品</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; }
  .tag {
    display: inline-block; height: 28px; width: 120px;
    padding: 0 12px; line-height: 28px;
    border-radius: 14px; background: #e9dfd3; color: #4a3526;
  }
</style>
<h1>发色小牌</h1>
<h2>平常</h2>
<span class="tag">栗子棕</span>
<h2>名字很长</h2>
<span class="tag">阳光下偏一点点红的深栗子棕</span>
<h2>没有名字</h2>
<span class="tag"></span>
</html>
```

第一个，好看。第二个，字从小牌里掉了出来。第三个，一条光秃秃的底色，不知道是什么。

第一个谁都会试。后面两个，平时要等到真的有那么一种颜色，那么一个忘了填名字的人，才会在网站上碰见。摆在这儿，今天就看见了。

把 `height` 换成 `min-height`，`width` 换成 `max-width`，刷新，长的那个自己变高了。每次改完，从上往下扫一眼，坏没坏，都在这一页上。

### Storybook 是个大一点的环

[Storybook](https://storybook.js.org/docs/writing-stories) 做的就是这件事。它单独跑在一个地址上，左边是一串名字，点一个，右边就是那一撮。每一种样子，叫一个 story。

写出来差不多是这样。它要先装好才能跑，装的办法在练习里：

```js not-run
import { Tag } from './Tag.jsx';

export default { component: Tag };

export const Plain = {
  args: { children: '栗子棕' },
};
export const VeryLong = {
  args: { children: '阳光下偏一点点红的深栗子棕' },
};
```

`export default` 说这一页讲的是谁。下面每 `export` 一个，铁环上就多一撮。`args` 是递给组件的那些 props。

比自己写的那页强在哪？那些 props 会变成一排能拨的开关，改一个字，右边当场变，不会写代码的人也能玩。它还能把用法和说明排成一页。

版本不同，写法会有些出入。装好以后，照它自带的例子抄，最稳。

### 小牌上写什么

铁环最没用的一种，是每撮下面只写着编号。

“7.35”。然后呢？

会染的人知道，这个颜色在黑头发上，不先漂一下是看不出来的。这句话，编号里没有，颜色里也看不出来，得有个人写上去。

组件也是。有哪几种样子，叫什么，工具能替你列出来。什么时候该用，它也不知道。最值钱的常常是反过来的那句：这种情况别用它，用那个。写上为什么，后来的人碰到没写过的情况，才能自己想明白。

### 不用每根头发都系上去

三种样式，三种大小，停用不停用，能拼出十八种。全摆上去，没有人会看完。

摆大家真会用的，再加几个难看的：很长的，空的，只有一个符号的。难看的那几个，才是你下次改代码时要回来看的。

最怕的是环还挂在那儿，店里早就不进这个颜色了。客人指着说，我要这个，店员愣一下。发生过两次，就没人再去翻那个环了。改了组件，顺手把那一撮也换掉，趁手里还拿着剪刀。

## 主题 · 用 Storybook 写组件说明

### 开始前问

1. 你怎么知道一个项目里已经有哪些组件？翻文件夹，还是问人？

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

这个主题要两个文件。先看 `src/Button.jsx` 和 `src/ui.css`，有自己写的、想留的，就各抄一份。`npm run dev` 占着一个终端，在 VS Code 里再开一个，敲 `ls src` 看哪些名字用过了，再挑一个没用过的，比如 `cp src/Button.jsx src/Button-1.jsx`，看到新文件了再换。没有的文件就新建。`src/App.jsx` 不用动。

`src/Button.jsx`：

```jsx
const VARIANTS = ['primary', 'secondary', 'danger'];
const SIZES = ['small', 'medium', 'big'];

export function Button({ variant = 'secondary', size = 'medium', type = 'button', children, ...rest }) {
  if (!VARIANTS.includes(variant)) console.error('Button 没有这种 variant：' + variant);
  if (!SIZES.includes(size)) console.error('Button 没有这种 size：' + size);

  return (
    <button {...rest} type={type} className={`button button-${variant} button-${size}`}>
      {children}
    </button>
  );
}
```

`src/ui.css`：

```css
body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; color: #1c2733; }
.button { min-height: 44px; padding: 0 20px; border: 1px solid #75828e; border-radius: 8px; background: #ffffff; color: #1c2733; font: inherit; }
.button-primary { background: #1f5a96; color: #ffffff; }
.button-danger { background: #a3282c; color: #ffffff; }
.button-big { min-height: 56px; font-size: 1.25rem; }
.button-small { min-height: 32px; font-size: 0.875rem; }
.button:disabled { background: #ffffff; color: #1c2733; border-style: dashed; }
```

### 跳过小题

1. （第 1 步）Storybook 里看到的，是整个网站，还是一个一个的组件？
2. （第 2 步）组件在页面里好好的，到了 Storybook 里没有样式，多半是为什么？
3. （第 3 步）自动生成的说明，有哪一句是它写不出来的？

### 学完能做到

- 给一个组件写出几个 story，把每种样子摆出来。
- 写清什么时候用、什么时候别用，再拿难看的内容去试它。

### 不讲

用 Storybook 自动跑测试、截图对比、发布到网上、给它写插件。

### 依据

[Storybook：安装](https://storybook.js.org/docs/get-started/install)、[Storybook：写 story](https://storybook.js.org/docs/writing-stories)、[Storybook：自动生成说明](https://storybook.js.org/docs/writing-docs/autodocs)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 装上 Storybook，打开自带的例子，在 Controls 里改几个值 | 浏览器里看得到自带的按钮，改了值它跟着变；说得出多了哪些文件 |
| 2 | 给自己的 `Button` 写 story：三种样式、小号、停用 | 左边列表里有自己的按钮和五个样子，样式也对 |
| 3 | 打开自动说明页，加上“什么时候用”和“什么时候别用” | 说明页上有这两段，各至少两条，是用这个网站的例子写的 |
| 4 | 再加两个难看的：字特别长、只有一个“×”；看无障碍检查说什么 | 长字没有撑破；见过检查报“按钮没有名字”，并把它改好；说得出它漏掉了什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：Storybook 是组件的陈列架，和网站分开跑。每种样子单独摆出来，这叫一个 story。
- 必讲：在另一个终端里、`react-signup` 里面运行 `npm create storybook@latest -- --features docs a11y`。中间那个 `--` 不能少，它后面的才会交给 Storybook。它会装不少东西，还会改 `package.json`，加一个 `.storybook` 文件夹和一些例子。装完运行 `npm run storybook`，浏览器会打开它；要是装完已经自己打开了，就不用再敲。
- 提示：① 问到要不要装 `create-storybook`，是官方的，回答 `y`；问是不是第一次用，选哪个都行；问要不要装 TypeScript，选装：Controls 和说明页靠它读出有哪些 props，你的代码还是写 JavaScript。 ② 左边点自带的 Button，下面有 Controls。 ③ 看 `src/stories/` 里名字带 `.stories.` 的文件，和左边的列表对一对。
- 过关前问：这些 story，会跟着网站一起发给用户吗？
- 参考答案：不会。它是给开发的人看的，网站打包时不带上。
- 它默认会发匿名的使用统计，不想发，可以在命令最后加 `--disable-telemetry`。选项以“依据”里的安装页为准，变了就照新的来。

**第 2 步**
- 先讲：一个文件写一个组件，里面每个 `export` 是一种样子。
- 必讲：新建 `src/Button.stories.jsx`，写法照自带的那个例子抄，因为版本不同，写法会不同。第 11 版的例子大多长这样：
  ```jsx
  import preview from '../.storybook/preview';
  import { Button } from './Button.jsx';

  const meta = preview.meta({ component: Button });

  export const Primary = meta.story({
    args: { variant: 'primary', children: '报名' },
  });
  ```
  自带的例子要是写着 `export default`，就照那一种写，也能用，但一个文件里不要两种混着。`args` 就是传给组件的 props。
- 提示：① 名字用大写开头的英文：`Primary`、`Secondary`、`Danger`、`Small`、`Disabled`。 ② 按钮没有样式？样式原来是谁引入的，`Button.jsx` 自己引了吗？ ③ 在 `Button.jsx` 最上面加 `import './ui.css';`。
- 过关前问：在网站里没发现这个毛病，在 Storybook 里却发现了，为什么？
- 参考答案：网站里是 `App` 引入了样式，按钮一直沾光。单独拿出来，才看得出它自己少带了东西。

**第 3 步**
- 先讲：样子摆出来，还差一句话：该不该用它。
- 必讲：先看有没有自动说明页，就是列表里的 Docs。没有，就在 `meta` 里加 `tags: ['autodocs']`。说明写在 `Button.jsx` 里、`Button` 上面的 `/** … */` 注释里，它会自己搬过去，可以用 Markdown。
- 提示：① 什么时候用：想一想课程网站里，哪里该是主要的。 ② 什么时候别用：去另一个页面，该用按钮还是链接？一页放三个主要的呢？ ③ 每条写上理由，不只写“不要”。
- 过关前问：为什么要写“什么时候别用”？
- 参考答案：什么时候用，大家多半猜得到。用错的地方猜不到，等看见时已经上线了。

**第 4 步**
- 先讲：例子里的字都短短的，刚刚好。真的内容不会这么听话。
- 必讲：专门写几个难看的 story，以后谁改了按钮，来这里看一眼就知道坏没坏。无障碍检查在下面的 Accessibility 里，它能查出一部分，比如没有名字、对比度不够，查不出好不好用。
- 提示：① `LongText`：放一句二十个字以上的，把窗口拉窄看。 ② `IconOnly`：`children` 是 `×`，看检查说不说；再换成 `<span aria-hidden="true">×</span>`，意思是不念这个符号，再看一次；最后加上 `'aria-label': '不再显示英语课'`。 ③ Violations 下面写着的，先说清是什么问题，再改。
- 过关前问：检查全绿了，能说这个按钮谁都能用了吗？
- 参考答案：不能。它看不出“×”念出来别人懂不懂，也不会替你用键盘走一遍。
- 只写“×”时，它一条都不报，因为“×”也算有字；符号不念了，它才说按钮没有名字。两个按钮别人都听不懂，它只查出一个，所以光靠检查不够。

### 跳过小题的答案（只给 AI 看）

1. 一个一个的组件，每种样子单独摆。
2. 样式是别的文件引入的，组件自己没有带上。
3. 什么时候别用，和为什么。

### 常见错误（只给 AI 看）

- 把 `storybook` 装在了别的文件夹里。先敲 `pwd` 看看。
- 每种 props 的拼法都写一个 story，几十个没人看。只写有用处的。
- 组件改了，说明没跟着改，后来就没人信它了。

### 讲清楚

1. 你会怎样让新同事先来这里找，而不是自己再写一个？
2. 英文试一句：What is a story in Storybook?

答案要点（只给 AI 看）：

1. 放在好找的地方，写明什么时候用，能直接抄代码，看代码时也提醒一句已经有了。
2. A story shows one component in one state, like a disabled button. I write a story for each useful state, so people can see it and reuse it.

### 下一个主题

用现成的无样式组件。
