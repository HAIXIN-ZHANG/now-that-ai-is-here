---
name: 撤回还没提交的改动
line: 改坏了，或者挑错了，趁还没提交，先退回来。
need: 看得懂 `git status` 和 `git diff`
time: 约 25 分钟
out: 一个改坏过两次、又都退回来的练习仓库
checked: 2026-12-24
---
## 讲解

婚礼前一晚，表哥说，歌单我帮你们看看。

还回来的时候，新人入场那一首，换成了一首分手的歌。

### 先看他动了哪儿

歌单摆出来。在 `practice` 里建个空文件夹：

```text
$ mkdir wedding && cd wedding
$ pwd
/Users/lin/practice/wedding
```

末尾不是 `wedding`，就先停在这儿，换个没用过的名字重来。

```text
$ git init -q -b main
$ git config user.name "Wedding"
$ git config user.email "wedding@example.org"
$ printf '入场：钢琴曲\n敬酒：老歌\n散场：快歌\n' > songs.txt
$ git add songs.txt
$ git commit -qm "两个人商量好的歌单"
```

表哥的手由你来扮，把这一行敲进去：

```text
$ printf '入场：分手的歌\n敬酒：老歌\n散场：快歌\n切蛋糕：小号\n' > songs.txt
```

第一个念头是赶紧变回去。忍一下，先看他一共动了哪儿：

```diff
$ git diff
diff --git a/songs.txt b/songs.txt
index 4d18eb3..9cba1b0 100644
--- a/songs.txt
+++ b/songs.txt
@@ -1,3 +1,4 @@
-入场：钢琴曲
+入场：分手的歌
 敬酒：老歌
 散场：快歌
+切蛋糕：小号
```

原来有两处。入场那首真是胡闹，可底下他还添了一行，切蛋糕的时候放小号，这个主意倒不坏。

### 盖回去，两处一起没

`git restore songs.txt`，是拿 Git 存着的那份，把手里这份**整个盖掉**。它不会挑，好的坏的一起没。盖掉的那些从来没交给过 Git，所以回头找它要，它也没有。

那就先把小号记在手心里，再敲：

```text
$ git restore songs.txt
$ cat songs.txt
入场：钢琴曲
敬酒：老歌
散场：快歌
$ git status -s
```

入场又是钢琴曲了。`status` 没话说，手里的跟存着的一样。然后把手心里那行写回去：

```text
$ echo "切蛋糕：小号" >> songs.txt
$ git add songs.txt
$ git status -s
M  songs.txt
```

两个大于号是接在末尾。只写一个，就把整份歌单盖了。

### 还没问过另一位

刚 `add` 完，忽然想起来，小号这事，还没问过要结婚的另一位。先拿出来，别急着交。`git status` 的长话里就写着怎么拿：

```text
$ git status
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	modified:   songs.txt

$ git restore --staged songs.txt
$ git status -s
 M songs.txt
$ tail -1 songs.txt
切蛋糕：小号
```

`M` 从左边挪回了右边，小号还在文件里。加了 `--staged`，动的只是“下一次要交什么”这个决定，歌单上一个字没少。

两条命令长得像，手一快就会漏掉那个词。漏了是什么后果，你刚才已经见过一次。

### 它从哪儿拿的那一份

那位说，小号好。于是又挑上了。表哥路过，顺手再添了一笔：

```text
$ git add songs.txt
$ echo "送客：广播体操" >> songs.txt
$ git restore songs.txt
$ cat songs.txt
入场：钢琴曲
敬酒：老歌
散场：快歌
切蛋糕：小号
```

广播体操没了，小号还在。可上一次提交里，明明没有小号。

不加别的，`git restore` 找的是**挑好的那一份**。没挑过东西的时候，那份跟上次提交一样，所以平时看不出来。这里挑过了，它就只退到挑好的那一刻。

### 它管不着的

表哥要是另外新建了一个文件，从没 `add` 过，`restore` 连它是谁都不知道：

```text
$ echo "表哥独唱" > solo.txt
$ git restore solo.txt
error: pathspec 'solo.txt' did not match any file(s) known to git
```

还有一种写法，文件名的位置放一个点。那是把这里每个文件还没挑的改动，一起盖掉。敲那个点之前，先把 `git diff` 从头看到尾，里面可能有你自己改了一下午的东西。

第二天，新人踩着钢琴曲进来。表哥在台下听了一会儿，扭头问：“我选的那首呢？”

## 主题 · 撤回还没提交的改动

### 开始前问

1. 有没有改坏过文件，又想回到刚才？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-undo &&
cd git-undo &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额"
```

### 跳过小题

1. （第 1 步）改坏了，还没 `add`，怎么回到上次提交的样子？
2. （第 2 步）`add` 错了文件，怎么拿出来又不丢改动？

### 学完能做到

- 改动还没提交时，选对撤回的办法。
- 动手之前，说得出会丢掉什么。

### 不讲

撤回已经提交的改动（下一个主题）、`git reset`。

### 依据

[git-restore](https://git-scm.com/docs/git-restore)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把名额改成“一百万”，不 `add`，看清改动后撤回 | 文件回到“名额：10”，工作区是干净的 |
| 2 | 改成 20，`add` 以后，把它拿出来，但不丢掉改动 | `git status` 显示改动还在，但没有挑好 |
| 3 | 用自己的话写两行：没 `add` 的怎么撤，`add` 了的怎么撤，各会丢掉什么 | 两行都对，没有照抄命令说明 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：改完没 `add`，新内容只在文件里。撤回就是用以前的样子盖过去。
- 必讲：`git restore 文件名` 会丢掉还没 `add` 的改动，Git 找不回来，所以先看 `git diff`。
- 提示：① 先敲 `git diff`，看清要丢掉的是什么。 ② 看 `git status`，它写着撤回用什么命令。 ③ `git restore README.md`。
- 过关前问：刚才那行“一百万”，还找得回来吗？
- 参考答案：Git 里找不回来，它从来没被记过。编辑器自己的撤销也许还行。

**第 2 步**
- 先讲：这次后悔的是“挑错了”，不是“改错了”。
- 必讲：`git restore --staged` 只是拿出来，改动还在文件里。
- 提示：① `git status` 里 `Changes to be committed` 下面，写着怎么拿出来。 ② `git restore --staged README.md`。 ③ 打开文件看看，20 还在不在。
- 过关前问：加不加 `--staged`，差在哪里？
- 参考答案：加了只动准备提交的名单，不加就动文件本身。

**第 3 步**
- 先讲：这一步只说要求，不给答案。
- 提示：① 回想前两步各用了什么。 ② 每一行都写上“会丢掉什么”。
- 过关前问：半夜改坏了，你第一条命令敲什么？
- 参考答案：`git status`，先看清楚再动手。

### 跳过小题的答案（只给 AI 看）

1. `git restore 文件名`，还没 `add` 的改动会丢。
2. `git restore --staged 文件名`，改动还在。

### 常见错误（只给 AI 看）

- 在网上看到 `git reset --hard` 就敲。请对方先停下，说明它会丢掉所有没提交的改动。
- 新建、还没 `add` 的文件，`git restore` 管不到。

### 讲清楚

1. 英文试一句：You changed a file but haven't staged it. How do you undo that?

答案要点（只给 AI 看）：

1. I check git diff first, then run git restore on the file. The change is gone for good, because Git never saved it.
