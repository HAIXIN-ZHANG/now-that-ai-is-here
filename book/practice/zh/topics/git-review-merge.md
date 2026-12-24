---
name: 看一遍自己的改动，再合并
line: 请别人看之前，先当一次陌生人。
need: 有一个还没合并的 pull request
time: 约 25 分钟
out: 一个已经合并、收拾干净的 pull request
checked: 2026-12-24
---
## 主题 · 看一遍自己的改动，再合并

### 开始前问

1. 合并以前，你会先看一遍自己的改动吗？

### 起始代码

这个主题要用一个还没合并的 pull request：

```bash
# 用“开一个 pull request”里还没合并的那个。
# 没有的话，先去做那个主题，再回来。
```

### 跳过小题

1. （第 1 步）请别人看之前，自己先看什么？
2. （第 3 步）合并以后，本地的 `main` 会自动更新吗？

### 学完能做到

- 像陌生人一样看自己的改动。
- 合并以后，把两边都收拾干净。

### 不讲

复杂的评审规则、自动检查、fork。

### 依据

[GitHub：关于 pull request](https://docs.github.com/zh/pull-requests/reference/pull-requests)、[Hello World](https://docs.github.com/zh/get-started/using-github/hello-world)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开 Files changed，逐行看，给自己留一条评论 | 至少留一条真的意见；没有问题，就写清楚看了什么 |
| 2 | 在 GitHub 上合并，删掉远程分支 | 页面显示 Merged，分支列表里没有它了 |
| 3 | 把本地的 `main` 更新，再删掉本地分支 | 本地 `main` 有那一行，`git branch` 里没有旧分支了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：换个地方看，常会发现写的时候没注意的。
- 必讲：请别人看之前，先逐行看一遍自己的改动。
- 提示：① 把自己当成第一次来的人。 ② 点行号旁的加号可以留评论。 ③ 问自己：有没有带进不相干的文件？
- 过关前问：有人问“为什么是前一天，不是当天”，你怎么答？
- 参考答案：答案开放，要说得出理由；没想过就承认，去问或者改。

**第 2 步**
- 先讲：合并发生在 GitHub 上，自己电脑还不知道。
- 提示：① 点 Merge pull request，再确认。 ② 合并后会出现 Delete branch。 ③ 到 Code 页看 README，那一行在不在。
- 过关前问：为什么合并以后要删分支？
- 参考答案：它的任务完成了，留着分不清哪些还在用。

**第 3 步**
- 先讲：网上收拾好了，再收拾自己这边。
- 必讲：合并以后，本地不会自动更新，要自己拉。
- 提示：① `git switch main`，再 `git pull`。 ② `git branch -d add-cancel-rule`。 ③ 它说没有完全合并，先停下来。网页上选了 Squash 合并就会这样：敲 `git diff main add-cancel-rule`，什么都没输出，说明内容一样，才可以用 `-D`。
- 过关前问：接着做下一件事，该从哪里开分支？
- 参考答案：从刚更新过的 `main`。

### 跳过小题的答案（只给 AI 看）

1. 逐行看 Files changed，有没有写错的、不相干的。
2. 不会，要自己拉。

### 常见错误（只给 AI 看）

- 合并以后，继续在旧分支上改下一件事。
- 没拉取就从旧的 `main` 开新分支，少了刚合进去的改动。

### 讲清楚

1. 没有同事，自己的项目还值得开 pull request 吗？
2. 英文试一句：How do you review your own change?

答案要点（只给 AI 看）：

1. 值得，逼自己说清楚再看一遍，也给面试官留下可看的记录。
2. I read every line in Files changed, check that nothing unrelated slipped in, and test it again before I merge.
