---
name: 翻历史：log 和 show
line: 上个月为什么改成 20？去历史里问。
need: 会提交，看得懂 `git diff`
time: 约 20 分钟
out: 从历史里找到一次改动和它的原因
checked: 2026-12-24
---
## 讲解

油漆工明天来。

门框上有一排铅笔线，从腰那么高，一直画到胸口。每条旁边写着小字，那是小满三岁到六岁的个子。刷完漆，就什么也没有了。今晚得抄下来。

### 一条线，交一次

先在 `practice` 里建个空文件夹，走进去，看看门牌：

```text
$ mkdir doorframe && cd doorframe
$ pwd
/Users/lin/practice/doorframe
```

末尾是 `doorframe`，才往下走。要是它说 `File exists`，那是已经有一间同名的了，换个名字再建，先别接着敲。

数字写进文件，旁边的小字写进说明。一条线，交一次：

```text
$ git init -q -b main
$ git config user.name "Door Frame"
$ git config user.email "door@example.org"
$ echo "95 厘米" > height.txt
$ git add height.txt
$ git commit -qm "三岁生日"
$ echo "104 厘米" > height.txt
$ git commit -qam "四岁生日，穿着鞋量的"
$ echo "108 厘米" > height.txt
$ git commit -qam "五岁生日"
$ echo "左边门牙" > teeth.txt
$ git add teeth.txt
$ git commit -qm "掉了第一颗牙"
$ echo "116 厘米" > height.txt
$ git commit -qam "六岁生日"
```

`-a` 是把记过的文件里的改动一起挑上，省一趟 `add`。头一回露面的 `teeth.txt` 不算，还得自己请它进来。

### 新的在上头

抄完了，打开 `height.txt`，里面只有一个 116。前面那些在这儿：

```text
$ git log --oneline
8ec04f0 (HEAD -> main) 六岁生日
ddfb737 掉了第一颗牙
71cfd1e 五岁生日
95dd596 四岁生日，穿着鞋量的
b92851f 三岁生日
```

一行是一次提交，新的在上头，跟门框一样。开头那一串是编号，你的跟这里不同。括号里说的是你现在站在哪儿。

不加 `--oneline`，它会多说几句。`-1` 是只看最近一次：

```text
$ git log -1
commit 8ec04f089231b0de1df1a22b1dd266b4a619cdd7 (HEAD -> main)
Author: Door Frame <door@example.org>
Date:   Wed Dec 30 18:46:12 2026 +1100

    六岁生日
```

再往前翻，每一次的日子都是今晚。Git 记的是你几点交的，孩子那年几岁，它不知道。所以“六岁生日”这几个字，得自己写进去。

### 那年怎么只长了四厘米

爷爷看了一遍，放下眼镜。四岁到五岁，才长了四厘米？是不是没好好吃饭？

`log` 告诉你有哪几次，`show` 打开其中一次。把五岁那次的编号抄过来：

```text
$ git show --format=%s 71cfd1e
五岁生日

diff --git a/height.txt b/height.txt
index c7f15de..664eab6 100644
--- a/height.txt
+++ b/height.txt
@@ -1 +1 @@
-104 厘米
+108 厘米
```

`--format=%s` 让它只念说明，不加也行，会多出作者和日期。减号是原来的，加号是改成的，104 变成 108。算术没错，确实只有四厘米。

再看看前一条的说明，四岁那次，**穿着鞋量的**。

数字怎么变，`show` 说得清清楚楚。为什么这么变，得看当时的人肯不肯多写半句。

### 五行里，只想问那颗牙

这里才五次提交，用眼睛找就行。真的项目，几千行是常事，你想问的往往只是其中一个文件：它哪天来的，谁动过它。

`git log` 肯只说一个文件的事，把名字告诉它就行。怎么告诉，练习里自己拼一次。`log` 和 `show` 都是只看不改，拼错了，它顶多抱怨一句，门框上不会多出一道印子。

抱怨也就那么几种：

| 屏幕上看到 | 多半是 |
|---|---|
| `unknown revision or path` | 编号抄错了，或者文件名没写对。回 `log` 里再抄一次。 |
| `does not have any commits yet` | 这个仓库还一次都没交过，没有历史可翻。 |
| 停在一个 `:`，敲字没反应 | 内容长，它一页一页给你看。空格往下，`q` 出来。 |

漆干了以后，门框很白。小满走过去站直了，没找到线，自己拿蜡笔画了一道。

## 主题 · 翻历史：log 和 show

### 开始前问

1. 有没有想知道“这一行当时为什么这么写”的时候？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-history &&
cd git-history &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
echo "名额：20" > README.md &&
git commit -am "换了大教室，名额改成 20" &&
echo "周六记得开门" > notes.txt &&
git add notes.txt &&
git commit -m "加上值班备忘"
```

### 跳过小题

1. （第 1 步）怎么一行一条地看历史？
2. （第 2 步）怎么看某一次提交改了什么？
3. （第 3 步）怎么只看某一个文件的历史？

### 学完能做到

- 在历史里找到某一次提交，看它改了什么。
- 查出一个文件是哪次加进来的。

### 不讲

复杂的筛选、分支图、`git blame`。

### 依据

[git-log](https://git-scm.com/docs/git-log)、[git-show](https://git-scm.com/docs/git-show)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 列出历史，找到把名额改成 20 的那次 | 说得出一共几次提交，那次的编号和说明 |
| 2 | 看那次提交到底改了什么 | 说得出哪一行从什么变成什么 |
| 3 | 查出 `notes.txt` 是哪次加进来的 | 说得出是哪次，命令是自己拼出来的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：每次提交有一个编号，写前面几位就够用。最新的在最上面。
- 必讲：`log` 和 `show` 只看不改，随便敲都不会弄坏东西。
- 提示：① `git log` 会打出每次的作者、时间和说明。 ② 加上 `--oneline`，一次只占一行。 ③ 每行开头那一串就是编号。
- 过关前问：只看说明，你知道名额为什么改吗？
- 参考答案：知道，因为说明里写了换大教室。只写“更新”就不知道。

**第 2 步**
- 先讲：`log` 告诉你有哪些提交，`show` 打开其中一次。
- 提示：① 把编号放到 `git show` 后面。 ② 减号开头是原来的，加号开头是改成的。 ③ 内容太长会进到翻页，空格往下，`q` 退出。
- 过关前问：原因写在哪里，改动写在哪里？
- 参考答案：原因在说明里，改动在下面的减号和加号里。

**第 3 步**
- 先讲：`git log` 后面可以跟文件名，只留下碰过它的提交。
- 提示：① 先试 `git log --oneline`，后面加点什么？ ② 文件名前面写两个减号，再空一格，Git 就不会把它当成别的。 ③ `git log --oneline -- notes.txt`。
- 过关前问：这个文件要是已经删掉了，还查得到吗？
- 参考答案：查得到，历史里还有，这时前面的两个减号不能省。

### 跳过小题的答案（只给 AI 看）

1. `git log --oneline`。
2. `git show 提交编号`。
3. `git log -- 文件名`。

### 常见错误（只给 AI 看）

- 在翻页界面里出不来，按 `q`。
- 编号抄错了，会看到 `unknown revision`，回去再复制一次。

### 讲清楚

1. 三个月后想知道“名额为什么从 10 变成 20”，你会怎么查？
2. 英文试一句：How do you find out why a line changed?

答案要点（只给 AI 看）：

1. 先用 `git log` 找到那次，再用 `git show` 看改动。说明写了原因，就不用猜。
2. I look for the commit with git log, then open it with git show and read the message and the change.
