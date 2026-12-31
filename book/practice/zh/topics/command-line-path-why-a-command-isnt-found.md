---
name: PATH：为什么找不到命令
line: 刚装好的东西，它说没听说过。
need: 分得清绝对路径和相对路径
time: 约 25 分钟
out: 一个自己写的、敲名字就能用的命令
checked: 2026-12-25
---
## 讲解

酒店客人要一把熨斗。前台手里有张单子，写着熨斗可能在哪几间储物间，他就照着一间一间去翻，翻到第一把就拿上来，后面的不看了。

上个月，地下室新买了三把。没人把“地下室”添到单子上。于是酒店里明明有新熨斗，客人拿到的总是二楼那把漏水的。

### 命令，是躺在某个文件夹里的文件

你在终端里敲的 `git`、`node`、`ls`，大多是一个个文件，有人把它们放在了某个地方。自己也可以做两把。先盖一间空的酒店，走进去，看一眼门牌：

```text
$ cd ~
$ mkdir hotel && cd hotel
$ pwd
/Users/lin/hotel
```

最后那行的末尾是 `hotel`，才算进了门。要是说 `File exists`，那是已经有一间同名的了，你还站在街上。先别往下敲，换个名字，把这几行再来一遍，后面看到 `hotel`，都当成你起的那个。

进了门，再放熨斗：

```text
$ mkdir floor2 basement
$ printf '#!/bin/sh\necho "old iron, floor 2"\n' > floor2/iron
$ printf '#!/bin/sh\necho "new iron, basement"\n' > basement/iron
```

每个 `iron` 里只有两行，第一行说这个文件该交给谁去读，第二行印一句话。敲它的名字：

```text
$ iron
zsh: command not found: iron
```

Git Bash 里写成 `bash: iron: command not found`，一个意思。电脑上现在有两把，它说没听说过。

### 它只翻单子上的

那张单子叫 PATH，里面是一串文件夹，中间用冒号隔开。敲 `echo "$PATH" | tr ':' '\n'`，会一行一个列出来。你敲一个名字，shell 就从头一个文件夹翻起，找到就停；整张单子翻完都没有，才说 `command not found`。它不会去翻别的地方。

`floor2` 和 `basement` 都不在上面。

要是你自己知道东西在哪，就不用劳驾这张单子。名字里只要有一个斜杠，shell 就当它是一条路，直接去那儿拿：

```text
$ floor2/iron
zsh: permission denied: floor2/iron
```

拿是拿到了，又卡住了。文件默认只能看，不能当程序跑，得先准许它，`chmod +x` 就是干这个的。Git Bash 里没有这一关，多半已经直接跑起来了。

```text
$ chmod +x floor2/iron basement/iron
$ floor2/iron
old iron, floor 2
```

### 添两间，看谁排在前面

把两个文件夹添到单子末尾，再只敲名字：

```text
$ export PATH="$PATH:$(pwd)/floor2:$(pwd)/basement"
$ iron
old iron, floor 2
$ type -a iron
iron is /Users/lin/hotel/floor2/iron
iron is /Users/lin/hotel/basement/iron
```

`$PATH` 是原来那张单子，`$(pwd)` 是你现在站的地方，合起来就是“原来的照旧，后面再加两间”。现在走到哪个文件夹，`iron` 都能用。

`type -a` 会把单子上每一把都报出来，按翻到的先后排。两把都在，拿到的是二楼那把，因为它在前面。把地下室提到最前面：

```text
$ PATH="$(pwd)/basement:$PATH"
$ iron
new iron, basement
```

新的那把一直都在，差的只是排队的位置。装了新版本，敲出来还是旧的，也先用 `type -a` 看一眼，是不是有两个。

### 每个窗口，各拿一张

再开一个终端窗口，敲 `iron`，又是 `command not found`。

窗口打开的那一刻，抄走一张单子，往后各改各的。你刚才涂改的，只是手里这一张。关掉窗口，它就没了，电脑别处一点没变。所以这种试法很放心，改坏了，关掉重开。

想每次都有，得写进 shell 启动时会读的那个文件，Mac 上是 `~/.zshrc`，Git Bash 是 `~/.bashrc`。安装软件的时候，安装程序常常已经替你添好了。

### 它说的是哪一句

| 屏幕上看到 | 多半是 |
|---|---|
| `command not found: iron` | 单子翻完了，没有。先看名字打对没有，再看它装在哪个文件夹，那个文件夹在不在单子上。 |
| `no such file or directory: ./iron` | 你写了路径，照那条路走，没有这个文件。跟单子没关系。 |
| `permission denied` | 文件找到了，还没准许它当程序跑。 |
| 连 `ls` 都 `command not found` | 改的时候漏了 `$PATH`，整张单子只剩你添的那一间。关掉窗口重开。 |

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

Homebrew 和 winget：装、更新、卸掉。
