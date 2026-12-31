---
name: 合进去之前，把提交收拾一下：rebase、squash、cherry-pick
line: 三封信，标题是“厨房漏水”“改一下”“这次真好了”。房东不知道该看哪封。
need: 会开分支、合并，解决过一次冲突，开过 pull request
time: 约 40 分钟
out: 一条理成两次提交的分支，和单独挑走的一个小修改
checked: 2026-12-31
---
## 讲解

厨房漏水，阿远给房东写信。写到一半寄了，想起没说几点在家，又寄一封。电话也没写清楚，再寄一封，标题是“这次真好了”。

房东第二天打开信箱，三封。他得拆开，对着看，自己拼出来到底要他做什么。

要是都还没寄呢？草稿改几遍都行，誊一遍，寄一封。

### 誊一遍

在自己的分支上，三次提交长这样，新的在上面：

```text
$ git log --oneline main..
e28038d 这次真好了
7eefd6d 改一下
f70e83e 厨房漏水
```

写的时候一步一步存，是对的。请别人看之前，可以并一并，叫 squash。`git rebase -i main` 会打开一张单子，旧的在上面，一行一次提交，前面那个词说的是拿它怎么办：

```text
pick f70e83e # 厨房漏水
fixup 7eefd6d # 改一下
fixup e28038d # 这次真好了
```

原来三行都是 `pick`，照旧。后两行改成 `fixup`，意思是内容并到上面那条里，自己的标题不要了。存盘，关掉，它就照单子重做一遍：

```text
$ git log --oneline main..
42e83ce 厨房漏水
```

信的内容一个字没变，三封成了一封。

### 编号也换了

再看一眼最前面那几个字，`f70e83e` 成了 `42e83ce`。它不是把旧的那条改了改，是照着重写了一条新的，旧的放到一边去了。

rebase 做的都是这件事，把你的提交拿起来，换个地方，一条一条重新写一遍。只敲 `git rebase main`，单子也不看，就是说：同事这两天又往 `main` 上添了东西，把我的挪到他们后面去，好像我是今天早上才动手的。历史是一条直线，看着清爽。

每一条都是新写的，编号自然都换了。

### 寄出去的，不誊

那封信要是已经寄到了，房东还在上面写了批注，你这边再誊一份新的，两边说的就不是同一封信了。

分支也是。推上去，同事拉了下来，在你那几条后面接着写。你一誊，他手里那几条在你这里没有了，下一次合，同样的改动冒出来两遍，谁也说不清哪份是真的。

所以线画在这里：只有自己在用的分支，随便理；别人也在上面写的，还有 `main`，不理。已经推上去、但确定只有自己用的，理完普通的推送会被拒绝，用 `git push --force-with-lease`。它比 `--force` 多问一句，对面要是有你没见过的提交，就不推。

### 只要其中一条

还有的时候不是整条分支都要。信里顺手写了一句“楼道的灯也坏了”，这件事今天就能修，不用等漏水的说完。

`git cherry-pick 编号`，把那一次提交照抄一份到现在站着的分支上。抄来的内容一样，编号不同，是另外一条。它适合一件小事、一两条。要抄七八条的，多半是当初该分成两条分支。

### 誊坏了

重写到一半，撞上了冲突，它会停下来等你，跟合并的时候一样，理好，`git add`，再 `git rebase --continue`。不想弄了，`git rebase --abort`，回到誊之前。

动手之前先敲一句 `git branch backup`，给现在的样子留个名字。誊完了用 `git diff backup` 比一比，什么也没打出来，就是只动了提交，没动内容。

也可以不誊。很多团队在 GitHub 上合并的时候选 Squash and merge，一个 pull request 进去，不管里面有几条，都并成一条。那你写的时候乱一点也不要紧，要紧的是那一条的说明写得清楚。

## 主题 · 合进去之前，把提交收拾一下：rebase、squash、cherry-pick

### 开始前问

1. 你的提交里，有没有叫“改一下”“wip”的？
2. 解决过合并冲突吗？
3. 平时提交说明在哪里写，终端里弹出来的编辑器是哪一个？会不会存盘退出？

### 起始代码

在一个新的地方，请对方运行这段：

```bash
mkdir tidy-practice &&
cd tidy-practice &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
printf '# 课程报名\n\n电话：021-5550-0100\n' > README.md &&
echo '<h1>课程报名</h1>' > index.html &&
git add . &&
git commit -m "报名页和说明" &&
git switch -c add-waitlist &&
echo '<p>满了可以候捕</p>' >> index.html &&
git commit -am "候补" &&
echo '<button>我要候补</button>' >> index.html &&
git commit -am "wip" &&
printf '# 课程报名\n\n电话：021-5550-0199\n' > README.md &&
git commit -am "README 上的电话写错了" &&
sed -i.bak 's/候捕/候补/' index.html &&
rm index.html.bak &&
git commit -am "错字" &&
echo '<p>有人退出，我们打电话</p>' >> index.html &&
git commit -am "再改" &&
git switch main &&
echo '<footer>周末学校</footer>' > footer.html &&
git add footer.html &&
git commit -m "加上页脚" &&
git switch add-waitlist
```

`add-waitlist` 上有五次提交，四次说的是候补，一次是顺手改了电话。这时 `main` 上也多了一次别人的提交。电话是编的。

### 跳过小题

1. （第 2 步）单子里的 `fixup` 是什么意思？
2. （第 3 步）分出来以后，`main` 上一条新的也没有。敲 `git rebase main`，编号会变吗？
3. （第 5 步）同事从你这条分支上另开了一条，在上面接着写。你还能悄悄 rebase 自己这条吗？

### 学完能做到

- 把乱的提交理成几条说得清的，内容一个字不变，也证明得了。
- 把一次提交单独挑到另一条分支上。
- 说得出什么时候不能理。

### 不讲

`git reset` 的各种用法、`reflog`、在大项目里自动排队合并。

### 依据

[git-rebase](https://git-scm.com/docs/git-rebase)、[git-cherry-pick](https://git-scm.com/docs/git-cherry-pick)、[git-push：force-with-lease](https://git-scm.com/docs/git-push)、[GitHub：合并 pull request 的几种方式](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看清五次提交各改了什么，写下想理成哪几条，再留一个备份 | 说得出为什么是两条；`git branch` 里有 `backup` |
| 2 | 把候补的四次并成一条，写好说明；电话那次单独留着 | `git log --oneline` 比起点多两条，`git diff backup` 什么也没有 |
| 3 | 把这两条挪到最新的 `main` 后面 | `git log --oneline --graph` 是一条直线，页脚那次在下面 |
| 4 | 电话今天就要改：从 `main` 开 `fix-phone`，只挑那一次，合进 `main`；再把 `add-waitlist` 挪一次 | `main` 上电话对了，没有候补；`add-waitlist` 只剩候补那一条 |
| 5 | 看三种情形，说能不能理 | 三种都说得出理由 |

### 每步怎么带（只给 AI 看）

**通用**
- 仓库不连 GitHub，全在自己电脑上，理坏了有 `backup`。真的项目里的分支，这里不碰。
- 编辑器：VS Code 的 `code` 命令能用，就在这个仓库里敲 `git config core.editor "code --wait"`，单子会在 VS Code 里打开，存盘后关掉那个标签页。用不了，多半打开的是 Vim：按 `i` 才能写，写完按 Esc，敲 `:wq` 回车；不想改了敲 `:cq`，它会停下来，不动手。

**第 1 步**
- 先讲：一条提交说一件事。先看 `git log --oneline main..`，再 `git log --stat main..` 看各改了哪个文件。
- 必讲：电话和候补没关系，单独一条，以后要挑、要退都方便。备份是 `git branch backup`，只多一个名字，不占地方。
- 提示：① 哪几次的标题，离开了前一次就看不懂？ ② 哪一次动的不是 `index.html`？ ③ “错字”改的是谁写的错字？
- 过关前问：为什么写的时候不一次写对，省得理？
- 参考答案：写的时候要随时能退回去，勤存是对的。理是写完以后，给看的人做的。

**第 2 步**
- 先讲：先只理，不挪地方。`git rebase -i $(git merge-base main HEAD)`，那一长串是问出两条分支分开的地方。
- 必讲：单子里旧的在上面。第一行的 `pick` 改成 `reword`，等会儿它会再问一次说明；“wip”“错字”“再改”改成 `fixup`；电话那一行挪到最后，还是 `pick`。`fixup` 并到它上面那一条，所以挪的次序要紧。
- 说明写成 `课程满了，可以排候补` 这样的。
- 提示：① 存盘前数一数，还是五行，一行也没删。删掉一行，那次提交就没有了。 ② 出了别的样子，`git rebase --abort`，或者 `git reset --hard backup` 回到备份，手上没有没提交的东西才这样做。 ③ 理完 `git diff backup`。
- 编辑器怎么都弄不好，换一个办法：`git reset --soft $(git merge-base main HEAD)`，所有改动都回到挑好的状态。先 `git restore --staged README.md`，把电话那份拿出来，提交候补；再 `git add README.md`，提交电话。
- 过关前问：`git diff backup` 是空的，说明什么？
- 参考答案：文件和理之前一模一样，变的只是提交的分法。

**第 3 步**
- 先讲：`git rebase main`，把自己的两条拿起来，接到 `main` 最新那条后面。
- 必讲：两条的编号又换了，因为每条都记着自己接在谁后面。
- 提示：① 先看 `git log --oneline --graph --all`，做完再看一次。 ② 这时 `git diff --stat backup` 只多一个 `footer.html`，是别人的。 ③ 撞上冲突，理好、`git add`、`git rebase --continue`，不用 `git commit`。
- 过关前问：不 rebase，直接 `git merge main`，行不行？
- 参考答案：行，会多一条合并的记录，编号都不变，更稳。用哪一种，看仓库的规矩。

**第 4 步**
- 先讲：`git switch main`，`git switch -c fix-phone`，`git cherry-pick 电话那条的编号`。
- 必讲：抄过去的是新的一条，内容一样，编号不同。
- 合进 `main` 以后回 `add-waitlist`，再 `git rebase main`。Git 看得出电话那次已经有了，会说 `skipped previously applied commit`，自己跳过。
- 提示：① 编号从 `git log --oneline add-waitlist` 里抄。 ② `git diff main` 应该只有电话那一行。 ③ 合完看 `main` 上有没有候补的按钮，不该有。
- 过关前问：为什么不把整条 `add-waitlist` 先合进去？
- 参考答案：候补还没有人看过，也许还没做完。急的那件事，不该等它，也不该捎上它。

**第 5 步**
- 先讲：请他说能不能理，为什么：① 分支推上去了，只有自己在用，pull request 还没有人看；② 同事昨天拉了这条分支，在上面加了一次提交；③ `main` 上有一条叫“wip”，看着难受。
- 参考答案：① 能，理完用 `git push --force-with-lease`。有人看过了，就先说一声，他会找不到上次看到哪儿。② 不能，除非两个人说好，他先停手。③ 不能，大家的历史都从那里接着，难看就难看着，下次写好。
- 过关前问：推送被拒绝，提示说先拉下来。刚理过的分支，照它说的拉，会怎样？
- 参考答案：旧的那几条又回来了，和新的混在一起，每件事出现两遍。先弄清楚对面有没有别人的提交，没有，才用 `--force-with-lease`。

### 跳过小题的答案（只给 AI 看）

1. 内容并到上面那一条，自己的说明不要。
2. 不会。已经接在最后面了，用不着重写。
3. 不能。他那条接着你的旧提交，你一重写，两边就对不上了。

### 常见错误（只给 AI 看）

- 单子里删掉了一行，以为只是不想看见它。那次提交的内容也没了，用 `backup` 找回来。
- 冲突理到一半敲了 `git commit`，又敲 `git rebase --continue`，说明变得乱七八糟。先 `git status`，它写着下一步该敲什么。
- 手上还有没提交的改动就 rebase，被拦住。先提交，或者先收起来。
- 理完直接 `git push --force`，把同事刚推的盖掉了。
- 为了好看，把说得清的几件事也并成一条，以后想单独退一件就难了。

### 讲清楚

1. 同事说：“历史就该原样留着，rebase 是造假。”你怎么答？
2. 英文试一句：When would you not rebase?

答案要点（只给 AI 看）：

1. 自己分支上的草稿，理一理是方便看的人，内容没有变。进了 `main`、别人在用的，就不动了，这一点跟他想的一样。用哪种办法，听仓库的。
2. When other people are working on the same branch, or once it's in main. Rebasing writes new commits, so their copy no longer matches mine. On my own branch it's fine, and I push with force-with-lease.

### 下一个主题

仓库自己的规矩：第一次来的人，也知道该怎么做。
