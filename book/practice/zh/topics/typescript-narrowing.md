---
name: 类型收窄
line: 先问清是哪一种，才能放心用。
need: 会写联合类型
time: 约 35 分钟
out: 一个成功和失败都说得对的报名结果
where: ts-signup
checked: 2026-12-25
---
## 讲解

晚上九点，门铃响了。你穿着睡衣，先凑到猫眼上看了一眼。

送水的，去把空桶拎过来。楼下邻居，多半是来借东西的。要是没看就隔着门喊“空桶在这儿呢”，邻居手里那根葱，都不知道该不该开口借。

### 没看就喊

存成 `door.ts`，放在 `ts-notes` 里，也就是《为什么要类型，怎么跑起来》开头建的那个：

```ts
type Visitor =
  | { who: 'water'; bottles: number }
  | { who: 'neighbour'; borrow: string };

function answer(visitor: Visitor) {
  return `空桶 ${visitor.bottles} 个，给你`;
}

console.log(answer({ who: 'water', bottles: 2 }));
console.log(answer({ who: 'neighbour', borrow: '葱' }));
```

```text
$ node door.ts
空桶 2 个，给你
空桶 undefined 个，给你
$ npx tsc --noEmit door.ts
door.ts:6:24 - error TS2339: Property 'bottles' does not exist on type 'Visitor'.
  Property 'bottles' does not exist on type '{ who: "neighbour"; borrow: string; }'.
```

类型里的竖线，说的是门外两种人里的一种。报错有两行，头一行说不行，缩进去的那行说为什么：邻居那种，没有 `bottles`。

它不知道门外是谁。你也没告诉它，你看过了。

### 猫眼就是一个 if

把第 6 行换成：

```ts
  if (visitor.who === 'water') return `空桶 ${visitor.bottles} 个，给你`;
  return `要借${visitor.borrow}？等一下`;
```

```text
$ npx tsc --noEmit door.ts
$ node door.ts
空桶 2 个，给你
要借葱？等一下
```

没有新写法，就是平常的 `if`。你问了一句“是送水的吗”，它在旁边听着。答案是“是”的那一段里，门外只剩送水的，有 `bottles`。送水的已经打发走了，走到下一行的，只能是邻居，有 `borrow`。

把鼠标分别停在这两行的 `visitor` 上，看到的类型不一样。同一个名字，走到不同的地方，可能的人越来越少。这叫收窄（narrowing）。

能这么问，是因为两种人都有 `who` 这一格，而且填的字不一样。像胸牌，人人都别着，一看就知道是谁。自己设计这种类型，记得先发胸牌。

### 没有胸牌的

有的东西身上没地方别牌子。问人家住几楼，有人说 3，有人说 B1。新建 `floor.ts`：

```ts
function floorName(floor: number | string) {
  if (typeof floor === 'number') return `${floor} 楼`;
  return `地下，${floor.toUpperCase()}`;
}

console.log(floorName(3));
console.log(floorName('b1'));
```

打印出来：

```text
3 楼
地下，B1
```

`typeof` 问的是它是哪一种，数字答 `'number'`，文字答 `'string'`。问过了，下面就能放心叫它变大写。

只是这位门卫眼神有限。拿一排东西去问，它说 `'object'`；拿 `null` 去问，它也说 `'object'`。要认一排东西，得换个人问，`Array.isArray(x)`。

### 门缝里塞进来一张白纸

也有时候，门外没人，只是门缝里可能塞了张纸条。新建 `note.ts`：

```ts
function unfold(note: string | null) {
  if (note) return `纸条上写着：${note}`;
  return '没有纸条';
}

console.log(unfold('葱还你了'));
console.log(unfold(''));
console.log(unfold(null));
```

打印出来：

```text
纸条上写着：葱还你了
没有纸条
没有纸条
```

第二张，明明有人蹲下来塞了一张纸，只是忘了写字。你回他，没有纸条。

`if (note)` 问的是“这东西算不算数”，空文字在 JavaScript 里不算数，跟没有走了同一边。检查员不会提醒你，两条路上的类型都对，错的是你问的那句话。

想知道有没有纸条，就照直问：`note !== null`。数字里面，也有一张这样的白纸。

### 看过了，再替它说一遍？

有人嫌看猫眼麻烦，写成 `(visitor as { who: 'water'; bottles: number }).bottles`。`as` 是跟检查员说：别看了，就是送水的，我说的。

它信你。门外要真是邻居，又回到了开头，空桶 `undefined` 个。

## 主题 · 类型收窄

### 开始前问

1. 一个函数可能成功，也可能失败，你会让它给回什么？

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

新建 `narrow.ts`：

```ts
type Result =
  | { ok: true; seat: number }
  | { ok: false; reason: string };

function signUp(name: string, taken: number): Result {
  if (!name) return { ok: false, reason: '没写名字' };
  if (taken >= 10) return { ok: false, reason: '满了' };
  return { ok: true, seat: taken };
}

function show(result: Result) {
  return `报上了，座位 ${result.seat} 号`;
}

console.log(show(signUp('小林', 3)));
console.log(show(signUp('小周', 10)));
```

座位从 0 号开始数。

### 跳过小题

1. （第 1 步）一个值可能是两种之一，能直接用只有其中一种才有的那项吗？
2. （第 2 步）`if (result.ok)` 里面，TypeScript 知道些什么？
3. （第 3 步）`if (seat)` 碰到座位 `0` 会怎样？

### 学完能做到

- 用一个 `if` 让 TypeScript 知道现在是哪一种。
- 避开“把 0 当成没有”的坑。

### 不讲

自己写类型守卫，后面从接口取数据的主题会讲；`instanceof` 和类。

### 依据

[TypeScript：收窄](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)、[TypeScript：用一个共同的字段来分辨](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，再跑 `npx tsc`，读懂它的两行话 | 小周没报上，却显示“座位 undefined 号”；说得出报错第二行指的是哪一种结果 |
| 2 | 改 `show`：成功说座位，失败说原因 | 两行都说对了，`npx tsc` 不报 |
| 3 | 写 `toList(value: string \| string[])`：给一个名字或一排名字，都给回一排 | `toList('小林')` 和 `toList(['小林', '小周'])` 都给回数组，不报错 |
| 4 | 写 `seatText(seat: number \| null)`：有座位说几号，没有说“还没分到”；用 `0`、`3`、`null` 各试一次 | 三次都对，`0` 显示“座位 0 号” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`Result` 是两种之一。两种都有的项，随时能用；只有一种有的，要先问清楚。
- 必讲：报错第一行说哪里不行，第二行说为什么：失败的那种没有 `seat`。
- 提示：① 把两种结果各念一遍。 ② 哪一种没有 `seat`？ ③ 两种里都有的是哪一项？
- 过关前问：两种都有的 `ok`，有什么特别？
- 参考答案：一种里它一定是 `true`，另一种里一定是 `false`，正好用来分辨。

**第 2 步**
- 先讲：你用 `if` 问过了，它就知道在这个大括号里是哪一种。这叫收窄（narrowing）。
- 必讲：不用学新写法，就是平常的 `if`。它会跟着你的判断走。
- 提示：① `if (result.ok)` 里面返回第一句。 ② `if` 后面，它一定是另一种了。 ③ 把鼠标停在两处的 `result` 上，看显示的类型。
- 过关前问：在 `if` 里面，把鼠标停在 `result` 上，看到什么？
- 参考答案：只剩成功的那一种。

**第 3 步**
- 先讲：不是对象，就没有共同的那一项可以看。文字和数组，要用别的办法分。
- 必讲：`typeof value === 'string'` 能认出文字。数组要用 `Array.isArray(value)`，因为 `typeof` 对数组说的是 `'object'`。
- 提示：① 先处理一个名字的情况。 ② 一个名字，怎样变成一排？ ③ 剩下的一定是数组，直接给回去。
- 过关前问：为什么不分两种，直接写 `value.map(...)`？
- 参考答案：一段文字没有 `map`，它会报，运行时也会崩。

**第 4 步**
- 先讲：这一步只说要求，先让他写，再用 `0` 试。
- 必讲：`if (seat)` 会把 `0` 和空文字也当成没有。TypeScript 不会提醒，因为类型是对的，错的是意思。
- 提示：① 三个值都试过了吗？ ② `0` 走了哪一边？ ③ 直接问你想问的：`seat !== null`。
- 过关前问：TypeScript 为什么没拦住这个错？
- 参考答案：`0` 是数字，类型没错。它不知道你们的座位从 0 开始数。

### 跳过小题的答案（只给 AI 看）

1. 不能，要先判断是哪一种。
2. 它一定是成功的那种，所以有 `seat`，没有 `reason`。
3. 当成没有，走到另一边。

### 常见错误（只给 AI 看）

- 写成 `{ ok: boolean; seat?: number; reason?: string }`。每次都要猜，还会出现两样都有、两样都没有的结果。
- 用 `as` 告诉它“就是成功的那种”，跳过了判断。
- 在 `if` 外面又去用里面才有的那一项。

### 讲清楚

1. 为什么把结果写成两种，比写成一种、每项都打问号好？
2. 英文试一句：How does TypeScript know which case it is?

答案要点（只给 AI 看）：

1. 不可能的组合写不出来，用的人也非得先问成没成功。
2. I check a shared field like `ok` in an if statement. Inside that branch, TypeScript narrows the union to the matching case.

### 下一个主题

给函数写类型。
