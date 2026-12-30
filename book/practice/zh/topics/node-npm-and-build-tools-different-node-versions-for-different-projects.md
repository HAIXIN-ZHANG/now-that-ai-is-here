---
name: nvm：不同项目用不同 Node 版本
line: 旧项目要 22，新项目要 24，电脑只有一台。
need: 知道 LTS 是什么，会看版本号
time: 约 35 分钟
out: 一个写明版本的项目，换电脑也不会用错
checked: 2026-12-25
---
## 讲解

外公的唱片机上有个小开关，一头写着 33，一头写着 45。

你放上一张 45 转的，忘了拨。歌手一开口老了四十岁，慢吞吞的，像在水底下唱。外公从厨房探出头来：“唱片没坏，机器也没坏。”

### 同一张唱片，拨到两档

存成 `song.mjs`：

```js not-run
console.log(process.version);
console.log(RegExp.escape('(笑)'));
```

第二行做什么不要紧，它是给括号这类有特殊意思的符号前面加一道斜杠。要紧的是它出得晚，24 里有，22 里没有。

用 24 跑，唱得好好的：

```text
v24.14.1
\(笑\)
```

用 22 跑，头一行还在，第二行变了调：

```text
v22.22.2
TypeError: RegExp.escape is not a function
```

代码一个字没改。照着报错去查拼写，能查一个下午。`is not a function`、`is not defined` 这类话，落在一个你明明在文档里见过的名字上，就先看 `node -v`。

### 开关装在哪儿

一台电脑可以放着好几个 Node.js，要用哪个拨哪个，管这件事的叫版本管理工具。Mac 上常见的是 nvm 和 fnm。下面用的是 nvm，还没装的先看着，练习里会带你装：

```text
$ nvm use 22
Now using node v22.22.2 (npm v10.9.7)
$ which node
/Users/lin/.nvm/versions/node/v22.22.2/bin/node
$ nvm use 24
Now using node v24.14.1 (npm v11.11.0)
$ which node
/Users/lin/.nvm/versions/node/v24.14.1/bin/node
```

`which node` 问的是，敲 `node` 的时候，拿到的是哪一个。看那两条路，没有谁被卸掉，也没有谁被改过。两个版本各住各的文件夹，nvm 只是把其中一个提到 PATH 那张单子的前面。

PATH 是每个终端窗口各拿一张。所以在这个窗口拨到 22，隔壁那个窗口还是原来的转速。

连 npm 也跟着换了，看括号里。它是随着 Node.js 一起来的。

Python 也有这样的开关，常见的是 pyenv；用 uv 的，它会照项目里写的自己换。

### 转速印在唱片上

外公从来不用记哪张是多少转。唱片中间那圈纸上，印着呢。

项目也可以这样。在项目的文件夹里放一个叫 `.nvmrc` 的小文件，里面只写转速：

```text
24
```

以后走进这个文件夹，敲 `nvm use`，后面什么也不写，它自己去看：

```text
$ nvm use
Found '/Users/lin/record/.nvmrc' with version <24>
Now using node v24.14.1 (npm v11.11.0)
```

写 24，意思是 24 里面，你这台电脑上装着的最新那个。这个文件跟代码一起提交，半年以后的你，和刚来的同事，都不用猜。

不过它只对用这类工具的人管用。另有一处写给 npm 看，在 `package.json` 里，叫 `engines`：

```json
{
  "engines": { "node": ">=24" }
}
```

唱片上印一次，封套上再印一次，不嫌多。

### 唱得不对

| 看到的 | 多半是 |
|---|---|
| 刚换过，`node -v` 还是旧的 | 换个窗口了。每个窗口各拨各的。 |
| `You need to run nvm install 18` | 想拨的那一档还没装。照它说的装，或者看看是不是写错了数。 |
| 明天一开机，又变回去了 | 新窗口用的是默认那个。有 `.nvmrc` 的，进去先敲一次 `nvm use`。 |
| 换了大版本，某个包开始报怪错 | 有的包装的时候，是照着当时那个版本做的。把 `node_modules` 重装一遍。 |

## 主题 · nvm：不同项目用不同 Node 版本

### 开始前问

1. 用的是 Mac 还是 Windows？这台电脑是自己的，还是公司管着的？
2. 装过 nvm、fnm 或 nvm-windows 吗？

公司管着的电脑，装东西之前先问公司。不能装的，第 2 步只看 AI 演示，第 1、4 步照做。

### 起始代码

这是单独的小练习，先 `cd` 到平时放练习的地方，不要建在 `course-signup` 里面。

请对方运行：

```bash
mkdir version-signup &&
cd version-signup &&
npm init -y &&
npm pkg set type=module
```

用 VS Code 打开，新建 `route.js`：

```js
console.log('现在用的是', process.version);

const page = new URLPattern({ pathname: '/courses/:id' });
console.log(page.exec('https://example.com/courses/c1').pathname.groups.id);
```

`URLPattern` 用来从网址里取出一段。Node.js 24 里有，22 里没有。

### 跳过小题

1. （第 2 步）版本管理工具解决什么问题？
2. （第 3 步）`.nvmrc` 里写什么？
3. （第 4 步）`package.json` 里写了 `engines`，版本不对时，`npm install` 会停下来吗？

### 学完能做到

- 在两个 Node.js 版本之间切换。
- 让项目自己写明该用哪个版本。

### 不讲

用 Docker 固定版本、自动检查里怎么设版本，后面的组会讲。

### 依据

[Node.js 下载页](https://nodejs.org/en/download)、[nvm](https://github.com/nvm-sh/nvm)、[fnm](https://github.com/Schniz/fnm)、[nvm-windows](https://github.com/nvm-windows/nvm)、[nvm-windows 1 的说明](https://github.com/nvm-windows/nvm/blob/1.2.2/README.md)、[nvm-windows：从 1 升到 2](https://docs.nvm-windows.com/guide/upgrade-from-v1)、[npm：engines 和 devEngines](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用现在的 Node.js 运行 `route.js`，先猜换成另一个版本会怎样 | 写下现在的版本、看到的结果和自己的猜测 |
| 2 | 照官方页面装一个版本管理工具，再用它装好 22 和 24 | 能列出两个版本，换一次，`node -v` 就跟着变 |
| 3 | 两个版本各运行一次 `route.js`；再写一个 `.nvmrc`，不写版本号也能换对 | 22 里看到 `URLPattern is not defined`，24 里看到 `c1`；照 `.nvmrc` 换到了 24 |
| 4 | 在 `package.json` 写上 `engines`，用 22 运行 `npm install`，看它说什么 | 看到 `EBADENGINE`，说得出要的是几、现在是几 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：同一份代码，换一个版本，可能就跑不了。先记下现在的样子。
- 必讲：“在我电脑上是好的”，后面常常少说了一句：“我用的是哪个版本”。
- 提示：① 先看第一行打印的版本。 ② 24 或更新会打出 `c1`。 ③ 更旧的停在哪一行？
- 过关前问：如果报错，错的是代码，还是版本？
- 参考答案：代码没写错，是这个版本里还没有它。

**第 2 步**
- 先讲：版本管理工具让一台电脑装着好几个 Node.js，用哪个就换哪个。
- 必讲：打开官方页面，按对方的电脑选一个。Mac 用 nvm 或 fnm。Windows 用 fnm：它能在 Git Bash 里用，装好后照官方页面 Bash 那一节，把一行设置加进 `~/.bashrc`，再重开 Git Bash。命令从官方页面抄，不凭记忆写。
- 已经在用 nvm-windows 的，先看是 1 还是 2 开头的版本，照那一版的说明来。1 开头的要用管理员终端，原来直接装的 Node.js 没卸载，`node -v` 可能一直不变。2 开头的重写过，一般不用管理员。
- 装之前先请对方看一眼：这条命令会从哪里下载、改动哪个设置文件，同意了再运行。
- 提示：① 装完要关掉终端，重新打开。 ② 先装 22，再装 24。 ③ 说找不到命令的，多半是终端没重开，或者设置那一步漏了。
- 过关前问：原来直接装的那个 Node.js 去哪了？
- 参考答案：用 nvm 或 fnm 的，还在。现在用的是哪一个，要看终端先找到谁，所以随时用 `node -v` 确认。nvm-windows 2 不一样，安装时会把原来的卸掉。

**第 3 步**
- 先讲：靠记性换版本，迟早会忘。写进项目里，谁打开都知道。
- 必讲：`.nvmrc` 是一个只有一行的文件，写 `24` 就行，和项目一起提交。nvm 和 fnm 都认它。nvm-windows 从 2 开始才认，而且是自动认：写好文件，直接看 `node -v`，不用敲“使用”那条命令。
- 提示：① 名字前面有个点。 ② 写好后，在这个文件夹里只敲“使用”那条命令，后面不写数字。 ③ 换完看 `node -v`。
- 过关前问：为什么写 `24`，不写 `24.14.1`？
- 参考答案：写 `24` 会用 24 里装着的较新的，能带上安全修补。非要一模一样时，才写全。

**第 4 步**
- 先讲：有的人不用版本管理工具，看不到 `.nvmrc`。`engines` 是写给 npm 看的。
- 必讲：运行 `npm pkg set engines.node='>=24'`。版本不对，npm 默认只提醒，不拦。
- 提示：① 先换到 22，用 `node -v` 确认。nvm-windows 2 会先听 `.nvmrc` 的，换不过去，就把里面的 `24` 临时改成 `22`，做完改回来。 ② 运行 `npm install`，找 `EBADENGINE`。 ③ `required` 是要的，`current` 是现在的。
- 过关前问：只是提醒，不拦，有什么不好？
- 参考答案：容易没看见，过几天才碰到怪错。想要它真的停下，可以在 `devEngines` 里写明，或在 `.npmrc` 写 `engine-strict=true`。

### 跳过小题的答案（只给 AI 看）

1. 一台电脑装几个版本，随时换。
2. 这个项目要用的版本号。
3. 默认不会，只提醒。

### 常见错误（只给 AI 看）

- 用 nvm 或 fnm 换了版本，另一个终端窗口还是旧的，每个窗口各管各的。nvm-windows 相反，`nvm use` 换的是整台电脑默认的那个。
- 换了大版本，还用原来的 `node_modules`。有的包要重装一遍。
- 在这里练完，忘了换回平时用的版本。

### 讲清楚

1. 新同事第一天就说“项目跑不起来”，你先请他看哪一样？
2. 英文试一句：How do you make sure everyone uses the same Node.js version?

答案要点（只给 AI 看）：

1. 先看 `node -v` 和项目里 `.nvmrc` 写的是不是一样，再看别的。
2. We keep a `.nvmrc` in the repo and set `engines` in package.json. A version manager switches to it, and CI uses the same version.

### 下一个主题

package.json 里有什么。
