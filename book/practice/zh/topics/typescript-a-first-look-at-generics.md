---
name: 泛型入门
line: 一个函数，课程能用，学生也能用，还不丢掉它们原来的样子。
need: 会给函数写类型
time: 约 35 分钟
out: 两个放什么都能用、又不会糊涂的小函数
where: ts-signup
checked: 2026-12-25
---
## 讲解

冷冻层最底下有个袋子。白的，硬的，有点分量。

全家没有一个人记得是什么。可放进去的那天，你明明是知道的。

### 放进去是馄饨，拿出来是一袋东西

存成 `freezer.ts`，放在 `ts-notes` 里，也就是《为什么要类型，怎么跑起来》开头建的那个：

```ts
function freeze(thing: any) {
  return { thing, day: 3 };
}

const bag = freeze({ dish: '馄饨', count: 20 });
console.log(bag.thing.dish, bag.thing.cuont);
```

```text
$ npx tsc --noEmit freezer.ts
$ node freezer.ts
馄饨 undefined
```

`count` 拼错了，检查员没说话。

想让冰箱什么都能冻，写成 `any` 最省事。它念“什么都行”，做的事是“别查了”。馄饨放进去，出来就成了一袋什么都行的东西，后面写错什么，都没人管。

### 换成透明的袋子

把第 1 行换成：

```ts
function freeze<T>(thing: T) {
```

```text
$ npx tsc --noEmit freezer.ts
freezer.ts:6:39 - error TS2551: Property 'cuont' does not exist on type '{ dish: string; count: number; }'. Did you mean 'count'?
```

还是什么都能冻，这回隔着袋子看得见是馄饨。

`<T>` 是先留一个空位，叫它 T。`thing: T` 说，放进来的是什么，空位就填什么。于是还给你的那袋，里面的 `thing` 也是同一种。没人动手去填，你放馄饨的那一刻，它自己填好了。

留着空位、用的时候才填的写法，叫泛型（generic）。T 只是个名字，写成 `Food` 也行，大家习惯了用一个字母。

其实你早就在用。`string[]` 还有个全名，叫 `Array<string>`，一排东西，尖括号里说是一排什么。`Promise<number>` 也是，等到以后，拿到的是个数字。

它偶尔填不出来。`new Map()` 刚建好，里面空空的，没有馄饨可看，这时候自己把尖括号写上：`new Map<string, number>()`。

### 有的格子只收写了日期的

想做一个函数，两样东西，挑出放得更久的那样。新建 `older.ts`：

```ts
function older<T>(a: T, b: T) {
  return a.day < b.day ? a : b;
}

const soup = { day: 3, dish: '鸡汤', bones: true };
const cake = { day: 9, dish: '年糕', bones: false };
console.log(older(soup, cake).dish);
```

```text
$ npx tsc --noEmit older.ts
older.ts:2:12 - error TS2339: Property 'day' does not exist on type 'T'.
older.ts:2:20 - error TS2339: Property 'day' does not exist on type 'T'.
```

T 什么都可能是，也可能是一块冰。冰上没写日期，怎么比？

那就在门口说一声：放什么都行，得写了日期。把第 1 行换成：

```ts
function older<T extends { day: number }>(a: T, b: T) {
```

```text
$ npx tsc --noEmit older.ts
$ node older.ts
鸡汤
```

`extends` 在这里念“至少得有”。至少有一个数字的 `day`，另外还有什么，随你。挑出来的鸡汤，还是那碗鸡汤，`dish` 在，`bones` 也在。

谁要是拿块冰来比，`older('冰', '冰')`，报错就落在他那一行。

### 不是每样都得套个袋子

会了这一手，看见函数就想加尖括号。有个简单的看法：数一数 T 出现了几次。

`freeze` 里，放进来一次，拿出去一次，T 替这两头牵着线。要是整个函数只在参数上写了一个 T，后面再没提过它，那条线的另一头什么也没系。写成平常的类型就好，读的人少猜一个字母。

只冻馄饨的冰箱，就写馄饨。哪天真要冻第二样了，再换袋子也来得及。

## 主题 · 泛型入门

### 开始前问

1. 见过 `Array<string>` 或 `Promise<number>` 里的尖括号吗？猜它是什么意思？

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

新建 `generic.ts`：

```ts
type Course = { id: string; name: string; seats: number };

const courses: Course[] = [
  { id: 'c1', name: '英语', seats: 10 },
  { id: 'c2', name: '化学', seats: 8 },
];

function last(list: any[]) {
  return list[list.length - 1];
}

const course = last(courses);
console.log(course.nmae);
console.log(last(['小林', '小周']));
```

### 跳过小题

1. （第 1 步）参数写成 `any[]`，拿回来的是什么类型？
2. （第 2 步）`function last<T>(list: T[])` 里的 `T` 是谁定的？
3. （第 3 步）`<T extends { id: string }>` 限制了什么？

### 学完能做到

- 看懂尖括号，写一个简单的泛型函数。
- 判断什么时候不需要泛型。

### 不讲

条件类型、映射类型、泛型的类和默认类型。

### 依据

[TypeScript：泛型](https://www.typescriptlang.org/docs/handbook/2/generics.html)、[TypeScript：怎样写好泛型函数](https://www.typescriptlang.org/docs/handbook/2/functions.html#guidelines-for-writing-good-generic-functions)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，再跑 `npx tsc`，找出那个没人发现的错 | 看到 `undefined`，`npx tsc` 一句没说；鼠标停在 `course` 上，显示 `any` |
| 2 | 把 `any` 换成泛型，返回类型写明“也可能没有” | `npx tsc` 报出拼错的 `nmae`；改好以后，`course` 显示的是 `Course \| undefined` |
| 3 | 写 `byId(list, id)`：课程、学生都能按编号找；再拿一排名字去试 | 课程和学生都找得到；`byId(['小林'], 'c1')` 会报；说得出为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：想让一个函数什么都能收，最容易想到的是 `any`。先看它的代价。
- 必讲：`any` 会传开。交进去的是课程，拿回来就成了“什么都行”，后面全都不查了。
- 提示：① 哪一行打印了 `undefined`？ ② 那个名字拼对了吗？ ③ 鼠标停在 `course` 上看。
- 过关前问：交进去的时候，TypeScript 知道它是课程吗？拿回来的时候呢？
- 参考答案：交进去时知道，出来就忘了。要的就是让它记住。

**第 2 步**
- 先讲：泛型（generic）是给类型留一个空位，用的时候再填。
- 必讲：`function last<T>(list: T[]): T | undefined`，念成：给我一排某种东西，我还你一个同一种的，也可能没有。`T` 只是名字，调用时它自己看出来是什么。
- 提示：① 尖括号写在函数名后面，先说“我有一个空位叫 T”。 ② 参数和返回值里，都用这个 `T`。 ③ 空的数组，最后一个是什么？
- 改好 `nmae` 以后，它还会说可能是 `undefined`，用 `?.` 或 `if` 处理。
- 过关前问：调用时，要写成 `last<Course>(courses)` 吗？
- 参考答案：不用，它从 `courses` 就看得出来。看不出来时才写，例如 `new Map<string, number>()`。

**第 3 步**
- 先讲：有时不能什么都收。要按编号找，那样东西总得有编号。
- 必讲：`<T extends { id: string }>` 是给空位加条件：什么都行，但要有一个文字的 `id`。
- 提示：① 先不加条件写，看它在哪个地方不同意。 ② 它说 `id` 不一定有，那就要求有。 ③ 里面用 `find`。
- 过关前问：为什么不直接把参数写成 `{ id: string }[]`？
- 参考答案：那样找出来的东西只剩 `id`，课名和名额它又忘了。用 `T`，原来有的都在。

### 跳过小题的答案（只给 AI 看）

1. `any`，后面写错什么它都不管。
2. 调用的人。交进去什么，它就是什么。
3. 交进来的东西，每个都要有一个文字的 `id`。

### 常见错误（只给 AI 看）

- 看见函数就想写成泛型。`T` 只出现了一次的，多半用不着。
- 名字全用一个字母，三个以上就看不懂了。可以写成 `TItem` 这样。
- 为了让里面不报错，又在函数里写了 `as any`。

### 讲清楚

1. 一个函数只处理课程，要不要写成泛型？
2. 英文试一句：What problem do generics solve?

答案要点（只给 AI 看）：

1. 不要。等真的有第二种东西要用它，再改。
2. They let one function work with many types without losing the information. What comes out has the same type as what went in.

### 下一个主题

Pick、Omit、Partial、Record。
