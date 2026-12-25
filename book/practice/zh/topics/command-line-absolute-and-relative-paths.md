---
name: 绝对路径和相对路径
line: 文件明明就在那儿，它偏说找不到。
need: 会用 `pwd`、`ls` 和 `cd`
time: 约 25 分钟
out: 一条不管站在哪都写得对的路径
checked: 2026-12-25
---
## 主题 · 绝对路径和相对路径

### 开始前问

1. 见过 `No such file or directory` 吗？当时是怎么解决的？

### 起始代码

请对方在一个新的地方运行这段：

```bash
mkdir course-paths &&
cd course-paths &&
mkdir site notes &&
echo "三门课：陶艺、水彩、木工" > notes/list.txt &&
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
