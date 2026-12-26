---
name: 电脑环境和命令行
line: 黑色窗口里敲一行字，电脑就照做。先跟它混个脸熟。
need: 完全没写过也行
time: 约 2–3 小时
out: 一台装好工具、能运行代码的电脑
where: course-signup
checked: 2026-12-23
---
## 主题 · 电脑环境和命令行

目标是装好以后一直要用的工具，并且不怕命令行（command line）。

### 开始前问

1. 电脑是 Mac 还是 Windows？是自己的，还是公司或学校管着的？
2. 用过命令行吗？

### 跳过小题

1. 怎么知道自己现在在哪个文件夹？
2. `command not found` 通常是什么意思？
3. 相对路径和绝对路径有什么区别？

### 学完能做到

- 用命令行进出文件夹，新建文件。
- 用 Node.js 运行自己写的一个文件。
- 看到 `command not found` 或“找不到文件”，知道先查什么。

### 必讲

- （第 3 步）终端（terminal）是窗口，shell 是里面听命令的程序。Mac 用自带的 zsh，Windows 在这里统一用 Git Bash，这样两边的命令基本一样。
- （第 4 步）当前文件夹决定了命令对谁起作用。
- （第 4 步）按 Tab 补全，按上箭头找回上一条命令，按 Ctrl+C 停下正在跑的程序。
- （第 4 步）`rm` 删掉的东西不进回收站，新手先不用它。

### 不讲

写 shell 脚本、WSL、Docker、版本管理器。

### 依据

- MDN：[命令行速成课](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Getting_started/Environment_setup/Command_line)
- [Node.js 下载](https://nodejs.org/en/download)、[Git 安装](https://git-scm.com/install/)、[VS Code](https://code.visualstudio.com/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 从官网装 VS Code。Windows 再装 Git for Windows，它自带 Git Bash；Mac 在终端运行 `git --version`，没有就按提示装 | `git --version` 打出版本号 |
| 2 | 从官网装 Node.js 的 LTS 版，关掉终端再重新打开 | `node -v` 和 `npm -v` 都打出版本号 |
| 3 | 在 VS Code 里打开终端。Windows 把默认终端选成 Git Bash | 终端里能敲 `pwd`，看懂它打出的路径 |
| 4 | 用 `pwd`、`ls`、`cd`、`mkdir` 建一个 `course-signup` 文件夹，再走进去 | 不用鼠标，能走进去再走出来 |
| 5 | 在里面新建 `hello.js`，写一行 `console.log`，用 `node hello.js` 运行 | 终端打出自己写的那句话 |
| 6 | 故意弄错两次：运行一个不存在的命令，再运行一个不存在的文件 | 能说出两个报错分别在抱怨什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：VS Code 是写代码的地方，Git 是记录改动的工具，后面会专门学。这里只要装上。
- 提示：① 只从官网下载。② Windows 安装 Git 时一路用默认选项。③ Mac 弹出“命令行开发者工具”就点安装。
- 过关前问：装的三样东西各是干什么的？

**第 2 步**
- 先讲：Node.js 让 JavaScript 不用浏览器也能运行。`npm` 跟着一起装好，以后用来下载别人写的代码。LTS 是维护时间更长的版本。
- 提示：① 装完关掉所有终端再开。② 还不行，重启 VS Code。③ 再不行，请对方贴出完整的报错和安装时选的版本。
- 过关前问：为什么要重开终端？（终端启动时才读一次“去哪里找程序”的清单，也就是 PATH。）

**第 3 步**
- 先讲：以后写代码和敲命令都在 VS Code 一个窗口里。提示符前面的一串字，写着你在哪个文件夹。
- 提示：① 菜单“终端 → 新建终端”。② Windows 在终端右上角的下拉箭头里选默认配置，再选 Git Bash，然后新开一个。③ 提示符里有 `MINGW64`，就是 Git Bash。
- 过关前问：`pwd` 打出来的路径，最后一段是什么？

**第 4 步**
- 先讲：`~` 是你的用户文件夹，`..` 是上一层，`.` 是当前这层。以 `/` 开头的是绝对路径，其余从当前文件夹算起。
- 提示：① 每走一步就敲一次 `pwd`。② 名字敲两三个字母就按 Tab。③ 迷路了，敲 `cd ~` 回家。
- 过关前问：你在 `course-signup` 里，怎么用一条命令回到上一层？

**第 5 步**
- 先讲：用 VS Code 打开 `course-signup` 文件夹，再新建文件，这样终端和文件在同一个地方。
- 提示：① 改完要保存，文件名旁有圆点就是没保存。② 用 `ls` 看看文件在不在。③ 引号和括号要用英文输入法。
- 过关前问：把那句话改掉，不保存就运行，会看到什么？为什么？

**第 6 步**
- 先讲：报错是线索，不是批评。这一步就是来看它长什么样的。
- 提示：① 命令用 `nosuchcmd`。② 文件用 `node nofile.js`。③ 在一屏字里找 `not found` 或 `Cannot find`。
- 过关前问：两个报错，分别是谁说的？（前一个是 shell，后一个是 Node.js。）

### 常见错误（只给 AI 看）

- 装完没重开终端，所以找不到 `node`。
- 在别的文件夹里运行，于是报 `Cannot find module`。先让对方敲 `pwd` 和 `ls`。
- Windows 存成了 `hello.js.txt`。请对方打开“显示文件扩展名”。
- 路径里有空格，要加引号。
- 公司或学校的电脑不让装软件。不要教对方绕过，换自己的电脑，或去问管理员。

### 讲清楚

1. 为什么换了文件夹，同一条命令就不灵了？
2. `command not found` 和 `Cannot find module` 有什么不同？
3. 英文试一句：What does the terminal do?

答案要点（只给 AI 看）：1. 命令里的相对路径从当前文件夹算起。2. 前一个是 shell 找不到程序，后一个是 Node.js 已经启动，但找不到要运行的文件。
