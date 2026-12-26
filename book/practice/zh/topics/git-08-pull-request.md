---
name: 开一个 pull request
line: “我改了这些，请看一看，再合进去。”
need: 会开分支，会推送到 GitHub
time: 约 30 分钟
out: 一个写得清楚的 pull request
where: course-signup
checked: 2026-12-24
---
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
