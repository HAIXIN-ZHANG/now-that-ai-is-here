---
name: 不同项目用不同 Node 版本
line: 旧项目要 22，新项目要 24，电脑只有一台。
need: 知道 LTS 是什么，会看版本号
time: 约 35 分钟
out: 一个写明版本的项目，换电脑也不会用错
checked: 2026-12-25
---
## 主题 · 不同项目用不同 Node 版本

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
