---
name: 绝对路径和相对路径
line: 文件明明就在那儿，它偏说找不到。
need: 会用 `pwd`、`ls` 和 `cd`
time: 约 25 分钟
out: 一条不管站在哪都写得对的路径
checked: 2026-12-25
---
## 讲解

“钥匙在右手边第二个花盆底下。”

你翻开看了。有土，有一只不太高兴的蜗牛，没有钥匙。打电话去问，朋友想了想：“你站的是前门，还是后门？”

条子写得很清楚，只漏了一句，从哪儿数起。终端里的路径也有一种是这样写的，碰巧还最常用。

### 一条从最顶上写，一条从半路写

先圈一块空地当院子，走进去，看一眼自己站在哪儿：

```text
$ cd ~
$ mkdir shed && cd shed
$ pwd
/Users/lin/shed
```

最后那行的末尾是 `shed`，就是进来了。要是冒出一句 `File exists`，说明早就有一个叫 `shed` 的，里面不知道放着什么，你也还站在外头。先别往下敲，换个名字，把这几行再来一遍。往后凡是写着 `shed` 的地方，都跟着换成你起的那个。

站对了地方，再往里摆东西：

```text
$ mkdir garden kitchen
$ echo "back door, second pot" > garden/key.txt
```

`echo` 本来是把一句话印在屏幕上，加一个 `>`，就改成写进后面那个文件里。条子放好了，用 `cat` 打开看。两种写法都行：

```text
$ cat garden/key.txt
back door, second pot
$ cat /Users/lin/shed/garden/key.txt
back door, second pot
```

第二条从最顶上的 `/` 写起，一层一层写到底，叫绝对路径。第一条从半路写起，叫相对路径。怎么分？只看第一个字符是不是 `/`，跟长短没关系。你的用户名不是 lin，照自己的 `pwd` 来，Git Bash 里打头的是 `/c/Users/`，也算写全了。

`~` 开头的也是写全了的。shell 会先把它换成你的用户文件夹，再去找。加了引号，它就不换了，`cat "~/shed/garden/key.txt"` 找的是一个名字真的叫 `~` 的文件夹。

### 条子没动，动的是你

走进厨房，把那两条原样再敲一遍：

```text
$ cd kitchen
$ cat garden/key.txt
cat: garden/key.txt: No such file or directory
$ cat /Users/lin/shed/garden/key.txt
back door, second pot
```

碰到相对路径，电脑只做一件事：把你现在站的地方放在前面，把你写的接在后面，照着去开门。刚才它开的是这一扇：

```text
/Users/lin/shed/kitchen/garden/key.txt
```

厨房里没有花园，它就说没有。它不会往隔壁看一眼，更不会把整台电脑翻一遍。所以 `No such file or directory` 的意思是，照你这条路走，那里没有。文件本身多半还好好的，先别急着再建一份。

### 两个点，退一层

从厨房去花园，得先退回院子。两个点就是退一层：

```text
$ cat ../garden/key.txt
back door, second pot
```

念出来是：退到 `shed`，进 `garden`，拿 `key.txt`。要退两层，就写 `../../`。一个点是“就在这儿”，`./key.txt` 和 `key.txt` 找的是同一个。

路长了容易走丢，那就一段一段试。先 `ls ..`，看见里面有 `garden`，再 `ls ../garden`。添到哪一段开始报错，就是哪一段写错了。

### 从谁的脚下算起

在终端里，算的是你站的地方。换个场合，站着的就换了人：

| 写在哪儿 | 从哪儿算起 |
|---|---|
| 终端里的命令 | 你现在站的文件夹 |
| 网页里的 `src` 和 `href` | 这张网页所在的文件夹 |
| JavaScript 里的 `import './tools.js'` | 写着这一行的那个文件 |
| 程序里去读一个文件 | 运行它的时候，你站的文件夹 |

最后一行最会骗人。在 `kitchen` 里放一个 `find.mjs`，两行，只管去读那张条子：

```js not-run
import { readFileSync } from 'node:fs';
console.log(readFileSync('../garden/key.txt', 'utf8'));
```

站在 `kitchen` 里敲 `node find.mjs`，读得到。退出来一层，敲 `node kitchen/find.mjs`，报错里有这么一行：

```text
Error: ENOENT: no such file or directory, open '../garden/key.txt'
```

程序一个字没改。`ENOENT` 就是刚才那句“没有这个文件”，只是换了个说法。照着老办法接一遍：站在 `shed`，先退一层，再进 `garden`，已经走到院子外面去了。

### 在你这儿对，换一台就不对

绝对路径里常常写着你的用户名。把它写进项目，发给同事，他的电脑上没有叫 lin 的人。项目里的文件互相找，写相对路径，整个文件夹搬到哪儿都走得通。

还有一种更难发现。故意把 `key` 写成 `Key`，在 Mac 上：

```text
$ cat garden/Key.txt
back door, second pot
```

同一个文件夹，放进一个 Linux 里：

```text
$ cat garden/Key.txt
cat: garden/Key.txt: No such file or directory
```

Mac 和 Windows 平常不分大小写，Linux 分，放网站的服务器多半是 Linux。文件名一律用小写，这件事就不用再想了。

## 主题 · 绝对路径和相对路径

### 开始前问

1. 见过 `No such file or directory` 吗？当时是怎么解决的？

### 起始代码

请对方在一个新的地方运行这段：

```bash
mkdir course-paths &&
cd course-paths &&
mkdir site notes &&
echo "三门课：英语、数学、编程" > notes/list.txt &&
echo "课程报名" > site/index.txt &&
pwd
```

### 跳过小题

1. （第 1 步）`/Users/lin/course-paths` 和 `course-paths`，哪个是绝对路径？
2. （第 2 步）`..` 是什么意思？
3. （第 3 步）网页里写 `src="cat.jpg"`，浏览器从哪里开始找？

### 学完能做到

- 看一眼就分得出绝对路径和相对路径。
- 从任何一个文件夹，写出到另一个文件的相对路径。
- 看到“找不到文件”，知道先查自己站在哪。

### 不讲

软链接、Windows 自己的反斜杠写法、文件权限。

### 依据

[MDN：命令行速成课](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Getting_started/Environment_setup/Command_line)、[MDN：处理文件](https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Getting_started/Environment_setup/Dealing_with_files)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 用两种路径各看一次 `list.txt` | 两条命令都打印出三门课，说得出哪条换个文件夹还能用 |
| 2 | 走进 `site`，从那里看 `notes` 里的 `list.txt` | 不走出来，一条命令就看到了三门课 |
| 3 | 先不运行，给四条路径判断找不找得到，再一条条试 | 四条的结果都和自己写下的比过，错的说得出为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：路径就是地址。绝对路径从最顶上写起，像写全了城市和街道；相对路径从你现在站的地方写起，像“出门左转”。
- 必讲：Mac 和 Git Bash 里，用 `/` 开头的是绝对路径，别的都是相对路径，从 `pwd` 打出来的那个文件夹算起。
- 没用过的先告诉他：`cat 文件` 是把文件里的字打出来。
- 提示：① 现在站在 `course-paths`，相对路径是 `notes/list.txt`。 ② 绝对路径是 `pwd` 打出来的那一串，后面接上 `/notes/list.txt`。 ③ 路径里有空格，要用双引号包起来。
- 过关前问：回到用户文件夹，再敲这两条，各会怎样？先猜，再试。
- 参考答案：绝对路径还能用。相对路径找不到，因为它从现在站的地方找起。

**第 2 步**
- 先讲：一个点 `.` 是这里，两个点 `..` 是上一层。
- 必讲：从 `site` 到 `notes`，要先上一层，再进去。
- 提示：① `cd site`，先敲 `pwd` 看清站在哪。 ② 上一层里有 `notes` 吗？用 `ls ..` 看看。 ③ 把 `..` 和后面的路用 `/` 接起来。
- 过关前问：要是 `site` 里还有一层 `images`，从那里去看，要写几个 `..`？
- 参考答案：两个，`../../notes/list.txt`。

**第 3 步**
- 先讲：站在 `site` 里，先把判断写下来，再运行。
- 四条：`cat index.txt`、`cat site/index.txt`、`cat ./index.txt`、`cat ../site/index.txt`。
- 提示：① 每一条都从 `site` 走起，一段一段走。 ② `site` 里面还有一个 `site` 吗？ ③ `./` 写不写都一样。
- 过关前问：网页也用同样的写法。`site/about/index.html` 要用 `site/style.css`，该怎么写？
- 参考答案：`../style.css`。网页里的相对路径，从这个网页所在的地方算起，不是从终端站的地方。
- 四条的结果：第 1、3、4 条找得到，第 2 条找不到。

### 跳过小题的答案（只给 AI 看）

1. `/Users/lin/course-paths`。
2. 上一层文件夹。
3. 从这个网页自己所在的那个文件夹。

### 常见错误（只给 AI 看）

- 从 Windows 文件管理器复制来 `C:\Users\...`，在 Git Bash 里要写成 `/c/Users/...`。
- 看到找不到就重新建一个文件，结果有了两份。先 `pwd`，再 `ls`。
- 名字的大小写打错。在自己电脑上可能没事，放上网就 404。

### 讲清楚

1. 为什么项目里的文件互相引用，几乎都用相对路径？
2. 英文试一句：What is the difference between an absolute and a relative path?

答案要点（只给 AI 看）：

1. 别人的电脑上，项目放在别的地方，绝对路径就失效了。相对路径跟着项目走。
2. An absolute path starts from the root and works from anywhere. A relative path starts from the folder I am in.

### 下一个主题

PATH：为什么找不到命令。
