---
name: 连上 GitHub，推送和拉取
line: 你提交了，可同事还是看不到。
need: 会提交；有自己的 GitHub 账号
time: 约 50 分钟
out: 一个 GitHub 上的仓库，和本地对得上
checked: 2026-12-23
---
## 主题 · 连上 GitHub，推送和拉取

### 开始前问

1. 有 GitHub 账号吗？没有就自己去官网注册，密码不要告诉我。
2. 以前推送过代码吗？卡在登录过吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir course-remote
cd course-remote
git init -b main
echo "名额：10" > README.md
git add README.md
git commit -m "写下名额"
```

### 跳过小题

1. `origin` 是什么？
2. 推送被拒绝，说 `fetch first`，是什么意思？
3. `git fetch` 和 `git pull` 有什么不同？

### 学完能做到

- 把本地仓库连到 GitHub，推上去。
- 把网上的改动拉回来。
- 推送被拒绝时，不慌，也不强推。

### 不讲

SSH 的细节、多个远程、fork。

### 依据

[GitHub：设置 Git](https://docs.github.com/zh/get-started/git-basics/set-up-git)、[git-push](https://git-scm.com/docs/git-push)、[git-pull](https://git-scm.com/docs/git-pull)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 GitHub 新建一个空的私有仓库 | 看到空仓库页面，上面有推送已有仓库的几行命令 |
| 2 | 照页面上的命令连上去，推送 | 浏览器刷新，看得到 README 和提交说明 |
| 3 | 在 GitHub 网页上改一次 README 并提交，然后拉回本地 | 本地文件和网页上一样，`git log` 看得到那次提交 |
| 4 | 两边各改不同的文件，再推送，处理被拒绝的情况 | 看到过 `rejected`，最后推送成功，两边的改动都在 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：远程仓库是放在别处的另一份，也有完整的历史。
- 必讲：新仓库先选私有，确认没有秘密再公开。
- 提示：① 点右上角的加号，选 New repository。 ② 选 Private，不要勾选添加 README。 ③ 名字用 `course-remote`。
- 过关前问：为什么不要让 GitHub 帮你生成 README？
- 参考答案：那样网上会先有一次本地没有的提交，第一次推送会被拒绝。

**第 2 步**
- 先讲：`remote add` 是记下地址，`push` 是把对方没有的提交送过去。`-u` 让以后只敲 `git push` 就行。
- 必讲：登录走浏览器或官方工具，不在对话里贴密码和 token。
- 提示：① 用页面上“已有仓库”那一组，不是“新建仓库”那一组。 ② 要登录就走弹出的浏览器窗口；没弹出来，按官方“设置 Git”那页装登录工具。 ③ `git remote -v` 看地址对不对。
- 过关前问：现在你又提交了一次，GitHub 上会自动出现吗？
- 参考答案：不会，要再推送。

**第 3 步**
- 先讲：现在网上比本地多一次提交，拉取就是补上它。
- 提示：① 在网页上点铅笔图标改。 ② 回到终端，先看 `git status` 是不是干净。 ③ `git pull`。
- 过关前问：拉取以前，本地知道网上变了吗？
- 参考答案：不知道，要 `fetch` 或 `pull` 才会去问。

**第 4 步**
- 先讲：两边都往前走了，Git 不敢替你盖掉网上的。
- 必讲：推送被拒绝，先拉下来看，不用 `git push --force`。
- 提示：① 网页上新建一个文件并提交；本地改 README 并提交，然后推送。 ② 读 `rejected` 后面的提示。 ③ `git pull --no-rebase` 先合到本地，打开编辑界面就保存退出，再 `git push`。
- 过关前问：这时强推会怎样？
- 参考答案：网上那次提交会从分支上消失，别人的活可能就没了。

### 跳过小题的答案（只给 AI 看）

1. 远程仓库的惯用名字，不是特别的命令。
2. 网上有本地没有的提交，要先拉下来合好。
3. 前一个只取回来看，后一个取回来再合进当前分支。

### 常见错误（只给 AI 看）

- 把地址写错了，用 `git remote set-url origin 新地址` 改。
- `git pull` 说 `Need to specify how to reconcile divergent branches`，是问你怎么合，这里用 `--no-rebase`。
- 要密码时填 GitHub 登录密码，不行。改走浏览器登录。

### 讲清楚

1. 提交和推送有什么不同？
2. 英文试一句：Your push was rejected. What do you do?

答案要点（只给 AI 看）：

1. 提交记在自己电脑上，推送送到别处的仓库。
2. I don’t force it. I pull first, look at what changed, fix any conflict, then push again.
