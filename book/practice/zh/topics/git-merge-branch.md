---
name: 把分支合回去
line: 试成了，就放回能用的那份里。
need: 会开分支、切分支
time: 约 20 分钟
out: 一条合回去、又删掉的分支
checked: 2026-12-24
---
## 主题 · 把分支合回去

### 开始前问

1. 开过分支吗？后来那条分支怎么样了？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-merge &&
cd git-merge &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
git switch -c seats-20 &&
echo "名额：20" > README.md &&
git commit -am "名额改成 20" &&
git switch main
```

### 跳过小题

1. （第 1 步）合并时应该站在哪条分支上？
2. （第 2 步）删掉合并过的分支，提交会丢吗？

### 学完能做到

- 把分支合回 `main`，再删掉它。
- 说得清合并时该站在哪边。

### 不讲

解决冲突、rebase、远程分支。

### 依据

[git-merge](https://git-scm.com/docs/git-merge)、[git-branch](https://git-scm.com/docs/git-branch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `seats-20` 合进 `main` | `main` 上的 README 是“名额：20”，`git log --oneline` 有两条 |
| 2 | 删掉 `seats-20` | `git branch` 只剩 `main`，刚才的提交还在 |
| 3 | 不看前面，自己走一遍：开分支、改、提交、合回去、删掉 | `git log --oneline` 多了一条，`git branch` 只剩 `main` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`main` 自己没有新提交时，合并只是把名字挪到前面，叫 fast-forward。
- 必讲：站在接收的一边敲 `git merge`。
- 提示：① 先用 `git branch` 看星号在谁前面。 ② `git merge seats-20`。 ③ 打开 README 看一眼。
- 过关前问：站在 `seats-20` 上敲 `git merge seats-20`，会怎样？
- 参考答案：什么都不会发生，它会说 `Already up to date`。

**第 2 步**
- 先讲：分支只是一个名字，用完就可以撕掉。
- 必讲：删分支用 `-d`，没合并的它会拦住你；别用 `-D` 硬删。
- 提示：① 先确认已经合好了。 ② `git branch -d seats-20`。 ③ 再看一次 `git log --oneline`。
- 过关前问：删掉分支，刚才的提交还在吗？
- 参考答案：在，`main` 也指着它。

**第 3 步**
- 先讲：这一步只说要求，不给命令。
- 提示：① 五件事，先说一遍顺序。 ② 每做一件，就看一次 `git status`。 ③ 合并之前，站对了吗？
- 过关前问：哪一步最容易忘？
- 参考答案：答案开放，多半是合并前忘了切回 `main`。

### 跳过小题的答案（只给 AI 看）

1. 站在要接收改动的那条，例如 `main`。
2. 不会，它已经是 `main` 历史的一部分。

### 常见错误（只给 AI 看）

- 站在要合进来的那条分支上敲合并，看到 `Already up to date`。
- `git branch -d` 说没有完全合并。先停下，看看是不是忘了合。

### 讲清楚

1. 英文试一句：What do you do with a branch after you merge it?

答案要点（只给 AI 看）：

1. I delete it. The commits are already part of main, so nothing is lost.
