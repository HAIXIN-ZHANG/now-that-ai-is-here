---
name: 拉下来，和推送被拒绝
line: 网上已经变了，你的电脑还不知道。
need: 推送过一次
time: 约 30 分钟
out: 一次被拒绝、又推成功的推送
checked: 2026-12-24
---
## 主题 · 拉下来，和推送被拒绝

### 开始前问

1. 推送被拒绝过吗？当时怎么办的？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
# 用“连上 GitHub，推上去”那个仓库。没有的话：
# 1. 在 GitHub 新建一个私有仓库 course-remote，这次勾选添加 README
# 2. 点 Code，复制 HTTPS 地址，在终端运行 git clone 地址
# 3. cd course-remote
# 4. 用 git config user.name 和 git config user.email 设好署名，邮箱用 GitHub 给的不公开地址
```

### 跳过小题

1. （第 1 步）`git fetch` 和 `git pull` 有什么不同？
2. （第 2 步）推送被拒绝，说 `fetch first`，是什么意思？
3. （第 3 步）被拒绝以后，先做什么？

### 学完能做到

- 把网上的改动拉回来。
- 推送被拒绝时，不慌，也不强推。

### 不讲

SSH 的细节、rebase、fork。

### 依据

[git-pull](https://git-scm.com/docs/git-pull)、[git-push](https://git-scm.com/docs/git-push)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 GitHub 网页上改一次 README 并提交，然后拉回本地 | 本地文件和网页上一样，`git log` 看得到那次提交 |
| 2 | 网页上新建一个文件并提交；本地改 README 并提交，然后推送 | 看到 `rejected`，说得出为什么 |
| 3 | 先拉下来合好，再推一次 | 推送成功，网页上两边的改动都在 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：现在网上比本地多一次提交，拉取就是补上它。
- 提示：① 在网页上点铅笔图标改。 ② 回到终端，先看 `git status` 是不是干净。 ③ `git pull`。
- 过关前问：拉取以前，本地知道网上变了吗？
- 参考答案：不知道，要 `fetch` 或 `pull` 才会去问。

**第 2 步**
- 先讲：两边都往前走了，Git 不敢替你盖掉网上的。
- 提示：① 网页上点 Add file 新建。 ② 本地先不要拉取，改完就提交、推送。 ③ 读 `rejected` 后面的提示。
- 过关前问：这次为什么推不上去？
- 参考答案：网上有一次本地没有的提交。

**第 3 步**
- 先讲：先把网上的接过来，再把合好的送上去。
- 必讲：推送被拒绝，先拉下来看，不用 `git push --force`。
- 提示：① `git pull --no-rebase` 先合到本地。 ② 打开了编辑界面，就保存退出，那是合并的说明。 ③ 再 `git push`。
- 过关前问：这时强推会怎样？
- 参考答案：网上那次提交会从分支上消失，别人的活可能就没了。

### 跳过小题的答案（只给 AI 看）

1. 前一个只取回来看，后一个取回来再合进当前分支。
2. 网上有本地没有的提交，要先拉下来合好。
3. 先拉下来看，合好了再推，不强推。

### 常见错误（只给 AI 看）

- `git pull` 说 `Need to specify how to reconcile divergent branches`，是问你怎么合，这里用 `--no-rebase`。
- 有没提交的改动就拉取，被拦住。先提交，再拉。

### 讲清楚

1. 英文试一句：Your push was rejected. What do you do?

答案要点（只给 AI 看）：

1. I don’t force it. I pull first, look at what changed, fix any conflict, then push again.
