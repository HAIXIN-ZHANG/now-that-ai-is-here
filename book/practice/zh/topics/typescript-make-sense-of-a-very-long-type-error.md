---
name: 读懂一条很长的类型报错
line: 报错有八行，要你改的只有一个字。
need: 会写对象类型和联合类型
time: 约 30 分钟
out: 一套读长报错的办法，和三个修好的错
where: ts-signup
checked: 2026-12-25
---
## 讲解

“剪刀在卧室，衣柜，左边那个铁盒里。”

你上楼，进卧室，开衣柜，摸到铁盒，打开。里面是一把指甲刀。

回来报告的时候，有的人只说一句“没有”。有的人从上楼梯开始讲。TypeScript 是第二种。

### 它把一路都讲了

存成 `scissors.ts`，放在 `ts-notes` 里，也就是《为什么要类型，怎么跑起来》开头建的那个：

```ts
type House = {
  floors: number;
  bedroom: { wardrobe: { box: { scissors: number } } };
};

function cutPaper(house: House) {
  return house.bedroom.wardrobe.box.scissors;
}

const home = {
  floors: 2,
  bedroom: { wardrobe: { box: { clippers: 1 } } },
};

console.log(cutPaper(home));
```

```text
$ npx tsc --noEmit scissors.ts
scissors.ts:15:22 - error TS2345: Argument of type '{ floors: number; bedroom: { wardrobe: { box: { clippers: number; }; }; }; }' is not assignable to parameter of type 'House'.
  The types of 'bedroom.wardrobe.box' are incompatible between these types.
    Property 'scissors' is missing in type '{ clippers: number; }' but required in type '{ scissors: number; }'.
```

头一行最长，也最没用。它把整栋房子从地基描述了一遍，然后说，不行。

往里缩一格，是在回答“哪儿不行”：`bedroom.wardrobe.box`，卧室，衣柜，铁盒。再缩一格，回答“怎么不行”：该有 `scissors`，里面是 `clippers`。

每缩进去一层，就是推开了一扇门。所以倒着看最快。

### 先看最后一行

三步，每次都一样：

1. 看开头的文件名和行号，知道是哪件事。
2. 跳到最后一行，看到底是谁跟谁对不上。
3. 往回看一两行，把路拼出来。

拼完了，用一句话说给自己听：铁盒里要有剪刀，来的是指甲刀。说得出这一句，这条报错就读完了，中间那些不用管。

层数多的时候，最后一行有时短得出奇，只说 `Type 'string' is not assignable to type 'number'`。那是最里面那个小格子的事，哪个格子，上面一行写着。

### 它指的地方，常常不是错的地方

开头说的是第 15 行，`cutPaper(home)`。可那一行没写错什么，错在第 12 行，往铁盒里放指甲刀的时候。

放的时候没人看着，因为 `home` 没说自己是 `House`。一直到第 15 行，有人拿着这栋房子去借剪刀，才第一次对上账。

那就早点对。把第 10 行换成：

```ts
const home: House = {
```

```text
$ npx tsc --noEmit scissors.ts
scissors.ts:12:33 - error TS2353: Object literal may only specify known properties, and 'clippers' does not exist in type '{ scissors: number; }'.
```

三行变成一行，指头也直接点在了指甲刀上。

以后碰到长得没法看的，除了硬读，还可以回头找找，是哪一样东西没写类型，一路混到了这里。给它写上，再跑一次。报错短了，多半就露馅了。

也有人写成 `as House`，也不报了。那是你说这栋房子没问题，铁盒里还是指甲刀。

### 门有好几扇，一扇也没进去

另一种长报错，开头是这样的。新建 `list.ts`：

```ts
const drawers = [1, 2, 3];
console.log(drawers.concat('四'));
```

```text
$ npx tsc --noEmit list.ts
list.ts:2:28 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type 'string' is not assignable to parameter of type 'number | ConcatArray<number>'.
```

`overload` 是说，同一个函数有几种用法。它把每种都试了一遍，都不对，这一回就挑了最后那种，讲给你听为什么不对。那种不一定是你想用的。

同一个毛病，旧一点的 TypeScript 是两种都讲。用法再多几种，能讲出一整屏。别挨个看，挑你本来想用的那一种，看它最后一行。这里说来说去，都是文字放不进一排数字。

### 修了一个，又来一个

改好一处，再跑，又冒出一条新的。不一定是改坏了。它拿着两样东西对账，碰到第一处对不上，常常就停在那儿说，后面的还没看呢。

看新的那一条，路变了没有。上回在铁盒，这回到了书房，就是往前走了。要是还在铁盒，才需要停下来想想，刚才那一下到底改没改对。

## 主题 · 读懂一条很长的类型报错

### 开始前问

1. 看到一大段红字，你通常先做什么？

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

新建 `receipt.ts`：

```ts
type Order = {
  id: string;
  student: { name: string; contact: { email: string; phone?: string } };
  items: { courseId: string; price: number }[];
};

function sendReceipt(order: Order, options: { language: 'zh' | 'en' }) {
  const sum = order.items.reduce((total, item) => total + item.price, 0);
  return `${order.student.name}：${sum}（${options.language}）`;
}

const order = {
  id: 'o1',
  student: { name: '小林', contact: { mail: 'lin@example.com' } },
  items: [
    { courseId: 'c1', price: 80 },
    { courseId: 'c2', price: '90' },
  ],
};
const options = { language: 'zh' };

console.log(sendReceipt(order, options));
```

### 跳过小题

1. （第 1 步）很长的报错，先看第一行，还是最后一行？
2. （第 2 步）修好一个，又冒出一个新的，是改坏了吗？
3. （第 3 步）怎样让报错直接指到写错的那一行？

### 学完能做到

- 从长报错里找出路径：哪一项的哪一项，要什么，给了什么。
- 把报错变短，而不是把它盖住。

### 不讲

泛型库里的超长报错、自己写条件类型。

### 依据

[TypeScript：看懂报错](https://www.typescriptlang.org/docs/handbook/2/understanding-errors.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先运行看金额，再跑 `npx tsc`，先不改，填一句话：哪一项的哪一项，要什么，给了什么 | 看到 `8090`；写出“`student.contact` 要有 `email`，给的是 `mail`” |
| 2 | 修好它，再跑；新冒出来的，也照那句话填一遍，再修；一直到不报 | 一共修了三处，每处都有一句话；运行显示 `170` |
| 3 | 把 `mail` 和 `'90'` 放回去，只给 `const order` 写上类型，再跑 | 两个错一次都报出来，行号就是写错的那两行；说得出为什么变短了；最后改好 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：长报错像剥洋葱，一层说一层的原因。往里缩进的每一行，都在回答上一行的“为什么”。
- 必讲：三步读法。先看文件和行号；再跳到最后一行，看到底谁不合谁；再从中间几行里拼出路径，比如 `student.contact`。
- 提示：① 第一行那一大串先跳过，那是整个对象的样子。 ② 最后一行说少了哪一项？ ③ 倒数第二行说的是在哪里。
- 过关前问：报错指着最后那行调用，错真的在那里吗？
- 参考答案：不在，在上面建 `order` 的地方。调用只是第一次拿它去对照。

**第 2 步**
- 先讲：一个地方不合，它就先停下来说这一个。修好了，才说得到下一个。
- 必讲：第二个最长，读法一样：最后一行是文字放不进数字，倒数第二行是 `price`，再往上是 `items`。中间那几行，是它在两种样子里挑出不合的那种。
- 提示：① 每次只看最后两行。 ② `items` 里哪一个的 `price` 和别人不一样？ ③ 第三个是 `options`：它只认成 `string`。想想状态那个主题里的 `next`。
- 过关前问：越修越多，怎样知道自己是在前进？
- 参考答案：看那句话里的路径变没变。每次说的都是新的地方，就是在前进。

**第 3 步**
- 先讲：错在这里，却在那里报，中间隔着一整个对象，话就长了。
- 必讲：在建它的那一行写上类型 `const order: Order = {`，它就在写错的那一项当场说。
- 提示：① 先把两个错放回去。 ② 只加类型，别的不动。 ③ 数一数，报错从几行变成了几行。
- 过关前问：同事加了 `as Order`，报错也没了，一样吗？
- 参考答案：不一样。那是叫它相信你，查得松多了，错还可能留在里面。写 `: Order` 是请它对照。

### 跳过小题的答案（只给 AI 看）

1. 看过行号，就先看最后一行。
2. 多半不是，是原来被挡住的下一个。
3. 在建这个值的地方写上类型。

### 常见错误（只给 AI 看）

- 一看到长的，就整段贴给 AI 照着改。可以问，但先自己填好那句话，再对一对它说的。
- 用 `as any` 把它盖住。
- 看到 No overload matches this call 就慌。意思是这个函数有好几种用法，一种都对不上。先看它后面说的那一种，读法一样。

### 讲清楚

1. 带一个新来的同事读长报错，你会先教他哪一步？
2. 英文试一句：How do you read a long TypeScript error?

答案要点（只给 AI 看）：

1. 先不看中间，看行号和最后一行，再说出“哪一项，要什么，给了什么”。
2. I check the file and line, then read the last line first, because it says what really doesn't match. Then I read upwards to find the path.

### 下一个主题

去下一组《Node、npm 和构建工具》，看装包和打包那一层。
