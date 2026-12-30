---
name: 环境变量是什么
line: 代码一个字没改，换台电脑就连上了另一个数据库。
need: 会用 `node` 运行一个文件，知道 PATH
time: 约 25 分钟
out: 一个不用改代码就能换设置的小程序
checked: 2026-12-25
---
## 讲解

巡演第九站。乐队上台，主唱举起手，冲着台下喊：“墨尔本，你们好吗！”

台下是珀斯。

后来他们改了规矩。歌单印一份，哪儿都不用改，上台前由舞台监督递一张小纸条，写着今天在哪个城市。

### 台词里留个空，等人递纸条

先给这趟巡演找一个空文件夹。别借你正在做的项目，那里面说不定已经有一份 `.env`，等一下我们也要写一份：

```text
$ cd ~
$ mkdir tour && cd tour
$ pwd
/Users/lin/tour
```

最后那行的末尾是 `tour`，再往下走。要是说 `File exists`，你还站在外面，换个名字，把这几行再来一遍，叫什么都行。后面的文件都放在这里，命令也都在这里敲。

第一个文件，存成 `hello.mjs`，运行 `node hello.mjs`：

```js
const town = process.env.TOWN;
console.log('晚上好，' + town + '！');
```

打印出来：

```text
晚上好，undefined！
```

没人递纸条，他就照着空白念了。

程序启动的时候，会收到一叠“名字=内容”，这就是环境变量。Node.js 把它们放在 `process.env` 里，要哪张，就报哪张的名字。没有的，拿到 `undefined`。

递纸条是在终端里，写在命令前面：

```text
$ TOWN=Perth node hello.mjs
晚上好，Perth！
$ node hello.mjs
晚上好，undefined！
```

等号两边不能有空格。`TOWN = Perth node hello.mjs` 会被读成“运行一个叫 TOWN 的命令”，然后说找不到。

第二次又空了，因为写在命令前面的，只递给这一次。

### 递一次，还是一直放在门口

嫌每次都写太累，用 `export`：

```text
$ export TOWN=Hobart
$ node hello.mjs
晚上好，Hobart！
$ TOWN=Perth node hello.mjs
晚上好，Perth！
```

从这一句起，这个窗口里启动的每个程序，都会收到一份 Hobart。临时另递一张，听临时的。

收到的是抄件。程序在自己那份上涂改，写 `process.env.TOWN = 'Darwin'`，终端里的还是 Hobart。另开一个窗口，那里什么也没有。PATH 也是这样一张，shell 拿着它去找命令。

这一站唱完了，把它收走：

```text
$ unset TOWN
$ node hello.mjs
晚上好，undefined！
```

又没人递纸条了。这一步别省，不收走，后面还会听见 Hobart。

### 纸条上写的，全是字

纸条上写个 20，程序拿到的是两个字符，要当数用，得自己转。没递的时候，还得有个打算。常见的写法是先补后转，这里把纸条的三种样子都试一遍，准备好的后备是 30：

```js
for (const slip of [undefined, '', '20']) {
  console.log([slip, Number(slip ?? 30)]);
}
```

打印出来：

```text
[ undefined, 30 ]
[ '', 0 ]
[ '20', 20 ]
```

`??` 的意思是，左边是 `undefined` 或 `null`，才用右边的。头一行没递，用上了后备。末一行好好的。

中间那行有点冤。有人递了一张纸条，上面一个字没有，比如设置里写着 `ROWS=`，后面忘了填。这不算没递，`??` 就放它过去了，而空白转成数是 0。三十排座位，一排不剩，也没有报错。要紧的设置，程序一启动就检查，不像样就停下来说清楚。

### 纸条多了，装进一个文件

还是在这个文件夹里，新建一个 `.env`，一行一张：

```text
TOWN=Perth
ROWS=20
```

门口那张 Hobart 要是还没收，现在敲 `unset TOWN`。然后运行，告诉 Node.js 去读这个文件：

```text
$ node --env-file=.env hello.mjs
晚上好，Perth！
```

`--env-file` 要写在 `hello.mjs` 前面。写在后面，就成了递给 `hello.mjs` 的一句话，Node.js 自己没看见，结果是 `undefined`，也不报错。文件名写错，倒是会说：

```text
node: .env: not found
```

终端里已经 `export` 过同一个名字的，听终端的，文件里那行不作数。改了 `.env` 却没反应，先想想是不是这个。

### 歌单可以传出去，纸条不行

代码从此哪儿都一样。你电脑上连练习用的数据库，线上连真的，换的只是纸条。

纸条里会有密码。所以 `.env` 写进 `.gitignore`，不提交。另外放一份 `.env.example`，名字写全，内容空着或者写假的，让新来的人知道要准备哪几张：

```text
TOWN=
ROWS=30
```

已经提交过的 `.env`，补一行 `.gitignore` 收不回来，旧的那份还在历史里。里面的密码当作已经泄露，去发它的地方换一个新的。

## 主题 · 环境变量是什么

### 开始前问

1. 见过 `.env` 这个文件吗？知道里面放什么吗？
2. `node -v` 打出来是多少？

### 起始代码

请对方新建一个文件夹 `course-env`，用 VS Code 打开，照下面建好文件：

`show.mjs`：

```js
const seats = 10;
console.log('名额', seats, typeof seats);
```

运行：`node show.mjs`

### 跳过小题

1. （第 1 步）程序里怎么读一个环境变量？没设过的，读出来是什么？
2. （第 2 步）`SEATS=12`，程序里拿到的是数字还是文字？
3. （第 3 步）`.env` 要不要提交到 Git？

### 学完能做到

- 从终端把一个设置交给程序。
- 把设置放进 `.env`，并且不提交它。

### 不讲

服务器和云上怎么设、密钥管理服务、`dotenv` 这个包。

### 依据

[Node.js：读取环境变量](https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs)、[Node.js：--env-file](https://nodejs.org/api/cli.html)、[Bash 手册：环境](https://www.gnu.org/software/bash/manual/html_node/Environment.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 让程序从环境变量 `SEATS` 里读名额，运行时交给它 12 | 不改代码，交 12 就打印 12，交 8 就打印 8；不交时看到 `undefined` |
| 2 | 把它变成数字；没交的时候用 10 | 三种都对：不交是 10，交 8 是 8，交 0 是 0，类型都是 `number` |
| 3 | 把设置写进 `.env`，用 `--env-file` 读；再写一份给别人看的 `.env.example` | `node --env-file=.env show.mjs` 打印出 `.env` 里的数；`.gitignore` 里有 `.env` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：每个程序启动时，都会收到一张小纸条，上面写着一些“名字=内容”。这就是环境变量。上一个主题的 PATH 也是其中一条。
- 必讲：Node.js 里用 `process.env.名字` 来读。在命令前面写 `名字=内容`，就只交给这一次运行。
- 没用过的人，先给他看一个别的例子：`CITY=Melbourne node -e "console.log(process.env.CITY)"`。
- 提示：① 把 `10` 换成 `process.env.SEATS`。 ② 运行：`SEATS=12 node show.mjs`，等号两边不能有空格。 ③ 再不带它运行一次。
- 过关前问：看看打印出来的类型，和你想的一样吗？
- 参考答案：是 `string`。环境变量全是文字。

**第 2 步**
- 先讲：没交时是 `undefined`，交了是文字，两件事都要管。
- 必讲：先处理“没有”，再转成数字。用 `??`：左边是 `undefined` 或 `null`，才用右边的后备。
- 提示：① 没有就用后备的：`process.env.SEATS ?? 10`。 ② 外面包一层 `Number( … )`。 ③ 三种情况各运行一次。
- 过关前问：有人写了 `SEATS=十二`，会得到什么？程序该继续跑吗？
- 参考答案：得到 `NaN`，意思是“不是数字”。最好一启动就停下来说清楚，不要等到算名额时才出错。

**第 3 步**
- 先讲：每次都在前面写一长串太累，可以放进一个文件。大家习惯叫它 `.env`。
- 必讲：真的密码会写在这里，所以 `.env` 不提交。另外写一份 `.env.example`，只放名字和假的内容，告诉别人要准备什么。
- 提示：① `.env` 里一行一个：`SEATS=15`。 ② 在 `.gitignore` 里写一行 `.env`。 ③ 运行时把 `--env-file=.env` 放在 `show.mjs` 前面。
- 过关前问：密码放进 `.env`，代码里就安全了吗？程序把它打印到日志里呢？
- 参考答案：只是不会跟着代码走。打印出来、发给浏览器，照样会泄露。

### 跳过小题的答案（只给 AI 看）

1. `process.env.名字`，没设过是 `undefined`。
2. 文字，要自己用 `Number` 转。
3. 不要。提交 `.env.example`。

### 常见错误（只给 AI 看）

- 写成 `SEATS = 12 node show.mjs`，终端以为 `SEATS` 是一个命令。
- `node show.mjs --env-file=.env`，顺序反了，它被当成交给程序的参数，没有生效。
- 报 `.env: not found`：站错了文件夹，或者文件存成了 `.env.txt`。
- 命令行和 `.env` 里都写了 `SEATS`，用的是命令行那个。

### 讲清楚

1. 为什么不把数据库地址直接写进代码？
2. 英文试一句：Why do we use environment variables?

答案要点（只给 AI 看）：

1. 自己电脑、测试和线上用的不一样，密码也不能给看代码的人看到。
2. So the same code can run with different settings, and secrets stay out of the repository.
