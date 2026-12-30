---
name: 联合类型和字面量类型
line: 状态只有三种，就别让它写出第四种。
need: 会写对象类型
time: 约 30 分钟
out: 一个写错一个字母就报出来的报名状态
where: ts-signup
checked: 2026-12-25
---
## 讲解

公司要做文化衫，发了一张表，请大家填尺码。

收回来的有：L，l，大，加大一点点，跟去年一样。还有一位，写了他的腰围。

### 格子太大了

存成 `shirt.ts`，放在 `ts-notes` 里，也就是《为什么要类型，怎么跑起来》开头建的那个：

```ts
type Size = string;
type Order = { who: string; size: Size };

const orders: Order[] = [
  { who: '阿禾', size: 'M' },
  { who: '小满', size: 'l' },
];

function shelf(size: Size) {
  if (size === 'S') return '左边架子';
  if (size === 'M') return '中间架子';
  if (size === 'L') return '右边架子';
  return '没有这个码';
}

for (const { who, size } of orders) {
  console.log(who, shelf(size));
}
```

```text
$ npx tsc --noEmit shirt.ts
$ node shirt.ts
阿禾 中间架子
小满 没有这个码
```

检查员没话说，小满没衣服穿。

第 1 行给 `string` 起了个名字，叫 `Size`。名字挺好听，里面还是随便什么文字都行。小写的 `l` 是文字，“跟去年一样”也是文字，它有什么可说的？

### 换成三个圈

聪明的做法，是一开始就别给空格，印三个圈，打勾。把第 1 行换成：

```ts
type Size = 'S' | 'M' | 'L';
```

```text
$ npx tsc --noEmit shirt.ts
shirt.ts:6:16 - error TS2820: Type '"l"' is not assignable to type 'Size'. Did you mean '"L"'?
```

连他想勾哪个，都替你问了。

`'S'` 出现在写类型的地方，意思不是“一段文字”，是“就这一个字母，别的不行”。这叫字面量类型（literal type）。几个用竖线连起来，是“这几个里的一个”，叫联合类型（union type）。

打字的时候更看得出好处。在 `size:` 后面敲一个引号，编辑器会把三个选项摆出来，等你挑。填表的人想写腰围，也没地方写。

竖线两边也可以是不一样的东西，比如 `number | string`，楼层有人写 3，有人写 `'B1'`。只是这时候你手里拿的到底是哪一种，得先看清楚才能用，那是下一个主题的事。

### 铅笔写的，和钢笔写的

三个圈印好了，还是有人被拦在外面，自己觉得很冤。新建 `pen.ts`：

```ts
type ShirtSize = 'S' | 'M' | 'L';

let pencil = 'M';
const pen = 'M';

const first: ShirtSize = pen;
const second: ShirtSize = pencil;
```

```text
$ npx tsc --noEmit pen.ts
pen.ts:7:7 - error TS2322: Type 'string' is not assignable to type 'ShirtSize'.
```

两个写的都是 M。只有第 7 行过不去。

`const` 像钢笔，写下了就不会改，它看了一眼，记住这就是 `'M'`。`let` 是铅笔写的，待会儿擦了改成腰围也说不定，它只敢记“这里是一段文字”。一段文字，当然不能保证是三个里的一个。

所以这句报错不是说你填错了，是说它不敢保证。认出这句话，能省下好些对着 `'M'` 干瞪眼的时间。

办法是把话说在前头：`let pencil: ShirtSize = 'M';`。铅笔还是铅笔，只是从此只能在三个里面改。

还有一种地方，看着像钢笔，其实是铅笔。`const` 建的对象，名字不能换，里面的格子可是能改的。练习里会碰到一位，到时候别急着怪它。

### 圈印得对不对，它不管

三个圈是你印的。今年加了 XL，忘了印，来一位大个子，一样填不了，这回是表错了。

印之前先问清楚一共有几种。种类不固定、天天在加的，比如人名，比如菜名，就老老实实留空格。三五种，几年不变的，才值得印成圈。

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
