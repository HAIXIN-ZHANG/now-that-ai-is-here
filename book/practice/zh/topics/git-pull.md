---
name: 拉下来，和推送被拒绝
line: 网上已经变了，你的电脑还不知道。
need: 推送过一次
time: 约 30 分钟
out: 一次被拒绝、又推成功的推送
checked: 2026-12-24
---
## 讲解

周末去野餐，群里接龙，谁带什么。

你复制了上一条，在底下添上自己的名字，发出去。一看，就在你打字的半分钟里，小满也发了一条。她那条里没有你，你这条里没有她。

后面的人接着抄，抄的是最底下那条。小满和她的西瓜，就这么不见了。

### 三个文件夹，演两个人

不用 GitHub，也不用联网。一个文件夹当网上那份，另外两个当你们俩的电脑。在 `practice` 里：

```text
$ mkdir picnic && cd picnic
$ pwd
/Users/lin/practice/picnic
```

末尾是 `picnic` 再往下。已经有一个了，就换个名字，免得跟旧的搅在一起。

先摆好网上那份，叫 `list.git`，再从它那儿抄一份给你，叫 `me`。`clone` 和 `cd` 有一步没成，就先停下，别接着敲。你先报名：

```text
$ git init -q --bare -b main list.git
$ git clone -q list.git me
warning: You appear to have cloned an empty repository.
$ cd me
$ git config user.name "Me"
$ git config user.email "me@example.org"
$ echo "我" > mat.txt
$ git add mat.txt
$ git commit -qm "我带垫子"
$ git push -q -u origin main
$ cd ..
```

刚抄下来那句 `empty repository` 不用管，本来就是空的。一样东西一个文件，文件里写谁带。

小满也抄一份，叫 `xiaoman`，添上西瓜，送回去：

```text
$ git clone -q list.git xiaoman
$ cd xiaoman
$ git config user.name "Xiaoman"
$ git config user.email "xiaoman@example.org"
$ echo "小满" > melon.txt
$ git add melon.txt
$ git commit -qm "小满带西瓜"
$ git push -q
$ cd ../me
```

### 你的电脑不会自己去看

现在站在你这边，问它跟网上差多少：

```text
$ git status -sb
## main...origin/main
$ ls
mat.txt
```

看着一样齐，可西瓜明明已经在网上了。`origin/main` 是你这台电脑上次看到的样子，它没有替你再去看一眼。

`git fetch` 才去看。它只把新的取回来放在一边，你手里的文件一个不动：

```text
$ git fetch -q
$ git status -sb
## main...origin/main [behind 1]
$ git log --oneline main..origin/main
fbb0d6d (origin/main, origin/HEAD) 小满带西瓜
$ ls
mat.txt
```

`behind 1`，差一条。中间那两个点，读作“它有，我没有的”。先看清楚来的是什么，再收下：

```text
$ git pull
Updating b0e217b..fbb0d6d
Fast-forward
 melon.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 melon.txt
$ ls -1
mat.txt
melon.txt
```

`git pull` 是两件事连着做，取回来，再合进你手里这条。`ls -1` 是一行列一个。

### 半分钟里，又有人发了

小满想起来还缺喝的，又送了一次。你不知道，也添了一样：

```text
$ cd ../xiaoman
$ echo "小满" > tea.txt
$ git add tea.txt
$ git commit -qm "小满带凉茶"
$ git push -q
$ cd ../me
$ echo "我" > knife.txt
$ git add knife.txt
$ git commit -qm "我带水果刀"
$ git push
To /Users/lin/practice/picnic/list.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to '/Users/lin/practice/picnic/list.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```

`rejected`，没收。

它在做群里做不到的那件事。网上有一条你没见过的，照你这份放上去，那一条就没了，所以它不收。它说的 `fetch first`，就是先去看看。

网上也常有人教，在后面添一个 `--force`，准能送上去。是能。想想接龙的时候，小满的西瓜是怎么没的。

### 接在她后面

把她的收进来，再送：

```text
$ git pull --no-rebase --no-edit
From /Users/lin/practice/picnic/list
   fbb0d6d..9cce6ed  main       -> origin/main
Merge made by the 'ort' strategy.
 tea.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 tea.txt
$ git push -q
$ ls -1
knife.txt
mat.txt
melon.txt
tea.txt
$ git log --oneline --graph
*   3633ffd (HEAD -> main, origin/main, origin/HEAD) Merge branch 'main' of /Users/lin/practice/picnic/list
|\
| * 9cce6ed 小满带凉茶
* | 2261381 我带水果刀
|/
* fbb0d6d 小满带西瓜
* b0e217b 我带垫子
```

`--no-rebase` 是说，用合并的办法接到一起。两边各走了一步，不说清楚怎么接，它会停下来问，那句话里有 `divergent branches`。`--no-edit` 是用它拟好的说明。

你那边可能还多几行 `remote:` 打头的，是它在数有多少东西要搬，不用管。

垫子，西瓜，凉茶，刀，都在。这次两个人写的是不同的文件，自己就接上了。要是都抢着带西瓜，写进了同一个文件，它就会停下来，那是冲突，你见过的。

| 屏幕上看到 | 先做什么 |
|---|---|
| `Already up to date.` | 网上没有新的，手里这份就是全的。 |
| `Your local changes ... would be overwritten by merge` | 手里有改了没交的，它不肯盖。先提交，再拉。 |
| `There is no tracking information for the current branch` | 这条分支还没说过跟网上哪条是一对。第一次推的时候带上 `-u`，就说好了。 |

到了那天，名单上的东西一样不少。西瓜有八斤，刀是切水果的那种小刀，这么长。大家轮流锯了二十分钟。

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
