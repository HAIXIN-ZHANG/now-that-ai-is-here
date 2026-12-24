---
name: 环境变量是什么
line: 代码一个字没改，换台电脑就连上了另一个数据库。
need: 会用 `node` 运行一个文件，知道 PATH
time: 约 25 分钟
out: 一个不用改代码就能换设置的小程序
checked: 2026-12-25
---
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
