---
name: 翻历史：log 和 show
line: 上个月为什么改成 20？去历史里问。
need: 会提交，看得懂 `git diff`
time: 约 20 分钟
out: 从历史里找到一次改动和它的原因
checked: 2026-12-24
---
## 主题 · 翻历史：log 和 show

### 开始前问

1. 有没有想知道“这一行当时为什么这么写”的时候？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-history &&
cd git-history &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "名额：10" > README.md &&
git add README.md &&
git commit -m "写下名额" &&
echo "名额：20" > README.md &&
git commit -am "换了大教室，名额改成 20" &&
echo "周六记得开门" > notes.txt &&
git add notes.txt &&
git commit -m "加上值班备忘"
```

### 跳过小题

1. （第 1 步）怎么一行一条地看历史？
2. （第 2 步）怎么看某一次提交改了什么？
3. （第 3 步）怎么只看某一个文件的历史？

### 学完能做到

- 在历史里找到某一次提交，看它改了什么。
- 查出一个文件是哪次加进来的。

### 不讲

复杂的筛选、分支图、`git blame`。

### 依据

[git-log](https://git-scm.com/docs/git-log)、[git-show](https://git-scm.com/docs/git-show)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 列出历史，找到把名额改成 20 的那次 | 说得出一共几次提交，那次的编号和说明 |
| 2 | 看那次提交到底改了什么 | 说得出哪一行从什么变成什么 |
| 3 | 查出 `notes.txt` 是哪次加进来的 | 说得出是哪次，命令是自己拼出来的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：每次提交有一个编号，写前面几位就够用。最新的在最上面。
- 必讲：`log` 和 `show` 只看不改，随便敲都不会弄坏东西。
- 提示：① `git log` 会打出每次的作者、时间和说明。 ② 加上 `--oneline`，一次只占一行。 ③ 每行开头那一串就是编号。
- 过关前问：只看说明，你知道名额为什么改吗？
- 参考答案：知道，因为说明里写了换大教室。只写“更新”就不知道。

**第 2 步**
- 先讲：`log` 告诉你有哪些提交，`show` 打开其中一次。
- 提示：① 把编号放到 `git show` 后面。 ② 减号开头是原来的，加号开头是改成的。 ③ 内容太长会进到翻页，空格往下，`q` 退出。
- 过关前问：原因写在哪里，改动写在哪里？
- 参考答案：原因在说明里，改动在下面的减号和加号里。

**第 3 步**
- 先讲：`git log` 后面可以跟文件名，只留下碰过它的提交。
- 提示：① 先试 `git log --oneline`，后面加点什么？ ② 文件名前面写两个减号，再空一格，Git 就不会把它当成别的。 ③ `git log --oneline -- notes.txt`。
- 过关前问：这个文件要是已经删掉了，还查得到吗？
- 参考答案：查得到，历史里还有，这时前面的两个减号不能省。

### 跳过小题的答案（只给 AI 看）

1. `git log --oneline`。
2. `git show 提交编号`。
3. `git log -- 文件名`。

### 常见错误（只给 AI 看）

- 在翻页界面里出不来，按 `q`。
- 编号抄错了，会看到 `unknown revision`，回去再复制一次。

### 讲清楚

1. 三个月后想知道“名额为什么从 10 变成 20”，你会怎么查？
2. 英文试一句：How do you find out why a line changed?

答案要点（只给 AI 看）：

1. 先用 `git log` 找到那次，再用 `git show` 看改动。说明写了原因，就不用猜。
2. I look for the commit with git log, then open it with git show and read the message and the change.
