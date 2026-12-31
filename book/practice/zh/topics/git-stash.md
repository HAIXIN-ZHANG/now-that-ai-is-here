---
name: git stash：手上没做完，先去修别的
line: 饭桌上摊着拼了一半的拼图，客人已经到楼下了。
need: 会开分支、切分支、提交，会把分支合回去
time: 约 25 分钟
out: 一个修好了的急事，和一样没少的半成品
checked: 2026-12-31
---
## 讲解

饭桌上摊着一千块的拼图，拼到一半，天空那一片刚有点眉目。门铃响了，客人到楼下了，要在这张桌子上吃饭。

拆掉，舍不得。摆着，没地方放碗。会过日子的人，拼图底下早垫了一块板，整块端起来，推到沙发底下去。

改代码也常有这种时候。这边写到一半，跑都跑不起来，那边来了一句“价钱写错了，现在就要改”。

### 端起来，推进去

阿远在写读书会的通知，刚加了一行，括号还没合上。同事来说，地点错了，是二楼，不是三楼。

```text
$ git status -s
 M notice.txt
?? names.txt
$ git stash push -m "带什么，写了一半"
Saved working directory and index state On main: 带什么，写了一半
$ git status -s
?? names.txt
```

写了一半的那行不见了，`notice.txt` 回到上一次提交的样子，桌子空出来了。东西没丢，收在 Git 那里，`git stash list` 看得到：

```text
$ git stash list
stash@{0}: On main: 带什么，写了一半
```

`-m` 后面是给自己留的条子。不写也行，那它就只记着是在哪条分支、哪次提交上收的。过几天看见三条差不多的，哪条是哪条，要一条一条打开看。

### 桌上还剩一样

`names.txt` 没有进去。前面是两个问号，意思是 Git 还没见过这个文件，新来的，默认不替你收。

想一起端走，多写一个 `-u`。忘了写也不会丢，它还在原来的地方，只是你切到别的分支去，它也跟着去了，一不留神就混进了那边的提交。

### 拿回来的时候

桌子空了，阿远把三楼改成二楼，提交。客人吃完饭走了，把板子端回来，用 `git stash pop`。

要是改的不是同一处，它就好好地合上了，沙发底下那一份也随手清掉。这次不巧，两边挨着：

```text
$ git stash pop
Auto-merging notice.txt
CONFLICT (content): Merge conflict in notice.txt
…
The stash entry is kept in case you need it again.
```

跟合分支时的冲突一样，打开文件，把两边的话理成一份，再 `git add`。要紧的是最后一句，出了冲突，它没有扔掉收着的那份，理乱了还能重来。理好以后，那一份就没用了，自己敲 `git stash drop` 清掉。

### 沙发底下不是仓库

收起来这么顺手，毛病也就出在顺手。沙发底下的东西有个脾气，看不见，就想不起来。

过了一个月，`git stash list` 打出来七条，头三条都叫 `WIP on main`。这是没写条子的那些。它们也没有推到 GitHub 上，电脑坏了，就都没了。

所以只当它是吃一顿饭的工夫。今天回不来的，宁可老老实实提交在自己的分支上，说明里写“没写完，先存着”，推上去。半成品的提交不丢人，以后合进去之前还能收拾。

端走之前，也看一眼在哪条分支上。拿回来的时候，它不问你站在哪儿，站在哪儿，就放在哪儿。

## 主题 · git stash：手上没做完，先去修别的

### 开始前问

1. 改到一半，被叫去修别的，你一般怎么办？
2. 会开分支、合分支吗？

### 起始代码

在一个新的地方，请对方运行这段：

```bash
mkdir stash-practice &&
cd stash-practice &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
printf '<h1>课程报名</h1>\n<p>英语班，名额 12</p>\n<p>学费 80 元</p>\n<!-- 下面放表单 -->\n' > index.html &&
git add index.html &&
git commit -m "报名页" &&
git switch -c add-cancel &&
printf '<form><button>取消报名</button></form>\n' >> index.html &&
git commit -am "加一个取消按钮" &&
printf '<p>取消以后，名额（没写完\n' >> index.html &&
echo '想问老师：开课当天还能不能取消？' > questions.md
```

现在他站在 `add-cancel` 上，网页最后一行写了一半，另有一个新文件记着问题。这时来了一句：`main` 上的学费写错了，是 60 元，家长已经在问了。

### 跳过小题

1. （第 1 步）有没提交的改动时，`git switch` 一定切不过去吗？
2. （第 2 步）新建的文件已经 `git add` 过，还没提交。`git stash push` 不写 `-u`，收得走它吗？
3. （第 4 步）前后收了两次，直接敲 `git stash pop`，拿回来的是哪一次？

### 学完能做到

- 把没做完的东西收起来，去修别的，回来一样不少地拿出来。
- 说得出什么时候该收着，什么时候该提交。

### 不讲

`git worktree`、只收一部分改动、从已经扔掉的 stash 里找回来。

### 依据

[git-stash](https://git-scm.com/docs/git-stash)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先看手上有什么，再直接切到 `main` 试试 | 看到它不让切，说得出它怕什么 |
| 2 | 把两样都收起来，写上条子 | `git status` 干净，`questions.md` 也不在眼前；`git stash list` 有一条，条子看得懂 |
| 3 | 从 `main` 开分支，把学费改成 60 元，提交，合回去 | `main` 上是 60 元，没有“取消报名”的半句话 |
| 4 | 回到 `add-cancel`，把收着的拿回来 | 半句话和 `questions.md` 都在，`git stash list` 是空的 |
| 5 | 写完那一行，提交；再把 `main` 合进来 | `add-cancel` 上，学费是 60 元，取消按钮也在 |

### 每步怎么带（只给 AI 看）

**通用**
- 这个仓库不连 GitHub，合并就在自己电脑上做。
- 手边真的项目里要是也有收着的，不碰。`git stash clear` 会全部清掉，这里不用。

**第 1 步**
- 先讲：先 `git status -s`，再 `git switch main`。
- 必讲：`index.html` 在两条分支上不一样，手上又有没提交的改动，切过去就得盖掉它，所以 Git 停下来，什么都没动。
- 提示：① 读 `error:` 下面那一行，是哪个文件。 ② 它给了两条路，提交，或者收起来。 ③ `M` 是改过的，`??` 是 Git 还没见过的。
- 过关前问：要是只有 `questions.md`，切得过去吗？
- 参考答案：切得过去，它会跟着一起去，因为那边没有同名的文件，不用盖掉谁。

**第 2 步**
- 先讲：`git stash push -u -m "取消报名，写了一半"`。
- 必讲：`-u` 是连没见过的新文件一起收，`-m` 是条子。被 `.gitignore` 忽略的不会收，也不用收。
- 提示：① 收完 `git status -s`，应该什么都没有。 ② `git stash list` 看条子。 ③ `git stash show -p -u stash@{0}` 看里面有什么。
- 过关前问：现在电脑坏了，这份还在吗？GitHub 上有没有？
- 参考答案：没有了。stash 只在这台电脑上，推送不会带上它。

**第 3 步**
- 先讲：桌子空了，照平常的样子修：`main` 上开分支 `fix-price`，改一处，提交，合回去。
- 必讲：只改学费那一行，别的看见了也先不动。
- 提示：① `git switch main`，再 `git switch -c fix-price`。 ② 提交前 `git diff`，应该只有一行不同。 ③ `git switch main`，`git merge fix-price`。
- 过关前问：急着修，能不能直接在 `main` 上改了提交？
- 参考答案：自己一个人的练习可以。和别人一起的，照仓库的规矩走，急也要让人看一眼。

**第 4 步**
- 先讲：先回到原来那条分支，再拿。
- 必讲：`git switch add-cancel`，`git stash pop`。`pop` 是拿出来、合得上就清掉那一条；`apply` 是拿出来，那一条还留着。
- 提示：① 拿之前敲 `git branch`，看站在哪里。 ② 拿完看 `git status -s` 和 `ls`。 ③ 不小心在 `main` 上拿了，先别提交，再收一次，换到对的分支去拿。
- 过关前问：要是 `pop` 出了冲突，接下来做什么？
- 参考答案：照合并冲突那样，打开文件理好，`git add`。收着的那份还在，确认都对了，再 `git stash drop`。

**第 5 步**
- 先讲：半句话写完，例如“取消以后，名额会空出来，别人就能报”，把括号去掉，闭合标签补上。
- 提示：① `git add index.html questions.md`，两个都要。 ② 提交完再 `git merge main`，顺序反过来会被拦住。 ③ 弹出编辑界面，保存退出就行。
- 过关前问：今天做不完，明天要在另一台电脑上接着写，用 stash 还是提交？
- 参考答案：提交到自己的分支，写明没做完，推上去。stash 带不走。

### 跳过小题的答案（只给 AI 看）

1. 不一定。两边那个文件一样，或者是新文件，就跟着切过去了；要盖掉你的改动时才拦。
2. 收得走，Git 已经认得它了。`-u` 管的是没 `add` 过的。
3. 后收的那一次。要前一次的，写 `git stash pop 'stash@{1}'`。

### 常见错误（只给 AI 看）

- 收的时候忘了 `-u`，新文件跟着去了别的分支，又被 `git add .` 带进了提交。
- 收了两次，第二次以为在加，其实是另外一条。数字小的是新收的。
- 嫌乱，敲了 `git stash clear`，才想起里面有一条还要用。
- 把 stash 当成备份，放了几个星期。

### 讲清楚

1. 同事说：“我都是直接复制一份文件夹，也挺好。”你怎么答？
2. 英文试一句：You're halfway through a change and something urgent comes in. What do you do?

答案要点（只给 AI 看）：

1. 也能用，不过两份文件夹，过几天分不清哪份新，合回去还得靠眼睛对。收起来，只有一份，拿回来的时候 Git 帮着合。
2. If it's a quick fix, I stash my work with a note, switch to main, and fix it on its own branch. Then I come back and pop the stash. If I won't be back today, I commit to my own branch and push it.

### 下一个主题

连上 GitHub，推上去。
