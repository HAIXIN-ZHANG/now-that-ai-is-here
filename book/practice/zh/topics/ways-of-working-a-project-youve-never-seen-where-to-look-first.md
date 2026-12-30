---
name: 接手一个陌生项目，先看哪里
line: 第一天上班，打开项目，四百个文件。
need: 会用终端，看得懂函数和 import
time: 约 40 分钟
out: 一页写给下一个新人的笔记
checked: 2026-12-25
---
## 讲解

朋友出远门，借你住他的房子。给了一把钥匙，还有一张纸条，三年前写的：“热水器开关在厨房。”

你进了门，第一件事是什么？

反正不是从玄关的鞋柜开始，把每个抽屉打开看一遍。你先找灯，再找厕所，然后去厨房，开热水。厨房没有开关。

### 先让水热起来

第一天打开别人的项目，几百个文件，很多人就是从第一个抽屉开始看的。看到第三十个，已经忘了第一个里面装着什么，水也还是冷的。

先让它跑起来。跑起来了，后面每一个猜测都有地方试。

拿一间很小的房子来练。找个空地方，建一个文件夹：

```text
$ mkdir cottage && cd cottage
$ pwd
/Users/lin/practice/cottage
```

末尾是 `cottage`，再往里摆东西。名字有人用了，就换一个。这几行替你建好几个文件和一份说明，不用细看，当成别人留下的：

```text
$ mkdir src
$ echo '# 小屋：运行 node water.js' > README.md
$ echo '{ "type": "module", "scripts": { "start": "node src/tap.js" } }' > package.json
$ echo '{ "boost": 20 }' > settings.json
$ echo 'import { heat } from "./heater.js"; console.log("水温", heat(15));' > src/tap.js
$ echo 'import settings from "../settings.json" with { type: "json" };' > src/heater.js
$ echo 'export const heat = (cold) => cold + settings.boost;' >> src/heater.js
$ ls
package.json
README.md
settings.json
src
```

说明怎么写，先照着做：

```text
$ node water.js 2>&1 | grep Error:
Error: Cannot find module '/Users/lin/practice/cottage/water.js'
```

`2>&1 | grep Error:` 是从一屏红字里只留下要紧的那行。它说没有这个文件。

别怀疑自己。那张纸条是三年前写的，后来装修过。写这份说明的人，早就不用看说明了，所以坏了也没有人发现，除了你。

真正天天在用的命令，写在 `package.json` 的 `scripts` 里：

```text
$ npm start --silent
水温 35
```

水来了，35 度。纸条记得替朋友改过来，这是你住进来做的头一件好事。

### 顺着一根水管走

洗了两天澡，35 度，有点凉。想调热一点，该拧哪儿？

不用懂整个房子。从水龙头开始，顺着管子往回摸，每到一处只问一句：**这个数是谁给我的？**

```text
$ cat src/tap.js
import { heat } from "./heater.js"; console.log("水温", heat(15));
$ cat src/heater.js
import settings from "../settings.json" with { type: "json" };
export const heat = (cold) => cold + settings.boost;
```

水龙头说，凉水进来 15 度，热的找 `heat` 要，在 `heater.js`。热水器说，我只管加，加多少，去问 `settings`。

再往下摸，管子穿墙出去了。`../` 是上一层，那个数根本不在 `src` 里，在外面的 `settings.json` 里。要是只在放代码的屋里找，把每一行都读完，也找不到 20。

真的项目，管子还常常通到更远的地方，数据库里的一格，别人家的一个接口，部署的时候才填进去的一个值。走到墙边不算走丢，看清它是从哪儿穿出去的，就知道下一趟该去哪儿敲门。

管子长的时候，有一条近路，拿一个词把整间房子搜一遍：

```text
$ grep -rn "boost" .
./settings.json:1:{ "boost": 20 }
./src/heater.js:2:export const heat = (cold) => cold + settings.boost;
```

那个点是“从这儿往下所有的”，`-r` 是每个文件夹都进去，`-n` 是报出第几行。你那边两行的先后可能不同。编辑器里按着 Command 或 Ctrl 点一个名字，也能直接跳过去。

### 换一个灯泡

住了两天，想做点什么。客厅的沙发摆得真别扭，不过那是人家的客厅。

先换一个灯泡，或者改一处显示的字。改动小，走的路却是完整的：改，试，拿给人看，有人点头，合进去。头一次走，八成会在哪儿绊一下，缺个权限，少装一样东西。绊在灯泡上，总比绊在承重墙上好。

项目里有测试的话，动手之前先跑一遍，看清楚哪些本来就是坏的。不然改完一看是红的，你会以为是自己弄的，找一下午。

### 趁还看得见

头几天有一样东西，过一个礼拜就没有了，就是你的陌生。哪儿绊脚，哪句话看不懂，现在清清楚楚，住久了就再也注意不到。

边走边记，正好趁这几天：怎么跑起来，哪个文件管什么，还有哪几处没弄明白。去问人的时候也带着它，“热水器加多少，写在 `settings.json` 里。我改了它，楼上那间会不会跟着变？”这样问，对方两句话就能答完。要是问“这个房子怎么回事”，他只好请你吃顿饭慢慢讲。

## 主题 · 接手一个陌生项目，先看哪里

### 开始前问

1. 打开过别人写的项目吗？最先点开的是哪个文件？

### 起始代码

请对方新建一个文件夹 `unknown-booking`，用 VS Code 打开，照下面建好七个文件，原样复制，先不要细看。告诉他：说明里有一处已经过时了。

`README.md`：

```md
# 课程报名

运行：node server.mjs
测试：npm test
```

`package.json`：

```json
{
  "name": "unknown-booking",
  "type": "module",
  "scripts": {
    "start": "node src/main.js",
    "test": "node --test"
  }
}
```

`src/main.js`：

```js
import { listCourses } from './courses.js';
import { toLine } from './format.js';

for (const course of listCourses(process.argv[2])) {
  console.log(toLine(course));
}
```

`src/courses.js`：

```js
import { seatsLeft } from './rules.js';

const courses = [
  { name: '英语', day: '周日', seats: 10, signed: 3 },
  { name: '数学', day: '周六', seats: 6, signed: 6 },
  { name: '编程', day: '周六', seats: 8, signed: 2 },
];

export function listCourses(day) {
  return courses
    .filter((course) => !day || course.day === day)
    .map((course) => ({ ...course, left: seatsLeft(course) }));
}
```

`src/rules.js`：

```js
// One seat is always kept for the teacher's guest.
export function seatsLeft(course) {
  return Math.max(0, course.seats - course.signed - 1);
}
```

`src/format.js`：

```js
export function toLine(course) {
  return course.name + '（' + course.day + '）还剩 ' + course.left;
}
```

`src/rules.test.js`：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { seatsLeft } from './rules.js';

test('one seat is kept back', () => {
  assert.equal(seatsLeft({ seats: 10, signed: 3 }), 6);
});

test('never below zero', () => {
  assert.equal(seatsLeft({ seats: 6, signed: 6 }), 0);
});
```

### 跳过小题

1. （第 1 步）一个陌生的项目，怎么知道该用哪条命令运行？
2. （第 2 步）想看懂一个功能，从哪里开始往里跟？
3. （第 3 步）改之前，怎么知道自己没弄坏别的？

### 学完能做到

- 先跑起来，再看代码。
- 只跟着一件事，从头看到尾，不从第一个文件读到最后一个。

### 不讲

很大的代码库怎么搜、画架构图、历史很久的老代码怎么重写。

### 依据

[Node.js：测试](https://nodejs.org/api/test.html)、[GitHub：关于 README](https://docs.github.com/zh/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 只看说明和 `package.json`，把它跑起来，再跑测试 | 看到三门课；两个测试通过；说得出 README 哪里过时了 |
| 2 | 跟着一个问题走：英语课 10 个位子，报了 3 个，为什么还剩 6，不是 7？ | 指得出是哪个文件的哪一行，也画得出从运行到那一行，经过了哪几个文件 |
| 3 | 改一个很小的地方，确认没弄坏别的，再写一页笔记 | 满员的课显示“已满”，两个测试还通过；笔记里有怎么跑、几个文件各管什么、一个还没弄懂的问题 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先让它动起来。能跑，后面的猜测才有办法验证。
- 必讲：先看 README，再看 `package.json` 里的 `scripts`，那里写着真正在用的命令。两个说得不一样，以跑得起来的为准，再把说明改对。
- 提示：① 照 README 敲，看它说什么。 ② `scripts` 里的 `start`，用 `npm start` 来跑。 ③ 测试用 `npm test`，看最后几行里 pass 和 fail 的数。
- 过关前问：发现说明过时了，你第一天就能帮上什么忙？
- 参考答案：把它改对，开一个很小的 pull request。新人最容易看出说明哪里不对。

**第 2 步**
- 先讲：不要从第一个文件读到最后一个。挑一个看得见的结果，倒着找它从哪来。
- 必讲：从入口开始，跟着 `import` 和函数名走，每到一处只问一句：这个数是谁给的？
- 提示：① 入口在 `package.json` 里写着。 ② 名额在 `course.left`，是谁放进去的？ ③ 按住 Command 或 Ctrl 点函数名，会跳到写它的地方。
- 过关前问：少的那一个，是写错了，还是故意的？凭什么这么说？
- 参考答案：故意的。上面有一句注释，还有一个测试专门守着它。看着像错的，先找原因，再动手改。

**第 3 步**
- 先讲：第一个改动越小越好，为的是走通一遍：改、测试、给人看。
- 必讲：改之前测试是通过的，改之后还要通过。要改的是怎么显示，就只动管显示的那个文件。
- 提示：① 哪个文件管显示？ ② 剩下 0 个时，换一句话。 ③ 笔记写给下一个新人：第一天你最想知道的三件事。
- 过关前问：还没弄懂的那个问题，你会怎么问同事？
- 参考答案：说清看了哪里、你的猜测、想确认什么。例如：“`rules.js` 里留了一个位子给老师的客人，网页上要不要说明？”

### 跳过小题的答案（只给 AI 看）

1. 看 README，再看 `package.json` 里的 `scripts`。
2. 从入口开始，跟着一个看得见的结果走。
3. 改之前先跑一遍测试，改完再跑一遍，两次比一比。

### 常见错误（只给 AI 看）

- 先让 AI 把整个项目讲一遍，听完还是不知道从哪下手。可以问它，但每一句都要在代码里指得出来。
- 看不惯就先整理一遍，改了几十处，没人敢合。
- 遇到公司的真项目，先问清能不能贴给 AI。

### 讲清楚

1. 新到一个团队，第一周你打算怎么看代码？
2. 英文试一句：How do you get familiar with a new codebase?

答案要点（只给 AI 看）：

1. 先跑起来，跑测试；跟一个功能从头到尾；做一个很小的改动；把说明补上；带着具体问题去问。
2. I get it running first, run the tests, follow one feature from start to finish, and make a small change. I write notes and ask specific questions.
