---
name: 用 Vitest 测一个函数
line: 三个人该打折却没打，差的就是一个等号。
need: 会写函数，知道测试要从规矩来
time: 约 40 分钟
out: 一组存一下就自动跑的测试，算钱和算日子都管
checked: 2026-12-26
---
## 主题 · 用 Vitest 测一个函数

### 开始前问

1. 一个算价钱的函数，你会拿哪几个数去试？

### 起始代码

这一组接着用 React 那一组的项目 `react-signup`。它和做报名页的 `course-signup` 是两个项目，互不影响。电脑上已经有 `react-signup` 的，用 VS Code 打开它，在它的终端里运行 `npm run dev` 接着用，不用重建。没有的，先敲 `node -v`，要 22.12 以上，没有或太旧就从官网装 LTS 版，装好后关掉终端重新打开，再敲一次 `node -v`；再到平时放练习的地方，不要在别的项目里，运行这段，然后用 VS Code 打开它：

```bash
npm create vite@latest react-signup -- --template react --no-interactive &&
cd react-signup &&
npm install
```

它可能会问要不要装 `create-vite`，那是 Vite 官方的，回答 `y`。

看到 `Operation cancelled`，是这里已经有一个 `react-signup`：里面的文件没动，但后面两行可能还是跑了。先停下，敲 `pwd`：最后是 `react-signup`，就是已经进到里面了，用 `ls` 看有什么；不是，就用 `ls react-signup` 看。是上次的，就接着用；不是，就换个新名字再建：已经进到里面的，先用 `cd ..` 退出来，再把那段里的两处 `react-signup` 都换掉。

装好后运行 `npm run dev`，用浏览器打开它给的地址，开发者工具的 Console 一直开着。

这个主题只用终端，`npm run dev` 开不开都行。先敲 `ls src`，已经有 `price.js`、想留的，就先抄一份成没用过的名字。再新建 `src/price.js`：

```js
// 每人 19.9 元。3 个人起，每人 17.9 元。人数至少 1 个。
export function priceFor(people) {
  const each = people > 3 ? 17.9 : 19.9;
  return { people, total: each * people };
}

// 离开课还有几天，今天开课就是 0
export function daysLeft(startsOn) {
  const today = new Date().toISOString().slice(0, 10);
  return (new Date(startsOn) - new Date(today)) / (24 * 60 * 60 * 1000);
}
```

### 跳过小题

1. （第 1 步）比两个对象，用 `toBe` 还是 `toEqual`？
2. （第 2 步）`17.9 * 3` 在 JavaScript 里等于 53.7 吗？
3. （第 4 步）函数里用了“今天”，测试明天还会过吗？

### 学完能做到

- 用 Vitest 写测试，看懂它说哪里不一样。
- 测边上的数、该报错的情况，和跟日期有关的函数。

### 不讲

测组件和接口，后面的主题会做；覆盖率；很大的项目怎么跑得更快。

### 依据

[Vitest：开始](https://vitest.dev/guide/)、[Vitest：expect](https://vitest.dev/api/expect)、[Vitest：假的日期](https://vitest.dev/guide/mocking/dates)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 装 Vitest，写第一个测试：一个人的价钱；用 `toBe` 试一次，再改成 `toEqual` | 存一下文件它就自己重跑；说得出 `toBe` 为什么不过 |
| 2 | 用一张表测 1、2、3、4 个人，修好 `priceFor` | 改之前只有 3 个人那条不过；改好后四条都过 |
| 3 | 写出 0 个人该怎样，先看它红，再让函数报错 | 0 个人会报错，说明里有“人数”两个字 |
| 4 | 测 `daysLeft`，让它不管哪天跑都一样 | 还有三天、就是今天、已经过了一天，三条都过 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：Vitest 替你找出测试、跑一遍、说清哪里不一样。
- 必讲：运行 `npm install -D vitest`，在 `package.json` 的 `scripts` 里加 `"test": "vitest",`，再运行 `npm test`。它会一直开着，存一次跑一次，按 `q` 退出；只想跑一次，用 `npx vitest run`。
- 没写过的人，先给他看样子：
  ```js
  import { expect, test } from 'vitest';
  import { priceFor } from './price.js';

  test('一个人是 19.9 元', () => {
    expect(priceFor(1)).toBe({ people: 1, total: 19.9 });
  });
  ```
- 提示：① 文件叫 `src/price.test.js`，名字里要有 `.test.`。 ② 不过的时候，看它说的 Expected 和 Received。 ③ 看着一模一样却不过，想想两个对象是不是同一个。
- 过关前问：那什么时候用 `toBe`？
- 参考答案：比数字、文字、真假这些的时候。`toBe` 比的是同一个东西，`toEqual` 比的是里面的内容。

**第 2 步**
- 先讲：同样的检查换几个数，不用抄四遍。
- 必讲：`test.each([[1, 19.9], [2, 39.8]])('%i 个人，一共 %f 元', (people, total) => { … })`，表里一行就是一个测试。应该是多少，从规矩算：3 个人起每人 17.9。
- 提示：① 3 个人该是 53.7，4 个人该是 71.6。 ② 3 个人那条先差在规矩上，看看是 `>` 还是 `>=`。 ③ 改完还不过，看 Received 后面那一长串小数。
- 过关前问：`17.9 * 3` 得到 53.699999999999996，是谁算错了？
- 参考答案：谁都没算错。电脑用二进制记小数，有些小数记不准。算钱时先换成分，用整数算，最后再除以 100。
- 想换成分，可以写：每人 1790 分，`(1790 * people) / 100`。

**第 3 步**
- 先讲：不该发生的事，也要说好它发生时怎样。
- 必讲：测“该报错”，要把调用包在一个函数里：`expect(() => priceFor(0)).toThrow('人数')`。不包的话，错误在 `expect` 之前就抛出来了，测试直接失败。
- 提示：① 先写测试，看它说没有报错。 ② 函数开头加：人数不是整数，或者小于 1，就 `throw new Error('人数要是 1 或更大的整数')`。 ③ 再想想 1.5 个人呢？
- 过关前问：0 个人时，直接返回 0 元行不行？
- 参考答案：看规矩。这里人数至少 1，返回 0 元会把前面的错盖住，后面更难查。

**第 4 步**
- 先讲：先照老样子写：`expect(daysLeft('2026-08-01')).toBe(3)`。它多半不过，就算今天碰巧过了，明天也不过。
- 必讲：函数偷偷用了“现在”，每次跑都不一样。让人能把“现在”递进去：`daysLeft(startsOn, now = new Date())`。平时不传，照旧用今天；测试时传一个定好的。
- 提示：① 函数里的 `new Date()` 换成 `now`。 ② 测试里传 `new Date('2026-07-29T09:00:00Z')`，应该是 3。 ③ 再写当天是 0，第二天是 -1。
- 过关前问：不能改那个函数时，怎么办？
- 参考答案：用 Vitest 的 `vi.setSystemTime(…)` 把时间定住，测完用 `vi.useRealTimers()` 放回去。能改函数，还是递进去更清楚。
- 补一句：这个函数用的是世界标准时间的今天。在澳洲，早上那几个小时，标准时间还是昨天，会多算一天。真要用，得先定好按哪里的日子算。

### 跳过小题的答案（只给 AI 看）

1. `toEqual`。`toBe` 要是同一个对象才算。
2. 不等于，会差一点点。算钱用整数的分。
3. 不会。把“现在”递进去，或者把时间定住。

### 常见错误（只给 AI 看）

- 文件名没有 `.test.`，它说找不到测试。
- 不过就把 Expected 改成 Received 的数，错的也变成“对”的了。
- 一个测试里查十件事，前面一件不过，后面的都看不到。

### 讲清楚

1. 把这组测试讲给同事听：每一条在防什么？
2. 英文试一句：How do you test code that depends on today's date?

答案要点（只给 AI 看）：

1. 边上那条防等号写错，报错那条防乱传人数，日期那几条防明天就不准。
2. I pass the current time in as an argument, so the test can use a fixed date. If I can't change the function, I set a fake system time.

### 下一个主题

用 Testing Library 测一个组件。
