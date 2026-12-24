---
name: .gitignore 和不能提交的东西
line: 有些东西，一次都不能放进去。
need: 自己提交过一次
time: 约 25 分钟
out: 一个挡得住密钥和依赖文件夹的 `.gitignore`
checked: 2026-12-24
---
## 主题 · .gitignore 和不能提交的东西

### 开始前问

1. 听说过 `.env` 或者 `node_modules` 吗？
2. 你觉得哪些文件不该给别人看？

### 起始代码

对方没有可用的练习仓库，就请他在一个新的地方运行这段：

```bash
mkdir git-ignore &&
cd git-ignore &&
git init -b main &&
git config user.name "练习" &&
git config user.email "practice@example.com" &&
echo "课程报名" > README.md &&
git add README.md &&
git commit -m "开始项目"
```

### 跳过小题

1. （第 1 步）`.env` 通常放什么？为什么要挡住它？
2. （第 2 步）`node_modules` 为什么不提交？
3. （第 2 步）怎么确认一个文件真的被挡住了？

### 学完能做到

- 第一次提交前就写好 `.gitignore`。
- 分得清哪些该提交，哪些不该。

### 不讲

已经提交过的文件怎么办（下一个主题）、全局忽略、复杂的匹配写法。

### 依据

[gitignore](https://git-scm.com/docs/gitignore)、[GitHub：忽略文件](https://docs.github.com/zh/get-started/git-basics/ignoring-files)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建 `.env`，写 `SECRET=fake`，再写 `.gitignore` 把它挡住 | `git status` 里只看到 `.gitignore`，看不到 `.env` |
| 2 | 新建 `node_modules` 文件夹，放一个文件，再挡住整个文件夹 | `git status` 看不到它，`git check-ignore -v` 说得出是哪一行挡住的 |
| 3 | 给六样东西分类：`.env`、`package-lock.json`、`node_modules/`、`README.md`、`.env.example`、`dist/` | 每样都说得出交不交，为什么 |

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
- 先讲：这一步不敲命令，只做判断。`dist/` 是打包生成出来的文件夹。
- 必讲：`.env.example` 只写要准备哪些名字，不写真的值，可以提交。
- 提示：① 它里面有秘密吗？ ② 丢了能重新装、重新生成吗？ ③ 别人缺了它，还跑得起来吗？
- 过关前问：别人拿到项目，怎么知道要准备哪些密钥？
- 参考答案：看 `.env.example` 里写了哪些名字，再填自己的。

### 跳过小题的答案（只给 AI 看）

1. 密码和密钥。能看到仓库的人，就能拿去用。
2. 很大，别人用 `package.json` 和锁文件就能装出来。
3. `git status` 看不到它，或用 `git check-ignore -v 文件名`。

### 常见错误（只给 AI 看）

- Windows 存成了 `.gitignore.txt`。
- 写成了 `env`，少了前面的点。

### 讲清楚

1. 哪三类东西不该提交？
2. 英文试一句：Why don’t you commit the .env file?

答案要点（只给 AI 看）：

1. 秘密、能重新装或生成的、只属于自己电脑的。
2. It holds secrets, and anyone who can read the repository could use them.
