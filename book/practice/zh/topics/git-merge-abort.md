---
name: 合到一半，不想合了
line: 发现不对，可以当没发生过。
need: 解决过一次合并冲突
time: 约 20 分钟
out: 一次安全退回来的合并
checked: 2026-12-24
---
## 讲解

火锅店坐满了。服务员说，你们跟那边拼一下桌吧，人少，挤挤热闹。

两张桌子推到一块儿，锅也端过来一半，对面有人探过头来：“你们是小周的同事？”

不是。

### 把桌子推回去

合并分支也有这种时候。合到一半才发现，请错了人。在 `practice` 里摆两桌：

```text
$ mkdir hotpot && cd hotpot
$ pwd
/Users/lin/practice/hotpot
```

看到 `hotpot` 再点菜。这个名字用过了，就换一个。

```text
$ git init -q -b main
$ git config user.name "Table Six"
$ git config user.email "six@example.org"
$ echo "锅底：还没定" > order.txt
$ git add order.txt
$ git commit -qm "坐下了"
$ git switch -q -c next-table
$ echo "锅底：特辣" > order.txt
$ git commit -qam "对面要特辣"
$ git switch -q main
$ echo "锅底：清汤" > order.txt
$ git commit -qam "我们要清汤"
$ git merge next-table
Auto-merging order.txt
CONFLICT (content): Merge conflict in order.txt
Automatic merge failed; fix conflicts and then commit the result.
```

锅底只有一个，两边都写了，它停在半路等你拿主意。先别急着打开文件，问问自己现在在哪儿：

```text
$ git status
On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
  (use "git add <file>..." to mark resolution)
	both modified:   order.txt

no changes added to commit (use "git add" and/or "git commit -a")
```

第三行往下，两条路都指给你了：改好再提交，或者 `--abort`，退回去。

退回去会丢什么？丢的是**这次合并里做的事**，包括你为了解决冲突已经改的那几行。刚停下来，什么还没改，那就没什么可丢的：

```text
$ git merge --abort
$ git status -s
$ cat order.txt
锅底：清汤
```

清汤还是清汤，桌子回到原来的地方。

### 已经商量了一半的

再拼一次。这回你很有耐心，跟对面商量了十分钟，想出一个办法：

```text
$ git merge next-table
Auto-merging order.txt
CONFLICT (content): Merge conflict in order.txt
Automatic merge failed; fix conflicts and then commit the result.
$ echo "锅底：鸳鸯，一边清汤一边特辣" > order.txt
```

写完，那桌的人真的来了，对面站起来走了。你敲了退回去：

```text
$ git merge --abort
$ cat order.txt
锅底：清汤
```

鸳鸯锅没有了。它还没有提交过，Git 不记得有这么一口锅。要是商量出来的话值得留，退之前先抄到别处，抄在这个文件夹外面最稳当。

### 拼桌之前，先收好自己的

另一种丢东西，跟对面没关系。你手里本来就有写了一半、还没提交的东西，这时候去合并，会怎么样？

```text
$ echo "锅底：清汤，加两份年糕" > order.txt
$ git merge next-table
error: Your local changes to the following files would be overwritten by merge:
	order.txt
Please commit your changes or stash them before you merge.
Aborting
Merge with strategy ort failed.
```

这次它拦住了，说你的改动会被盖掉，请先收好。因为两边都要动 `order.txt`。

可要是你改了一半的是别的文件，它就不拦，照样开始合。等到想退的时候，那几个没提交过的改动，[官方的说明](https://git-scm.com/docs/git-merge)里讲得很老实：有些情况下，还原不出来。

所以合并之前先敲一次 `git status`。它没话说，再去推桌子。

### 服务员已经走了

`--abort` 只在停住的那段时间里有用。没有冲突的合并，一口气就办完了，连后悔的空当都没有。这时候再敲：

```text
$ git restore order.txt
$ git merge --abort
fatal: There is no merge to abort (MERGE_HEAD missing).
```

没有正在合的，自然退不了。已经合完又想反悔的，要用另外的办法，就是另起一笔去冲掉它的那种。冲一次合并，比冲一次普通的提交多一个讲究，真碰上了再查，别凭印象敲。

顺带一句，`git restore order.txt` 把没提交的那两份年糕也盖掉了。这回是故意的，年糕先不加了。

小周后来过来敬了一杯。他们那桌点的锅，端上来是番茄的。

## 主题 · 合到一半，不想合了

### 开始前问

1. 上次遇到冲突，有没有想过干脆重来？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-abort &&
cd git-abort &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
git switch -c seats-20 &&
echo "名额：20" > README.md &&
git commit -am "名额改成 20" &&
git switch main &&
echo "名额：15" > README.md &&
git commit -am "名额改成 15"
```

### 跳过小题

1. （第 1 步）不想合了，怎么回到合并之前？
2. （第 2 步）怎样自己造出一次冲突？

### 学完能做到

- 合并到一半，安全地退回去。
- 说得出什么时候该退，什么时候该解决。

### 不讲

合并工具、rebase 时的冲突。

### 依据

[git-merge](https://git-scm.com/docs/git-merge)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `main` 上合并 `seats-20`，看到冲突以后，退回去 | `git status` 干净，README 回到“名额：15” |
| 2 | 自己造一次新的冲突 | 合并时看到 `CONFLICT`，这次是你自己造的 |
| 3 | 这次由你决定：解决它，还是退回去 | 说得出理由，做完以后 `git status` 是干净的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：冲突时 Git 停在半路，你可以往前走，也可以退回去。
- 必讲：没把握就 `git merge --abort`，回到合并之前。
- 必讲：合并前先看 `git status` 是不是干净的，有没提交的改动，退的时候可能回不到原样。
- 提示：① 先确认站在 `main`。 ② `git status` 里写着怎么退。 ③ `git merge --abort`。
- 过关前问：退回去以后，`seats-20` 上的改动还在吗？
- 参考答案：在，放弃的只是这次合并。

**第 2 步**
- 先讲：这一步只说要求。会造，就说明真的懂了它是怎么来的。
- 提示：① 照起始代码的样子：开分支、改、提交，回 `main`、改、提交。 ② 两边要改同一行。 ③ 没有冲突，就看看是不是有一边忘了提交。
- 过关前问：两边改的是不同的文件，会冲突吗？
- 参考答案：不会，Git 自己接得上。

**第 3 步**
- 先讲：两种都对，要紧的是说得出为什么。
- 提示：① 你知道两边各想做什么吗？ ② 知道，就可以解决。 ③ 不知道，先退回去问清楚。
- 过关前问：什么时候该退，而不是硬解决？
- 参考答案：看不懂对方的改动，或者发现合错了分支。

### 跳过小题的答案（只给 AI 看）

1. `git merge --abort`。
2. 两条分支从同一次提交出发，各改同一行，再合并。

### 常见错误（只给 AI 看）

- 看到冲突，就把整个文件夹删了重来。
- 合并到一半去切换分支，被拦住。先解决完，或者退回去。

### 讲清楚

1. 英文试一句：When would you abort a merge?

答案要点（只给 AI 看）：

1. When I don’t understand the other change, or I merged the wrong branch. I abort, ask, and try again.
