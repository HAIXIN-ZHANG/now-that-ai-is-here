---
name: 解决合并冲突
line: 一个写 15，一个写 20，Git 停下来等你说话。
need: 会开分支、合并分支
time: 约 45 分钟
out: 一次自己解决的冲突，和一次放弃的合并
checked: 2026-12-23
---
## 主题 · 解决合并冲突

### 开始前问

1. 以前遇到过冲突吗？当时怎么处理的？
2. `git switch` 和 `git merge` 用过吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-conflict
cd git-conflict
git init -b main
echo "名额：10" > README.md
git add README.md
git commit -m "写下名额"
git switch -c seats-20
echo "名额：20" > README.md
git commit -am "名额改成 20"
git switch main
echo "名额：15" > README.md
git commit -am "名额改成 15"
```

### 跳过小题

1. 冲突是怎么来的？
2. `<<<<<<<`、`=======`、`>>>>>>>` 分别隔开什么？
3. 不想合了，怎么回到合并之前？

### 学完能做到

- 看懂冲突标记。
- 自己决定留什么，再完成合并。
- 需要时安全地放弃合并。

### 不讲

合并工具、rebase 时的冲突、二进制文件。

### 依据

[git-merge](https://git-scm.com/docs/git-merge)、[GitHub：解决合并冲突](https://docs.github.com/zh/pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-using-the-command-line)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `main` 上合并 `seats-20` | 看到 `CONFLICT`，贴出 `git status` |
| 2 | 打开 README，先不改，说出每一段是谁写的 | 指得出哪个是 `main` 的，哪个是 `seats-20` 的 |
| 3 | 假设问过了，最后定 20。改好文件，完成合并 | 文件里只剩“名额：20”，`git status` 干净，`git log --oneline --graph` 看得到两条线合在一起 |
| 4 | 自己再造一次冲突，这次放弃它 | `git merge --abort` 以后，`git status` 干净，文件和合并前一样 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：两边从同一次提交出发，又改了同一行，Git 就停在半路。
- 必讲：冲突不是出错，是 Git 请人做决定。
- 提示：① 先用 `git branch` 确认站在 `main`。 ② `git merge seats-20`。 ③ 看 `git status` 里 `Unmerged paths` 下面写了什么。
- 过关前问：要是两边改的是不同的文件，会冲突吗？
- 参考答案：不会，Git 自己接得上。

**第 2 步**
- 先讲：`HEAD` 是你现在站的地方。标记之间，上半是它的，下半是来的那边。
- 必讲：先看懂两边各想做什么，再决定，不要随手选一边。
- 提示：① 数一数有几行标记。 ② 看 `<<<<<<<` 后面写着什么。 ③ 看 `>>>>>>>` 后面写着什么。
- 过关前问：只看这两个数，你决定得了留哪个吗？还要问谁？
- 参考答案：决定不了，要问改的人，或看各自的提交说明。

**第 3 步**
- 先讲：解决冲突就是把文件改成最后想要的样子，再告诉 Git 好了。
- 必讲：三种标记都要删干净，再 `add` 和 `commit`。
- 提示：① 文件里不该再有任何一行标记。 ② `git add README.md` 表示这个文件处理好了。 ③ 然后 `git commit`，加上 `-m` 写说明。
- 过关前问：最后的结果，一定是两边里选一个吗？
- 参考答案：不一定，也可以写成两边都要，或者第三种。

**第 4 步**
- 先讲：这一步只说要求。对方要自己开分支、两边各改一次。
- 必讲：没把握就 `git merge --abort`，回到合并之前。
- 提示：① 照起始代码的样子：开分支、改、提交，回 `main`、改、提交。 ② 两边要改同一行。 ③ 合并到一半，敲 `git merge --abort`。
- 过关前问：什么时候该放弃，而不是硬解决？
- 参考答案：看不懂对方的改动，或者发现合错了分支。

### 跳过小题的答案（只给 AI 看）

1. 两边改了同一处，Git 不知道该留哪个。
2. 上半是当前分支的，下半是要合进来的。
3. `git merge --abort`。

### 常见错误（只给 AI 看）

- 标记没删干净就提交，页面上出现 `<<<<<<<`。
- 看到冲突，就把整个文件夹删了重来。
- 合并到一半去切换分支，被拦住。先解决完，或者放弃。

### 讲清楚

1. 冲突时，Git 需要你提供什么？
2. 英文试一句：How do you resolve a merge conflict?

答案要点（只给 AI 看）：

1. 一个它做不了的决定：最后应该是什么样。
2. I read both sides, find out what each change was for, edit the file to the result we want, then add and commit it.
