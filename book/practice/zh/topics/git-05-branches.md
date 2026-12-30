---
name: 分支：开和切
line: 想试一个主意，又不想弄乱能用的那份。
need: 会提交，看得懂 `git log`
time: 约 25 分钟
out: 三条分支，和一张说得清的图
where: course-signup
checked: 2026-12-24
---
## 讲解

阅览室想试试晚上七点再关门。先别急着印传单，门口那张“下午五点关门”还得留着。两份时间表，只差一个数字。你会给第二份文件起什么名字？

我最怕的是一周以后，有人拿着 `hours-final-really-final.js` 问我，明天到底几点关。

### 同一个文件名，两种安排

先备一间练手的阅览室。写 README 的时候要是建过 `reading-room`，两个文件也都提交了，接着用它就行。没有的话，在 `practice` 里建一个：

```text
$ mkdir reading-room
$ cd reading-room
$ git init -q -b main
$ git config user.name "Reading Room"
$ git config user.email "room@example.org"
$ echo "console.log(17 - 9);" > hours.js
$ git add hours.js
$ git commit -qm "Open nine to five"
```

`echo` 那一行把引号里的字写进 `hours.js`，省得开一趟编辑器。先用 `git status` 确认当前在 `main`，工作区干净。再运行 `git branch --list late`，没有输出，才说明本地还没有这个名字。

运行 `git switch -c late`。这一步办了两件事，给眼前这次提交添一个名字 `late`，再把你切过去。打开文件，还是 17。两个名字暂时指着同一次提交，连一个逗号都没差。

把 17 改成 19，保存。用 `git add hours.js` 选中这次修改，再用 `git commit -m "Stay open later"` 提交。现在才有了两种安排。新提交接在原来的那一次后面。你在 `late` 上提交，跟着往前挪的是 `late`。`main` 还指着原来那一次。

接着在同一个终端里试。每换一次班，先问问程序，再问问 Git。切换分支时，Git 还会另外报一声你去了哪里。

```bash
git switch main
node hours.js
git branch --show-current
git switch late
node hours.js
git branch --show-current
```

先是数字，再是分支名，两次打印出来的依次是：

```text
8
main
10
late
```

从头到尾，运行的命令里连文件名都没换。切换时，Git 按你要去的那次提交，把文件夹里归它管的文件换成对应的内容。你眼前只有一张时间表，另外那张可以从提交里找回来。

想一眼看见两张，请 Git 画出来：

```text
$ git log --oneline --decorate --graph --all
* 1e0b4dd (HEAD -> late) Stay open later
* 8c709ad (main) Open nine to five
```

一行是一次提交，新的在上面，编号每个人不同。接着旧仓库做的，底下还会多几行从前的提交。括号里是此刻贴在这次提交上的名字，`HEAD ->` 指着你站的那一条。

### 没交上去的那一笔算谁的

有个很容易踩中的坑。刚才新建完 `late`，还没做新提交，两条分支指着同一个地方。假设这时你改了 17，存了文件，立刻切回 `main`。打开一看，怎么这里也成了 19？

保存文件只改了手边那张纸。切换时，如果这笔修改可以原样带过去，Git 会让你带过去。`main` 指向的提交并没有变。看看 `git status`，再用 `git diff HEAD -- hours.js` 跟当前提交比一比，就能看见还在手里的那一笔。碰上切换会覆盖本地改动的情形，Git 通常会拦住你。先停下来认清手里的东西，别强行切过去。

### 再开一家，打哪儿出发

有人又提议周末早开一小时。你若还站在 `late` 上直接开新分支，周末那份计划一出生就带着延时关门的安排。要是这两件事得分开商量，先把工作收好，回到原来的 `main` 再开。开完再请 Git 画一次，找找三个名字各在图的哪一点。挨在同一点的两个名字，未必是你以为的那两个。

## 主题 · 分支：开和切

### 开始前问

1. 想试一个不确定的改动时，你现在怎么做？复制一份文件夹吗？
2. 见过 `main` 这个词吗？

### 起始代码

跟着报名页做到这里的，就用他自己的 `course-signup`，先确认 `git status` 是干净的。README 里没有名额，就先在 `main` 上加一行“英语名额：10”并提交，再开始。

没有这个项目，就请他在一个新的地方运行这段：

```bash
mkdir git-branch &&
cd git-branch &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额"
```

### 跳过小题

1. （第 1 步）分支是复制了一份文件夹吗？
2. （第 2 步）切换分支前，有没提交的改动会怎样？
3. （第 3 步）新分支从哪里长出来？

### 学完能做到

- 新建和切换分支。
- 说得清哪条分支上有什么。

### 不讲

合并（下一个主题）、rebase、远程分支。

### 依据

[git-switch](https://git-scm.com/docs/git-switch)、[git-branch](https://git-scm.com/docs/git-branch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建分支 `seats-20` 并切过去 | `git branch` 里有两条，星号在 `seats-20` 前面 |
| 2 | 在 `seats-20` 上把名额改成 20 并提交，再切回 `main` 看文件 | `main` 上是 10，`seats-20` 上是 20 |
| 3 | 回到 `main`，再开一条 `add-notes`，加一个 `notes.txt` 并提交 | 说得出三条分支各指着哪次提交，每条上有哪些文件 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：现在两个名字贴在同一次提交上，文件还一模一样。
- 必讲：分支只是一个名字，开一条很便宜。
- 提示：① `git switch -c seats-20`，`-c` 是新建。 ② `git branch` 看有哪些。 ③ 切回去用 `git switch main`。
- 过关前问：现在两条分支上的文件有什么不同？
- 参考答案：没有不同，指着同一次提交。

**第 2 步**
- 先讲：提交以后，只有当前这条分支的名字往前挪。
- 必讲：在一条分支上提交，别的分支不会变。
- 提示：① 切换前先看 `git status` 是不是干净的。 ② 在两条分支上各打开一次 README。 ③ `git log --oneline --all --graph` 看全貌。
- 过关前问：切回 `main` 后，20 丢了吗？
- 参考答案：没有，在 `seats-20` 的提交里。

**第 3 步**
- 先讲：这一步命令都用过了，只说要求。
- 必讲：新分支从你现在站的地方长出来。
- 提示：① 开之前先看自己站在哪条上。 ② 新文件要先 `add`。 ③ `git log --oneline --all --graph` 看全貌。
- 过关前问：要是站在 `seats-20` 上开 `add-notes`，会有什么不同？
- 参考答案：它会带着名额改成 20 的那次提交。

### 跳过小题的答案（只给 AI 看）

1. 不是，是贴在某个提交上的名字。
2. 有时跟着过去，会冲突时 Git 会拦住，所以先提交。
3. 从你现在站的那次提交。

### 常见错误（只给 AI 看）

- 忘了切换，直接在 `main` 上改了。没提交的话，这时再 `git switch -c 新名字`，改动会跟着走。
- 有没提交的改动就切换，被 Git 拦住。先提交，或者撤回。

### 讲清楚

1. 为什么不直接在 `main` 上改？
2. 英文试一句：Why do you use branches?

答案要点（只给 AI 看）：

1. 没做完的东西不影响能用的那份，也方便别人先看。
2. So I can try a change without breaking the version that works, and others can review it first.

### 下一个主题

跟着报名页做的，下一个是“开一个 pull request”。按 Git 清单做的，下一个是“把分支合回去”。
