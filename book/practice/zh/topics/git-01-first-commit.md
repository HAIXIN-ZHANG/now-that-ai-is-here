---
name: 第一次提交
line: 改坏之前，先留一张今天的照片。
need: 会用命令行进出文件夹，装好了 Git
time: 约 25 分钟
out: 一个有两次提交的仓库
where: course-signup
checked: 2026-12-24
---
## 主题 · 第一次提交

### 开始前问

1. `git --version` 能打出版本号吗？
2. 以前怎么保存文件的不同版本？

### 起始代码

对方做过前面的网页主题，就接着用他自己的 `course-signup`，里面已经有 `index.html`，不要重建，也不要运行下面这段。没有就请他在一个新的地方运行：

```bash
mkdir course-signup &&
cd course-signup &&
echo "<h1>课程报名</h1>" > index.html
```

### 跳过小题

1. （第 2 步）保存文件以后，Git 自动记下来了吗？
2. （第 3 步）`git add` 和 `git commit` 各做什么？
3. （第 3 步）提交里除了文件，还记了什么？

### 学完能做到

- 把一个文件夹交给 Git 管。
- 自己完成一次提交，不用照抄。
- 说得清 `add` 和 `commit` 的区别。

### 不讲

分支、撤回、GitHub。

### 依据

[Git 官方教程](https://git-scm.com/docs/gittutorial)、[git-commit](https://git-scm.com/docs/git-commit)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `course-signup` 里开始记录，给这个仓库设好名字和邮箱 | 在这个文件夹里敲 `git config user.name` 和 `git config user.email`，都打得出内容，邮箱是他愿意让别人看到的那个 |
| 2 | 新建 `README.md`，写一行“名额：10”，看 Git 怎么说 | `git status` 在 Untracked files 下面列出 `README.md` 和 `index.html` |
| 3 | 先只提交 README，再单独提交网页 | `git log --oneline` 有两条，各说清一件事；`git status` 说没有要提交的了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`git init` 让当前文件夹开始有历史。以后每次提交都会署名，这不是登录 GitHub，只是写上是谁改的。
- 必讲：`git init` 只管当前文件夹，所以先看清自己在哪。提交上会写着名字和邮箱，推到公开的地方，别人就看得到。这个仓库以后会公开，现在就用不公开的地址，以后再改很麻烦。
- 提示：① 先敲 `pwd`，确认在 `course-signup` 里，再 `git init -b main`，让第一条线叫 `main`。 ② `git config user.name "名字"`，邮箱同理，只管这一个仓库，不影响电脑上别的项目。网上常见的写法多一个 `--global`，那会改到所有项目，这里不用。 ③ 不公开的地址在 GitHub 设置的 Emails 那页。还没有账号，先用编的 `practice@example.com`，注册以后再换。
- 设好以后，请他不带值再敲一次 `git config user.email`，把打出来的那个看清楚，再过关。
- 过关前问：这个邮箱以后会被谁看到？
- 参考答案：能看到这个仓库历史的人。

**第 2 步**
- 先讲：`git status` 随时告诉你现在是什么情况，只看，不改东西。
- 必讲：文件放进文件夹，Git 看得见，但还没有记下来。
- 提示：① 先在 VS Code 里新建 `README.md`，写上“名额：10”，保存。 ② 再敲 `git status`。 ③ 看 Untracked files 下面写了什么。还有别的文件，先问对方那是什么。
- 过关前问：文件保存了，现在它们在 Git 的历史里吗？
- 参考答案：不在。文件存在硬盘上，但还没有提交过。

**第 3 步**
- 先讲：`add` 是挑出这次要记的，`commit` 是真正记下来，像先装箱再封箱贴标签。
- 必讲：保存文件不等于提交，提交不等于上传。
- 提示：① `git add README.md`，先看一眼 `git status` 再往下。 ② `git commit -m "说明"`，说明放在引号里。第二次由他自己来，不给命令。 ③ 进了看不懂的编辑界面，多半是忘了 `-m`，先把屏幕上的字贴过来。
- 过关前问：你刚才有两个文件，却分成了两次提交。要是只有 `commit`、没有 `add`，还做得到吗？
- 参考答案：这两个都是新文件，没 `add` 过，`commit` 不会记它们。`add` 就是用来挑这一次记哪些，让一次提交只说一件事。`commit` 记下的，是已经挑好的那些。

### 跳过小题的答案（只给 AI 看）

1. 没有，要自己提交。
2. 前一个挑出这次要记的，后一个真正记下来。
3. 谁、什么时候、说明，还有上一次提交是哪个。

### 常见错误（只给 AI 看）

- 在用户主目录里 `git init`，把整台电脑都算进去。先看 `pwd`；已经做了，不要直接教对方删 `.git`，先确认位置，再说明删除会丢掉什么。
- 没设名字和邮箱就提交，可能看到 `Please tell me who you are`，也可能被 Git 用电脑的用户名自动填了一个。第一次提交后就用 `git log` 看署名对不对。
- 以前用 `--global` 设过。不用改掉它，在这个仓库里再设一次，就以这里的为准。
- 换一个新仓库，要在那里再设一次。
- 改完文件没有再 `add`，提交时说 `no changes added to commit`。

### 讲清楚

1. 保存、提交、上传，有什么不同？
2. 英文试一句：What is a commit?

答案要点（只给 AI 看）：

1. 保存写到硬盘，提交记进自己电脑上的历史，上传（推送）送到别处的仓库。
2. A snapshot of the project at one moment, with a message saying what changed and who made it.

### 下一个主题

跟着报名页做的，下一个是“连上 GitHub，推上去”。按 Git 清单做的，下一个是“看懂 status 和 diff”。
