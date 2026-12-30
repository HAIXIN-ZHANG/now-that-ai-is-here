---
name: Vite 做了什么：开发和构建
line: 双击网页是空的，敲 npm run dev 就好了，中间发生了什么？
need: 会写网页，会用 import，装过包
time: 约 40 分钟
out: 一个能边改边看、也能打包好的小项目
checked: 2026-12-25
---
## 讲解

六点半，巷口的豆浆摊。你要一杯，老板舀一勺豆子，当场磨。

后面的人要红豆的，她再舀一勺红豆。没人点的黑豆，一早上都在袋子里没动过。

### 有人点了，才磨

浏览器只喝豆浆，不啃豆子。TypeScript 就是豆子，带着类型的那些字，浏览器读不懂。

`npm run dev` 就是在你电脑上支了个摊子。浏览器要哪个文件，Vite 当场把那一个磨好递过去。没人要的，先不动。

用 Node.js 自带的东西，搭一个最小的。存成 `grind.mjs`，要 22.18 以上：

```js
import http from 'node:http';
import { stripTypeScriptTypes } from 'node:module';

const beans = {
  '/yellow.ts': 'const cups: number = 2;',
  '/black.ts': 'const lid: string = "蓝";',
};

const stall = http.createServer((req, res) => {
  console.log('现磨', req.url);
  res.end(stripTypeScriptTypes(beans[req.url]));
});
await new Promise((ok) => {
  stall.listen(0, '127.0.0.1', ok);
});

const { port } = stall.address();
const url = `http://127.0.0.1:${port}`;
const cup = await fetch(url + '/yellow.ts');
console.log(await cup.text());
stall.close();
```

打印出来：

```text
现磨 /yellow.ts
const cups         = 2;
```

终端里还会冒出一句 `ExperimentalWarning`，说这个函数还在试用，不碍事。

`cups` 后面空出来一截，原来写着 `: number`，擦掉了。Vite 用的是别的工具，擦得更干净，意思一样。

另一个文件从头到尾没被提起过。所以项目长到几百个文件，摊子还是一下就支起来，不用先把豆子全磨完。

### 改了配方，下一杯就变

摊子开着的时候，Vite 一直瞄着你的文件。你一存，它就跟浏览器说，哪一个变了，再来拿一次。

样式这种，它直接给换上，页面不用重来，这叫热更新。你填到一半的表单，还在那儿。

这也是为什么终端一直停在那里，不让你敲下一句。那是摊主还守在那儿，不是卡住了。收摊按 Ctrl + C。

### 要卖到外地，就得装瓶

有人要一千瓶，发到外省。总不能让一千个人都到巷口排队，等你一杯杯磨。

`npm run build` 是装瓶。豆子提前磨好，几十个小文件并成几个，没用到的倒掉，变量名压短，封好盖，码进 `dist`。

| | `npm run dev` | `npm run build` |
|---|---|---|
| 给谁 | 你自己 | 来看网站的人 |
| 什么时候磨 | 有人要了才磨 | 一次全磨好 |
| 图什么 | 改一行，马上看到 | 文件少，路上快 |
| 做完以后 | 摊子一直开着 | 命令自己结束 |

### 瓶盖上的批号

`dist` 里的文件，名字都怪怪的，后面拖着一串字母数字。照它的意思做一个，存成 `bottle.mjs`：

```js
import { createHash } from 'node:crypto';

function bottle(milk) {
  const mark = createHash('sha256')
    .update(milk)
    .digest('hex')
    .slice(0, 6);
  return `soy-${mark}.js`;
}

console.log(bottle('cups=2'));
console.log(bottle('cups=2'));
console.log(bottle('cups=3'));
```

打印出来：

```text
soy-b0f4d9.js
soy-b0f4d9.js
soy-0ef380.js
```

三瓶豆浆，两个批号。那一串是拿里面的东西算出来的，不是随手编的。

为什么费这个事，干脆都叫 `soy.js` 不行吗？想想外省那位，冰箱里还放着上个月的一瓶。

### 标签和配方

瓶身上的字，谁买走谁看得到。

Vite 也能把 `.env` 里的东西印到瓶身上，条件是名字用 `VITE_` 开头。比如接口的网址、城市的名字，印上去没关系。别的名字，它不印。

要是给密钥也起了个 `VITE_` 开头的名字，就等于把祖传配方印在标签上，发了一千瓶。瓶子可以收回来，看过的人收不回来，只能换配方。

### 收摊前看一眼

| 碰到的 | 多半是 |
|---|---|
| `localhost` 的网址发给朋友，他打不开 | 那是他自己电脑的 `localhost`。摊子在你家楼下。 |
| 代码改了，网上的没变 | 网上放的是上次装的瓶。重新构建，再放上去。 |
| 改了 `.env`，页面没反应 | 摊子开张时才读它。停掉，重新 `npm run dev`。 |

## 主题 · Vite 做了什么：开发和构建

### 开始前问

1. 用过 `npm run dev` 吗？你觉得它在做什么？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

要联网。请对方运行：

```bash
mkdir vite-signup &&
cd vite-signup &&
npm init -y &&
npm pkg set type=module scripts.dev=vite scripts.build="vite build" scripts.preview="vite preview" &&
npm install --save-dev vite &&
mkdir src
```

用 VS Code 打开，建好四个文件。`.ts` 里冒号后面是类型，没学过 TypeScript 也不要紧。

`index.html`：

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <title>课程报名</title>
  </head>
  <body>
    <h1>课程报名</h1>
    <p id="left"></p>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

`src/seats.ts`：

```ts
export function seatsLeft(seats: number, signed: number): number {
  return seats - signed;
}
```

`src/main.ts`：

```ts
import './style.css';
import { seatsLeft } from './seats.ts';

const left = document.querySelector('#left');
if (left) left.textContent = `还剩 ${seatsLeft(10, 3)} 位`;
```

`src/style.css`：

```css
body { font-family: sans-serif; color: #1f3a5f; }
```

### 跳过小题

1. （第 1 步）浏览器认得 TypeScript 吗？
2. （第 2 步）开发的时候，为什么改一行马上就看得到？
3. （第 3 步）`dist` 里的文件名为什么带一串乱码？

### 学完能做到

- 说得出开发时和上线前，Vite 各做了什么。
- 知道哪个文件夹是要放到网上去的。

### 不讲

React、Vite 的插件和设置文件、怎么放到网上。

### 依据

[Vite：开始](https://cn.vite.dev/guide/)、[Vite：为什么要有它](https://cn.vite.dev/guide/why)、[Vite：环境变量](https://cn.vite.dev/guide/env-and-mode)、[Vite：部署](https://cn.vite.dev/guide/static-deploy)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先双击 `index.html` 打开，再 `npm run dev`，打开它给的地址，比两次 | 第一次没有“还剩”，第二次有“还剩 7 位”；在 Network 里看到浏览器收到的 `seats.ts` 已经没有类型了 |
| 2 | 开着页面，把 `seatsLeft` 里多减 1，保存；再改样式的颜色，保存 | 没有手动刷新，数字变成 6，颜色也变了；最后改回来 |
| 3 | 运行 `npm run build`，看 `dist` 里有什么，和 `src` 比一比，再用 `npm run preview` 打开 | 说得出三个文件合成了几个、哪里变小了；预览里显示“还剩 7 位” |
| 4 | 新建 `.env`，写 `VITE_CITY=Perth` 和 `PAY_SECRET=do-not-ship`，在页面代码里打印两个，再构建，到 `dist` 里搜 | 一个能打印，一个是 `undefined`；`dist` 里搜得到 `Perth`，搜不到 `do-not-ship` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先看两次有什么不同，再说为什么。
- 必讲：浏览器不认 TypeScript，双击打开的文件也不许这样引别的文件。Vite 开了一个小服务器，浏览器要哪个文件，它就当场把那一个翻译好，再给出去。
- 提示：① 双击打开时，Console 里说了什么？ ② 用完了按 Ctrl + C 停下服务器。 ③ 在 Network 里点开 `seats.ts`，看它的内容。
- 过关前问：`npm run dev` 的时候，电脑上多出打包好的文件了吗？
- 参考答案：没有。它是边要边给，所以启动很快。

**第 2 步**
- 先讲：请他把浏览器和编辑器并排放着。
- 必讲：文件一保存，Vite 就告诉浏览器哪个变了。样式直接换，这叫热更新（HMR）；这个小页面的 `.ts` 变了，它就自动刷新整页。
- 提示：① 确认服务器还开着。 ② 看终端里多出来的那一行。 ③ 写成 `seats - signed - 1`。
- 过关前问：故意在 `.ts` 里写错一个类型，页面会停下来吗？
- 参考答案：不会。Vite 只去掉类型，不检查。这里看编辑器的红线就行。要用命令检查，得先把 `typescript` 装进项目，TypeScript 那一组讲。没装就别敲 `npx tsc`，它会去下载另一个同名的旧包。

**第 3 步**
- 先讲：开发时一个个给，用户那里不合适：文件多，来回也多。上线前要先打包。
- 必讲：`npm run build` 把代码合并、去掉没用的、压短名字，放进 `dist`。放到网上的只有 `dist`，不是 `src`。
- 提示：① 打开 `dist/assets`。 ② 文件名里那一串，内容变了它才变，浏览器就知道旧的能不能接着用。 ③ `dist` 双击打开也是空的，要用 `npm run preview`。
- 过关前问：`dist` 要提交到 Git 吗？
- 参考答案：一般不要，它随时能重新做出来，放进 `.gitignore`。
- 说明一下：`preview` 只是在自己电脑上看一眼打包结果，不是拿来给用户用的服务器。

**第 4 步**
- 先讲：先请他猜，写在 `.env` 里的，用户看不看得到。
- 必讲：用 `import.meta.env.VITE_CITY` 取。`VITE_` 开头的，会原样写进给用户的文件，谁都看得到。所以密钥永远不能用这个开头，也不能放进网页代码。
- 提示：① 改了 `.env`，要重新启动 `npm run dev`。 ② 构建完，在 `dist/assets` 的 `.js` 里搜。 ③ 这里的密钥是编的，不要拿真的来试。
- 过关前问：网页真的需要用密钥去调用一个付费接口，怎么办？
- 参考答案：密钥放在自己的服务器上，网页请服务器去调用。

### 跳过小题的答案（只给 AI 看）

1. 不认得，要先去掉类型。
2. 开发服务器盯着文件，一变就通知浏览器。
3. 内容变了名字才变，浏览器就不会一直用旧的。

### 常见错误（只给 AI 看）

- 把整个项目文件夹传到网上，而不是 `dist`。
- 同一个项目开了两份 `npm run dev`。新版 Vite 会报 `Found another Vite dev process`，关掉旧的那份就好；旧版会给第二份换个地址，别还看着旧的。
- 构建通过了，就以为类型也没错。

### 讲清楚

1. 同事问：“开发时好好的，上线后不对。”这两边哪里不一样？
2. 英文试一句：What does Vite do in development and in a build?

答案要点（只给 AI 看）：

1. 开发时是一个个文件当场翻译，上线用的是打包压缩过的，环境变量也可能不同。先在自己电脑上 `build` 加 `preview` 看一遍。
2. In development it serves each file on demand and updates the page as I save. For production it bundles and minifies everything into the dist folder.

### 下一个主题

ESLint 和 Prettier。
