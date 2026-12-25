---
name: PATH：为什么找不到命令
line: 刚装好的东西，它说没听说过。
need: 分得清绝对路径和相对路径
time: 约 25 分钟
out: 一个自己写的、敲名字就能用的命令
checked: 2026-12-25
---
## 主题 · PATH：为什么找不到命令

### 开始前问

1. 见过 `command not found` 吗？是什么命令？
2. `node -v` 现在能打出版本号吗？

### 起始代码

请对方在一个新的地方运行这段：

```bash
mkdir course-tools &&
cd course-tools &&
printf '#!/bin/sh\necho "还剩 3 个位子"\n' > seats &&
chmod +x seats &&
ls
```

`seats` 是一个小程序，运行它会打印一句话。`chmod +x` 是允许它被运行。

### 跳过小题

1. （第 1 步）敲 `node` 时，电脑去哪里找它？
2. （第 2 步）文件就在眼前，为什么敲名字还是找不到？
3. （第 3 步）在一个窗口里改了 PATH，另一个窗口会变吗？

### 学完能做到

- 说得清终端按什么顺序找一个命令。
- 遇到 `command not found`，知道先查哪三样。

### 不讲

写 shell 脚本、改系统设置里的 PATH、各种版本管理工具。

### 依据

[Bash 手册：怎样找到并运行命令](https://www.gnu.org/software/bash/manual/html_node/Command-Search-and-Execution.html)、[MDN：命令行速成课](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Getting_started/Environment_setup/Command_line)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 问终端 `node` 在哪，再打印出 PATH，在里面找到那个文件夹 | 指得出 `node` 所在的文件夹，是 PATH 里的哪一段 |
| 2 | 运行自己的 `seats`：先只敲名字，再写上路径 | 第一次找不到，第二次打印出“还剩 3 个位子” |
| 3 | 把 `course-tools` 加进 PATH，只敲 `seats` 就能用；再开一个新窗口试 | 这个窗口里能用，新窗口里找不到，说得出为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：命令也是一个个文件。你敲 `node`，终端就按一张清单，一个文件夹一个文件夹去找叫这个名字的程序。这张清单叫 PATH。
- 必讲：找到第一个就停。全找完了都没有，才说 `command not found`。
- 没用过的先告诉他：`which node` 是问它在哪，`echo "$PATH"` 是把清单打出来，文件夹之间用冒号隔开。
- 提示：① 先 `which node`，结果的最后一段是程序名，前面是它的文件夹。 ② PATH 太长，换成一行一个：`echo "$PATH" | tr ':' '\n'`。 ③ 在里面找和第一条一样的那一行。
- 过关前问：同一个名字的程序，两个文件夹里都有，用哪个？
- 参考答案：用清单里排在前面的那个。装了新版还显示旧版本，常常就是这样。

**第 2 步**
- 先讲：先只敲 `seats`，看它说什么。
- 必讲：现在这个文件夹不在清单里，所以它不会往这儿看。写上路径，就等于直接告诉它在哪，不用找。
- 提示：① 路径从“这里”开始，用哪个符号？ ② 一个点，再加一个斜杠。 ③ `./seats`。
- 过关前问：为什么不默认也在眼前这个文件夹里找？
- 参考答案：不安全。别人给你的文件夹里放一个假的 `ls`，你一敲就运行了。

**第 3 步**
- 先讲：把一个文件夹加到清单里，里面的程序敲名字就能用了。
- 必讲：`export PATH="$PATH:$(pwd)"`，意思是：原来的清单照旧，后面再加上现在这个文件夹。`$PATH` 一定要写上，漏了，别的命令就全找不到了。
- 提示：① 站在 `course-tools` 里敲那一行。 ② 走到别的文件夹，再敲 `seats`。 ③ 打开一个新窗口，再敲一次。
- 过关前问：装完 Node.js，为什么常常要关掉终端再打开？
- 参考答案：清单是打开窗口时读进来的。旧窗口还拿着装之前的那张。

### 跳过小题的答案（只给 AI 看）

1. 按 PATH 里的文件夹，一个个找过去。
2. 眼前这个文件夹不在 PATH 里，要写 `./名字`。
3. 不会，只改了这个窗口。

### 常见错误（只给 AI 看）

- 写成 `export PATH=$(pwd)`，漏了原来的，连 `ls` 都找不到。关掉窗口重开就好，没有弄坏电脑。
- 把 `command not found` 和 `No such file or directory` 当成一回事。前一个是找不到程序，后一个是找不到文件。
- 提示 `Permission denied`：没有运行 `chmod +x seats`。
- 想一直有效，就要写进 `~/.zshrc` 或 `~/.bashrc`。对方问到再说，这里不改。

### 讲清楚

1. 同事说：“我装了 Node.js，可是 `node` 找不到。”你先请他查哪三样？
2. 英文试一句：What is the PATH variable?

答案要点（只给 AI 看）：

1. 有没有重开终端；`which node` 有没有结果；装的那个文件夹在不在 PATH 里。
2. It is a list of folders. When I type a command, the shell looks through them in order to find the program.

### 下一个主题

环境变量是什么。
