---
name: 给函数写类型
line: 函数的类型，就是它和用它的人说好的事。
need: 会写函数，会读简单的类型报错
time: 约 35 分钟
out: 一个少给、给错都会报的算价函数，和一个会用回调的通知函数
where: ts-signup
checked: 2026-12-25
---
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
- 提示：① 默认值写在参数的位置。 ② `return;` 什么都没给回，是什么类型？ ③ 换成 `throw new Error('数量至少是 1')`，它就不报了。
- 最后请他把 `'八十'` 那次调用删掉或改对。
- 过关前问：为什么抛出错误，它就不要求返回数字了？
- 参考答案：抛出以后，函数在那里就停了，不会给回任何东西。

**第 3 步**
- 先讲：函数也能当参数交进去，叫回调（callback）。它也有类型。
- 必讲：`send: (name: string) => void`，意思是“交给我一个函数，我会给它一个文字，不等它给回什么”。
- 提示：① 先写函数头，里面先空着。 ② 里面用 `for…of`，每次 `send(name)`。 ③ 调用时写 `name => console.log(name)`，这里的 `name` 不用写类型，它知道。
- 过关前问：调用时，`name` 为什么不用写类型？
- 参考答案：`send` 的类型已经说了会给它一个 `string`。

**第 4 步**
- 先讲：`async` 函数给回的不是数字，是“以后给你数字”的凭条。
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
