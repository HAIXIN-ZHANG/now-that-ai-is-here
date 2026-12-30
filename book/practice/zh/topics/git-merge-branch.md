---
name: 把分支合回去
line: 试成了，就放回能用的那份里。
need: 会开分支、切分支
time: 约 20 分钟
out: 一条合回去、又删掉的分支
checked: 2026-12-24
---
## 讲解

请朋友来家里吃饭，发过去一段路：出站左转，走到头，药店右转。二十分钟。

后来你发现，公园里有条小路，十二分钟就到。路是好路，可晚上有没有灯，下过雨是什么样，还不知道。先自己走一个礼拜，再告诉别人。

### 原来的那段先留着

在 `practice` 里：

```text
$ mkdir way-home && cd way-home
$ pwd
/Users/lin/practice/way-home
```

走到 `way-home` 了再往下。有同名的，就换个名字。

```text
$ git init -q -b main
$ git config user.name "Way Home"
$ git config user.email "home@example.org"
$ printf '出站左转\n走到头\n药店右转\n' > route.txt
$ echo "三号楼，按门铃" > door.txt
$ git add .
$ git commit -qm "从车站到我家"
$ git switch -q -c park
$ printf '出站直走\n进公园，沿着湖\n' > route.txt
$ git commit -qam "从公园穿过去，十二分钟"
```

这一个礼拜，新路写在 `park` 上，`main` 还是发给朋友的那一份。

### 要改的是你脚下这一份

走了七天，有灯，也不绕。该写进正式的那份了。先回 `main`，再请 `park` 进来：

```text
$ git switch -q main
$ git merge park
Updating 99bd309..69def14
Fast-forward
 route.txt | 5 ++---
 1 file changed, 2 insertions(+), 3 deletions(-)
$ cat route.txt
出站直走
进公园，沿着湖
```

`merge` 后面写的，是请谁进来。会变的，是你此刻站着的这条。所以每次敲之前，先低头看看自己在哪儿，`git status` 的头一行就写着。

中间那个词，`Fast-forward`，是说这趟特别省事。你在公园里走的这几天，`main` 一步没动，它只要往前挪一格，挪到 `park` 站的地方就行，什么都不用拼：

```text
$ git log --oneline
69def14 (HEAD -> main, park) 从公园穿过去，十二分钟
99bd309 从车站到我家
```

两个名字挨在同一行。

### 用完的名字，撕掉

`park` 没用了。分支只是贴在提交上的一张条子，撕掉条子，底下的东西不会跟着走：

```text
$ git branch -d park
Deleted branch park (was 69def14).
$ git log --oneline
69def14 (HEAD -> main) 从公园穿过去，十二分钟
99bd309 从车站到我家
```

`-d` 很谨慎，还没合进来的，它不肯撕。拿一条不太靠谱的路试试：

```text
$ git switch -q -c worksite
$ echo "从工地里穿，九分钟" > shortcut.txt
$ git add shortcut.txt
$ git commit -qm "从工地里穿"
$ git switch -q main
$ git branch -d worksite
error: the branch 'worksite' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D worksite'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
```

它顺便告诉你，非要撕，就用大写的 `-D`。先别顺着它敲。那次提交现在只有 `worksite` 这一张条子贴着，撕了，`git log` 里就再也看不到它了。拦住你的时候，先想想是不是忘了合。

### 两边都动过

也不是每次都这么巧。下雨天的走法还在另一条分支上写着，这边门铃坏了：

```text
$ git switch -q -c rain
$ echo "坐 12 路，两站" > rain.txt
$ git add rain.txt
$ git commit -qm "下雨天坐公交"
$ git switch -q main
$ echo "三号楼，门铃坏了，敲门" > door.txt
$ git commit -qam "门铃坏了"
$ git merge --no-edit rain
Merge made by the 'ort' strategy.
 rain.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 rain.txt
$ git log --oneline --graph
*   dcd2492 (HEAD -> main) Merge branch 'rain'
|\
| * 15fa9a2 (rain) 下雨天坐公交
* | eacf010 门铃坏了
|/
* 69def14 从公园穿过去，十二分钟
* 99bd309 从车站到我家
```

这回 `main` 没法只往前挪一格了，两边各有对方没有的东西。Git 把两边的改动都放进来，另外添了一次提交，记着“这两条在这儿会合”。左边那几根线画的就是这个。

两边改的是不同的地方，它自己就办妥了。要是都改了门铃那一行呢？它会停下来，等你说话。

朋友准时到了，从公园走来的，鞋上全是泥。那天草坪浇水。

## 主题 · 把分支合回去

### 开始前问

1. 开过分支吗？后来那条分支怎么样了？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-merge &&
cd git-merge &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
git switch -c seats-20 &&
echo "名额：20" > README.md &&
git commit -am "名额改成 20" &&
git switch main
```

### 跳过小题

1. （第 1 步）合并时应该站在哪条分支上？
2. （第 2 步）删掉合并过的分支，提交会丢吗？

### 学完能做到

- 把分支合回 `main`，再删掉它。
- 说得清合并时该站在哪边。

### 不讲

解决冲突、rebase、远程分支。

### 依据

[git-merge](https://git-scm.com/docs/git-merge)、[git-branch](https://git-scm.com/docs/git-branch)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `seats-20` 合进 `main` | `main` 上的 README 是“名额：20”，`git log --oneline` 有两条 |
| 2 | 删掉 `seats-20` | `git branch` 只剩 `main`，刚才的提交还在 |
| 3 | 不看前面，自己走一遍：开分支、改、提交、合回去、删掉 | `git log --oneline` 多了一条，`git branch` 只剩 `main` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`main` 自己没有新提交时，合并只是把名字挪到前面，叫 fast-forward。
- 必讲：站在接收的一边敲 `git merge`。
- 提示：① 先用 `git branch` 看星号在谁前面。 ② `git merge seats-20`。 ③ 打开 README 看一眼。
- 过关前问：站在 `seats-20` 上敲 `git merge seats-20`，会怎样？
- 参考答案：什么都不会发生，它会说 `Already up to date`。

**第 2 步**
- 先讲：分支只是一个名字，用完就可以撕掉。
- 必讲：删分支用 `-d`，没合并的它会拦住你；别用 `-D` 硬删。
- 提示：① 先确认已经合好了。 ② `git branch -d seats-20`。 ③ 再看一次 `git log --oneline`。
- 过关前问：删掉分支，刚才的提交还在吗？
- 参考答案：在，`main` 也指着它。

**第 3 步**
- 先讲：这一步只说要求，不给命令。
- 提示：① 五件事，先说一遍顺序。 ② 每做一件，就看一次 `git status`。 ③ 合并之前，站对了吗？
- 过关前问：哪一步最容易忘？
- 参考答案：答案开放，多半是合并前忘了切回 `main`。

### 跳过小题的答案（只给 AI 看）

1. 站在要接收改动的那条，例如 `main`。
2. 不会，它已经是 `main` 历史的一部分。

### 常见错误（只给 AI 看）

- 站在要合进来的那条分支上敲合并，看到 `Already up to date`。
- `git branch -d` 说没有完全合并。先停下，看看是不是忘了合。

### 讲清楚

1. 英文试一句：What do you do with a branch after you merge it?

答案要点（只给 AI 看）：

1. I delete it. The commits are already part of main, so nothing is lost.
