---
name: package.json 里有什么
line: 每个项目都有这个文件，打开就有几十行。
need: 会在终端里运行命令
time: 约 25 分钟
out: 一份每行都说得出用处的 package.json
checked: 2026-12-25
---
## 讲解

公园里跑来一条狗，身边没有人。你蹲下来，翻过它脖子上的牌子：

“我叫馒头。会坐下。别给巧克力。”

三行字，你就知道怎么跟它相处了。

### 给项目也挂一块

先建一个空文件夹，走进去：

```text
$ cd ~
$ mkdir park && cd park
$ pwd
/Users/lin/park
```

末尾是 `park` 再往下走。说 `File exists` 的，换个名字，把这几行再敲一遍，后面的文件都放进你起的那个。

第一个文件叫 `package.json`，名字不能改，npm 只认这个：

```json
{
  "name": "mantou",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": {
    "hello": "node hello.js",
    "sit": "node sit.js"
  }
}
```

第二个存成 `hello.js`，只有一行：

```js not-run
console.log('汪，我叫馒头');
```

`sit.js` 先不建。

### 牌子上的字，是写给几个人看的

- **`name`**：它叫什么。小写，不留空格。
- **`private`**：这是我家的狗，不送人。npm 能把一个文件夹发布给全世界用，写上这一句，手滑也发不出去。
- **`type`**：写给 Node.js。`module` 是说，这里的 `.js` 用 `import` 那一套写法。
- **`engines`**：它吃什么。这里说的是 22 或者更新的 Node.js。
- **`scripts`**：它听得懂的口令。左边是口令，右边是真正要做的动作。

以后还会多出一两份名单，写着这个项目靠哪些别人的包，那是装包的时候 npm 替你添的。

### 喊口令

站在这个文件夹里喊一声：

```text
$ npm run hello

> hello
> node hello.js

汪，我叫馒头
```

带尖括号的两行是 npm 在复述，说它听到了什么，打算做什么。最后一行才是程序自己说的。

不知道它会什么，就只喊 `npm run`，后面空着：

```text
$ npm run
Scripts available in mantou via `npm run`:
  hello
    node hello.js
  sit
    node sit.js
```

接手一个陌生的项目，这是最省事的头一句话。npm 旧一点的话，头一行写的是 `npm run-script`，是同一句。

### 它没动，有两种没动

喊一个它没学过的：

```text
$ npm run roll
npm error Missing script: "roll"
```

再喊一个牌子上明明写着的：

```text
$ npm run sit
Error: Cannot find module '/Users/lin/park/sit.js'
```

第二次的报错长得多，这是中间要紧的那一行。

头一回，它没听过这个口令，去看牌子。第二回，口令听懂了，也照着去做了，可是 `sit.js` 不在，去看文件。两次都是没动，要找的地方不一样。

### 牌子写花了

这个文件是 JSON，比平时写的 JavaScript 讲究。名字和字都得用双引号，不能写注释，多一个逗号也不行。把 `"mantou"` 两边换成单引号试试：

```text
$ npm run hello
npm error code EJSONPARSE
npm error JSON.parse Invalid package.json: JSONParseError: Unexpected token "'" (0x27), ..."  "name": 'mantou',
```

下面还有几行，这里只抄了头两行。`EJSONPARSE` 就是说，牌子上的字认不出来。牌子认不出来，什么口令都不灵，不管那个口令写得多对。第二行说的，是它读到哪儿读不下去的。改回双引号，它又会打招呼了。

还有一种，它说 `Could not read package.json`，后面跟着 `no such file or directory`。那是你站错了地方，面前根本没有狗。先 `pwd`。

## 主题 · package.json 里有什么

### 开始前问

1. 见过 `package.json` 吗？认得里面的哪几行？

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

请对方新建一个文件夹 `manifest-signup`，用 VS Code 打开，照抄两个文件。里面有一个错，先别改。

`package.json`：

```text
{
  "name": "manifest-signup",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.18" },
  "scripts": {
    "start": "node index.js",
    "check": "node check.js",
  }
}
```

`index.js`：

```js
console.log('课程报名已启动');
```

### 跳过小题

1. （第 1 步）JSON 里，最后一项后面能有逗号吗？
2. （第 2 步）`"private": true` 防的是什么？
3. （第 3 步）`scripts` 里的名字，可以自己起吗？

### 学完能做到

- 打开一个陌生项目，先看这个文件，知道怎么把它跑起来。
- 看懂 `EJSONPARSE` 和 `Missing script`。

### 不讲

装包和版本号，后面几个主题讲；怎么把自己的包发布出去。

### 依据

[npm：package.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)、[npm run](https://docs.npmjs.com/cli/v11/commands/npm-run)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `npm start`，读报错，找到那一处，改好 | 显示“课程报名已启动”；说得出报错里哪几个字指出了位置 |
| 2 | 给每一项写一句中文：它是给谁看的，不写会怎样 | 六项都有；说得出哪几项是给 npm 看的，哪一项是给 Node.js 看的 |
| 3 | 先运行 `npm run chek`，再运行 `npm run check`；两个报错各是什么意思，然后补上缺的文件 | 分得清“没有这个命令”和“命令要的文件没有”；`npm run check` 打印出自己写的一句话 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`package.json` 是这个项目的说明牌。npm 每次做事，都先读它。
- 必讲：它是 JSON，比 JavaScript 严：名字要双引号，不能写注释，最后一项后面不能有逗号。
- 提示：① `EJSONPARSE` 的意思是“这份 JSON 读不懂”。 ② 报错里有 line 和 column。 ③ 它指着那个收尾的括号，错在前一行的末尾。
- 过关前问：它指的那一行，和你改的那一行，为什么不是同一行？
- 参考答案：看到逗号，它以为后面还有一项，等来的却是括号，到那里才发现不对。

**第 2 步**
- 先讲：先自己猜，再查官方页面。
- 必讲：`name` 名字，`version` 版本，`private` 不许发布到公开的仓库，`type` 告诉 Node.js `.js` 用哪种模块写法，`engines` 要多新的 Node.js，`scripts` 能运行的命令。
- 提示：① 在官方页面里用名字搜。 ② 想一想：删掉这一行，谁会受影响？ ③ `private` 是一道保险，不是保密。
- 过关前问：写了 `private: true`，放到 GitHub 上别人还看得到吗？
- 参考答案：看得到。它只拦 `npm publish`，和代码仓库公不公开没关系。

**第 3 步**
- 先讲：先运行，再读。两次都会失败，但失败的原因不同。
- 必讲：`Missing script` 是牌子上没有这个名字，它还会猜你想打哪个。`Cannot find module` 是名字有，它要运行的那个文件没有。
- 提示：① 第一次的报错里有没有 Did you mean？ ② 第二次说找不到哪个文件？ ③ 新建它，随便打印一句话。
- 过关前问：接手一个陌生项目，想知道怎么启动，看哪里？
- 参考答案：看 `scripts`，或者直接运行 `npm run`，它会列出所有命令。再看 README。

### 跳过小题的答案（只给 AI 看）

1. 不能。
2. 防止不小心把它发布到公开的 npm 仓库。
3. 可以，常见的有 `start`、`dev`、`build`、`test`。

### 常见错误（只给 AI 看）

- 在 `package.json` 里写 `//` 注释。
- 在别的文件夹里敲 `npm start`，它说找不到 `package.json`。先 `pwd`。
- 把密码、密钥写进来。它会跟着代码一起提交。

### 讲清楚

1. 拿到一个陌生的前端项目，头三分钟你看什么？
2. 英文试一句：What do you look at first in package.json?

答案要点（只给 AI 看）：

1. 看 `scripts` 知道怎么跑，看 `engines` 知道要哪个版本，看依赖知道用了什么。
2. The scripts, because they tell me how to run, test and build the project. Then the dependencies, to see what it's made of.

### 下一个主题

装包：dependencies 和 devDependencies。
