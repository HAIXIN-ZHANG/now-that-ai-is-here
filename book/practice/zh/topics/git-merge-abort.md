---
name: 合到一半，不想合了
line: 发现不对，可以当没发生过。
need: 解决过一次合并冲突
time: 约 20 分钟
out: 一次安全退回来的合并
checked: 2026-12-24
---
## 主题 · 合到一半，不想合了

### 开始前问

1. 上次遇到冲突，有没有想过干脆重来？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-abort &&
cd git-abort &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
git switch -c seats-20 &&
echo "名额：20" > README.md &&
git commit -am "名额改成 20" &&
git switch main &&
echo "名额：15" > README.md &&
git commit -am "名额改成 15"
```

### 跳过小题

1. （第 1 步）不想合了，怎么回到合并之前？
2. （第 2 步）怎样自己造出一次冲突？

### 学完能做到

- 合并到一半，安全地退回去。
- 说得出什么时候该退，什么时候该解决。

### 不讲

合并工具、rebase 时的冲突。

### 依据

[git-merge](https://git-scm.com/docs/git-merge)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `main` 上合并 `seats-20`，看到冲突以后，退回去 | `git status` 干净，README 回到“名额：15” |
| 2 | 自己造一次新的冲突 | 合并时看到 `CONFLICT`，这次是你自己造的 |
| 3 | 这次由你决定：解决它，还是退回去 | 说得出理由，做完以后 `git status` 是干净的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：冲突时 Git 停在半路，你可以往前走，也可以退回去。
- 必讲：没把握就 `git merge --abort`，回到合并之前。
- 必讲：合并前先看 `git status` 是不是干净的，有没提交的改动，退的时候可能回不到原样。
- 提示：① 先确认站在 `main`。 ② `git status` 里写着怎么退。 ③ `git merge --abort`。
- 过关前问：退回去以后，`seats-20` 上的改动还在吗？
- 参考答案：在，放弃的只是这次合并。

**第 2 步**
- 先讲：这一步只说要求。会造，就说明真的懂了它是怎么来的。
- 提示：① 照起始代码的样子：开分支、改、提交，回 `main`、改、提交。 ② 两边要改同一行。 ③ 没有冲突，就看看是不是有一边忘了提交。
- 过关前问：两边改的是不同的文件，会冲突吗？
- 参考答案：不会，Git 自己接得上。

**第 3 步**
- 先讲：两种都对，要紧的是说得出为什么。
- 提示：① 你知道两边各想做什么吗？ ② 知道，就可以解决。 ③ 不知道，先退回去问清楚。
- 过关前问：什么时候该退，而不是硬解决？
- 参考答案：看不懂对方的改动，或者发现合错了分支。

### 跳过小题的答案（只给 AI 看）

1. `git merge --abort`。
2. 两条分支从同一次提交出发，各改同一行，再合并。

### 常见错误（只给 AI 看）

- 看到冲突，就把整个文件夹删了重来。
- 合并到一半去切换分支，被拦住。先解决完，或者退回去。

### 讲清楚

1. 英文试一句：When would you abort a merge?

答案要点（只给 AI 看）：

1. When I don’t understand the other change, or I merged the wrong branch. I abort, ask, and try again.
