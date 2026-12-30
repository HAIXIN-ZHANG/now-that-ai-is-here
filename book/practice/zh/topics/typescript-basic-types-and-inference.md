---
name: 基本类型和类型推断
line: 你没写类型，它也猜到了。那什么时候才要写？
need: 有 ts-signup 文件夹，知道 npx tsc 是做什么的
time: 约 25 分钟
out: 一张“要写、不用写”的小表
where: ts-signup
checked: 2026-12-25
---
## 讲解

合租屋的玄关，新买了一排挂钩。

第一天，有人把大门钥匙挂在最左边那个上。没有开会，也没有贴条子，从那天起，那就是挂钥匙的。后来谁往上面挂了一把滴水的伞，大家都说：哎，那是挂钥匙的。

### 第一样东西说了算

存成 `hook.ts`，放在上一个主题建的 `ts-notes` 里。没有的，照《为什么要类型，怎么跑起来》开头那几行建一个，一分钟。

```ts
let hook = '大门钥匙';
hook = '信箱钥匙';
hook = 3;
```

叫检查员来看一眼：

```text
$ npx tsc --noEmit hook.ts
hook.ts:3:1 - error TS2322: Type 'number' is not assignable to type 'string'.
```

第 2 行它没意见，换了一把钥匙，还是钥匙。第 3 行挂上来的是个数字。

你从头到尾没说过 `hook` 是什么。它看见头一样挂上去的是文字，就记下了：这里挂文字。这叫类型推断（type inference）。

`assignable` 这个词以后会天天见。别去背，心里换成“放得进”就行：数字，放不进挂文字的地方。

### 它记的是哪一种

不用猜它记了什么，去问它。在 VS Code 里把鼠标停在名字上，冒号后面那一截就是答案。常见的就几样：

- **`string`**：文字，长短不论。
- **`number`**：数字。整数、小数、负数，都算这一种。
- **`boolean`**：真或者假。
- **`string[]`**：一排文字。方括号是“一排这样的”。

都是小写。大写的 `String` 是另一样东西，看见了绕着走。

有一处会让人愣一下。把 `let` 写成 `const`，鼠标停上去，看到的不是 `string`，是 `"大门钥匙"` 这几个字本身。`const` 说好了不再换，它就索性记得更细。先放着，后面有一篇专门说它。

### 门边那只篮子

挂钩旁边还有只空篮子，谁也没说是放什么的。新建 `basket.ts`：

```ts
const basket = [];
basket.push('手套');
basket.push(2);
basket.push('电池');
console.log(basket);
```

检查员一句话也没有。鼠标停在最后一行的 `basket` 上，它说这是 `(string | number)[]`，一排东西，有的是文字，有的是数字。

空篮子没有第一样东西可看，它只好看你后来放了什么。放什么，它都点头。等哪天要数一数有几副手套，才翻出一个孤零零的 2。

那个 2 是谁放的，为什么，篮子不知道。它从来没被告诉过自己是只什么篮子。

### 猜不出来的时候，它会问

空篮子它不吭声，有的地方会。新建 `guest.ts`：

```ts
function welcome(guest) {
  return guest.trim() + '，伞放左边';
}

console.log(welcome(' 阿禾 '));
```

程序跑得好好的，检查员不干：

```text
$ npx tsc --noEmit guest.ts
guest.ts:1:18 - error TS7006: Parameter 'guest' implicitly has an 'any' type.
```

客人还没来，它从哪儿猜？下面第 5 行倒是有一位，可函数写在这儿，谁都能来用，它不肯拿头一位客人当规矩。

这里就得你开口了。冒号写在名字后面，再写上是哪一种。把第 1 行换成：

```ts
function welcome(guest: string) {
```

它就不问了。以后谁往里递个数字，报错落在递的那个人头上，不在函数里。

变量也能这么写，`let last: string;` 是先占个位，说好将来放文字。至于篮子该贴在哪儿、贴什么，练习里正好有一只。

### 条子贴多了

知道了怎么写，很容易每一行都写上：`let hook: string = '大门钥匙';`。

不算错。只是右边明明挂着一把钥匙，左边还要贴张纸，写“钥匙”。屋里要是每样东西都贴一张，真正要紧的那几张，就没人看了。

它猜得出的，让它猜。它只能干瞪眼的地方，你再说。拿不准是哪一种，先不写，把鼠标停上去看看。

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
let title = '英语';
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
- 过关前问：`let title: string = '英语';` 里的 `: string` 有用吗？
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
