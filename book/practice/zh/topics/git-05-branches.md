---
name: 分支：开、切、合
line: 想试一个主意，又不想弄乱能用的那份。
need: 会提交，看得懂 `git log`
time: 约 45 分钟
out: 一条开过、改过、合回去的分支
checked: 2026-12-23
---
## 主题 · 分支：开、切、合

### 开始前问

1. 想试一个不确定的改动时，你现在怎么做？复制一份文件夹吗？
2. 见过 `main` 这个词吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-branch
cd git-branch
git init -b main
echo "名额：10" > README.md
git add README.md
git commit -m "写下名额"
```

### 跳过小题

1. 分支是复制了一份文件夹吗？
2. 合并时应该站在哪条分支上？
3. 切换分支前，有没提交的改动会怎样？

### 学完能做到

- 新建和切换分支。
- 说得清哪条分支上有什么。
- 把分支合回 `main`，再删掉它。

### 不讲

解决冲突、rebase、远程分支。

### 依据

[git-switch](https://git-scm.com/docs/git-switch)、[git-merge](https://git-scm.com/docs/git-merge)、[git-branch](https://git-scm.com/docs/git-branch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建分支 `seats-20` 并切过去 | `git branch` 里有两条，星号在 `seats-20` 前面 |
| 2 | 在 `seats-20` 上把名额改成 20 并提交，再切回 `main` 看文件 | `main` 上是 10，`seats-20` 上是 20 |
| 3 | 把 `seats-20` 合进 `main`，然后删掉这条分支 | `main` 上是 20，`git branch` 只剩 `main` |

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
- 先讲：`main` 自己没有新提交时，合并只是把名字挪到前面，叫 fast-forward。
- 必讲：站在接收的一边敲 `git merge`。
- 必讲：删分支用 `-d`，没合并的它会拦住你；别用 `-D` 硬删。
- 提示：① 先 `git switch main`。 ② `git merge seats-20`。 ③ 看到结果对了，再 `git branch -d seats-20`。
- 过关前问：删掉分支，刚才的提交还在吗？
- 参考答案：在，它已经是 `main` 历史的一部分。

### 跳过小题的答案（只给 AI 看）

1. 不是，是贴在某个提交上的名字。
2. 站在要接收改动的那条，例如 `main`。
3. 有时跟着过去，会冲突时 Git 会拦住，所以先提交。

### 常见错误（只给 AI 看）

- 忘了切换，直接在 `main` 上改了。没提交的话，这时再 `git switch -c 新名字`，改动会跟着走。
- 站在 `seats-20` 上敲 `git merge seats-20`，会看到 `Already up to date`。
- 有没提交的改动就切换，被 Git 拦住。先提交，或者撤回。

### 讲清楚

1. 为什么不直接在 `main` 上改？
2. 英文试一句：Why do you use branches?

答案要点（只给 AI 看）：

1. 没做完的东西不影响能用的那份，也方便别人先看。
2. So I can try a change without breaking the version that works, and others can review it first.
