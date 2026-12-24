---
name: 撤回改动，哪些找得回来
line: 后悔药有好几种，先看清是哪一种后悔。
need: 看得懂 `git status` 和 `git diff`
time: 约 50 分钟
out: 一张自己写的“后悔了怎么办”小表
checked: 2026-12-23
---
## 主题 · 撤回改动，哪些找得回来

### 开始前问

1. 有没有改坏过文件，又想回到刚才？
2. 现在能分清“改了”“挑好了”“提交了”吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-undo
cd git-undo
git init -b main
echo "名额：10" > README.md
git add README.md
git commit -m "写下名额"
```

### 跳过小题

1. 改坏了，还没 `add`，怎么回到上次提交的样子？
2. `add` 错了文件，怎么拿出来又不丢改动？
3. 已经推给别人的提交错了，怎么撤？

### 学完能做到

- 按改动走到了哪一步，选对撤回的办法。
- 动手之前，说得出哪些找不回来。
- 用 `git revert` 撤掉一次提交。

### 不讲

`reset` 的各种用法、`reflog`、rebase。

### 依据

[git-restore](https://git-scm.com/docs/git-restore)、[git-revert](https://git-scm.com/docs/git-revert)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把名额改成“一百万”，不 `add`，看清改动后撤回 | 文件回到“名额：10”，工作区是干净的 |
| 2 | 改成 20，`add` 以后，把它拿出来，但不丢掉改动 | `git status` 显示改动还在，但没有挑好 |
| 3 | 把 20 提交进去，再用 `git revert` 撤掉这次提交 | `git log --oneline` 有三条，文件是“名额：10” |
| 4 | 自己写一张表：改了没 `add`、`add` 了没提交、提交了，各怎么撤，找不找得回来 | 三行都对，用自己的话写 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：没提交的改动，只在你的文件里。撤回就是用以前的样子盖过去。
- 必讲：`git restore 文件名` 会丢掉没提交的改动，Git 找不回来，所以先看 `git diff`。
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
- 先讲：提交过的东西，不去擦掉，而是再加一次相反的改动。历史上看得到改过，也看得到撤过。
- 必讲：别人可能已经拿到的提交，用 `revert`，不改写历史。
- 必讲：`git reset --hard` 会丢东西，新手先不用。
- 提示：① 先用 `git log --oneline` 找到那次提交的编号。 ② `git revert --no-edit 编号`，不打开编辑界面。 ③ 再看一次 log 和文件。
- 过关前问：为什么不直接把那次提交删掉？
- 参考答案：别人可能已经拿到了，删掉历史，两边就对不上。

**第 4 步**
- 先讲：这一步只说要求，不给答案。
- 提示：① 回想前三步各用了什么。 ② 每一行都写上“会丢掉什么”。
- 过关前问：半夜改坏了，你第一条命令敲什么？
- 参考答案：`git status`，先看清楚再动手。

### 跳过小题的答案（只给 AI 看）

1. `git restore 文件名`，没提交的改动会丢。
2. `git restore --staged 文件名`。
3. `git revert`，加一次反向的提交，不改掉历史。

### 常见错误（只给 AI 看）

- 在网上看到 `git reset --hard` 就敲。请对方先停下，说明会丢掉所有没提交的改动。
- 新建、还没 `add` 的文件，`git restore` 管不到。
- 以为 `revert` 是回到那次提交。它只撤掉那一次的改动。

### 讲清楚

1. 哪一种改动，Git 帮不了你？
2. 英文试一句：How do you undo a commit that others already have?

答案要点（只给 AI 看）：

1. 从来没有 `add` 也没有提交过的。
2. I use git revert. It adds a new commit that reverses the change, so the shared history stays the same.
