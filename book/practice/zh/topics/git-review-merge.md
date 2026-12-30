---
name: 看一遍自己的改动，再合并
line: 请别人看之前，先当一次陌生人。
need: 有一个还没合并的 pull request
time: 约 25 分钟
out: 一个已经合并、收拾干净的 pull request
checked: 2026-12-24
---
## 讲解

打印店把样子发了过来：“看看，没问题我就印了，三米长。”

你扫了一眼，颜色正，字也大。回了两个字，可以。

横幅挂起来，有个刚上学的小朋友站在底下，一个字一个字地念：“热，烈，庆，祝，店，开，新，业。”

自己写的字，自己看，眼睛会替你念成对的。

### 等着你说“可以”的那一份

pull request 开好了，还没合并，就是样子发过来、还没开印的时候。先在本地找找感觉。在 `practice` 里：

```text
$ mkdir banner && cd banner
$ pwd
/Users/lin/practice/banner
```

末尾是 `banner`，就开工。同名的已经有了，换一个。

```text
$ git init -q -b main
$ git config user.name "Banner"
$ git config user.email "banner@example.org"
$ printf '春季新品\n电话 0491 570 006\n地址 梧桐街 3 号\n' > banner.txt
$ git add banner.txt
$ git commit -qm "春天的横幅"
$ git switch -q -c opening
$ printf '热烈庆祝店开新业\n地址 梧桐街 3 号\n' > banner.txt
$ echo "asdf 试一下打印机" > test.txt
$ git add .
$ git commit -qm "换成开业的横幅"
```

### 从名单看起

先不看内容，看动了哪几个文件。这跟 Files changed 那一页左边的单子是同一回事：

```text
$ git diff --stat main...opening
 banner.txt | 3 +--
 test.txt   | 1 +
 2 files changed, 2 insertions(+), 2 deletions(-)
```

说好只换一条横幅，怎么有两个？多出来的那个，不管里面写了什么，先问它是来干什么的。这里是试打印机用的，忘了扔。

再看横幅本身：

```diff
$ git diff main...opening -- banner.txt
diff --git a/banner.txt b/banner.txt
index cdaead5..46b9e54 100644
--- a/banner.txt
+++ b/banner.txt
@@ -1,3 +1,2 @@
-春季新品
-电话 0491 570 006
+热烈庆祝店开新业
 地址 梧桐街 3 号
```

停一下，自己找。该有的变化是一处，标语换了。别的呢？

### 先读减号

人的眼睛爱看加号，新东西嘛。可减号才是会悄悄出事的地方，没了的东西，不会自己站出来喊。

照着减号念一遍：旧标语，应该的。**电话**，等等，谁说要去掉电话了？

然后才读加号，出声念，一个字一个字地念，就像那个小朋友。

三个毛病，都没有红字，也没有哪个工具会来拦你。Git 觉得这是一次很完整的提交。

### 在 GitHub 上看

到了 GitHub，打开 Files changed，看的还是这些加号和减号，多了几样方便的东西：

- 鼠标移到某一行，行号旁边会出现一个加号，点下去就能在那一行留话。留给别人，也可以留给自己。
- 看完一个文件，在它标题的右边勾上 Viewed，它就折起来。后来这个文件又改了，勾会自己消失，提醒你再看一眼。
- 发现毛病，回到自己电脑上，还在这条分支里改，提交，再推一次。那一页会自己更新，不用重开一个。

自己开的 pull request，GitHub 不让你给自己点 Approve。留几句话倒是可以，比如“这里把电话加回来了，刚才漏的”。来帮你看的人，头一个想问的多半也是它。

### 开印

看过了，改好了，才去点那个 Merge。旁边的小箭头里有三种，[最后落到 `main` 上的样子](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges)不一样：

| 选的是 | `main` 上会多出 |
|---|---|
| Create a merge commit | 你分支上的每一次提交，再加一次“在这儿会合”。 |
| Squash and merge | 只有一次，几次提交压在一起。“改错字”“又改错字”就不用留给后人看了。 |
| Rebase and merge | 你的每一次提交，排成一条直线，编号会换新的。 |

团队里通常说好了用哪一种，照着来就行。

合并完，旁边会问你要不要删掉这条分支。横幅已经挂出去了，样子可以收了。

这些都发生在 GitHub 那头。至于你电脑里的 `main`，这会儿挂的是哪一条横幅，回去看一眼就知道。

后来印了新的一条。旧的那条三米长，没舍得扔，店里拿它包了一冬天的花盆。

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
