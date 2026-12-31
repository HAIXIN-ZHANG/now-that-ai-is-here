---
name: 给函数写类型
line: 函数的类型，就是它和用它的人说好的事。
need: 会写函数，会读简单的类型报错
time: 约 35 分钟
out: 一个少给、给错都会报的算价函数，和一个会用回调的通知函数
where: ts-signup
checked: 2026-12-25
---
## 讲解

菜场门口配钥匙的师傅，摊子上立着一块牌子：钥匙留下，说几把，十五块一把。

没人问他怎么磨。牌子上写清楚了你给他什么，他还你什么，就够做成一笔生意。

有一回，有人递过去一把雨伞。

### 牌子的前半句

存成 `key.ts`，放在 `ts-notes` 里，也就是《为什么要类型，怎么跑起来》开头建的那个：

```ts
function copyKey(price: number, count = 1) {
  return price * count;
}

console.log(copyKey(15, 2));
console.log(copyKey(15));
console.log(copyKey('一把雨伞', 2));
```

```text
$ node key.ts
30
15
NaN
$ npx tsc --noEmit key.ts
key.ts:7:21 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

看报错的位置，第 7 行。师傅没做错什么，错的是递伞的那位。牌子立在摊子上，话说给每一个走过来的人。

`price` 后面的 `: number` 得自己写。师傅站在这儿，客人还没来，检查员没有东西可以猜。`count` 就不用，`= 1` 说的是不讲就配一把，它看见这个 1，知道是数字，也知道这一项可以不给。

可以不给的，都往后放。客人总不能跳过前面那句，直接说第二句。

### 牌子的后半句

师傅也找零钱。新建 `change.ts`：

```ts
function change(paid: number, price: number): number {
  if (paid < price) console.log('还差一点');
  else return paid - price;
}

console.log(change(50, 30) + 1);
```

小括号后面那个 `: number`，说的是还给你的是什么。

```text
$ npx tsc --noEmit change.ts
change.ts:1:47 - error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

意思是，有一条路走到头，什么也没还。钱给少了，师傅说了句“还差一点”，然后就看着你。

把后半句擦掉，`: number` 不写，会怎样？它自己猜出来：还你一个数字，也可能什么都没有。于是错搬了家，搬到第 6 行去了，说 `change(50, 30)` 可能是空的。错在师傅这儿，挨说的是客人。

所以给别人用的函数，后半句值得写。写了，漏掉的就在自己家里报。

### 配好了，打这个电话

人多的时候，把钥匙和电话留下，配好了他打给你。新建 `call.ts`：

```ts
function leaveKey(who: string, done: (message: string) => void) {
  done(`${who}，配好了`);
}

leaveKey('阿禾', message => console.log(message));
leaveKey('小满', message => console.log(Math.round(message)));
```

第二个参数说的是“到时候怎么找你”，它自己也是个函数。交进去等别人来叫的函数，叫回调（callback）。

它的类型读起来像一句话：`(message: string) => void`，打过来的时候，我会说一段文字；至于你回什么，我不等。`void` 就是那个“不等”。

```text
$ npx tsc --noEmit call.ts
call.ts:6:50 - error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

小满想把来电四舍五入，没成。`message` 你没写类型，它已经知道是文字了。牌子上写着的，接电话的人不用再抄一遍。

### 凭条不是钥匙

有种钥匙当场配不了，师傅撕张凭条给你，过几天来取。新建 `ticket.ts`：

```ts
async function orderKey(count: number): Promise<number> {
  return count;
}

const mine = orderKey(2);
console.log(mine.toFixed());
```

函数前面写了 `async`，还给你的就是凭条。`Promise<number>`，尖括号里说的是，凭这张条子，以后能取到什么。

```text
$ npx tsc --noEmit ticket.ts
ticket.ts:6:18 - error TS2339: Property 'toFixed' does not exist on type 'Promise<number>'.
```

拿着凭条往锁眼里插，插不进去。换成 `await orderKey(2)`，等到了，手里的才是数字。

这一条它拦得住，是因为凭条没有 `toFixed`。凭条能做的事，它就不会拦你了。哪些事是凭条也做得了的，练习里会撞见一件。

### 牌子越写越长

再加上材质、急不急、要不要钥匙圈，叫一次就成了 `copyKey(15, 2, true, false, true)`。哪个 `true` 是钥匙圈，得回去数。

超过三样，就改成递一张单子：`copyKey({ price: 15, count: 2, ring: true })`。顺序无所谓，每样都带着自己的名字。这时候牌子上写的，就是那张单子长什么样。

## 主题 · 给函数写类型

### 开始前问

1. 用别人写的函数，你最想先知道哪两件事？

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

新建 `total.ts`：

```ts
function total(price, count, discount) {
  return price * count - discount;
}

console.log(total(80, 2, 10));
console.log(total(80, 2));
console.log(total('八十', 2, 10));
```

### 跳过小题

1. （第 1 步）函数的参数，能靠推断省掉类型吗？
2. （第 2 步）返回类型不写也猜得出来，写上有什么用？
3. （第 4 步）`async` 函数里 `return 80`，外面拿到的是什么类型？

### 学完能做到

- 给参数、返回值、回调函数写类型。
- 看得出忘了写 `await`。

### 不讲

函数重载、`this` 的类型、剩余参数。

### 依据

[TypeScript：常用类型里的函数](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#functions)、[TypeScript：更多函数写法](https://www.typescriptlang.org/docs/handbook/2/functions.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，再给三个参数写上类型，跑 `npx tsc` | 看过两个 `NaN`；写上类型以后，报出后两次调用各错在哪 |
| 2 | 折扣改成可以不给，不给就是 0；写明返回 `number`；再加一句：数量不到 1 就 `return;`，看它怎么说，然后改成抛出错误 | `total(80, 2)` 得到 160；看过 `return;` 的报错；改完什么都不报 |
| 3 | 写 `notifyAll(names, send)`：给每个名字调用一次 `send`，把 `send` 的类型写清楚 | 传一个打印名字的函数能用；传一个要数字的，会报 |
| 4 | 写一个 `async` 的 `getPrice(id)`，拿它的结果乘 2；先不写 `await` | 看过 `NaN` 和报错；加上 `await` 得到对的数，返回类型写的是 `Promise<number>` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：参数的类型一定要自己写。函数在这里，用它的人在别处，它没有值可以猜。
- 必讲：写上以后，少给一个，说 Expected 3 arguments, but got 2；给错一种，说谁放不进谁。
- 提示：① 三个都是同一种类型。 ② 冒号写在参数名后面。 ③ 看报错在函数那行，还是调用那行。
- 过关前问：没写类型以前，它报的是什么？
- 参考答案：三个参数都“当成什么都行”，所以那两次错的调用，它看不出问题。少给一个的那次它也会提。

**第 2 步**
- 先讲：给了默认值 `discount = 0`，就可以不给，类型也猜得出来。
- 必讲：返回类型写在小括号后面：`): number {`。写上以后，里面漏了返回，错就报在函数里，而不是报在很远的用的地方。
- 提示：① 默认值写在参数的位置。 ② `return;` 什么都没返回，是什么类型？ ③ 换成 `throw new Error('数量至少是 1')`，它就不报了。
- 最后请他把 `'八十'` 那次调用删掉或改对。
- 过关前问：为什么抛出错误，它就不要求返回数字了？
- 参考答案：抛出以后，函数在那里就停了，不会返回任何东西。

**第 3 步**
- 先讲：函数也能当参数交进去，叫回调（callback）。它也有类型。
- 必讲：`send: (name: string) => void`，意思是“交给我一个函数，我会给它一个文字，不等它返回什么”。
- 提示：① 先写函数头，里面先空着。 ② 里面用 `for…of`，每次 `send(name)`。 ③ 调用时写 `name => console.log(name)`，这里的 `name` 不用写类型，它知道。
- 过关前问：调用时，`name` 为什么不用写类型？
- 参考答案：`send` 的类型已经说了会给它一个 `string`。

**第 4 步**
- 先讲：`async` 函数返回的不是数字，是“以后给你数字”的凭条。
- 必讲：类型写成 `Promise<number>`。尖括号里写的是，等到以后会拿到什么。
- 提示：① 里面简单返回一个数就行。 ② 先故意不写 `await`，看两条命令。 ③ `.ts` 文件最外层可以直接写 `await`。
- 过关前问：忘了 `await`，只是打印出来，TypeScript 会报吗？
- 参考答案：不会，凭条也能打印，看到的是 `Promise { … }`。拿去做算术才会报。所以看到这个字样，先想是不是漏了 `await`。

### 跳过小题的答案（只给 AI 看）

1. 不能，要自己写。只有交进去的回调，它的参数能从约定里猜出来。
2. 里面漏了返回、给错东西，错就报在函数里面，也给用的人看清楚。
3. `Promise<number>`。

### 常见错误（只给 AI 看）

- 把可以不给的参数放在必须给的前面，会报。可以不给的放最后。
- 参数越加越多，调用时变成 `total(80, 2, 0, true, false)`。超过三个，就改成交一个对象。
- 返回类型写成 `any`，外面就什么都查不到了。

### 讲清楚

1. 你会给每个函数都写返回类型吗？
2. 英文试一句：Do you always annotate return types?

答案要点（只给 AI 看）：

1. 给别的文件用的写上，当成说好的约定；几行的小函数，让它自己猜也行。跟着团队的习惯走。
2. I annotate exported functions, because the return type is part of the contract. For small local helpers I let TypeScript infer it.

### 下一个主题

泛型入门。
