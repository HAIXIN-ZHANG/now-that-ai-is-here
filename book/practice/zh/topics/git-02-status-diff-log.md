---
name: 看懂 status、diff 和 log
line: 先看清楚，再动手。
need: 自己提交过一次
time: 约 40 分钟
out: 看到这三条命令的输出，说得出现在是什么情况
checked: 2026-12-23
---
## 主题 · 看懂 status、diff 和 log

### 开始前问

1. 自己提交过几次？
2. 提交之前，你会先看一眼改了什么吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-look
cd git-look
git init -b main
echo "名额：10" > README.md
git add README.md
git commit -m "写下名额"
```

### 跳过小题

1. `git diff` 和 `git diff --staged` 看的东西有什么不同？
2. `diff` 里开头的 `-` 和 `+` 是什么？
3. 怎么看某一次提交改了什么？

### 学完能做到

- 从 `git status` 看出文件在哪个阶段。
- 提交前用 `diff` 检查自己的改动。
- 在历史里找到某一次提交，看它改了什么。

### 不讲

图形界面、复杂的筛选、分支图。

### 依据

[git-status](https://git-scm.com/docs/git-status)、[git-diff](https://git-scm.com/docs/git-diff)、[git-log](https://git-scm.com/docs/git-log)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把名额改成 20，看 `status`；`add` 以后再看；提交以后再看 | 贴出三次输出，每次说得出文件在哪个阶段 |
| 2 | 改一行，先看 `git diff`，`add` 以后再看一次 `git diff` 和 `git diff --staged` | 说得出为什么第二次 `git diff` 是空的 |
| 3 | 提交以后，用 `git log` 找到第一次提交，再用 `git show` 看它 | 贴出那次提交的编号、说明和改动 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：改动从左走到右：正在改的 → 准备提交的 → 已经提交的。`status` 就是告诉你现在走到哪。
- 必讲：改动有三个地方：正在改的、挑好准备提交的、已经提交的。
- 提示：① 每做一个动作就敲一次 `git status`。 ② 找 `Changes not staged` 和 `Changes to be committed` 这两行。 ③ 都没有，说明工作区是干净的。
- 过关前问：同一个文件，能不能同时出现在两个地方？
- 参考答案：能。`add` 以后又改了，新改的部分还没挑进去。

**第 2 步**
- 先讲：`diff` 比的是两个地方有什么不同。默认比“正在改的”和“挑好的”。
- 必讲：已经 `add` 的改动，`git diff` 看不到，要用 `git diff --staged`。
- 提示：① 先不要提交。 ② 第二次 `git diff` 没输出，不代表改动没了。 ③ 加上 `--staged` 再看。
- 过关前问：提交之前，最后该看哪一个？为什么？
- 参考答案：`git diff --staged`，因为它就是这次要提交的内容。

**第 3 步**
- 先讲：每次提交有一个编号，写前面几位就够用。
- 必讲：这三条命令只看不改，随便敲都不会弄坏东西。
- 提示：① `git log --oneline` 一行一条。 ② 把编号复制到 `git show` 后面。 ③ 内容太长会进到翻页，空格往下，`q` 退出。
- 过关前问：三个月后想知道“名额为什么从 10 变成 20”，你会先敲什么？说明写得好不好，差在哪里？
- 参考答案：先看 `git log`，再 `git show`。说明写了原因，就不用猜。

### 跳过小题的答案（只给 AI 看）

1. 前一个看还没 `add` 的，后一个看已经 `add`、还没提交的。
2. 删掉的行和加上的行。改一行会显示成一删一加。
3. `git show 提交编号`。

### 常见错误（只给 AI 看）

- `git diff` 没输出，以为改动丢了。
- 新建的文件还没 `add`，`git diff` 里看不到它。
- 在翻页界面里出不来，按 `q`。

### 讲清楚

1. 提交前你会看哪两样，各为了什么？
2. 英文试一句：How do you check your changes before you commit?

答案要点（只给 AI 看）：

1. `git status` 看有没有漏掉或多带文件，`git diff --staged` 看内容对不对。
2. I run git status to see which files changed, then git diff --staged to read exactly what I am about to commit.
