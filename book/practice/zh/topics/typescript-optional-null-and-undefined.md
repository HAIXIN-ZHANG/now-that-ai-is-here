---
name: 可选、null 和 undefined
line: 有的人没留电话，程序就倒在他那一行。
need: 会写对象类型
time: 约 30 分钟
out: 一个碰到空的也不会崩的名单
where: ts-signup
checked: 2026-12-25
---
## 主题 · 可选、null 和 undefined

### 开始前问

1. 表格里有一格是空的，可能有哪几种原因？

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

新建 `optional.ts`：

```ts
type Student = { name: string; phone?: string; cancelledAt: string | null };

const students: Student[] = [
  { name: '小林', phone: '0491 570 006', cancelledAt: null },
  { name: '阿May', phone: '', cancelledAt: '2026-12-01' },
  { name: '小周', cancelledAt: null },
];

function lastDigits(student: Student) {
  return student.phone.slice(-3);
}

for (const student of students) console.log(student.name, lastDigits(student));
```

### 跳过小题

1. （第 1 步）`phone?: string` 和 `cancelledAt: string | null`，差在哪？
2. （第 2 步）`??` 和 `||` 碰到空文字 `''`，结果一样吗？
3. （第 3 步）名字后面加一个 `!`，会不会多做一次检查？

### 学完能做到

- 用类型写明哪一项可能没有。
- 碰到可能没有的值，先处理，再使用。

### 不讲

`exactOptionalPropertyTypes`、数据库里的空值。

### 依据

[TypeScript：可选属性](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#optional-properties)、[TypeScript：null 和 undefined](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#null-and-undefined)、[MDN：空值合并](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先读类型，猜谁会让程序崩，再运行，再跑 `npx tsc` | 程序停在小周；`npx tsc` 指着 `student.phone`，说它可能是 `undefined` |
| 2 | 没留电话的显示“没留电话”；先用 `??`，再换成 `\|\|`，比阿May 那行 | 三个人都打印出来了；说得出阿May 那行两次为什么不同 |
| 3 | 用 `find` 找“小陈”，打印他的名字；找不到就说“没有这个人” | 程序不崩，`npx tsc` 不报，代码里没有用 `!` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`phone?` 的问号是“这一项可以不写”。`string | null` 是“一定要写，但可以写成空”。
- 必讲：没写的那一项，取出来是 `undefined`。`null` 是有人特地写上的“没有”。
- 提示：① 三个人里，谁没写 `phone`？ ② 看程序打印到谁就停了。 ③ possibly 'undefined' 是“可能没有”。
- 过关前问：`cancelledAt` 为什么不也写成问号？
- 参考答案：写成 `null` 就逼着每个人都交代一句“没取消”，不会是忘了填。

**第 2 步**
- 先讲：`?.` 是“有才往下取，没有就算了”。`??` 是“前面没有，就用后面的”。
- 必讲：`??` 只管 `null` 和 `undefined`。`||` 连空文字、`0`、`false` 也当成没有。
- 提示：① `student.phone?.slice(-3)` ② 后面接上 `?? '没留电话'`。 ③ 只换那两个符号，再跑一次。
- 过关前问：名额是 `0`，写成 `seats || 10`，会怎样？
- 参考答案：变成 10。满了的课又能报名了。所以数字要用 `??`。
- 阿May 留的是空文字，算不算留了电话，要由人来定。类型管不了这件事。

**第 3 步**
- 先讲：`find` 可能一个都找不到，所以它给回的类型里带着 `undefined`。这一步只说要求。
- 必讲：名字后面加 `!`，是你向它担保“一定有”。它信了，不再检查；真的没有，运行时照样崩。
- 提示：① 先把找到的存进一个变量。 ② 用 `if` 先看它有没有。 ③ `if (!found) … else …`
- 过关前问：什么时候可以用 `!`？
- 参考答案：真有把握，而且写得出理由的时候。多数时候写一个 `if` 更好，还能给出一句像样的话。

### 跳过小题的答案（只给 AI 看）

1. 前一个可以整项不写；后一个必须写，可以写 `null`。
2. 不一样。`??` 留着空文字，`||` 换成后面的。
3. 不会，只是叫检查员别说了。

### 常见错误（只给 AI 看）

- 一看到“可能是 undefined”就加 `!`。
- 每一项都打上问号，图省事。后面每次用都要先判断。
- 用 `if (student.phone)` 判断，把空文字也挡掉了，自己没发觉。

### 讲清楚

1. 表单里“备注”这一项，你会写成问号、`null`，还是空文字？
2. 英文试一句：What does the question mark mean in `phone?: string`?

答案要点（只给 AI 看）：

1. 哪种都行，但整个项目要统一，并说清“没填”是哪一种。常见的是没填就不带这一项。
2. The property may be missing. When I read it I get a string or undefined, so I have to handle both.

### 下一个主题

联合类型和字面量类型。
