---
name: 开一个 pull request
line: “我改了这些，请看一看，再合进去。”
need: 会开分支，会推送到 GitHub
time: 约 45 分钟
out: 一个写得清楚、已经合并的 pull request
checked: 2026-12-23
---
## 主题 · 开一个 pull request

### 开始前问

1. GitHub 上有一个推得上去的仓库吗？
2. 开过 pull request 吗？当时有人看过吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
# 用“连上 GitHub，推送和拉取”那个仓库。没有的话：
# 1. 在 GitHub 新建一个私有仓库 course-remote，这次勾选添加 README
# 2. 点 Code，复制 HTTPS 地址，在终端运行 git clone 地址
# 3. cd course-remote
```

### 跳过小题

1. Pull request 是 Git 的功能吗？
2. 描述里至少写哪三样？
3. 合并以后，本地的 `main` 会自动更新吗？

### 学完能做到

- 把一条分支推上去，开一个 pull request。
- 写一段别人看得懂的描述。
- 像陌生人一样看自己的改动，再合并。

### 不讲

复杂的评审规则、自动检查、fork。

### 依据

[GitHub：关于 pull request](https://docs.github.com/zh/pull-requests/reference/pull-requests)、[Hello World](https://docs.github.com/zh/get-started/using-github/hello-world)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建分支 `add-cancel-rule`，在 README 加一行取消报名的规矩，提交并推上去 | GitHub 上看得到这条分支 |
| 2 | 开 pull request，写标题和描述 | 描述里三样都有，读的人不用再问 |
| 3 | 打开 Files changed，逐行看，给自己留一条评论 | 至少留一条真的意见；没有问题，就写清楚看了什么 |
| 4 | 合并，删掉远程分支，把本地也更新 | GitHub 显示 Merged，本地 `main` 有那一行，本地分支也删掉了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：分支推上去，只是让别人看得到，还没有合进 `main`。
- 必讲：一个 pull request 只做一件事，越小越好看。
- 提示：① 从最新的 `main` 开始。 ② 规矩例如“开课前一天可以取消”。 ③ `git push -u origin add-cancel-rule`。
- 过关前问：现在 `main` 上有这一行吗？
- 参考答案：没有。

**第 2 步**
- 先讲：标题说结果，描述说原因和检查办法。
- 必讲：描述写三样：改了什么、为什么、怎么检查的。
- 提示：① 仓库页面上常有黄色提示条，点进去就行；没有就到 Pull requests 页新建。 ② 确认是从 `add-cancel-rule` 合进 `main`。 ③ “怎么检查的”写真做过的事，没检查就写没检查。
- 过关前问：只写“更新 README”，看的人还缺什么？
- 参考答案：不知道为什么改，也不知道该重点看哪里。

**第 3 步**
- 先讲：换个地方看，常会发现写的时候没注意的。
- 必讲：请别人看之前，先逐行看一遍自己的改动。
- 提示：① 把自己当成第一次来的人。 ② 点行号旁的加号可以留评论。 ③ 问自己：有没有带进不相干的文件？
- 过关前问：有人问“为什么是前一天，不是当天”，你怎么答？
- 参考答案：答案开放，要说得出理由；没想过就承认，去问或者改。

**第 4 步**
- 先讲：合并发生在 GitHub 上，自己电脑还不知道。
- 提示：① 点 Merge pull request，再点 Delete branch。 ② 本地 `git switch main`，`git pull`。 ③ `git branch -d add-cancel-rule`。如果它说没有完全合并，先停下来。网页上选了 Squash 合并就会这样：在 `main` 上敲 `git diff main add-cancel-rule`，什么都没输出，说明内容一样，才可以用 `-D`。
- 过关前问：为什么合并以后要删分支？
- 参考答案：它的任务完成了，留着分不清哪些还在用。

### 跳过小题的答案（只给 AI 看）

1. 不是，是 GitHub 这类网站提供的，用来讨论和检查。
2. 改了什么、为什么、怎么检查的。
3. 不会，要自己拉。

### 常见错误（只给 AI 看）

- 在 `main` 上直接改，推上去才想起要开 pull request。
- 一个 pull request 里混了好几件事。
- 合并以后，继续在旧分支上改下一件事。

### 讲清楚

1. 没有同事，自己的项目还值得开 pull request 吗？
2. 英文试一句：What do you write in a pull request description?

答案要点（只给 AI 看）：

1. 值得，逼自己说清楚再看一遍，也给面试官留下可看的记录。
2. What changed, why it was needed, and how I checked it.
