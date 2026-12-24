---
name: 撤回已经提交的改动
line: 提交错了不用慌，再提交一次相反的。
need: 会提交，看得懂 `git log`
time: 约 25 分钟
out: 一张自己写的“后悔了怎么办”小表
checked: 2026-12-24
---
## 主题 · 撤回已经提交的改动

### 开始前问

1. 有没有提交过一次，马上就后悔了？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-revert &&
cd git-revert &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
echo "名额：20" > README.md &&
git add README.md &&
git commit -m "名额改成 20"
```

### 跳过小题

1. （第 1 步）怎么看某一次提交改了什么？
2. （第 2 步）已经推给别人的提交错了，怎么撤？

### 学完能做到

- 用 `git revert` 撤掉一次提交。
- 说得清为什么不直接删掉历史。

### 不讲

`reset` 的各种用法、`reflog`、rebase。

### 依据

[git-revert](https://git-scm.com/docs/git-revert)、[git-show](https://git-scm.com/docs/git-show)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 找到“名额改成 20”那次提交，看清它改了什么 | 说得出它的编号，也说得出哪一行从什么变成什么 |
| 2 | 用 `git revert` 撤掉这次提交 | `git log --oneline` 有三条，文件是“名额：10” |
| 3 | 自己写一张表：没 `add`、`add` 了没提交、提交了，各怎么撤，找不找得回来 | 三行都对，用自己的话写 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：撤之前先认准是哪一次。每次提交都有一个编号，写前面几位就够。
- 提示：① `git log --oneline` 每行开头那一串就是编号。 ② `git show 编号` 会打出那次的改动。 ③ 减号开头是原来的，加号开头是改成的。
- 过关前问：为什么撤之前要先看一眼？
- 参考答案：怕撤错，一次提交里可能还有别的改动，会一起撤掉。

**第 2 步**
- 先讲：提交过的东西，不去擦掉，而是再加一次相反的改动。历史上看得到改过，也看得到撤过。
- 必讲：别人可能已经拿到的提交，用 `revert`，不改写历史。
- 必讲：`git reset --hard` 会丢东西，新手先不用。
- 提示：① 编号就是上一步找到的那个。 ② `git revert --no-edit 编号`，不打开编辑界面。 ③ 再看一次 log 和文件。
- 过关前问：为什么不直接把那次提交删掉？
- 参考答案：别人可能已经拿到了，删掉历史，两边就对不上。

**第 3 步**
- 先讲：这一步只说要求，不给答案。前两行没学过，就先写会的那一行，并建议去做“撤回还没提交的改动”。
- 提示：① 先想改动走到了哪一步。 ② 每一行都写上“会丢掉什么”。
- 过关前问：哪一种改动，Git 帮不了你？
- 参考答案：从来没有 `add` 也没有提交过的。

### 跳过小题的答案（只给 AI 看）

1. `git show 编号`。
2. `git revert 编号`，加一次反向的提交，不改掉历史。

### 常见错误（只给 AI 看）

- 以为 `revert` 是回到那次提交。它只撤掉那一次的改动。
- 停在一个看不懂的编辑界面里。多半是没加 `--no-edit`，先敲 `:q` 再回车退出来。
- 撤的时候说有冲突。练习里撤的是最近一次，不该有，先看编号对不对。

### 讲清楚

1. 英文试一句：How do you undo a commit that others already have?

答案要点（只给 AI 看）：

1. I use git revert. It adds a new commit that reverses the change, so the shared history stays the same.
