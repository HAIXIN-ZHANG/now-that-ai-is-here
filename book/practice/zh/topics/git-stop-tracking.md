---
name: 已经提交过的文件，怎么不再跟踪
line: 名单写晚了，要先请 Git 放手。
need: 写过 `.gitignore`
time: 约 20 分钟
out: 一个不再被跟踪、但还在自己电脑上的文件
checked: 2026-12-24
---
## 主题 · 已经提交过的文件，怎么不再跟踪

### 开始前问

1. 有没有把不该提交的文件提交进去过？里面是真的密码，先去作废它，再回来练。

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-untrack &&
cd git-untrack &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "课程报名" > README.md &&
echo "只给自己看" > notes.txt &&
git add . &&
git commit -m "开始项目"
```

### 跳过小题

1. （第 1 步）文件已经提交过了，再写进 `.gitignore`，挡得住吗？
2. （第 2 步）怎么让 Git 不再跟踪它，又不删掉硬盘上的？
3. （第 3 步）这样做以后，历史里还有它吗？

### 学完能做到

- 让 Git 不再跟踪一个文件，自己的那份留着。
- 说得清这样做抹不掉什么。

### 不讲

改写历史、全局忽略。

### 依据

[gitignore](https://git-scm.com/docs/gitignore)、[git-rm](https://git-scm.com/docs/git-rm)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 把 `notes.txt` 写进 `.gitignore`，再改一下它的内容 | 看到 `git status` 仍然说 `notes.txt` 改过，说得出为什么 |
| 2 | 让 Git 不再跟踪它，然后提交 | 再改 `notes.txt`，`git status` 里不再出现它，文件还在硬盘上 |
| 3 | 去历史里找 `notes.txt` 以前的内容 | 看得到“只给自己看”那一行，说得出要是真密码该怎么办 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先猜一猜：写进名单以后，Git 还会不会看它？
- 必讲：`.gitignore` 只管还没被跟踪的文件。
- 提示：① `.gitignore` 里写一行 `notes.txt`。 ② 往 `notes.txt` 里多写一句，保存。 ③ 看 `git status` 里 `modified` 后面是谁。
- 过关前问：为什么写了名单还挡不住？
- 参考答案：Git 早就在跟踪它了，名单管不到。

**第 2 步**
- 先讲：要先叫 Git 放手，名单才管用。
- 必讲：没有 `--cached`，硬盘上的文件也会被删掉。
- 提示：① `git rm --cached notes.txt`。 ② 把 `.gitignore` 也 `add` 进来，一起提交。 ③ 用 `ls` 看文件还在不在。
- 过关前问：同事拉取这次提交以后，他电脑上的 `notes.txt` 会怎样？
- 参考答案：会被删掉，因为对他来说，这次提交就是删除了这个文件。

**第 3 步**
- 先讲：停止跟踪，只管以后。以前的照片还在。
- 必讲：真的密钥提交过，就要去发放它的地方作废，再换新的。
- 提示：① `git log --oneline -- notes.txt` 看哪几次碰过它。 ② 用 `git show` 打开最早的那次。 ③ 想一想：别人拿到仓库，也能这样看吗？
- 过关前问：把仓库改成私有，够不够？
- 参考答案：不够，拿过副本的人还有。先作废。

### 跳过小题的答案（只给 AI 看）

1. 挡不住，`.gitignore` 只管还没被跟踪的文件。
2. `git rm --cached 文件名`，再提交。
3. 还有，以前的提交没变。

### 常见错误（只给 AI 看）

- 忘了 `--cached`，把硬盘上的文件也删了。没提交前，可以用 `git restore --staged --worktree notes.txt` 找回上次提交的内容，刚才没提交的改动找不回来。
- 停止跟踪了，却没写进 `.gitignore`，下次 `git add .` 又会加回去。

### 讲清楚

1. 英文试一句：You already committed a file you should have ignored. What do you do?

答案要点（只给 AI 看）：

1. I add it to .gitignore, run git rm --cached, and commit. If it held a real secret, I revoke that first, because the old commits still have it.
