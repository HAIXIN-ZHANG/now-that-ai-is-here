---
name: 联合类型和字面量类型
line: 状态只有三种，就别让它写出第四种。
need: 会写对象类型
time: 约 30 分钟
out: 一个写错一个字母就报出来的报名状态
where: ts-signup
checked: 2026-12-25
---
## 主题 · 联合类型和字面量类型

### 开始前问

1. 一个报名，会有哪几种状态？你会用什么来表示？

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

新建 `status.ts`：

```ts
type Signup = { name: string; status: string };

const signups: Signup[] = [
  { name: '小林', status: 'paid' },
  { name: '小周', status: 'waitting' },
  { name: '阿May', status: 'cancelled' },
];

function label(status: string) {
  if (status === 'paid') return '已付款';
  if (status === 'waiting') return '等候中';
  return '已取消';
}

for (const signup of signups) console.log(signup.name, label(signup.status));
```

### 跳过小题

1. （第 1 步）状态写成 `string`，拼错了会报吗？
2. （第 2 步）`type Status = 'paid' | 'waiting'` 是什么意思？
3. （第 3 步）`const next = { status: 'paid' }`，这里的 `status` 是 `'paid'` 还是 `string`？

### 学完能做到

- 用几个固定的字，代替“随便什么文字”。
- 看得懂“Type 'string' is not assignable to type 'Status'”，知道去哪里改。

### 不讲

枚举（enum）、模板字面量类型。

### 依据

[TypeScript：联合类型](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#union-types)、[TypeScript：字面量类型](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types)、[TypeScript：as const](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-inference)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，看小周那行；再跑 `npx tsc` | 小周在等候，却显示“已取消”；`npx tsc` 一句也没说 |
| 2 | 写一个只有三种值的 `Status`，用在两个该用的地方，改好拼错的 | 报错指着 `waitting`，还猜出了 `waiting`；改完小周显示“等候中” |
| 3 | 先单独建一个 `next`：小陈，已付款；再把他加进 `signups`。看报错，用一种办法修好 | 四个人都打印出来，`npx tsc` 不报；说得出第一次为什么不收 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：这一步只看，不改。
- 必讲：对 TypeScript 来说，`'waitting'` 也是一段好好的文字，没有错。
- 提示：① 三行里哪一行不对？ ② 他的状态写的是什么？ ③ 顺着 `label` 走一遍，他落在哪一行？
- 过关前问：在真的报名系统里，这个错会怎么被发现？
- 参考答案：多半是小周打电话来问，为什么把他取消了。

**第 2 步**
- 先讲：类型可以是一个固定的字，这叫字面量类型（literal type）。竖线是“或者”，几种里的一种，叫联合类型（union type）。
- 必讲：`type Status = 'paid' | 'waiting' | 'cancelled';`，`Signup` 里的 `status` 和 `label` 的参数都要用它。
- 提示：① 先写出这一行。 ② 再找两处写着 `string` 的状态。 ③ 在 `label` 里打引号，看编辑器给不给你列出三个选项。
- 过关前问：在 `label` 里写 `status === 'payed'`，会怎样？
- 参考答案：也会报，因为三种里没有这个，永远不会相等。

**第 3 步**
- 先讲：先照自己的想法写，等它报。
- 必讲：对象里的值以后还能改，所以它只认成 `string`，不认成 `'paid'`。
- 提示：① 读报错最后一行：谁放不进谁？ ② 能不能一开始就告诉它，`next` 是一个 `Signup`？ ③ 另一种：`status: 'paid' as const`，意思是“就是这个字，不会变”。
- 过关前问：两种修法，你选哪一种？
- 参考答案：通常选写明 `const next: Signup`，别的项写错了也查得出来。

### 跳过小题的答案（只给 AI 看）

1. 不会，它只要是文字就行。
2. 只能是这两个字里的一个。
3. `string`，因为对象里的值以后可能改。

### 常见错误（只给 AI 看）

- 写成 `status: string | 'paid'`，等于还是随便什么文字。
- 用 `as Status` 把报错压下去。那是叫它相信你，拼错了也不会再说。
- 以为类型会拦住别人发来的数据。它只查你自己写的代码。

### 讲清楚

1. 产品说要加一种“已退款”，你从哪里改起？
2. 英文试一句：Why not just use string for the status?

答案要点（只给 AI 看）：

1. 先加进 `Status`，再看哪里要跟着处理。这里的 `label` 不会报，会显示成“已取消”，后面讲 `never` 的主题会把它也抓出来。
2. Because any typo is still a string. With a union, TypeScript only accepts the values I listed, and the editor suggests them.

### 下一个主题

类型收窄。
