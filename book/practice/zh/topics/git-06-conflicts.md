---
name: 解决一次合并冲突
line: 一个写 15，一个写 20，Git 停下来等你说话。
need: 会开分支、合并分支
time: 约 30 分钟
out: 一次自己解决的冲突
checked: 2026-12-24
---
## 讲解

蛋糕店打来电话：“你们家这个蛋糕，到底写几岁？”

上午姐姐打过去，说写六十。下午你打过去，说写六十一。谁也没有算错。姐姐按周岁，你按虚岁。

店里的人手里举着裱花袋，等你们商量。

### 两张单子，改了同一行

把这张订单重新开一遍。在 `practice` 里：

```text
$ mkdir cake && cd cake
$ pwd
/Users/lin/practice/cake
```

末尾是 `cake` 就继续，已经有一个了，就换个名字。

```text
$ git init -q -b main
$ git config user.name "Cake Shop"
$ git config user.email "cake@example.org"
$ printf '八寸，奶油\n写：生日快乐\n周六上午取\n' > order.txt
$ git add order.txt
$ git commit -qm "先订一个"
$ git switch -q -c sister
$ printf '八寸，奶油\n写：六十岁生日快乐\n周六上午取\n' > order.txt
$ git commit -qam "写上岁数，按周岁"
$ git switch -q main
$ printf '八寸，奶油\n写：六十一岁生日快乐\n周六上午取\n' > order.txt
$ git commit -qam "写上岁数，按虚岁"
```

姐姐在 `sister` 上，你在 `main` 上，从同一张单子出发，各改了中间那一行。现在请她那边进来：

```text
$ git merge sister
Auto-merging order.txt
CONFLICT (content): Merge conflict in order.txt
Automatic merge failed; fix conflicts and then commit the result.
$ cat order.txt
八寸，奶油
<<<<<<< HEAD
写：六十一岁生日快乐
=======
写：六十岁生日快乐
>>>>>>> sister
周六上午取
```

`CONFLICT`，冲突。这个词听着像要吵架，其实是店员把电话打过来了。

### 它停在哪儿，就问哪儿

尺寸和取货的时间，谁都没动，它一声没问。它只在那一行停下，把两种写法都抄给你，中间用三行记号隔开：

- **`<<<<<<< HEAD`** 往下，是你站的这一边。
- **`=======`** 是中间那道线。
- **`>>>>>>> sister`** 往上，是请进来的那一边。

光看这两行字，看不出该听谁的。它们为什么不一样，得去看各自的说明：

```text
$ git log --oneline --merge
32f652d (HEAD -> main) 写上岁数，按虚岁
b977629 (sister) 写上岁数，按周岁
```

`--merge` 只在合到一半的时候能用，它挑出两边碰过这个文件的提交。周岁，虚岁，原来差在这儿。

这种事 Git 不懂，姐姐和你也不好替人决定。去问妈妈。

### 妈妈说

妈妈说，写六十，能少一岁是一岁。

那就把文件改成最后想要的样子。三行记号不是给店里看的，一行都不留：

```text
$ printf '八寸，奶油\n写：六十岁生日快乐\n周六上午取\n' > order.txt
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

文件已经对了，它却还说 `both modified`。改成什么样算好，它看不出来，要等你说一声。怎么说，括号里都写着，`git add` 这个文件，再提交：

```text
$ git add order.txt
$ git commit -qm "问过妈妈，写六十"
$ git log --oneline --graph
*   1e33ee5 (HEAD -> main) 问过妈妈，写六十
|\
| * b977629 (sister) 写上岁数，按周岁
* | 32f652d 写上岁数，按虚岁
|/
* f04e3e6 先订一个
```

两条线合到了一起。你那次“按虚岁”也还在里头，以后有人问起，查得到当时争过什么。

### 电话没有响的那一种

弟弟早就听说要写六十一，很积极，从你还没问妈妈的那一次开了分支，添了一张配件单。`main~1` 就是 `main` 的前一次：

```text
$ git switch -q -c brother main~1
$ echo "数字蜡烛：6 和 1" > candles.txt
$ git add candles.txt
$ git commit -qm "买蜡烛"
$ git switch -q main
$ git merge --no-edit brother
Merge made by the 'ort' strategy.
 candles.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 candles.txt
```

一路绿灯，没有冲突。因为他动的是另一个文件，谁也没跟谁抢同一行。

可你把两个文件摆在一起念念看：

```text
$ cat order.txt candles.txt
八寸，奶油
写：六十岁生日快乐
周六上午取
数字蜡烛：6 和 1
```

Git 比的是字，不是意思。它不来电话，只说明没有两个人改到同一处。合完以后，把合好的东西整个看一遍，能跑的就跑一遍，这件事它替不了你。

周六那天，蛋糕端上来，奶油上写着六十，上面插着 61。妈妈先把那个 1 吹了。

## 主题 · 解决一次合并冲突

### 开始前问

1. 以前遇到过冲突吗？当时怎么处理的？
2. `git switch` 和 `git merge` 用过吗？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-conflict &&
cd git-conflict &&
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

1. （第 1 步）冲突是怎么来的？
2. （第 2 步）`<<<<<<<`、`=======`、`>>>>>>>` 分别隔开什么？
3. （第 3 步）标记删干净以后，还要做什么？

### 学完能做到

- 看懂冲突标记。
- 自己决定留什么，再完成合并。

### 不讲

放弃合并（下一个主题）、合并工具、rebase 时的冲突。

### 依据

[git-merge](https://git-scm.com/docs/git-merge)、[GitHub：解决合并冲突](https://docs.github.com/zh/pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-using-the-command-line)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `main` 上合并 `seats-20` | 看到 `CONFLICT`，贴出 `git status` |
| 2 | 打开 README，先不改，说出每一段是谁写的 | 指得出哪个是 `main` 的，哪个是 `seats-20` 的 |
| 3 | 假设问过了，最后定 20。改好文件，完成合并 | 文件里只剩“名额：20”，`git status` 干净，`git log --oneline --graph` 看得到两条线合在一起 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：两边从同一次提交出发，又改了同一行，Git 就停在半路。
- 必讲：冲突不是出错，是 Git 请人做决定。
- 提示：① 先用 `git branch` 确认站在 `main`。 ② `git merge seats-20`。 ③ 看 `git status` 里 `Unmerged paths` 下面写了什么。
- 过关前问：要是两边改的是不同的文件，会冲突吗？
- 参考答案：不会，Git 自己接得上。

**第 2 步**
- 先讲：`HEAD` 是你现在站的地方。标记之间，上半是它的，下半是来的那边。
- 必讲：先看懂两边各想做什么，再决定，不要随手选一边。
- 提示：① 数一数有几行标记。 ② 看 `<<<<<<<` 后面写着什么。 ③ 看 `>>>>>>>` 后面写着什么。
- 过关前问：只看这两个数，你决定得了留哪个吗？还要问谁？
- 参考答案：决定不了，要问改的人，或看各自的提交说明。

**第 3 步**
- 先讲：解决冲突就是把文件改成最后想要的样子，再告诉 Git 好了。
- 必讲：三种标记都要删干净，再 `add` 和 `commit`。
- 提示：① 文件里不该再有任何一行标记。 ② `git add README.md` 表示这个文件处理好了。 ③ 然后 `git commit`，加上 `-m` 写说明。
- 过关前问：最后的结果，一定是两边里选一个吗？
- 参考答案：不一定，也可以写成两边都要，或者第三种。

### 跳过小题的答案（只给 AI 看）

1. 两边改了同一处，Git 不知道该留哪个。
2. 上半是当前分支的，下半是要合进来的。
3. `git add` 这个文件，再 `git commit`。

### 常见错误（只给 AI 看）

- 标记没删干净就提交，页面上出现 `<<<<<<<`。
- 看到冲突，就把整个文件夹删了重来。

### 讲清楚

1. 冲突时，Git 需要你提供什么？
2. 英文试一句：How do you resolve a merge conflict?

答案要点（只给 AI 看）：

1. 一个它做不了的决定：最后应该是什么样。
2. I read both sides, find out what each change was for, edit the file to the result we want, then add and commit it.
