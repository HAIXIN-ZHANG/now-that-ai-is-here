---
name: 装好 VS Code、Git 和 Node.js
line: 装完了，敲一下，它说不认识。
need: 会用命令行进出文件夹
time: 约 30 分钟，下载另算
out: 一台能写代码、能运行代码的电脑
where: course-signup
checked: 2026-12-24
---
## 讲解

电影社改了开门时间。屏幕上清清楚楚写着七点，程序跑起来，一口咬定六点。

这倒是个好消息。至少，程序已经跑起来了。

### 先看看谁到了

先从[官网](https://code.visualstudio.com/download)下载 VS Code，装好，打开。选“文件 → 打开文件夹”，挑一个自己建的练习文件夹，菜单是英文的就找 File → Open Folder。左边会列出里面的文件。再选“终端 → [新建终端](https://code.visualstudio.com/docs/terminal/basics)”。它可能先问你信不信任这个文件夹，东西都是你自己放的，就点信任，不然终端开不出来。Windows 上想接着用 Git Bash，可以在终端旁边的下拉菜单里选它。用 `pwd` 对一下地方。

能在左边新建文件、写几个字、存盘，再关掉文件打开看，编辑器这份活就有人干了。还有两位，直接点名。

```text
$ git --version
git version 2.56.1
$ node -v
v24.14.1
```

这是 2026 年 12 月试跑的两声答到。你的号码可以不同。[Git](https://git-scm.com/install/) 以后负责记下你愿意留下的各版文件。[Node.js](https://nodejs.org/en/download) 能在浏览器外运行 JavaScript。

缺哪样再去装哪样，都从官网下，安装时一路用默认选项。Mac 上没装过 Git 的话，头一回敲 `git --version`，会弹出一个窗口，问要不要装“命令行开发者工具”。Git 就在里面，点安装，等它慢慢下完。Windows 上能打开 Git Bash，Git 就已经在了。Node.js 选标着 LTS 的长期支持版。

要是 shell 说 `command not found`，它连人都还没找到。它有一张叫 `PATH` 的清单，列着可以去找程序的地方。安装器改过清单，早就开着的编辑器还可能拿着老的那张，连它后来开的终端也跟着拿错。存好手头的文件，完全退出 VS Code，再打开试一次。

### 到底是谁说的六点

在左边用一个没占用的文件名，比如 `doors.js`。把这一行写进文件，存盘。

```js
console.log('Doors open at six.');
```

打印出来：

```text
Doors open at six.
```

怎么让它印出来？在刚才的终端敲 `node doors.js`。前一个词点名请谁来干活，后一个词告诉它读哪份文件。如果报 `Cannot find module`，后面指的正是那份入口文件，看看报错里整条路径，尤其是名字末尾有没有悄悄多出一个 `.txt`。能报到这里，Node 已经来了。

现在把 `six` 改成 `seven`。看一眼“文件”菜单里的“自动保存”。要是没开，先让改动留在屏幕上，按终端里的上箭头调出刚才那条命令，回车。然后存盘，再跑一次。

```text
$ node doors.js
Doors open at six.
$ node doors.js
Doors open at seven.
```

两条命令连个空格都没变。变的是 Node 每次开门去读的那份文件。自动保存开着的话，它可能头一回就赶上了七点。

## 主题 · 装好 VS Code、Git 和 Node.js

### 开始前问

1. 电脑是 Mac 还是 Windows？能自己装软件吗？
2. 这三样有没有已经装过的？

### 起始代码

对方做过上一个主题，就接着用他自己的 `course-signup`，不要重建。没有就请他运行这段：

```bash
cd ~ &&
mkdir course-signup &&
cd course-signup
```

### 跳过小题

1. （第 1 步）在 VS Code 里打开终端，它一开始站在哪个文件夹？
2. （第 3 步）刚装完 Node.js，旧的终端窗口说找不到 `node`，先试什么？
3. （第 4 步）`node check.js` 说找不到文件，先查什么？

### 学完能做到

- 用 VS Code 打开一个文件夹，在里面开终端。
- 自己查三样工具装好了没有。
- 用 Node.js 运行一个文件。

### 不讲

VS Code 插件、版本管理器、`npm` 怎么用、JavaScript 语法。

### 依据

[VS Code 终端](https://code.visualstudio.com/docs/terminal/basics)、[Git 安装](https://git-scm.com/install/)、[Node.js 下载](https://nodejs.org/en/download)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 从官网装 VS Code，用它打开 `course-signup`，在里面开一个终端 | 在 VS Code 的终端里敲 `pwd`，最后一段是 `course-signup` |
| 2 | 查一下 Git，没有就装 | `git --version` 打得出版本号 |
| 3 | 从官网装 Node.js 的 LTS 版 | `node -v` 打得出版本号 |
| 4 | 新建 `check.js`，写一行，用 `node` 运行，再把它删掉 | 贴得出终端打出的那句话；删掉以后 `ls` 里没有 `check.js` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：VS Code 是写代码的地方。它一次打开一个文件夹，左边看文件，下面敲命令。
- 必讲：打开的是文件夹，不是单个文件，这样终端一开始就站在对的地方。
- 提示：① 菜单选“文件 → 打开文件夹”（英文界面是 File → Open Folder），找到用户文件夹里的 `course-signup`。 ② 菜单选“终端 → 新建终端”（Terminal → New Terminal）。问信不信任这个文件夹，是自己建的就选信任，不信任开不了终端。 ③ Windows 在终端右上角的下拉箭头里，把默认配置选成 Git Bash，再开一个新终端。
- 过关前问：左边列出来的文件，和终端里 `ls` 打出来的，是同一批吗？
- 参考答案：是同一个文件夹，只是两种看法。`ls` 默认不显示名字以点开头的文件。

**第 2 步**
- 先讲：Git 记录每次改了什么，后面有专门的主题。这里只查装没装上。
- 必讲：`--version` 是在问“你在不在、是哪一版”，不会改动任何东西。
- 提示：① 敲 `git --version`。 ② Mac 弹窗说要装“命令行开发者工具”，就点安装，可能要等一阵。 ③ Windows 用的是 Git Bash，Git 就已经在了。
- 过关前问：Git 和 GitHub 是同一个东西吗？
- 参考答案：不是。Git 在自己电脑上记录改动，GitHub 是放仓库的网站。

**第 3 步**
- 先讲：平时 JavaScript 在浏览器里跑，Node.js 让它在终端里也能跑。
- 必讲：LTS 是维护时间更长的版本，刚开始就用它。装完要开一个新的终端，因为已经开着的终端，多半还拿着旧的那份“去哪里找程序”。
- 提示：① 下载页选 LTS，用安装包，一路默认。 ② 关掉旧终端，新开一个，再敲 `node -v`。 ③ 还不行，把整个 VS Code 关掉重开，再把完整的报错贴过来。
- 过关前问：为什么旧的终端窗口找不到刚装好的 `node`？
- 参考答案：它读那份“去哪里找程序”的清单时，Node.js 还没装。

**第 4 步**
- 先讲：`console.log('字')` 是让程序打一句话。`node 文件名` 是请 Node.js 运行这个文件。
- 必讲：改完要保存，没保存的字 Node.js 看不到。
- 提示：① 在 VS Code 左边新建 `check.js`，写 `console.log('装好了');`。 ② 引号和括号都用英文输入法。 ③ 运行 `node check.js`；试完在左边的列表里右键删掉它。删之前看清名字，确认就是这一步新建的 `check.js`；本来就有同名的，先别动，换个名字来试。
- 过关前问：把那句话改掉，不保存就运行，会看到哪一句？先猜，再试。（先看“文件”菜单里的“自动保存”有没有打勾，有就先关掉。）
- 参考答案：旧的那句，因为硬盘上的文件还没变。开着自动保存，看到的就是新的。

### 跳过小题的答案（只给 AI 看）

1. 正在打开的那个文件夹。
2. 开一个新的终端。
3. 看自己站在哪个文件夹（`pwd`），文件在不在（`ls`），名字对不对。

### 常见错误（只给 AI 看）

- Windows 把文件存成了 `check.js.txt`。请对方打开“显示文件扩展名”。
- 文件名旁边有个圆点，就是还没保存。
- `command not found` 是 shell 找不到程序；`Cannot find module` 是 Node.js 已经启动，但找不到要运行的文件。
- 公司或学校的电脑不让装。不要教对方绕过。

### 讲清楚

1. 三样工具各管什么？
2. 英文试一句：What is Node.js?

答案要点（只给 AI 看）：

1. VS Code 写代码，Git 记录改动，Node.js 运行 JavaScript。
2. It runs JavaScript outside the browser.

### 下一个主题

页面的骨架和语义化标签。
