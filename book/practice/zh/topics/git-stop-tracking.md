---
name: 已经提交过的文件，怎么不再跟踪
line: 名单写晚了，要先请 Git 放手。
need: 写过 `.gitignore`
time: 约 20 分钟
out: 一个不再被跟踪、但还在自己电脑上的文件
checked: 2026-12-24
---
## 讲解

信箱上贴了一张条子：请勿投递广告。

第二天，广告真的没有了。第三天打开，里面端端正正躺着一本健身杂志。

条子没有失灵。那本杂志，是你自己一月份订的。

### 早就订下的

一月份，好多人都开始健身，也就都建了这么一个文件夹。在 `practice` 里：

```text
$ mkdir gym && cd gym
$ pwd
/Users/lin/practice/gym
```

看见末尾是 `gym` 再动手，已经有同名的就换一个。计划可以给人看，体重是自己的事，可第一次图快，用了 `git add .`：

```text
$ git init -q -b main
$ git config user.name "Gym"
$ git config user.email "gym@example.org"
$ echo "周一，跑步" > plan.txt
$ echo "72.4" > weight.txt
$ git add .
$ git commit -qm "从今天开始"
$ git ls-files
plan.txt
weight.txt
```

`git ls-files` 列的是 Git 正在跟踪的文件，好比一张订阅单。`weight.txt` 在上面。

现在补一张 `.gitignore`，再称一次体重：

```text
$ echo "weight.txt" > .gitignore
$ echo "73.1" > weight.txt
$ git status -s
 M weight.txt
?? .gitignore
```

条子贴了，体重还是冒了出来。`.gitignore` 只对没跟踪过的文件说“别收”，订过的，它不管。

也有已经堆了好几十个文件，记不清哪些订过的时候。这一句只看不动，把条子上写了、单子上却还有的挑出来：

```text
$ git ls-files -ci --exclude-standard
weight.txt
```

### 打电话退订

这一步之前，先看清楚一个词。`git rm weight.txt` 会把两样都拿走，Git 的记录，和你硬盘上的那份。这次要留着自己的，所以得加上 `--cached`，意思是只动 Git 那边：

```text
$ git rm --cached weight.txt
rm 'weight.txt'
$ git status -s
D  weight.txt
?? .gitignore
$ cat weight.txt
73.1
```

那个 `D` 看着吓人，它说的是，下一次提交里不再有这个文件。73.1 还好好地在你手里。连条子一起交了，再称一次：

```text
$ git add .gitignore
$ git commit -qm "体重不再往里记"
$ echo "72.9" > weight.txt
$ git status -s
```

最后一句什么也没回。从今往后，胖瘦都是你自己的事。

退订和贴条子，少一样都不行。只退订，下回 `git add .`，它又自己订上了。

### 搭档那边呢

要是这个仓库还有别人在用，提交之前先招呼一声。你留住的是自己硬盘上这一份。搭档拉下来的时候，他那边的 Git 照着这次提交办事，而提交里写的是，这个文件没有了。

他那份会怎么样，你先想想，练习里也会问。请他先抄一份放到别处，总归不亏。

### 旧的几期

退订管的是下个月。从前寄来的那几本，还在架子上。72.4 就在第一次提交里，拿到这个仓库的人，翻一翻历史就看得见。

体重被人看见，脸红一下就过去了。要是当初交进去的是一个密码，就别在这儿忙着退订，先去发它的地方作废，换个新的，回来再收拾。

杂志后来停了。家里剩的那三本，垫在电脑底下，高度正好。

## 主题 · 已经提交过的文件，怎么不再跟踪

### 开始前问

1. 有没有把不该提交的文件提交进去过？里面是真的密码，先去作废它，再回来练。

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-untrack &&
cd git-untrack &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "课程报名" > README.md &&
echo "只给自己看" > notes.txt &&
git add . &&
git commit -m "开始项目"
```

### 跳过小题

1. （第 1 步）`.gitignore` 里先写了 `*.log`，后来才第一次有了 `run.log`。`git add .` 会收它吗？
2. （第 2 步）怎么让 Git 不再跟踪它，又不删掉硬盘上的？
3. （第 3 步）不再跟踪以后，新同事把仓库克隆下来，文件夹里有它吗？

### 学完能做到

- 让 Git 不再跟踪一个文件，自己的那份留着。
- 说得清这样做抹不掉什么。

### 不讲

改写历史、全局忽略。

### 依据

[gitignore](https://git-scm.com/docs/gitignore)、[git-rm](https://git-scm.com/docs/git-rm)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `notes.txt` 写进 `.gitignore`，再改一下它的内容 | 看到 `git status` 仍然说 `notes.txt` 改过，说得出为什么 |
| 2 | 让 Git 不再跟踪它，然后提交 | 再改 `notes.txt`，`git status` 里不再出现它，文件还在硬盘上 |
| 3 | 去历史里找 `notes.txt` 以前的内容 | 看得到“只给自己看”那一行，说得出要是真密码该怎么办 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先猜一猜：写进名单以后，Git 还会不会看它？
- 必讲：`.gitignore` 只管还没被跟踪的文件。
- 提示：① `.gitignore` 里写一行 `notes.txt`。 ② 往 `notes.txt` 里多写一句，保存。 ③ 看 `git status` 里 `modified` 后面是谁。
- 过关前问：为什么写了名单还挡不住？
- 参考答案：Git 早就在跟踪它了，名单管不到。

**第 2 步**
- 先讲：要先叫 Git 放手，名单才管用。
- 必讲：没有 `--cached`，硬盘上的文件也会被删掉。
- 提示：① `git rm --cached notes.txt`。 ② 把 `.gitignore` 也 `add` 进来，一起提交。 ③ 用 `ls` 看文件还在不在。
- 过关前问：同事拉取这次提交以后，他电脑上的 `notes.txt` 会怎样？
- 参考答案：会被删掉，因为对他来说，这次提交就是删除了这个文件。

**第 3 步**
- 先讲：停止跟踪，只管以后。以前的照片还在。
- 必讲：真的密钥提交过，就要去发放它的地方作废，再换新的。
- 提示：① `git log --oneline -- notes.txt` 看哪几次碰过它。 ② 用 `git show` 打开最早的那次。 ③ 想一想：别人拿到仓库，也能这样看吗？
- 过关前问：把仓库改成私有，够不够？
- 参考答案：不够，拿过副本的人还有。先作废。

### 跳过小题的答案（只给 AI 看）

1. 不会。它从来没有被跟踪过，条子管得住。
2. `git rm --cached 文件名`，再提交。
3. 没有，最新的一版里已经不收它了。翻以前的提交，还看得到。

### 常见错误（只给 AI 看）

- 忘了 `--cached`，把硬盘上的文件也删了。没提交前，可以用 `git restore --staged --worktree notes.txt` 找回上次提交的内容，刚才没提交的改动找不回来。
- 停止跟踪了，却没写进 `.gitignore`，下次 `git add .` 又会加回去。

### 讲清楚

1. 英文试一句：You already committed a file you should have ignored. What do you do?

答案要点（只给 AI 看）：

1. I add it to .gitignore, run git rm --cached, and commit. If it held a real secret, I revoke that first, because the old commits still have it.
