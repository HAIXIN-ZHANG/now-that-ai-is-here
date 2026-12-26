---
name: 基本类型和类型推断
line: 你没写类型，它也猜到了。那什么时候才要写？
need: 有 ts-signup 文件夹，知道 npx tsc 是做什么的
time: 约 25 分钟
out: 一张“要写、不用写”的小表
where: ts-signup
checked: 2026-12-25
---
## 主题 · 基本类型和类型推断

### 开始前问

1. 名额是 `10` 和 `'10'`，用起来有什么不同？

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

新建 `basic.ts`：

```ts
let title = '陶艺';
let seats = 10;
const open = true;
const tags = ['周末', '新手'];

seats = '12';
tags.push(3);

const waiting = [];
waiting.push('小林');
waiting.push(5);

console.log(title, seats + 1, open, tags, waiting);
```

### 跳过小题

1. （第 1 步）`let seats = 10;` 没写类型，它知道 `seats` 是什么吗？
2. （第 2 步）一开始放了数字的变量，后来能放文字吗？
3. （第 3 步）空数组为什么最好自己写上类型？

### 学完能做到

- 看得出一个变量被认成了什么类型。
- 只在有用的地方写类型，不到处都写。

### 不讲

`bigint`、`symbol`、元组、枚举。

### 依据

[TypeScript：常用类型](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)、[TypeScript：类型推断](https://www.typescriptlang.org/docs/handbook/type-inference.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜前四个变量各是什么类型，再把鼠标停在名字上看 | 一张四行的表：我猜的、它说的；`tags` 那行是 `string[]` |
| 2 | 先运行，看 `seats + 1` 显示成什么；再跑 `npx tsc`，修好它说的两处 | 看过 `121`；改完这两处不再报，运行显示 `13` |
| 3 | `waiting` 里混进了 `5`，它却没报。只在一处写上类型，让它报出来，再改好 | 看到 `npx tsc` 指着 `push(5)` 那一行；改完什么都不报 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：你给了一个开头的值，它就从这个值猜出类型，这叫类型推断（type inference）。
- 必讲：最常用的三个是 `string` 文字、`number` 数字、`boolean` 真假。一排文字写成 `string[]`。
- `open` 那行显示的是 `true`，不是 `boolean`。因为 `const` 不会再换，它认得更细。一句带过，后面有一个主题专门讲。
- 提示：① 鼠标停在变量名上，别停在值上。 ② 冒号后面那一截就是类型。 ③ 方括号跟在后面，是“一排这样的东西”。
- 过关前问：整数和小数，在这里是两种类型吗？
- 参考答案：不是，都是 `number`。

**第 2 步**
- 先讲：类型定了，就不能中途换。这正是要它帮忙的地方。
- 必讲：报错 Type 'string' is not assignable to type 'number'，照字面读：文字，放不进一个要数字的地方。
- 提示：① 第一处：去掉哪两个符号，它就是数字了？ ② 第二处：标签本来想加什么？编一个文字的。 ③ 改一处，重跑一次。
- 过关前问：为什么会显示 `121`？
- 参考答案：`'12'` 是文字，`+` 就把 `1` 接在了后面。

**第 3 步**
- 先讲：空数组没有值可以猜，它只好看你后来放了什么，放什么都收。
- 必讲：写在名字后面：`const waiting: string[] = [];`。以后放错，错就报在放错的那一行。
- 提示：① 该写在哪一行：建的时候，还是放的时候？ ② 冒号写在名字和等号中间。 ③ 照 `tags` 显示的那种类型来写。
- 过关前问：`let title: string = '陶艺';` 里的 `: string` 有用吗？
- 参考答案：没坏处，但多余，它自己猜得到。值得写的是：空数组、先声明后给值的变量、函数的参数。

### 跳过小题的答案（只给 AI 看）

1. 知道，从 `10` 猜出是 `number`。
2. 不能，`npx tsc` 会报。
3. 没有东西可以猜，放什么都收，放错了也不说。

### 常见错误（只给 AI 看）

- 写成大写的 `String`、`Number`。要用小写的。
- 为了让报错消失，写成 `any`。那等于叫它别查了，后面会专门讲。
- 每一行都写类型，读起来像填表。

### 讲清楚

1. 你会在哪三种地方自己写类型？
2. 英文试一句：When do you add a type annotation?

答案要点（只给 AI 看）：

1. 空数组，先声明后给值的变量，函数的参数。
2. I let TypeScript infer the obvious ones. I annotate function parameters, empty arrays, and variables that get their value later.

### 下一个主题

对象类型：type 和 interface。
