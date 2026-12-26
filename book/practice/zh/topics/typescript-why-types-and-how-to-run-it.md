---
name: 为什么要类型，怎么跑起来
line: 一个字母打错，程序没报错，只是悄悄算错了。
need: 会用对象和函数，电脑上有 Node.js 22.18 以上
time: 约 35 分钟
out: 一个会替你查错的练习文件夹，后面 12 个主题都用它
where: ts-signup
checked: 2026-12-25
---
## 主题 · 为什么要类型，怎么跑起来

### 开始前问

1. 打错过一个名字，找了很久才发现吗？
2. 在终端里运行 `node -v`，显示的是几？

### 起始代码

请对方在一个新的地方运行这段，再用 VS Code 打开 `ts-signup`。后面的主题都接着用它：

```bash
mkdir ts-signup &&
cd ts-signup &&
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript
```

`node -v` 低于 22.18 的，先从 Node.js 官网装一个标着 LTS 的版本。

新建 `tsconfig.json`，照抄就行，后面有一个主题专门讲它：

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

再新建 `first.ts`：

```ts
const course = { name: '陶艺', seats: 10, signed: 3 };

function seatsLeft(seats: number, signed: number) {
  return seats - signed;
}

console.log(course.name, '还剩', seatsLeft(course.seats, course.signd));
```

### 跳过小题

1. （第 1 步）JavaScript 取一个不存在的属性，会报错吗？
2. （第 2 步）`npx tsc` 和 `node first.ts`，各做什么？
3. （第 3 步）类型检查没过，程序还能运行吗？

### 学完能做到

- 说得出类型能提前抓住哪一种错。
- 分得清“检查”和“运行”，知道该敲哪一条命令。

### 不讲

每一项设置的意思、怎么放进网页项目、打包。

### 依据

[TypeScript：基础](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)、[Node.js：直接运行 TypeScript](https://nodejs.org/en/learn/typescript/run-natively)、[Node.js：TypeScript 支持到哪里](https://nodejs.org/api/typescript.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 建好文件夹，先不改，运行 `node first.ts` | 看到“还剩 NaN”，说得出程序有没有报错 |
| 2 | 运行 `npx tsc`，照它说的位置改好，两条命令各再跑一次 | `npx tsc` 什么都不打印；`node first.ts` 显示“还剩 7” |
| 3 | 把最后一行里的 `course.signed` 换成 `'3'`，先猜两条命令各会怎样，再跑 | 一个报错，一个照样算出 7；说得出为什么结果碰巧对，也不该留着；最后改回来 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：TypeScript 就是 JavaScript，多了一样：可以写明每样东西该是什么。写明的那部分叫类型（type）。
- 必讲：`seats: number` 的意思是“这里要交一个数字”。
- 提示：① 看终端现在是不是在 `ts-signup` 里。 ② 先别找错在哪，只看结果。 ③ `NaN` 是“不是一个数”，算到一半有东西不是数字。
- 过关前问：程序算错了，它自己知道吗？
- 参考答案：不知道，没有报错。取不存在的属性得到 `undefined`，接着就算出了 `NaN`。

**第 2 步**
- 先讲：`tsc` 是 TypeScript 自带的检查员。它不运行程序，只读一遍，找对不上的地方。
- 必讲：报错开头是文件名和位置，`(7,63)` 是第 7 行第 63 个字。它还猜了一句 Did you mean 'signed'?
- 提示：① 先看是哪个文件、第几行。 ② 看单引号里的那个名字。 ③ 和第 1 行的名字比一比。
- 过关前问：VS Code 里那条红线，和 `npx tsc` 说的是同一件事吗？
- 参考答案：是，编辑器一直在旁边做同样的检查，所以打字的时候就看得到。

**第 3 步**
- 先讲：先猜，再跑。
- 必讲：Node.js 运行 `.ts` 时，只是把类型那部分去掉，不检查。所以检查要自己跑，或者让编辑器、自动检查替你跑。
- 提示：① `'3'` 有引号，是文字。 ② JavaScript 做减法时，会把文字试着变成数字。 ③ 换成加法会怎样？
- 过关前问：把减号换成加号，`10 + '3'` 是多少？
- 参考答案：`'103'`，文字接在了后面。所以减法对了只是碰巧。

### 跳过小题的答案（只给 AI 看）

1. 不会，给你 `undefined`，错要到后面才看得出来。
2. `tsc` 只检查类型，`node` 真的运行。
3. 能。运行时类型已经去掉了，没人拦。

### 常见错误（只给 AI 看）

- 看到 `node` 跑通了，就以为没有类型错误。
- 在别的文件夹里跑 `npx tsc`，它打印一大页帮助，或者问你要不要装一个叫 `tsc` 的包。别装，那不是 TypeScript。先 `pwd` 看自己在哪。
- 直接敲 `tsc`，说找不到命令。它装在这个文件夹里，要用 `npx tsc`。

### 讲清楚

1. 同事说“我们有测试，不需要类型”，你怎么说？
2. 英文试一句：What does TypeScript give you over JavaScript?

答案要点（只给 AI 看）：

1. 两样管的不一样。类型在打字时就查出名字写错、东西给错；测试查的是规矩算得对不对。类型对了，规矩照样可能写错。
2. It catches mistakes like wrong property names or wrong argument types before I run the code. The types are gone at runtime.

### 下一个主题

基本类型和类型推断。
