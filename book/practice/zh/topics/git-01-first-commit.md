---
name: 第一次提交
line: 改坏之前，先留一张今天的照片。
need: 会用命令行进出文件夹，装好了 Git
time: 约 25 分钟
out: 一个有两次提交的仓库
where: course-signup
checked: 2026-12-24
---
## 讲解

售票处要下班了。今天捡到一把蓝伞，小林记到文件里，打算存个底。正要按回车，门口又有人喊，等一等，还有一副眼镜。

小林补上一行，存盘，提交。翻开刚交的那一版，只有伞。

眼镜呢？

### 给招领簿留个底

平常改文件，按一下保存，下回打开就是新的。要留住旧的，有人会先复制一份，叫“招领簿旧”。日子久了，文件夹里就有了“旧”“旧旧”和“昨天那个才是对的”。

Git 让你给某个时刻选好的内容留一版，写上说明，以后能单独翻出来。这件事叫提交。它把这些记录放在仓库里。先拿一个新建的空文件夹试，比如在 `practice` 里建一个 `lost-property`，走进去，敲 `pwd` 看清楚，别站在别的项目里。这个文件夹先留着，连 GitHub 的时候还要用。下面用的是电影社的假署名，只在这个练习仓库里用。

```text
$ git init -q -b main
$ git config user.name "Film Club"
$ git config user.email "club@example.org"
```

`init` 在这里建仓库，`-q` 请它安静一点，`-b main` 给第一条分支起个名字，暂时就沿着它往下记。`ls` 没列出什么新东西，也正常。Git 把账本放在隐藏的 `.git` 文件夹里。

后两行告诉 Git，这个仓库接下来的提交署谁的名。轮到自己的项目，选一个你愿意让读者看到的名字和邮箱。想保留私人邮箱，可以到 GitHub 账号的 Emails 设置里找它给你的 `noreply` 地址。新署名不会回头替你改旧账。

### 眼镜是在哪一步落下的

在这个文件夹里新建 `found.txt`，写一行 `Blue umbrella`，行末按回车，保存。接着在刚才的终端里看。

```text
$ git status -s
?? found.txt
$ git add found.txt
$ git status -s
A  found.txt
```

两个问号说，有这么个新文件，Git 还没跟踪它。`-s` 要的是简短回话。`add` 以后，左边多了个 `A`，这一版新文件已经放进了**暂存区**，也就是你为下一次提交选好的内容。Windows 上可能多出一句 `warning`，说 `LF will be replaced by CRLF`。它讲的是换行用哪种记号，你的字一个没动。

这时才有人送来眼镜。把 `Black glasses` 补在第二行，行末按回车，保存。先别再敲 `add`。

```text
$ git status -s
AM found.txt
$ git commit -qm "Record the umbrella"
$ git show HEAD:found.txt
Blue umbrella
$ cat found.txt
Blue umbrella
Black glasses
$ git status -s
 M found.txt
```

`AM` 两个字母挤在一起，各有各的道理。左边说，下一版准备添一份文件。右边说，跟挑好的那份比，手里这份又改过了。**你挑中的是当时的内容。** 后来哪怕文件名纹丝不动，第二行也得再挑一次才进得去。

`commit` 把挑好的那份记进历史。`-qm` 是把安静的 `-q` 和写说明的 `-m` 合在一起。上面特意让两个人各念一遍。`git show HEAD:found.txt` 念刚提交的那一版，`cat found.txt` 念磁盘上这份。伞两边都有，眼镜只在一边。最后那个 `M` 还在等你。

### 明天谁来接班

接着把眼镜也记上。这回说明里写清楚新添了什么，省得明天接班的人翻两遍。

```text
$ git add found.txt
$ git commit -qm "Record the glasses"
$ git log --format=%s
Record the glasses
Record the umbrella
$ git status -s
```

`log` 从新往旧列出两次提交，`%s` 让它只念说明的第一行。最后一次查状态，终端没回话，这回手里的、挑好的和刚交的都对上了。

下班之前小林把电脑合上。明天接班的人要是坐到这台电脑跟前，就能翻到两条记录。可他坐在另一间售票室。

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
- 必讲：`git init` 只管当前文件夹，所以先看清自己在哪。提交上会写着名字和邮箱，推到公开的地方，别人就看得到。这个仓库以后会公开，名字就写一个愿意让人看见的昵称，邮箱用不公开的地址，以后再改很麻烦。
- 提示：① 先敲 `pwd`，确认在 `course-signup` 里，再 `git init -b main`，让第一条线叫 `main`。 ② `git config user.name "昵称"`，邮箱同理，只管这一个仓库，不影响电脑上别的项目。网上常见的写法多一个 `--global`，那会改到所有项目，这里不用。 ③ 不公开的地址在 GitHub 设置的 Emails 那页。还没有账号，先用编的 `practice@example.com`，注册以后再换。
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

- 在用户文件夹里 `git init`，把整台电脑都算进去。先看 `pwd`；已经做了，不要直接教对方删 `.git`，先确认位置，再说明删除会丢掉什么。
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
