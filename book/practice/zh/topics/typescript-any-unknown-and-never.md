---
name: any、unknown 和 never
line: 一个是别查了，一个是先查再用，一个是不该走到这里。
need: 会收窄类型
time: 约 35 分钟
out: 一个读坏数据也不崩的函数，和一个漏了状态就报的函数
where: ts-signup
checked: 2026-12-25
---
## 主题 · any、unknown 和 never

### 开始前问

1. 别人的代码里见过 `any` 吗？猜猜他为什么写？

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

新建 `unknown.ts`：

```ts
function readSeats(text: string) {
  const data = JSON.parse(text);
  return data.seats.toFixed(0);
}

console.log(readSeats('{"seats":10}'));
console.log(readSeats('{"seat":10}'));
```

### 跳过小题

1. （第 1 步）`JSON.parse` 给回的是什么类型？
2. （第 2 步）`unknown` 的值，能直接取它的属性吗？
3. （第 3 步）把一个值放进 `never` 类型的变量，什么时候不会报？

### 学完能做到

- 用 `unknown` 代替 `any`，逼自己先查再用。
- 用 `never` 让漏掉的情况自己报出来。

### 不讲

类型断言的细节、从网上取数据，下一个主题会讲。

### 依据

[TypeScript：any](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#any)、[TypeScript：unknown](https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown)、[TypeScript：用 never 查有没有漏](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先跑 `npx tsc`，再运行，看哪一行崩；再把鼠标停在 `data` 上 | `npx tsc` 没说话，程序却崩了；看到 `data` 是 `any` |
| 2 | 给 `data` 写上 `unknown`，照它的要求一样样查，读不出来就说“名额读不出来” | 五段文字都不崩：对的显示 10，少一项、名额是文字、`null`、`3` 都显示那句话 |
| 3 | 写一个 `switch`，把三种状态变成中文，最后一格用 `never` 守着；再加一种 `'refunded'` | 加之前不报；加了马上报，说 `"refunded"` 放不进 `never`；补上就好 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：有的东西天生不知道是什么，比如一段文字读成的数据。
- 必讲：`any` 是“别查了”。`JSON.parse` 给回的就是 `any`，不是你写的，它也会悄悄进来。
- 提示：① 哪一次调用崩了？ ② 那段文字里，那一项叫什么？ ③ `data` 的类型里写着有 `seats` 吗？
- 过关前问：为什么开了严格检查，它还是没说？
- 参考答案：严格检查管的是“你没写、它也猜不出”的 `any`。这个 `any` 是 `JSON.parse` 明明白白写着给回的。

**第 2 步**
- 先讲：`unknown` 也是什么都能装，但不查清楚就不让用。
- 必讲：查的顺序：是不是对象，是不是 `null`，有没有那一项，那一项是不是数字。因为 `typeof null` 也是 `'object'`，所以 `null` 要单独查。
- 请他多加三次调用：`'{"seats":"10"}'`、`'null'`、`'3'`。
- 提示：① 写上 `const data: unknown = …`，它马上报，读一读。 ② 第一问：`typeof data === 'object' && data !== null`。 ③ 第二问：`'seats' in data`，第三问：`typeof data.seats === 'number'`，用 `&&` 连起来。
- 过关前问：`any` 和 `unknown`，都能装任何东西，差在哪？
- 参考答案：差在拿出来用的时候。`any` 随便用，错了到运行才知道；`unknown` 非得先查。

**第 3 步**
- 先讲：`never` 是“不可能有值”。每种情况都处理完了，剩下的就是 `never`。
- 必讲：在 `default` 里写 `const missed: never = status;`。都处理了，它不报；漏一种，那一种就会掉到这里，它就报。
- 提示：① 三种状态用联合类型写好，每种一个 `case`，各自 `return`。 ② `default` 里先放那一行，再抛一个错误。 ③ 加 `'refunded'`，只加在类型里，跑一次。
- 过关前问：为什么 `default` 里还要抛错误，类型不是已经查过了吗？
- 参考答案：真的数据可能从外面来，带着类型里没有的值。运行时要有人拦。

### 跳过小题的答案（只给 AI 看）

1. `any`。
2. 不能，要先查清楚它是什么。
3. 所有情况都已经处理过，根本走不到那里的时候。

### 常见错误（只给 AI 看）

- 把 `unknown` 又写成 `data as Course`，一步跳过了所有检查。
- 查了是不是对象，忘了 `null`。
- `switch` 里写了 `default: return ''`，以后漏了哪种都不会知道。

### 讲清楚

1. 接手的项目里有两百个 `any`，你会怎么办？
2. 英文试一句：What's the difference between any and unknown?

答案要点（只给 AI 看）：

1. 不一次改完。先不许加新的，再从最常出错、数据从外面进来的地方改起。
2. Both can hold anything. With `any`, TypeScript stops checking. With `unknown`, I have to check what it is before I use it.

### 下一个主题

从接口来的数据，类型信得过吗。
