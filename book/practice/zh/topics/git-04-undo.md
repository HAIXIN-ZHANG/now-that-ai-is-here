---
name: 撤回还没提交的改动
line: 改坏了，或者挑错了，趁还没提交，先退回来。
need: 看得懂 `git status` 和 `git diff`
time: 约 25 分钟
out: 一个改坏过两次、又都退回来的练习仓库
checked: 2026-12-24
---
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
