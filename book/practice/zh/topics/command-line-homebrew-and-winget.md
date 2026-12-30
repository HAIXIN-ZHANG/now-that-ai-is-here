---
name: Homebrew 和 winget：装、更新、卸掉
line: 下载文件夹里躺着四个安装包。哪个装过，没有人记得。
need: 知道 PATH 是什么，会用 which
time: 约 30 分钟，下载另算
out: 一张单子，写着这台电脑上哪样东西归谁管
checked: 2026-12-30
---
## 讲解

小唐想给电脑腾点地方，打开“下载”，里面躺着 `setup.dmg`、`setup (1).dmg`、`setup (2).dmg`，还有一个名字长得读不完。哪个装过，装到哪儿去了，后来有没有出过新的，它们一句也不说。

手机上没有这种事。要什么，去商店里搜；有新的，在一个地方点；不要了，按住图标删掉。

敲命令用的那些小工具，也有人开了这样一家店。Mac 上最常见的叫 Homebrew，命令是 `brew`。

### 先看一眼，再往家里搬

小唐要装 `wget`，一个从网上取文件的工具。先不急着装，`brew info` 只看，什么也不动：

```text
$ brew info wget
==> wget: stable 1.25.0 (bottled), HEAD (Formula)
Internet file retriever
https://www.gnu.org/software/wget/
Not installed
…
==> Dependencies
Required (5): libidn2, libpsl, openssl@4, gettext, libunistring
```

中间省了几行。先看它是做什么的，官网是哪个，名字像的东西很多。再看装没装过。最后一行说，它不是一个人来的，还要带上五位。

看好了，才是 `brew install wget`。屏幕上会滚过去好些行，先下那五位，再下它自己。滚完别急着关，最后几行有时写着一段 Caveats，是店家临走时交代的话：还差哪一步，设置要写在哪里。

第一行末尾的 Formula，说的是这一类东西：多半没有窗口，敲名字用。另一类叫 cask，多半是有图标的 app，比如 VS Code，装的时候多写一段：`brew install --cask visual-studio-code`。

### 东西搬到哪儿去了

拿一样已经装好的看，`git`：

```text
$ which git
/opt/homebrew/bin/git
$ readlink /opt/homebrew/bin/git
../Cellar/git/2.56.1/bin/git
```

`readlink` 问的是，这个文件其实指着哪儿。原来 `bin` 里只放了一块路牌，真东西在 `Cellar` 里，按名字和版本各住一间。Cellar 是酒窖。brew 是酿酒，formula 是配方，cask 是酒桶，这家人起名字，从头到尾没有出过酒厂。

因为都记着，它才卸得掉：路牌拆下来，那一间搬空。你自己从网上拖回来的，它不知道，也管不着。前面那四个安装包，就是这样没人认的。

`/opt/homebrew` 是 Apple 芯片的 Mac 上的地方。你的住在哪儿，敲 `brew --prefix`，它自己会说。

### 更新的时候，看清楚是谁

`brew outdated` 列出哪些有了新的，也是只看。要更新一样，写上名字：`brew upgrade wget`。

后面什么都不写，意思就成了：有新的，全换。星期五下午五点，手边还有东西要交，先别敲这一句。就算写了名字，跟它互相要用的那几样，也可能一起换。

不要了，`brew uninstall wget`。当初跟着来的那五位，没有别人要用的，会一起请走。连以前剩下的、早就没有人要用的，也一起。想先看看有谁，加上 `--dry-run`，只列名字，不动手。你自己的设置文件，它不碰，隔了半年装回来，多半还是老样子。

### 已经有人管的，别再请一个

小唐的 Node.js 是 nvm 管的，项目要 24。有一天图省事，又敲了 `brew install node`。过了几天，项目跑不起来了：

```text
$ nvm use 24
Now using node v24.14.1 (npm v11.11.0)
$ node -v
v26.15.1
$ which -a node
/opt/homebrew/bin/node
/Users/tang/.nvm/versions/node/v24.14.1/bin/node
```

头一句说，已经换成 24 了。第二句说，我是 26。

谁也没撒谎。两个 Node.js 都在，nvm 换的是它自己那一间，可是在 PATH 那张单子上，Homebrew 的排在前面，敲 `node`，拿到的是前面那个。谁排在前面，多半要看 `~/.zshrc` 这类文件里，哪一家的设置写在后头。今天是 Homebrew 赢，哪天挪了一行，又换人了。

还有更不声不响的。小唐可能从来没敲过 `brew install node`，只是装了 `eslint`。`brew info eslint` 里写着，它要带一个 `node` 来。想知道是谁带来的，问 `brew uses --installed node`。

往后一更新，Homebrew 的那个 `node` 会跟着换到新的大版本。它不会来问你的项目答不答应。

所以装之前，先想这样东西归谁：

| 要装的 | 归谁管 |
|---|---|
| 敲名字用的小工具，跟哪个项目都没关系，比如 `wget` | Homebrew |
| 项目要认版本的：Node.js、Python | nvm、uv 这类专门换版本的 |
| 只有这个项目用的包，比如 `eslint` | 在项目里用 `npm install --save-dev` 装，版本记在项目里 |
| nvm 自己 | 照它自己的说明装。那上面写着，不支持用 Homebrew 装 |

### 换到 Windows

那边的店叫 winget，Windows 10 和 11 上多半已经有了。`winget show` 是看，`install` 是装，`upgrade` 后面什么都不写，只列出哪些有新的，这一点跟 brew 正好相反。装完要重开终端，新来的才找得到。

归谁管的那张表，一样用得上。

## 主题 · Homebrew 和 winget：装、更新、卸掉

### 开始前问

1. 用的是 Mac 还是 Windows？这台电脑是自己的，还是公司或学校管着的？
2. 敲过 `brew` 或 `winget` 吗？Node.js 当初是怎么装的？

公司或学校管着的电脑，装东西之前先问那边。不能装的，只做第 1、3、4 步里“看”的部分，第 2、5 步由 AI 讲一遍，不教对方绕过。

### 起始代码

这是单独的小练习。先 `cd` 到平时放练习的地方，请对方运行：

```bash
mkdir my-tools &&
cd my-tools &&
mkdir -p 2026/photos 2026/bills &&
touch 2026/photos/cat.jpg 2026/bills/water.txt tools.md &&
ls
```

几个空文件夹和空文件，等会儿给新装的工具看。`tools.md` 是要写的那张单子。

### 跳过小题

1. （第 2 步）装之前，用哪一句先看看它是什么？
2. （第 3 步）`brew upgrade` 后面什么都不写，会更新哪些？
3. （第 4 步）电脑上有两个同名的程序，敲名字拿到哪一个？用哪一句看？

### 学完能做到

- 用 Homebrew 或 winget 装一样小工具，查得出它在哪，也卸得掉。
- 更新之前，先看哪些会变。
- 说得出一样东西该归谁管，不让两家同时管 Node.js。

### 不讲

自己写配方、`Brewfile`、用 Homebrew 装数据库、把 Homebrew 整个卸掉。

### 依据

[Homebrew 安装](https://docs.brew.sh/Installation)、[Homebrew 常见问题](https://docs.brew.sh/FAQ)、[brew 的全部命令](https://docs.brew.sh/Manpage)、[nvm](https://github.com/nvm-sh/nvm)、[winget](https://learn.microsoft.com/en-us/windows/package-manager/winget/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看 Homebrew（Windows 看 winget）在不在，住在哪；没有就照官网装 | 打得出版本号，Mac 上还说得出 `brew --prefix` 是哪里 |
| 2 | 先看 `tree` 是什么，再装上，在 `my-tools` 里用一次 | 装之前说得出它做什么、带不带别的来；装完看到 `my-tools` 画成一棵树 |
| 3 | 找到 `tree` 真正放在哪；再看看有哪些能更新，只看不更新 | 贴得出那条带版本号的路；说得出如果现在全部更新，会动到几样 |
| 4 | 查 Node.js 现在归谁管，有没有两个；写好 `tools.md` | `tools.md` 里有 `tree`、Node.js、`prettier`，再加一样他自己常用的，各写着归谁管和为什么 |
| 5 | 把 `tree` 卸掉，再确认它走了 | `which tree` 找不到它，`brew list --versions tree` 也没有结果 |

Windows 上把 `tree` 换成 `jq`，做法写在每一步里。

### 每步怎么带（只给 AI 看）

**通用**
- 整个主题只装一样、只卸一样，就是这次装的那个。对方电脑上原来就有的东西，不更新，不卸，也不请他卸。
- 不带名字的 `brew upgrade`、`brew cleanup`，这里都不运行。看到很多能更新的，只记下来。
- `tree` 本来就装着的，换一个他没有的小工具来做第 2、3、5 步，先用 `brew info` 一起看过。
- Windows 的命令以官方页面为准，和这里不一样的，先告诉对方。

**第 1 步**
- 先讲：Homebrew 是一个替你装工具的工具。装过什么、放在哪、有没有新的，它都记着。
- 必讲：没装的，去 `brew.sh` 照官网那一条装，或用官网给的 `.pkg` 安装包（只给 Apple 芯片的 Mac）。从网上抄一条命令来运行之前，先看清是不是官网，请对方说一句它会做什么，再敲。
- 装完最后几行常会给两三条命令，用来把 Homebrew 加进 PATH。漏了这一步，就会说找不到 `brew`。
- 提示：① `brew --version`。 ② `brew --prefix`，Apple 芯片的 Mac 通常是 `/opt/homebrew`，Intel 的通常是 `/usr/local`。 ③ Windows 用 `winget --version`，没有的，照官方页面从 Microsoft Store 装“应用安装程序”（App Installer）。
- 老一点的 Mac：官网写着现在支持哪些系统和芯片，先对一下，不合的就不要硬装，改成看 AI 演示。
- 过关前问：你自己从网上下载、拖进“应用程序”的 app，Homebrew 知道吗？
- 参考答案：不知道，它只管经它手装的。

**第 2 步**
- 先讲：`brew info 名字` 只看不装。先看三样：做什么的，装没装过，要带几样别的来。
- 必讲：`tree` 把一个文件夹画成树。它不带别的来。看好了再 `brew install tree`。
- 提示：① `brew info tree`，第二行就是它做什么。 ② 装完，在 `my-tools` 里敲 `tree`。 ③ 说找不到命令，先开一个新终端。
- Windows：先 `winget show --id jqlang.jq -e`，再 `winget install --id jqlang.jq -e`。重开终端，敲 `echo '{"seats":3}' | jq .seats`，看到 `3` 就是好了。`jq` 从 JSON 里取东西，后面有一个主题专门用它。
- 过关前问：店里还有一个 `tre`，差一个字母，装错了会怎样？
- 参考答案：会装上另一样东西，它是处理文字的。名字像不算数，所以先看 `brew info` 那一句介绍。

**第 3 步**
- 先讲：`which` 说的是敲名字时拿到哪一个。Homebrew 在 `bin` 里放的是一块路牌，真的文件在 `Cellar` 里。
- 必讲：`brew outdated` 只列出来，不动手。`brew upgrade tree` 只管写了名字的，外加跟它互相要用的；后面什么都不写，就是全部。
- 提示：① `which tree`。 ② `readlink "$(which tree)"`，看它指着哪儿，路里有版本号。 ③ `brew outdated`，数一数有几行。
- Windows：`which jq` 看位置，`winget list --id jqlang.jq -e` 看版本，`winget upgrade` 后面什么都不写，只列出能更新的。
- 过关前问：项目明天要交，今天看到二十样能更新的，更不更新？
- 参考答案：不急着全更新。手边要用的先别动；真要更新，一次写一个名字，更新完试一下。安全问题要早点处理，也是写名字，单独更新那一个。

**第 4 步**
- 先讲：同一样东西请两家管，就会一家说换好了，另一家还站在前面。
- 必讲：`which -a node` 把单子上每一个都列出来，第一行就是现在用的。带 `.nvm` 的是 nvm 管的，带 `homebrew` 的是 Homebrew 管的；`/usr/local/bin/node` 可能是官网安装包装的，Intel 的 Mac 上也可能是 Homebrew 的，用 `brew list --versions node` 分清。
- 提示：① `which -a node`，看有几行。 ② `brew list --versions node`，没有结果就是 Homebrew 没装过；有的话，`brew uses --installed node` 看是谁带来的。 ③ 照这个样子写四行：`tree：归……，因为……`。
- 有两个的，只记下来，写清现在用的是哪一个。要不要去掉一个，等他想清楚哪些东西在用，另外找时间做，这里不动。
- Windows：Git Bash 里也用 `which -a node`，再看 `winget list node`。换版本的工具常见的是 fnm 和 nvm-windows。
- 过关前问：`prettier` 能用 Homebrew 装，为什么还是装在项目里？
- 参考答案：版本要跟着项目走，写进 `package.json` 和锁文件，别人拿到的才是同一个。用 Homebrew 装，还会多带一个 Node.js 来。

`tools.md` 的一种写法：

```text
tree：归 Homebrew，哪个文件夹都用得上，跟项目没关系
Node.js：归 nvm，不同的项目要不同的版本
prettier：归项目自己，版本写在 package.json 里，大家排出来的才一样
VS Code：官网下载的，它自己会提醒更新，不用再交给别家
```

Node.js 是官网安装包装的，也可以照实写，后面再写一句以后项目多了换成 nvm。

**第 5 步**
- 先讲：装的时候记着，卸的时候才卸得干净。
- 必讲：敲之前再看一遍名字，只卸这次装的。先敲 `brew uninstall --dry-run tree`，它列出打算卸哪些。只有 `tree`，再敲 `brew uninstall tree`。
- 还列了别的，那是他电脑上以前剩下的，这次不动：改敲 `HOMEBREW_NO_AUTOREMOVE=1 brew uninstall tree`，只卸 `tree`。
- 提示：① 卸完敲 `which tree`。 ② 再敲 `brew list --versions tree`，没有结果就对了。 ③ 用着顺手，想留下，就再装回来，也算过关。
- Windows：`winget uninstall --id jqlang.jq -e`。
- 过关前问：装 `jq` 的时候，会带一个叫 `oniguruma` 的来。把 `jq` 卸了，它呢？
- 参考答案：没有别的东西要用它，就一起卸了，这是默认的。想先看，加 `--dry-run`。这里只讲，不运行。

### 跳过小题的答案（只给 AI 看）

1. `brew info 名字`，Windows 是 `winget show 名字`。
2. 所有能更新的，用 `brew pin` 钉住的除外。
3. 拿到 PATH 里排在前面的那个。`which -a 名字` 把每一个都列出来，第一行就是。

### 常见错误（只给 AI 看）

- 装完 Homebrew 说 `command not found: brew`：少做了最后加进 PATH 的那一步，或者终端没有重开。
- 看到权限报错就加 `sudo`。先别加，把完整的报错贴出来，照 `brew doctor` 的提示和官网查。`brew doctor` 只检查，不会改东西。
- 把 `brew update` 和 `brew upgrade` 当成一回事。前一个只是取回最新的目录，后一个才换东西。
- 卸了一样，以为设置也没了。写在自己文件夹里的设置多半还在。
- Windows 上敲 `tree`，出来的是系统自带的另一个 `tree`，跟 Homebrew 的没关系。

### 讲清楚

1. 新同事说：“我只用 Homebrew 装了 `prettier`，怎么 Node.js 的版本也变了？”你请他敲哪两句，怎么跟他说？
2. 英文试一句：Would you install Node.js with Homebrew?

答案要点（只给 AI 看）：

1. `which -a node`，看有几个，第一行是谁的；`brew uses --installed node`，看是谁带来的。`prettier` 要用 Node.js，所以带来了一个，正好排在了前面。这样的包装在项目里就好。
2. Not for project work. Homebrew keeps one version and moves it forward when I upgrade. I use nvm, so each project gets the version it asks for.

### 下一个主题

环境变量是什么。
