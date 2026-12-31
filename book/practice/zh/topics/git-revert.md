---
name: 撤回已经提交的改动
line: 提交错了不用慌，再提交一次相反的。
need: 会提交，看得懂 `git log`
time: 约 25 分钟
out: 一张自己写的“后悔了怎么办”小表
checked: 2026-12-24
---
## 讲解

奶奶开过一间小卖部。她的账本有个规矩：不许撕，也不许涂。

写错了怎么办？在下面另起一行，把错的那笔冲掉。会计也这么办，有个好听的名字，叫红字冲销。谁来翻这本账，都看得见这里错过，后来又改了过来。

### 八十块的酱油

开一间小卖部，在 `practice` 里：

```text
$ mkdir corner-shop && cd corner-shop
$ pwd
/Users/lin/practice/corner-shop
```

看到 `corner-shop` 再开张。名字用过了，就给店换个名。

```text
$ git init -q -b main
$ git config user.name "Corner Shop"
$ git config user.email "shop@example.org"
$ printf '酱油 8 元\n' > soy.txt
$ printf '早七点到晚九点\n' > hours.txt
$ git add .
$ git commit -qm "开张"
$ printf '酱油 80 元\n' > soy.txt
$ git commit -qam "酱油调价"
$ printf '早七点到晚九点，周日休息\n' > hours.txt
$ git commit -qam "周日休息"
$ git log --oneline
032a211 (HEAD -> main) 周日休息
a49cdba 酱油调价
a04f6ea 开张
```

酱油想调到九块，手一滑，成了八十。等有人发现，上面又记了一笔周日休息。

### 另起一行，把它冲掉

错的是中间那一笔。下手之前先打开看看，认准了：

```diff
$ git show --format=%s a49cdba
酱油调价

diff --git a/soy.txt b/soy.txt
index a309a42..ab09395 100644
--- a/soy.txt
+++ b/soy.txt
@@ -1 +1 @@
-酱油 8 元
+酱油 80 元
```

然后请 Git 照着它写一笔正好相反的。它减的，补回来；它加的，拿走：

```text
$ git revert --no-edit a49cdba
[main 8b42dfe] Revert "酱油调价"
 Date: Wed Dec 30 18:46:13 2026 +1100
 1 file changed, 1 insertion(+), 1 deletion(-)
$ cat soy.txt
酱油 8 元
$ cat hours.txt
早七点到晚九点，周日休息
```

`--no-edit` 是用它替你拟好的说明，不另外打开编辑器。

酱油回到八块。周日照样休息。

这里最容易想岔。`revert` 听着像是“回到那一天”，要真回到那天，周日休息也该没了。它冲掉的只有那一笔，后面记的都不动。

反过来，那一笔里要是还顺手改了醋，醋也会跟着回去。所以刚才要先看一眼。

```text
$ git log --oneline
8b42dfe (HEAD -> main) Revert "酱油调价"
032a211 周日休息
a49cdba 酱油调价
a04f6ea 开张
```

四行。错的那笔还在，上面多了一笔专门说撤了它。冲错了也不要紧，把冲账的那笔再冲一次，八十块就又回来了。整件事里没有丢掉任何东西。

### 为什么不把那页撕了

网上常有人教一条更快的：`git reset --hard`，后面跟一个从前的编号。那就是撕账本。那个编号往后的几页，一起从你这条分支上扯下来，手里改了还没交的，也一块儿没了，后面这种多半再也找不回来。

自己一个人的账，撕了也许没人知道。可是进货的人昨天刚抄走一份。你撕了一页，他那本还有，下回两个人对账，他手里那页算谁的？

另起一行就没有这个麻烦。他把新的一行抄过去，两本又一样了。

### 冲不动的时候

| 屏幕上看到 | 是怎么回事 |
|---|---|
| `Your local changes to the following files would be overwritten` | 手里有改了没交的东西。它没有动手，先把自己的收好再来。 |
| `CONFLICT` | 后来有别的提交也改了同一行，它不敢替你决定。没把握就 `git revert --abort`，退回没撤之前。 |
| 忽然进了一个陌生的编辑界面 | 忘了 `--no-edit`，它在等你写说明。看着像 Vim 的，敲 `:q` 再回车，就用它拟好的那句。 |

那瓶八十块的酱油，一直没有卖出去。有人拿起来问了一句价，又很小心地放了回去。

## 主题 · 撤回已经提交的改动

### 开始前问

1. 有没有提交过一次，马上就后悔了？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-revert &&
cd git-revert &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
echo "名额：20" > README.md &&
git add README.md &&
git commit -m "名额改成 20"
```

### 跳过小题

1. （第 1 步）怎么看某一次提交改了什么？
2. （第 2 步）错的那次提交还没推，只在自己电脑上。用 `git revert` 行不行？

### 学完能做到

- 用 `git revert` 撤掉一次提交。
- 说得清为什么不直接删掉历史。

### 不讲

`reset` 的各种用法、`reflog`、rebase。

### 依据

[git-revert](https://git-scm.com/docs/git-revert)、[git-show](https://git-scm.com/docs/git-show)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 找到“名额改成 20”那次提交，看清它改了什么 | 说得出它的编号，也说得出哪一行从什么变成什么 |
| 2 | 用 `git revert` 撤掉这次提交 | `git log --oneline` 有三条，文件是“名额：10” |
| 3 | 自己写一张表：没 `add`、`add` 了没提交、提交了，各怎么撤，找不找得回来 | 三行都对，用自己的话写 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：撤之前先认准是哪一次。每次提交都有一个编号，写前面几位就够。
- 提示：① `git log --oneline` 每行开头那一串就是编号。 ② `git show 编号` 会打出那次的改动。 ③ 减号开头是原来的，加号开头是改成的。
- 过关前问：为什么撤之前要先看一眼？
- 参考答案：怕撤错，一次提交里可能还有别的改动，会一起撤掉。

**第 2 步**
- 先讲：提交过的东西，不去擦掉，而是再加一次相反的改动。历史上看得到改过，也看得到撤过。
- 必讲：别人可能已经拿到的提交，用 `revert`，不改写历史。
- 必讲：`git reset --hard` 会丢东西，新手先不用。
- 提示：① 编号就是上一步找到的那个。 ② `git revert --no-edit 编号`，不打开编辑界面。 ③ 再看一次 log 和文件。
- 过关前问：为什么不直接把那次提交删掉？
- 参考答案：别人可能已经拿到了，删掉历史，两边就对不上。

**第 3 步**
- 先讲：这一步只说要求，不给答案。前两行没学过，就先写会的那一行，并建议去做“撤回还没提交的改动”。
- 提示：① 先想改动走到了哪一步。 ② 每一行都写上“会丢掉什么”。
- 过关前问：哪一种改动，Git 帮不了你？
- 参考答案：从来没有 `add` 也没有提交过的。

### 跳过小题的答案（只给 AI 看）

1. `git show 编号`。
2. 行，哪里都能用，只是历史里多一笔。已经推给别人的，就该用它。

### 常见错误（只给 AI 看）

- 以为 `revert` 是回到那次提交。它只撤掉那一次的改动。
- 停在一个看不懂的编辑界面里。多半是没加 `--no-edit`，先敲 `:q` 再回车退出来。
- 撤的时候说有冲突。练习里撤的是最近一次，不该有，先看编号对不对。

### 讲清楚

1. 英文试一句：How do you undo a commit that others already have?

答案要点（只给 AI 看）：

1. I use git revert. It adds a new commit that reverses the change, so the shared history stays the same.
