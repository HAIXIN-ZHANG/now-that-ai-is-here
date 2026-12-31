---
name: 在一堆文件里找一句话：grep、管道和 jq
line: 外婆记了三本账。腌白菜放几两盐，写在其中一本里。
need: 会用命令行进出文件夹，用 node 跑过一个文件
time: 约 35 分钟
out: 一句有时间、有人、有次数的回话
checked: 2026-12-31
---
## 讲解

外婆不写菜谱，写账本。哪天腌了什么，楼上漏水找了谁，存折放在哪里，都挨着写。

今年轮到小满来腌。她记得有一年咸得没法吃，外婆后来改过。改成多少？

三本，一页一页翻，也翻得完。要是三百本呢。

### 只要有那几个字的

账本都打成了字，放在 `notes` 文件夹里：

```text
$ grep -rn 白菜 notes
notes/2021.txt:1:腌白菜，十斤菜，盐二两五，正好
notes/2019.txt:2:腌白菜，十斤菜，盐三两，咸了
notes/2019.txt:3:给邻居送白菜两棵
notes/2018.txt:3:小雪，腌白菜
```

`grep` 一行一行看，有这几个字就留下，没有就过去。`-r` 是连里面的文件夹一起翻，`-n` 是报出第几行。所以每一行前面，先是哪个文件，再是第几行，然后才是那句话。

它找的是字，不是意思。邻居那两棵也找来了。大写小写也当成两样，写英文的时候加一个 `-i`，它就不计较了。

### 一个接着一个

再筛一遍，只要说到盐的：

```text
$ grep -rn 白菜 notes | grep 盐
notes/2021.txt:1:腌白菜，十斤菜，盐二两五，正好
notes/2019.txt:2:腌白菜，十斤菜，盐三两，咸了
```

答案出来了，2021 年那行，二两五。

中间那一竖叫管道。左边打出来的，不落到屏幕上，直接递给右边接着做。右边的不用知道东西是从哪儿来的，左边的也不管后面还有谁。

好用的都是些小家伙，一个只会一样：`head` 只看开头几行，`wc -l` 数有几行，`sort` 排队，`uniq -c` 把挨着的一样的并成一行，前面写上几个。它只认挨着的，所以常常先 `sort`，再 `uniq -c`。

接长了看不懂，就从左边起，一节一节敲。每接一节，看一眼出来的是什么。

### 挤成一行的

干货店的价钱是另一种样子，从网上拿来的，叫 JSON，一整份挤成一行：

```text
$ cat prices.json
{"shop":"老街干货","date":"2026-12-28","items":[{"name":"粗盐","price":4.5,"left":12},{"name":"八角","price":18,"left":0},{"name":"花椒","price":32,"left":7}]}
```

拿 `grep` 去找“粗盐”，找是找到了，它把整行都给你，等于没找。

JSON 有自己的格子，用懂格子的 `jq`。`jq . prices.json` 只排整齐，什么也不改。看清楚了，再一格一格往里走：

```text
$ jq '.items[0].name' prices.json
"粗盐"
$ jq -r '.items[] | select(.left > 0) | .name' prices.json
粗盐
花椒
```

`.items[0]` 是第一样，数数从 0 开始。`.items[]` 是每一样都拿出来，`select` 只留下还有货的，最后要名字。引号里的那一竖，也是递给下一个，是 `jq` 自己家里的。`-r` 把两头的引号去掉，好接着递给别人。

八角卖完了，没在里面。

### 什么也没打出来

`grep` 没找到，不会说“没有”，它一声不响。所以屏幕上空空的时候，先别高兴，也别急着跟人说没有。换一个一定有的字试一下，看看是真没有，还是站错了文件夹，或者写法差了一点。

外婆那几本里，盐有时写“二两”，有时写“2两”。

`jq` 要是打出 `null`，是那一格没有这个名字，多半是名字写错了。它没有报错，也是一样的脾气。

在自己的项目里找，`git grep 那几个字` 更省事，只翻 Git 记着的文件，不会一头扎进 `node_modules`。在 VS Code 里搜当然也行。可是出事的时候，日志常在一台只有黑窗口的电脑上，那里没有放大镜图标。

## 主题 · 在一堆文件里找一句话：grep、管道和 jq

### 开始前问

1. 用的是 Mac 还是 Windows？
2. 在一堆文件里找过一个字吗？用的什么办法？
3. 见过日志吗？

Windows 请他用 Git Bash，`grep`、`sort`、`uniq` 都带着；`jq` 要另外装：`winget install --id jqlang.jq -e`，装完重开终端。新一点的 Mac 自带 `jq`，敲 `jq --version` 看看，没有就 `brew install jq`。

### 起始代码

报名网站收到一条消息，人和数据都是编的：

```text
家长（用户 u17）：昨天下午三点多报英语班，一直说失败，我点了好几次。
到底报上了没有？要不要再报一次？
```

“昨天”是 2026 年 12 月 15 日。先 `cd` 到平时放练习的地方，新建 `make-logs.mjs`，把下面这段原样存进去：

```js
import { mkdirSync, writeFileSync } from 'node:fs';

const root = 'find-practice';
mkdirSync(root); // 已经有同名的文件夹，就停在这里，不覆盖
mkdirSync(root + '/logs');

const courses = ['english', 'math', 'coding'];
const two = (n) => String(n).padStart(2, '0');
const signups = [];
const save = (who, course, at) => signups.push({ id: 's' + (signups.length + 1), who, course, at });

for (const day of [14, 15, 16]) {
  const lines = [];
  for (let i = 0; i < 60; i += 1) {
    const time = `2026-12-${day}T${two(9 + Math.floor(i / 6))}:${two((i % 6) * 9 + 2)}:${two((i * 7) % 60)}`;
    const who = 'u' + ((i * 5 + day) % 40 + 20);
    const course = courses[(i + day) % 3];
    if (i % 9 === 4) lines.push(`${time} INFO signup failed course=${course} who=${who} reason=full`);
    else if (i % 4 === 1) { lines.push(`${time} INFO signup ok course=${course} who=${who}`); save(who, course, time); }
    else lines.push(`${time} INFO GET /courses/${course} 200`);
    if (day === 15 && i === 36) {
      for (let n = 0; n < 5; n += 1) {
        const at = `2026-12-15T15:0${3 + n}:1${n}`;
        lines.push(`${at} WARN database slow ms=${4000 + n * 130}`);
        lines.push(`${at} ERROR signup failed course=english who=${n < 3 ? 'u17' : 'u1' + n} reason=timeout`);
        if (n < 2) save('u17', 'english', at);
      }
    }
  }
  writeFileSync(`${root}/logs/12-${day}.log`, lines.join('\n') + '\n');
}
writeFileSync(root + '/signups.json', JSON.stringify({ exported: '2026-12-16', signups }));
console.log('好了：cd ' + root);
```

运行 `node make-logs.mjs`，再 `cd find-practice`。`logs` 里有三天的日志，`signups.json` 是真正报上了的名单，挤成一行。只看，不改这些文件。

### 跳过小题

1. （第 1 步）`grep -rn timeout logs` 里，`-r` 和 `-n` 各是什么意思？
2. （第 2 步）为什么 `uniq -c` 前面常常先放一个 `sort`？
3. （第 3 步）JSON 挤成一行，为什么不用 `grep` 去找？

### 学完能做到

- 在一个文件夹里找一句话，说得出在哪个文件、第几行、前后发生了什么。
- 用管道把几个小命令接起来，数出每种有几个。
- 用 `jq` 从 JSON 里挑出要的那几条。

### 不讲

正则表达式的细节、`sed` 和 `awk`、日志平台。

### 依据

[GNU grep 手册](https://www.gnu.org/software/grep/manual/grep.html)、[Bash 手册：管道](https://www.gnu.org/software/bash/manual/html_node/Pipelines.html)、[jq 手册](https://jqlang.org/manual/)、[git-grep](https://git-scm.com/docs/git-grep)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `logs` 里找 `u17`，再看每一条前面一行说了什么 | 说得出几点到几点、失败了几次、失败以前数据库怎么了 |
| 2 | 数一数三天里报名失败的原因，每种几次 | 打出两行：`full` 21 次，`timeout` 5 次；说得出哪一种才是出了事 |
| 3 | 用 `jq` 看清 `signups.json` 的格子，再挑出 u17 的 | 看到两条英语班的，说得出该不该再报一次 |
| 4 | 写三句话回那位家长，再写一句给同事，附上用过的命令 | 家长那份没有英文和术语；同事那份有时间、次数，照着命令能查出一样的 |

### 每步怎么带（只给 AI 看）

**通用**
- 答案由他自己敲出来，不替他读文件。他贴来的结果和下面对不上，先看站的文件夹和拼写。
- 命令从左往右一节一节接，每接一节先看一眼结果。

**第 1 步**
- 先讲：先用最确定的那个词去找，这里是用户号 `u17`。
- 必讲：`grep -rn u17 logs`。`-B 1` 是把前面一行也带出来，`-C 2` 是前后各两行。
- 该看到：三条，都在 `12-15.log`，15:03、15:04、15:05，都是 `reason=timeout`；每一条前面有一行 `database slow`，四千多毫秒。
- 提示：① 什么也没打出来，先 `pwd`，再 `ls`。 ② `grep -B 1 u17 logs/12-15.log`。 ③ `ms=4000` 是四秒。
- 过关前问：他说点了好几次，日志里是三次，要不要跟他说“你只点了三次”？
- 参考答案：不用。日志只记着到了服务器的，网断了的那几次，这里看不到。

**第 2 步**
- 先讲：只看他一个人，不知道是他的事，还是大家的事。
- 必讲：`grep -rhoE "reason=[a-z]+" logs | sort | uniq -c | sort -rn`。`-o` 只留对上的那几个字，`-h` 不写文件名，`-E` 让 `+` 当“一个或更多”用。
- 该看到：`21 reason=full`，`5 reason=timeout`。满了是正常的回话，超时才是出了事，而且五次都在 15 日 15:03 到 15:07。
- 提示：① 先只敲第一节，看看打出来什么。 ② 去掉第一个 `sort` 试试，数会散成好几份。 ③ `grep -rn timeout logs`，看五次都在什么时候。
- 过关前问：受影响的有几个人？
- 参考答案：三个，u17、u13、u14。只有五行，一眼数得出来；多了就用 `grep -rhoE "who=u[0-9]+"` 接着 `sort`、`uniq -c`。

**第 3 步**
- 先讲：日志说的是“告诉他失败了”，名单说的是“到底有没有”。两份要对一下。
- 必讲：先 `jq . signups.json | head -20` 看格子，再 `jq -c '.signups[] | select(.who == "u17")' signups.json`。`-c` 是一条打成一行。
- 该看到：两条，`s22` 和 `s23`，都是英语班，15:03:10 和 15:04:11。页面说失败，其实报上了，还报上了两次。
- 提示：① 名单在 `.signups` 里，`[]` 是把每一条拿出来。 ② 比较用两个等号，字要加双引号，整段外面用单引号。 ③ 打出 `null`，是那一格的名字写错了。
- 过关前问：要不要请他再报一次？
- 参考答案：不要。已经有两条了，再报多半又多一条。该请同事去掉多的那条。

**第 4 步**
- 先讲：查出来的，要让没看过日志的人也听得懂。
- 必讲：给家长的只说三件：报上了，不用再报，多的那条我们来处理。没有查到的，不替同事许诺什么时候修好。
- 给同事的要有：时间、几次、几个人、原因像是什么、名单里有重复，再附上命令。“像是”和“是”分开写。
- 提示：① 家长最想知道的是哪一句？放第一句。 ② 有没有 `timeout` 这样的字？换成平常话。 ③ 另外两个人查过没有？
- 过关前问：u13 和 u14 要不要也查？
- 参考答案：要。他们没写信来，不等于没事。照样用 `jq` 挑一次，这两位是真的没报上，得请人去说一声。

### 跳过小题的答案（只给 AI 看）

1. 连子文件夹一起找；打出第几行。
2. `uniq` 只并挨着的，先排好队，一样的才挨在一起。
3. `grep` 给的是整行，挤成一行就等于全给你。

### 常见错误（只给 AI 看）

- 没打出东西，就说“日志里没有”。先换一个一定有的词试一下。
- 在有 `node_modules` 的项目里直接 `grep -r`，等半天。用 `git grep`，或者加 `--exclude-dir=node_modules`。
- `jq` 外面用了双引号，里面的双引号就乱了。外面用单引号。
- 用 `>` 把结果存回正在读的那个文件，文件会先被清空。要存，换一个名字。
- 把真的日志整份贴给 AI。里面常有名字、邮箱和密钥，先挑出要的那几行，看过再贴。

### 讲清楚

1. 用三十秒讲给同事听：你是怎么知道他其实报上了的？
2. 英文试一句：How would you find out how often each error happened yesterday?

答案要点（只给 AI 看）：

1. 日志里有三次失败，都是等数据库太久；再去看真正的名单，里面已经有他两条，时间对得上前两次。
2. I'd search yesterday's log for the error lines, pull out just the reason, then sort them and count the repeats. After that I'd look at the lines around the unusual one.

### 下一个主题

这一组做完了。回头看看有没有跳过的，或者去“Git 和 GitHub”。
