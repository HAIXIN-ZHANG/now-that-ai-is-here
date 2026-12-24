---
name: .gitignore 和不能提交的东西
line: 有些东西，一次都不能放进去。
need: 自己提交过一次
time: 约 40 分钟
out: 一个挡得住密钥和依赖文件夹的 `.gitignore`
checked: 2026-12-23
---
## 主题 · .gitignore 和不能提交的东西

### 开始前问

1. 听说过 `.env` 或者 `node_modules` 吗？
2. 你觉得哪些文件不该给别人看？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-ignore
cd git-ignore
git init -b main
echo "课程报名" > README.md
git add README.md
git commit -m "开始项目"
```

### 跳过小题

1. `.env` 已经提交过了，再写进 `.gitignore`，挡得住吗？
2. `node_modules` 为什么不提交？
3. 怎么确认一个文件真的被挡住了？

### 学完能做到

- 第一次提交前就写好 `.gitignore`。
- 分得清哪些该提交，哪些不该。
- 处理好已经被跟踪的文件。

### 不讲

清理历史、全局忽略、复杂的匹配写法。

### 依据

[gitignore](https://git-scm.com/docs/gitignore)、[GitHub：忽略文件](https://docs.github.com/zh/get-started/git-basics/ignoring-files)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建 `.env`，写 `SECRET=fake`，再写 `.gitignore` 把它挡住 | `git status` 里只看到 `.gitignore`，看不到 `.env` |
| 2 | 新建 `node_modules` 文件夹，放一个文件，再挡住整个文件夹 | `git status` 看不到它，`git check-ignore -v` 说得出是哪一行挡住的 |
| 3 | 先提交一个 `notes.txt`，再把它写进 `.gitignore`，改一下内容，看会怎样，然后修好 | 改动后 `git status` 不再出现 `notes.txt`，文件还在自己的硬盘上 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`.gitignore` 是一张“不要记”的名单，一行一个。`.env` 常用来放密码和密钥。
- 必讲：练习只用假的密钥，真的密钥一次都不放进来。
- 提示：① `.gitignore` 开头有一个点，没有后缀。 ② 里面写一行 `.env`。 ③ 还看得到，就用 `ls -a` 看文件名有没有写错。
- 过关前问：为什么 `.gitignore` 自己要提交？
- 参考答案：这样别人拿到项目，也会挡住同样的文件。

**第 2 步**
- 先讲：依赖和生成出来的东西，别人能自己装、自己生成。
- 必讲：能重新装出来、重新生成出来的东西，不提交；锁文件要提交。
- 提示：① 文件夹名后面加一个 `/`。 ② 空文件夹 Git 本来就不显示，所以里面要放一个文件。 ③ `git check-ignore -v node_modules/文件名`。
- 过关前问：`package-lock.json` 该不该挡？
- 参考答案：不该，它让大家装到同样的版本。

**第 3 步**
- 先讲：Git 已经在跟踪的文件，名单管不到它，要先叫它别再跟踪。
- 必讲：`.gitignore` 只管还没被跟踪的文件。
- 必讲：停止跟踪，不会抹掉以前的历史。真的密钥提交过，就要去作废换新。
- 提示：① 先看 `git status`，它还说 `modified`，对吧？ ② 用 `git rm --cached notes.txt`。没有 `--cached`，硬盘上的文件也会被删掉。 ③ 然后提交这次改动。
- 过关前问：如果这个文件里是真的密码，做到这里够了吗？
- 参考答案：不够。以前的提交里还有，要去发放它的地方作废，再换新的。

### 跳过小题的答案（只给 AI 看）

1. 挡不住，要先用 `git rm --cached` 让 Git 不再跟踪它。
2. 很大，别人用 `package.json` 和锁文件就能装出来。
3. `git status` 看不到它，或用 `git check-ignore -v 文件名`。

### 常见错误（只给 AI 看）

- Windows 存成了 `.gitignore.txt`。
- 写成了 `env`，少了前面的点。
- 忘了 `--cached`，把硬盘上的文件也删了。没提交前，可以用 `git restore --staged --worktree notes.txt` 找回上次提交的内容，刚才没提交的改动找不回来。

### 讲清楚

1. 哪三类东西不该提交？
2. 英文试一句：Why don’t you commit the .env file?

答案要点（只给 AI 看）：

1. 秘密、能重新装或生成的、只属于自己电脑的。
2. It holds secrets, and anyone who can read the repository could use them.
