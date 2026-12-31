---
name: .gitignore 和不能提交的东西
line: 有些东西，一次都不能放进去。
need: 自己提交过一次
time: 约 25 分钟
out: 一个挡得住密钥和依赖文件夹的 `.gitignore`
checked: 2026-12-24
---
## 讲解

房子要转租，朋友过来帮忙拍照。客厅拍得真亮堂，窗帘也拉得好看。

照片挂到网上，当天晚上就有人留言：“请问，无线网密码是不是也一起转？”

放大一看，冰箱门上贴着呢。

### 你说都拍上，它就都拍上

搭一间一样的房子。在 `practice` 里：

```text
$ mkdir flat && cd flat
$ pwd
/Users/lin/practice/flat
```

末尾是 `flat`，再往屋里放东西。名字被占了就换一个，先别往下敲。密码是编的，你也编一个，别拿自己家的来试：

```text
$ git init -q -b main
$ git config user.name "Flat"
$ git config user.email "flat@example.org"
$ echo "两室一厅，朝北" > listing.txt
$ echo "not-a-real-password" > wifi.txt
$ mkdir thumbs
$ touch thumbs/room.jpg thumbs/bath.jpg
$ git status -s
?? listing.txt
?? thumbs/
?? wifi.txt
```

`touch` 建的是空文件，这里假装它们是照片的缩略图，软件自动缩的，删了再缩一遍就有。

平常为了省事，很多人接下来会敲 `git add .`，那个点是“这儿所有的”。朋友就是这么拍的照。密码、缩略图，一样不落，全进去了。

### 递一张单子：这些别拍

先别 `add`。写一张单子，存成 `.gitignore`，最前面有一个点，一行一样：

```text
$ printf 'wifi.txt\nthumbs/\n' > .gitignore
$ git status -s
?? .gitignore
?? listing.txt
```

两样不见了，多了单子自己。它们还在屋里，`ls` 一看就有，只是 Git 路过的时候装作没看见。

想知道它对谁装没看见，加一个 `--ignored`：

```text
$ git status -s --ignored
?? .gitignore
?? listing.txt
!! thumbs/
!! wifi.txt
```

两个感叹号的，就是单子上挡住的。看过这一眼，再放心用那个点：

```text
$ git add .
$ git status -s
A  .gitignore
A  listing.txt
$ git commit -qm "挂出去"
```

连单子也一起交了。换个人来拍，也得照着这张单子，不然他一个点下去，密码又进了照片。

### 单子上可以怎么写

| 写法 | 挡住的 |
|---|---|
| `wifi.txt` | 哪一层文件夹里叫这个名字的，都挡。 |
| `/wifi.txt` | 只挡最外面这一层的。 |
| `thumbs/` | 叫这个名字的文件夹，连同里面所有的。 |
| `*.log` | 名字以 `.log` 收尾的。 |
| `!keep.log` | 前面挡了，这个放行。它要是躺在一个整个被挡的文件夹里，就放不出来。 |
| `# 冰箱上的` | 井号开头是写给人看的，不算数。 |

### 往上写之前，问它一句

该上单子的，大致是两种。

一种，陌生人看见了会坏事。密码，密钥，写代码的人常把它们放进一个叫 `.env` 的文件。这种一次都不能进去。交进去以后再删，前面那一版还在历史里，谁翻都有。

另一种，丢了也不心疼，照着原来的东西能再变出来一份，比如这里的缩略图。交上去不危险，就是又大又吵，每次都跟着变。以后你会天天见到一个叫 `node_modules` 的文件夹，它算哪一种，见了面自己判断。

还有一种人会碰到的：单子写了，那个文件照样冒出来。先看是不是存成了 `.gitignore.txt`，Windows 爱在后面悄悄添几个字。名字没错，那多半是它早就交过了。单子只管还没拍的，已经洗出来的照片，得另外想办法。

密码当天就换了。照片重拍了一回，冰箱上现在贴着一张披萨店的传单。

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
