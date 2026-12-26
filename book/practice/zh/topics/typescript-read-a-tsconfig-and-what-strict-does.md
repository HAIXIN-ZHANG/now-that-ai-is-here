---
name: 看懂 tsconfig 和 strict
line: 同一份代码，换一个设置，它就一句话都不说了。
need: 会看类型报错，知道 undefined 会让程序崩
time: 约 35 分钟
out: 一份每行都写得出意思的 tsconfig
where: ts-signup
checked: 2026-12-25
---
## 主题 · 看懂 tsconfig 和 strict

### 开始前问

1. 在别的项目里打开过 `tsconfig.json` 吗？看到哪一行最不懂？

### 起始代码

这一组共用一个文件夹 `ts-signup`。做过第一个主题的，进到里面接着用，不用重建。没有的，先运行这段：

```bash
mkdir ts-signup &&
cd ts-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript
```

用 VS Code 打开它，新建 `tsconfig.json`：

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "types": []
  },
  "include": ["*.ts"]
}
```

两条命令：`node 文件名` 真的运行，`npx tsc` 只检查类型。`npx tsc` 会检查这个文件夹里所有的 `.ts`，别的文件报的错，这次先不管。

新建 `strict.ts`：

```ts
function greet(name) {
  return '你好，' + name.trim();
}

const names = ['小林', '小周'];
const found = names.find(name => name === '阿May');
console.log(greet(found));
```

### 跳过小题

1. （第 1 步）`noEmit` 是什么意思？
2. （第 2 步）`strict` 关掉，最先少查哪两样？
3. （第 3 步）开了 `strict`，`names[5]` 会提醒你可能没有吗？

### 学完能做到

- 打开一份陌生的 tsconfig，说得出最要紧的几行。
- 说得出关掉 `strict` 的代价。

### 不讲

好几个 tsconfig 连在一起、路径别名、老浏览器的编译。

### 依据

[TypeScript：tsconfig.json 是什么](https://www.typescriptlang.org/docs/handbook/tsconfig-json.html)、[TypeScript：每一项设置](https://www.typescriptlang.org/tsconfig/)、[Node.js：直接运行时支持哪些写法](https://nodejs.org/api/typescript.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 给 `tsconfig.json` 的每一行写一句中文，不懂的去官方页面查 | 八行都有，说得出哪一行管“查得多严”，哪一行管“查哪些文件” |
| 2 | 把 `strict` 改成 `false`，两条命令各跑一次；再改回 `true`，把报出来的都修好 | 关掉时不报，程序照样崩；打开后先后看到两种报错；改完显示“没找到这个人” |
| 3 | 在最后加一行 `console.log(names[5].trim());`，看两条命令；再加一项设置让它报出来 | 看过不报却崩；加了 `noUncheckedIndexedAccess` 以后会报；修好了 |
| 4 | 新建 `enum.ts`，写 `enum Status { Paid, Waiting }` 再打印一个，看两条命令各说什么，然后删掉这个文件 | 两条命令都不同意；说得出哪一行设置是为了提前告诉你这件事 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`tsconfig.json` 是写给检查员的说明：查哪些文件，查多严，代码会在哪里跑。
- 必讲：先抓三样。`include` 查哪些文件；`strict` 查多严；`noEmit` 只检查，不生成 `.js`。
- 其余几行的意思：`target` 用多新的写法；`module` 照 Node.js 的规矩找别的文件；`erasableSyntaxOnly` 只许用去掉类型就能跑的写法；`types` 额外带哪些环境的类型，空着就是不带。
- 提示：① 这种文件里可以写 `//` 注释，直接写在行尾。 ② 官方页面用名字搜。 ③ 写不出来的先打问号，后面几步会碰到。
- 过关前问：Vite 之类的工具建的项目，为什么也常写 `noEmit`？
- 参考答案：生成网页文件是工具的事，这里只请它检查。

**第 2 步**
- 先讲：`strict` 是一组检查的总开关。
- 必讲：最有用的两样：参数没写类型要说（`noImplicitAny`），可能没有的值要先处理（`strictNullChecks`）。
- 提示：① 关掉以后，先跑 `npx tsc`，再 `node strict.ts`。 ② 打开以后，先修第一个报错，再跑一次，才看得到第二个。 ③ 找不到人的时候，在调用之前就说清楚。
- 过关前问：同事说“`strict` 太烦，关掉吧”，你怎么说？
- 参考答案：报的东西不会因为不看就没了，只是改成在用户那里崩。旧项目可以一样一样慢慢打开。
- 现在新的 TypeScript，`strict` 不写也是开着的。写明白，看的人不用猜。较老的版本不写就是关着的。

**第 3 步**
- 先讲：`strict` 也不是什么都查。
- 必讲：按位置取数组里的东西，它默认当成一定有。`noUncheckedIndexedAccess` 打开以后，才会说可能没有。它不在 `strict` 里，要另外写。
- 提示：① `names` 一共几个？ ② 设置加在 `strict` 下面，写 `true`，前一行别漏了逗号。 ③ 用 `?.` 和 `??` 修。
- 过关前问：为什么它不默认打开？
- 参考答案：官方没把它放进去。打开以后，很多明明有的地方也要多写一次判断。值不值得，由项目自己定。

**第 4 步**
- 先讲：有几种写法，不是去掉类型就能跑的，`enum` 是最常见的一种。
- 必讲：Node.js 直接跑 `.ts`，只会把类型抹掉。`enum` 要另外生成代码，所以它跑不了。`erasableSyntaxOnly` 让检查员先告诉你。
- 提示：① 先跑 `npx tsc`，读那句话。 ② 再跑 `node enum.ts`。 ③ 用几个固定的字代替：`type Status = 'paid' | 'waiting'`。
- 过关前问：旧项目里有很多 `enum`，它们坏了吗？
- 参考答案：没有。它们有打包或编译的那一步，会生成要的代码。只是不能直接交给 Node.js 跑。

### 跳过小题的答案（只给 AI 看）

1. 只检查，不生成文件。
2. 没写类型的参数，和可能是 `null`、`undefined` 的值。
3. 不会，要另外打开 `noUncheckedIndexedAccess`。

### 常见错误（只给 AI 看）

- 从网上抄一份五十行的设置，哪一行都说不清。
- 改了 tsconfig，编辑器还在说旧的。在 VS Code 里重启 TypeScript 服务，或者以 `npx tsc` 为准。
- 用 `// @ts-ignore` 一行一行盖住报错。

### 讲清楚

1. 接手一个 `strict` 关着的旧项目，你会怎么开？
2. 英文试一句：What does strict mode do in TypeScript?

答案要点（只给 AI 看）：

1. 先看打开会报多少，再从一项设置、一批文件开始，边改边合并，不一次全改。
2. It turns on a group of checks. The two I notice most are no implicit any, and having to handle null and undefined.

### 下一个主题

读懂一条很长的类型报错。
