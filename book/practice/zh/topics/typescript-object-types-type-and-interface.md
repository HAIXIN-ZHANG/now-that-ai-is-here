---
name: 对象类型：type 和 interface
line: 给“一门课长什么样”起个名字，到处都能对照。
need: 会看推断出来的类型
time: 约 30 分钟
out: 一个有名字的 Course 类型，和一门多一项的线上课
where: ts-signup
checked: 2026-12-25
---
## 讲解

楼道里贴了张寻狗启事。白的，胖，叫馒头，见人就笑。照片拍得很好，它真的在笑。

底下没写电话。

二楼有人见过馒头，站在启事前面看了一会儿，走了。

### 没人说过启事要有什么

存成 `poster.ts`，放在 `ts-notes` 里，就是《为什么要类型，怎么跑起来》开头建的那个文件夹：

```ts
function read(poster) {
  return `${poster.pet}，请打 ${poster.phone}`;
}

const lost = { pet: '馒头', look: '白，胖' };
console.log(read(lost));
```

跑一次，再请检查员读一遍：

```text
$ node poster.ts
馒头，请打 undefined
$ npx tsc --noEmit poster.ts
poster.ts:1:15 - error TS7006: Parameter 'poster' implicitly has an 'any' type.
```

它没提电话的事。它说的是，你递进来的这张 `poster`，我不知道该长什么样。不知道该有几行，当然看不出少了一行。

### 印一叠空白的启事

那就先印一张空白的，上面留好格子。把 `poster.ts` 整个换成这样：

```ts
type Poster = {
  pet: string;
  look: string;
  phone: string;
};

function read(poster: Poster) {
  return `${poster.pet}，请打 ${poster.phone}`;
}

const lost: Poster = { pet: '馒头', look: '白，胖' };
console.log(read(lost));
```

`type Poster` 只是给这张空表起个名字，不会变出一只狗，也不会在程序跑的时候留下什么。用它的地方，冒号后面写上名字就行。

```text
$ npx tsc --noEmit poster.ts
poster.ts:11:7 - error TS2741: Property 'phone' is missing in type '{ pet: string; look: string; }' but required in type 'Poster'.
```

`missing`，少了；`required`，非有不可。手还没离开墙，就有人在旁边说：电话没写。

名字写错也一样。把第 11 行换成：

```ts
const lost: Poster = { pet: '馒头', look: '白，胖', phnoe: '0491 570 156' };
```

```text
$ npx tsc --noEmit poster.ts
poster.ts:11:48 - error TS2561: Object literal may only specify known properties, but 'phnoe' does not exist in type 'Poster'. Did you mean to write 'phone'?
```

它连你想写什么都猜到了。

### 多写一行“必有重谢”

主人着急，加了酬金。这一行，空表上没有。把第 11 行换成：

```ts
const thanks = { pet: '馒头', look: '白，胖', phone: '0491 570 156', reward: 500 };
```

最后一行改成 `console.log(read(thanks));`，它不吭声，照收。

`read` 要的三行都在，多出来一行，不碍它的事。TypeScript 比的是上面有哪几行，不看这张纸是谁印的。隔壁贴的寻猫启事，只要也有这三行，照样读得出来。

那刚才的 `phnoe` 也是多出来的一行，怎么就拦下了？

因为那是当场写的。你手里拿着笔，对着一张 `Poster` 空表，写了个表上没有的格子，十有八九是手滑。而 `thanks` 是早就写好的一样东西，它有别的行，大概有它的道理。同样多一行，刚写出来的查得严，拿现成的来查得松。

### 印表的两种机器

看别人的代码，会碰到另一种写法：

```ts
interface Poster {
  pet: string;
  look: string;
  phone: string;
}
```

没有等号，别的都一样，用起来也一样。要在旧表上添一行，两边各有各的说法：

| 想做的事 | `interface` | `type` |
|---|---|---|
| 在 `Poster` 上添一行酬金 | `interface Paid extends Poster { reward: number }` | `type Paid = Poster & { reward: number }` |
| 同一个名字写两遍 | 不报错，两张表悄悄合成一张 | 报错，名字重复了 |
| 写“这个或者那个” | 写不了 | `type Id = string \| number` |

最要紧的是第二行。隔了三百行，有人又写了一个 `interface Poster`，从此每张启事都多了一格非填不可的，而他只是想印一张演唱会的海报。

两种都有人用，都没有错。项目里原来用哪种，就接着用哪种。

## 主题 · 对象类型：type 和 interface

### 开始前问

1. 同一种对象，在三个地方各写了一遍，少写了一项，要怎么发现？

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

新建 `course.ts`：

```ts
const english = { id: 'c1', name: '英语', seats: 10, signed: ['小林'] };
const chemistry = { id: 'c2', name: '化学', seat: 8, signed: [] };

function describe(course) {
  return `${course.name}：还剩 ${course.seats - course.signed.length} 位`;
}

console.log(describe(english));
console.log(describe(chemistry));
```

### 跳过小题

1. （第 2 步）类型写在函数的参数上，和写在变量上，报错的位置有什么不同？
2. （第 3 步）在一个类型上再加一项，`interface` 和 `type` 各怎么写？
3. （第 3 步）对象多了一项，还能交给只要 `Course` 的函数吗？

### 学完能做到

- 给对象写一个类型，让少写、写错的地方当场报出来。
- 看懂别人代码里的 `type` 和 `interface`，说得出差别。

### 不讲

`class`、只读属性、索引签名。

### 依据

[TypeScript：对象类型](https://www.typescriptlang.org/docs/handbook/2/objects.html)、[TypeScript：type 和 interface 的差别](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先运行，再跑 `npx tsc`，比两边各说了什么 | 运行看到“还剩 NaN 位”；`npx tsc` 抱怨的是参数 `course`，没有提拼错的那项 |
| 2 | 写一个 `type Course`，先只加在参数上，看报错在哪；再加在两个变量上，看报错搬到了哪，然后改好 | 两次报错的行号都记下了；改完显示“还剩 8 位”，什么都不报 |
| 3 | 改写成 `interface`，再做一个多了 `url` 的 `OnlineCourse`，把一门线上课交给 `describe` | 少写 `url` 会报；写全了，`describe` 不用改就能用 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：函数的参数没有值可以猜，不写类型，它就什么都不知道。
- 必讲：implicitly has an 'any' type 的意思是：你没说，我只好当成什么都行。当成什么都行，里面写错名字它也查不出来。
- 提示：① 先看哪一门课算错了。 ② `npx tsc` 说的是第几行？ ③ 那一行有没有写明一门课长什么样？
- 过关前问：为什么它没发现 `seat` 少了一个字母？
- 参考答案：没人告诉它一门课该有哪几项，它没有东西可以对照。

**第 2 步**
- 先讲：给“一门课长什么样”起个名字：`type Course = { id: string; … };`
- 必讲：类型写在参数上，错报在调用的地方；写在变量上，错报在写错的地方，还会问你是不是想写 `seats`。离错的地方越近，越好找。
- 提示：① 四项各是什么类型？ ② `signed` 是一排文字。 ③ 变量上写成 `const chemistry: Course = { … }`。
- 过关前问：两次报错，哪一次你一眼就知道该改哪里？
- 参考答案：第二次，它直接指着那个写错的名字。

**第 3 步**
- 先讲：`interface Course { … }` 也能描述对象，没有等号。
- 必讲：加一项，`interface` 用 `extends`，`type` 用 `&`。描述对象时两种都行，跟着项目里已有的写法走；要写“这几种之一”，只能用 `type`。
- 提示：① `interface OnlineCourse extends Course { url: string }` ② 原来那几项不用再抄。 ③ 直接把线上课放进 `describe(...)`。
- 过关前问：线上课多了一项 `url`，为什么 `describe` 还肯收？
- 参考答案：它只看要的那几项在不在，多出来的不碍事。TypeScript 看的是形状，不是名字。

### 跳过小题的答案（只给 AI 看）

1. 写在参数上，报在调用那一行；写在变量上，报在写错的那一项。
2. `interface B extends A { … }`；`type B = A & { … }`。
3. 能。已经放进变量的对象，多几项没关系。

### 常见错误（只给 AI 看）

- 直接在调用里写一个新对象，多了一项就报错，以为“多一项不行”。那是对刚写出来的对象查得更严，专门抓拼错的名字。
- 同一个名字的 `interface` 写了两遍，它不报错，会悄悄合成一个。`type` 写两遍就会报。
- 花很多时间争论用哪个。项目里统一就好。

### 讲清楚

1. 团队里一半人写 `type`，一半人写 `interface`，你会怎么建议？
2. 英文试一句：What's the difference between type and interface?

答案要点（只给 AI 看）：

1. 描述对象时差别很小，挑一种写进约定，要写“几种之一”时用 `type`。不为这个大改旧代码。
2. Both can describe an object. An interface can be extended and re-opened later. A type can also describe a union, and it can't be re-opened.

### 下一个主题

可选、null 和 undefined。
