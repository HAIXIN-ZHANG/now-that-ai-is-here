---
name: 为什么要类型，怎么跑起来
line: 一个字母打错，程序没报错，只是悄悄算错了。
need: 会用对象和函数，电脑上有 Node.js 22.18 以上
time: 约 35 分钟
out: 一个会替你查错的练习文件夹，后面 12 个主题都用它
where: ts-signup
checked: 2026-12-25
---
## 讲解

出门一周，给阳台上的薄荷买了个自动浇水器。几点浇，浇多少，都设好了。回来一看，水箱还是满的，薄荷趴在盆沿上。

原来水量填错了一格。机器没有报错。它每天早上八点准时醒来，很有礼貌地，一滴也没浇。

### 浇了 NaN 毫升

把这台机器写成程序。先找块空地方，走进去，看一眼站对了没有：

```text
$ cd ~
$ mkdir ts-notes && cd ts-notes
$ pwd
/Users/lin/ts-notes
```

最后那行的末尾是 `ts-notes`，才往下走。说 `File exists` 的，换个名字再来一遍。然后请一位检查员进门，等会儿用得上：

```bash
npm init -y &&
npm pkg set type=module &&
npm install --save-dev typescript@7.1.2
```

版本写死，是为了让你看到的字和这里一样。这个文件夹后面几篇接着用，和练习里的 `ts-signup` 分开放。

存成 `pot.ts`：

```ts
const pot = { plant: '薄荷', ml: 200 };

function water(ml: number, days: number) {
  return ml * days;
}

const total = water(pot.mI, 7);
console.log(`${pot.plant}：${total} 毫升`);
```

直接用 Node.js 跑，要 22.18 或更新的版本：

```text
$ node pot.ts
薄荷：NaN 毫升
```

`NaN` 的意思是“这不是个数”。没有报错，程序很满意地结束了。

错在第 7 行，`pot.mI`，最后那个是大写的 i。对象里没有这一项，JavaScript 不会叫出来，它给你一个 `undefined`，拿去乘 7，就乘出了这么个东西。人眼看半天也看不出来，换个字体，两个字母长得一模一样。

### 请人先读一遍

刚才请进门的那位，叫 `tsc`。它不浇水，只把说明书读一遍：

```text
$ npx tsc --noEmit pot.ts
pot.ts:7:25 - error TS2339: Property 'mI' does not exist on type '{ plant: string; ml: number; }'.
```

下面还有几行，把那一处抄出来，画了波浪线。先看头一行就够：`pot.ts` 第 7 行，第 25 个字符；没有 `mI` 这一项；你那个对象里有的是 `plant` 和 `ml`。

第 3 行里多出来的 `ml: number`，是写给它看的，说这里要交一个数字。这种说明叫类型（type）。TypeScript 就是 JavaScript，加上可以写这种说明。

`pot` 那一行你什么也没写，它自己看出来了。不是每样东西都得贴条子。

把 `mI` 改成 `ml`，再叫它读一遍。这回它一个字也不说。没话说，就是没找到毛病。

### 它拦不住机器

故意给错一样东西。把第 7 行换成：

```ts
const total = water('两百', 7);
```

两边都问问：

```text
$ npx tsc --noEmit pot.ts
pot.ts:7:21 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
$ node pot.ts
薄荷：NaN 毫升
```

一位说不行，一位照跑不误。

Node.js 碰到 `ml: number` 这样的说明，当成空白，剩下的就是普通 JavaScript。它不检查，也不等人检查。所以这是两件事：`npx tsc` 读，`node` 跑。读出毛病还硬要跑，没有人拦你。

好在平时不用总惦记着敲第一条。VS Code 里那条红色波浪线，就是同一位检查员站在你背后，边看边画的。

### 填对了格子，淹死了花

```ts
const total = water(2000, 7);
```

把第 7 行再换成这样，两边都没意见。2000 是个数字，格子也填对了。至于薄荷一天喝不喝得下两升，类型不知道。

它认得出放错格子的东西，认不出写错的分量。后面这种，要靠测试，或者靠一个养过薄荷的人。

### 刚开始容易卡在这儿

| 看到的 | 多半是 |
|---|---|
| 问你要不要装一个叫 `tsc` 的包 | 你不在 `ts-notes` 里。答 n，走回来再敲。那个包是另一样东西。 |
| `command not found: tsc` | 少了前面的 `npx`。它装在这个文件夹里，不在 PATH 上。 |
| `Unknown file extension ".ts"` | Node.js 太旧，`node -v` 看一眼。 |
| `node` 跑通了，编辑器里还是红的 | 都没错。一个只管跑，一个只管读。 |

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
const course = { name: '英语', seats: 10, signed: 3 };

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
- 必讲：先找文件名 `first.ts`，后面两个数是第 7 行、第 63 个字，再看它说的 `signd`。它还猜了一句 Did you mean 'signed'?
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
