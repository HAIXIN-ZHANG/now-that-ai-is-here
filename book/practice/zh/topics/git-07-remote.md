---
name: 连上 GitHub，推上去
line: 你提交了，可同事还是看不到。
need: 会提交；有自己的 GitHub 账号
time: 约 30 分钟
out: 一个 GitHub 上的仓库，和本地对得上
where: course-signup
checked: 2026-12-24
---
## 讲解

“蓝伞已经领走了。”

“可我这儿还有。”

两间售票室的人各自刷新了一下。小林这边打开的是电脑上的文件，同事那边打开的是 GitHub。两人都看见了自己刚才看见的东西。

### 给另一头起个短名字

Git 在你电脑上就能记账。要让另一间售票室也翻得到，可以在 GitHub 放一份仓库，给需要看的人相应的权限。两边各有一份，也就容得下两边暂时不一样。

在自己打算上传的仓库里，先用 `git config user.email` 看接下来署哪个邮箱。再用 `git log --format='%an <%ae> %s'` 在自己屏幕上看看已有的署名和说明。新设置只管新提交。也翻翻以前交过的内容，哪怕对面准备选私有，真人资料、密码、密钥都别往上送。

在 GitHub 选 New repository，核对仓库归谁，选 Private。已经在电脑上交过几次的话，让新仓库空着，README、许可和忽略文件都先别在网页上加。两头各自写下第一笔，到了会合的时候，Git 得问一句，凭什么拿这一本盖掉那一本？

空仓库有一组给已有仓库用的指令。认准自己账号和仓库的 HTTPS 地址。`git remote add origin` 后面跟的就是这个地址。前面的 `origin` 只是这条地址在本机的简称。把它记进通讯录，信还在桌上。

### 先拿隔壁文件夹试一趟

下面能在断网的电脑上试。接上回**那份练习招领簿** `lost-property`，里面已交过伞和眼镜两次，还没连过远端。请确认它的上一级是自己的练习文件夹，里面没有叫 `desk.git` 的东西。已经连了 GitHub 的项目别照敲这段，我们只借两个文件夹看看传递的过程。

```text
$ git init --bare -q -b main ../desk.git
$ git remote add origin ../desk.git
$ git remote -v
origin	../desk.git (fetch)
origin	../desk.git (push)
$ git push -u origin main
To ../desk.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

第一行在旁边备了个只收存记录的仓库，省掉登录这一步。`remote -v` 里同一个名字出现两回，一行是取回时的地址，一行是送去时的地址。真往 GitHub 送，先在这儿对一遍，尤其留心账号名。地址认不出来，停在这里。

最后一行命令里，`push` 负责送，`origin` 指去哪儿，`main` 是这次送的分支。`-u` 顺便记下这条分支以后跟哪一条比。这次两边都叫 `main`，往后在这条分支上，按 Git 默认设置，敲 `git push` 就够了。

### 工作做完了，怎么还欠一笔

继续刚才的本地试验。伞还给失主了，打开 `found.txt`，去掉蓝伞那一行，眼镜留着，存盘。

```text
$ git add found.txt
$ git commit -qm "Return the umbrella"
$ git status -sb
## main...origin/main [ahead 1]
$ git log -1 --format=%s origin/main
Record the glasses
```

没有一个文件等着交。偏偏后面还跟着个 `ahead 1`。这两件事可以同时成立。文件都交代清楚了，刚记的那一笔还只在本地。`origin/main` 是本机记得的对面进度，查状态不会替你上网打听。另一头刚有人动过，这份记忆就可能落后。

接着送一次。

```text
$ git push
To ../desk.git
   cb66c66..7ac1a87  main -> main
$ git status -sb
## main...origin/main
$ git log -1 --format=%s origin/main
Return the umbrella
```

那两个短编号每个人会不同。看最后一行，这回对面也记上了还伞。

轮到自己的项目，地址换成 GitHub 给你的那条，按它的[已有仓库指引](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)在自己的仓库做首次推送。需要验证身份，走官方登录窗口，密码和 token 都不要贴进对话。若提示拒绝，先核对地址、权限和远端已有的提交，别强行覆盖。送到以后，打开网页，选中刚推的分支，把最近一条说明和文件里的那一行各看一眼。

## 主题 · 连上 GitHub，推上去

### 开始前问

1. 有 GitHub 账号吗？没有就自己去官网注册，密码不要告诉我。
2. 以前推送过代码吗？卡在登录过吗？

### 起始代码

对方已经有一个提交过的 `course-signup`，就接着用，不要重建，也不要运行下面这段。没有就请他在一个新的地方运行。先换掉里面的昵称和邮箱，推上公开的仓库以后，这两样谁都看得到：昵称写一个愿意让人看见的，比如 GitHub 的用户名，不用真名；邮箱用 GitHub 设置里 Emails 那页给的不公开地址：

```bash
mkdir course-signup &&
cd course-signup &&
git init -b main &&
git config user.name "公开的昵称" &&
git config user.email "你的不公开邮箱" &&
echo "名额：10" > README.md &&
echo "<h1>课程报名</h1>" > index.html &&
git add README.md index.html &&
git commit -m "写下名额和第一张页面"
```

### 跳过小题

1. （第 2 步）`origin` 是什么？
2. （第 3 步）`git status` 说 `ahead of 'origin/main' by 1 commit`，是什么意思？

### 学完能做到

- 把本地仓库连到 GitHub，推上去。
- 说得清提交和推送的区别。

### 不讲

拉取（另一个主题）、SSH 的细节、多个远程、fork。

### 依据

[GitHub：设置 Git](https://docs.github.com/zh/get-started/git-basics/set-up-git)、[git-push](https://git-scm.com/docs/git-push)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 核对提交用的邮箱，再在 GitHub 新建一个空的私有仓库 | 敲 `git config user.email`，打出来的是自己的邮箱，不是 `practice@example.com`；看到空仓库页面，上面有推送已有仓库的几行命令 |
| 2 | 照页面上的命令连上去，推送 | 浏览器刷新，看得到自己的文件和提交说明 |
| 3 | 把名额从 10 改成 12，提交，先看 `git status`，再推送 | 推之前看得到本地领先一次，推之后 GitHub 上的文件里是新的名额 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：远程仓库是放在别处的另一份，也有完整的历史。
- 必讲：GitHub 靠提交上的邮箱认出是谁交的。先请他在 `course-signup` 里敲 `git config user.email`。还是 `practice@example.com`，就到 GitHub 设置里 Emails 那页找到不公开的地址，敲 `git config user.email "那个地址"`，再不带值敲一次核对。换了只管以后的提交，以前那几次还是旧邮箱，不会算在他的账号上，不用去改历史。
- 必讲：新仓库先选私有，确认没有秘密再公开。想放上网的，后面有一个主题专门带着检查。
- 提示：① 点右上角的加号，选 New repository。 ② 选 Private，不要勾选添加 README。 ③ 名字用 `course-signup`，和文件夹一样，好认。
- 过关前问：为什么不要让 GitHub 帮你生成 README？
- 参考答案：那样网上会先有一次本地没有的提交，第一次推送会被拒绝。

**第 2 步**
- 先讲：`remote add` 是记下地址，`push` 是把对方没有的提交送过去。`-u` 让以后只敲 `git push` 就行。
- 必讲：登录走浏览器或官方工具，不在对话里贴密码和 token。
- 提示：① 用页面上“已有仓库”那一组，不是“新建仓库”那一组。 ② 要登录就走弹出的浏览器窗口；没弹出来，按官方“设置 Git”那页装登录工具。 ③ `git remote -v` 看地址对不对。
- 过关前问：现在你又提交了一次，GitHub 上会自动出现吗？
- 参考答案：不会，要再推送。

**第 3 步**
- 先讲：这一步命令都用过了，只说要求。名额写在哪几个文件里，就都改；README 和网页对不上，看的人不知道该信谁。
- 必讲：提交记在自己电脑上，推送才送到 GitHub。
- 提示：① 改完先 `add` 和 `commit`。 ② 看 `git status` 里 `ahead` 那一句。 ③ `git push`，再刷新 GitHub 的仓库页面。
- 过关前问：电脑坏了，没推送的提交还找得回来吗？
- 参考答案：别处没有另一份，就找不回来，因为它只在这台电脑上。

### 跳过小题的答案（只给 AI 看）

1. 远程仓库的惯用名字，不是特别的命令。
2. 本地有一次提交还没推上去。

### 常见错误（只给 AI 看）

- 把地址写错了，用 `git remote set-url origin 新地址` 改。
- 要密码时填 GitHub 登录密码，不行。改走浏览器登录。

### 讲清楚

1. 英文试一句：What is the difference between a commit and a push?

答案要点（只给 AI 看）：

1. A commit is saved in the history on my computer. A push sends my commits to GitHub so others can see them.

### 下一个主题

用 GitHub Pages 放上网。
