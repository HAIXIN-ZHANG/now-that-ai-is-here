---
name: 开一个 pull request
line: “我改了这些，请看一看，再合进去。”
need: 会开分支，会推送到 GitHub
time: 约 30 分钟
out: 一个写得清楚的 pull request
where: course-signup
checked: 2026-12-24
---
## 讲解

“改好了，帮忙看一下。”

好。我看见阅览室从下午五点关门改成了晚上七点。算术没错。可是今晚值班的人知道吗？

请人看改动，最值钱的常常就是后面那一句。得先让人知道你在打什么主意，他才有机会问出来。

### 先坐到桌子对面

接着用分支那一篇的阅览室。`main` 还是原来的时间，`late` 上多了一次提交。还没把东西传到网上，先在本地看看别人要花多少工夫读你的改动。在那份练习仓库里运行：

```bash
git diff --stat main...late
```

这次看到：

```text
 hours.js | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

只改了一个数字，怎么有两行？再看 `git diff main...late -- hours.js` 的最后两行：

```text
-console.log(17 - 9);
+console.log(19 - 9);
```

旧行拿走，新行放上。三个点让 Git 从两条分支最近的共同起点看向右边的 `late`。这张单子里没有还没提交的笔迹。要是你明明改了时间，这里却是空的，先用 `git status` 看看。要是单子里还夹着通讯录，先停手，查清它是怎么进来的。推上去以后再想起，可能已经有人看到了。

### 让人知道你在请他同意什么

假设你用的是自己可以分享的练习仓库，`origin` 指向它，GitHub 上的 `main` 和本地的 `main` 指着同一次提交，远端还没有 `late`。如果你用的是刚建的空仓库，先回到讲远程仓库的那一篇，别把试验分支当成第一条分支发上去。确认可见范围和提交内容后，站在 `late` 上执行 `git push -u origin late` 才会把这条分支发过去。只想在本地读懂例子，可以停在上面的对照。推送会把提交送到远端，里面可能有早先提交过、最后又改掉的东西。

到 GitHub 新建 pull request，接收改动的 `base` 选 `main`，送来改动的 `compare` 选 `late`。看一遍 Files changed，确认减掉的是 17，加上的是 19。反过来，问的就是另一件事了。创建请求以后，提议已经摆上桌，门口的传单还不用换。

标题可以写“试算阅览室延时到晚七点的开放时长”。说明这样写就够了：

- 想看晚下班的人能不能赶上。这里只改计算示例，排班还没定。
- 在两条分支上分别运行 `node hours.js`，原来是 8，现在是 10。开门仍是早九点。
- 请看一眼，周末也要照这个时间算吗？

最后一句也许会让这次改动暂时过不了。挺好。总比星期六晚上六点，读者站在紧锁的门外，打电话给你提这个问题强。

## 主题 · 开一个 pull request

### 开始前问

1. GitHub 上有一个推得上去的仓库吗？
2. 开过 pull request 吗？当时有人看过吗？

### 起始代码

跟着报名页做到这里的，就用他自己的 `course-signup`，先回到 `main`，确认已经推上去了。

没有这个项目，就照这段准备：

```bash
# 用“连上 GitHub，推上去”那个仓库。没有的话：
# 1. 在 GitHub 新建一个私有仓库 course-remote，这次勾选添加 README
# 2. 点 Code，复制 HTTPS 地址，在终端运行 git clone 地址
# 3. cd course-remote
# 4. 用 git config user.name 和 git config user.email 设好署名，邮箱用 GitHub 给的不公开地址
```

### 跳过小题

1. （第 1 步）分支推上去以后，`main` 会变吗？
2. （第 2 步）Pull request 是 Git 的功能吗？
3. （第 2 步）描述里至少写哪三样？

### 学完能做到

- 把一条分支推上去，开一个 pull request。
- 写一段别人看得懂的描述。

### 不讲

合并（下一个主题）、复杂的评审规则、自动检查、fork。

### 依据

[GitHub：关于 pull request](https://docs.github.com/zh/pull-requests/reference/pull-requests)、[Hello World](https://docs.github.com/zh/get-started/using-github/hello-world)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建分支 `add-cancel-rule`，在 README 加一行取消报名的规矩，提交并推上去 | GitHub 上看得到这条分支 |
| 2 | 开 pull request，写标题和描述 | 描述里三样都有，读的人不用再问 |
| 3 | 请我扮成第一次看到它的同事，读你的描述，再按问题改一次 | 补过一处，或者说得出为什么不用补 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：分支推上去，只是让别人看得到，还没有合进 `main`。
- 必讲：一个 pull request 只做一件事，越小越好看。
- 提示：① 从最新的 `main` 开始。 ② 规矩例如“开课前一天可以取消”。 ③ `git push -u origin add-cancel-rule`。
- 过关前问：现在 `main` 上有这一行吗？
- 参考答案：没有。

**第 2 步**
- 先讲：标题说结果，描述说原因和检查办法。
- 必讲：描述写三样：改了什么、为什么、怎么检查的。
- 提示：① 仓库页面上常有黄色提示条，点进去就行；没有就到 Pull requests 页新建。 ② 确认是从 `add-cancel-rule` 合进 `main`。 ③ “怎么检查的”写真做过的事，没检查就写没检查。
- 过关前问：只写“更新 README”，看的人还缺什么？
- 参考答案：不知道为什么改，也不知道该重点看哪里。

**第 3 步**
- 先讲：这一步由你扮同事：只看对方贴来的标题和描述，问一到两个真的看不懂的地方。
- 必讲：描述是写给没参与的人看的。
- 提示：① 先把标题和描述贴过来。 ② 被问到的，是不是该写进描述？ ③ 在 GitHub 上点编辑，把它补上。
- 过关前问：同事的问题，答在对话里就够了吗？
- 参考答案：不够，写进描述，后来的人才看得到。

### 跳过小题的答案（只给 AI 看）

1. 不会，还没有合进去。
2. 不是，是 GitHub 这类网站提供的，用来讨论和检查。
3. 改了什么、为什么、怎么检查的。

### 常见错误（只给 AI 看）

- 在 `main` 上直接改，推上去才想起要开 pull request。
- 一个 pull request 里混了好几件事。

### 讲清楚

1. 英文试一句：What do you write in a pull request description?

答案要点（只给 AI 看）：

1. What changed, why it was needed, and how I checked it.

### 下一个主题

跟着报名页做的，第 1 版到这里就做完了：一个能打开的页面，一份 README，一个 pull request。按 Git 清单做的，下一个是“看一遍自己的改动，再合并”。
