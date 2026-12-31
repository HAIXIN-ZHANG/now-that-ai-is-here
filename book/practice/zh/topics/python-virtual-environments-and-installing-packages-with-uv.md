---
name: 虚拟环境和用 uv 装包
line: 给这个项目装了个包，隔壁那个项目坏了。
need: 会在终端里换文件夹，跑过一个 Python 文件
time: 约 35 分钟
out: 两个各带各的包、互不打扰的小项目
where: python-practice
checked: 2026-12-29
---
## 讲解

合租的厨房，只有一个调料架。你的酱油是淡的，室友嫌没味道，买了瓶浓的，顺手把你那瓶换掉。瓶子上写的都是“酱油”。第二天你照老样子做菜，一勺没多放，咸得说不出话。

菜谱没错，手也没抖，是架子上的东西换了。

Python 装包，要是大家都往一个地方装，早晚也是这样。一个包在一个架子上只能站一瓶。去年的脚本要旧版，今天的项目要新版，后装的把先装的挤走。你明明没碰去年的脚本，它自己坏了。

### 每个项目一个小厨房

写过 Node.js 的人可能想不到这一层。`npm install` 默认就把包放进当前项目的 `node_modules`，各家各户，生来就分开。Python 出生得早，没有这个习惯，得自己隔。隔出来的那一间，叫虚拟环境（virtual environment）。

名字听着玄，其实就是项目里的一个文件夹，习惯上叫 `.venv`。里面有一个 Python 的入口，还有只给这个项目用的包。从这个入口进去，找包就只翻这一间的架子。

在哪一间，Python 自己答得上来：

```python
import sys

print(sys.prefix != sys.base_prefix)
```

直接用电脑上的 Python 跑，打印出来：

```text
False
```

`sys.prefix` 是现在这一间在哪，`sys.base_prefix` 是原来那个 Python 在哪。两处一样，说明你站在公用厨房里。从虚拟环境里跑，两处不一样，就是 `True`。以后查“我明明装了，它却说没有”，先问这一句，比重装三遍快。

### uv 替你跑腿

隔间要建，包要装，版本要记，从前是三件事，用两三样工具。现在常用一个叫 uv 的，一起管了。它不是 Python 自带的，要另外装一次。

假设要做个小东西，把“1536000 字节”说成人话。有个包叫 `humanize`，专干这个。从头到尾是这几句：

```bash
uv init --bare file-size
cd file-size
uv add humanize
uv run size.py
```

第一句新建 `file-size` 文件夹，里面放一个 `pyproject.toml`，地位和 `package.json` 差不多。`--bare` 是说只要这一个，别的样板文件先别给。

第三句做的事最多：建好 `.venv`，把包放进去，在 `pyproject.toml` 里添一行，再写一份 `uv.lock`。

第四句的 `size.py` 是你自己写的文件。前面加上 `uv run`，意思是用这个项目自己的那一间来跑。你不用先走进去，也不用记着走出来。

### 购物单和小票

`pyproject.toml` 和 `uv.lock` 都在说装了什么，说的却不是一回事。

`pyproject.toml` 是购物单：我要 `humanize`，不低于某一版。`uv.lock` 是小票：那天到底买了哪一版，连它自己又带来了谁，一样一样写着。你只点了一样，小票上常常有好几样，因为包也要用别的包。

那 `.venv` 呢？它是照着小票摆出来的架子。整个删掉也不要紧，敲一句 `uv sync`，照小票再摆一遍，版本和原来的一样。

所以交进 Git 的是购物单和小票。`.venv` 不交，又大，换台电脑还用不了。uv 建它的时候，已经在里面放了一个 `.gitignore`，让 Git 看不见它。同事把项目拿回去，跑一句 `uv sync`，他那边的架子就摆好了。

### 老教程里的另一套走法

翻教程，多半会碰到这几句：

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install humanize
```

第一句隔出一间，第二句走进去，第三句装包。做的是同一件事，用的是 Python 自带的工具。Windows 上用 Git Bash 的话，第一句开头是 `python`，第二句是 `source .venv/Scripts/activate`，文件夹的名字不一样。

“走进去”只管眼前这个终端窗口。关掉，或者新开一个，又回到公用厨房了。很多人的“昨天还行”，就断在这一步。`uv run` 每次都自己找对门，省掉的正是它。

两套别在一个项目里混着来。用 `pip` 塞进去的包，购物单上没有，小票上也没有，你这儿跑得好好的，别人拿回去就缺一样。

### 装了，又好像没装

| 屏幕上看到 | 多半是 |
|---|---|
| `uv: command not found` | 刚装完 uv，终端还不知道。关掉重新打开。 |
| `ModuleNotFoundError`，可是明明装了 | 装在这一间，跑在那一间。看看是不是少写了 `uv run`。 |
| 终端里跑得通，VS Code 却在 `import` 底下画线 | 编辑器选的是另一个 Python。在命令面板里找 `Python: Select Interpreter`，挑带 `.venv` 的。 |
| `uv add` 说找不到这个包 | 名字可能拼错了。别照着猜，去 pypi.org 看准了再装，有人专门用相近的名字放坏东西。 |

### 往后每个项目，头两句都是它

写 FastAPI 的接口，开头就是建项目、`uv add`。调模型的官方包，也是这样装进来的。放到服务器上的时候，那台机器从没见过你的电脑，它手里只有购物单和小票，照样能摆出同一个架子。

至于那位室友，后来在架子上贴了条，写着“左边我的，右边你的”。也算是个虚拟环境。

## 主题 · 虚拟环境和用 uv 装包

### 开始前问

1. 用的是 Mac 还是 Windows？敲 `uv --version`，打出什么？
2. 用过 `npm install` 吗？装的包到哪儿去了？

### 起始代码

没有 uv 的，先装一次。这一步会装软件，由他自己敲，先告诉他这句在做什么：从 uv 的官网取安装程序来运行。也可以先打开[官方的安装页](https://docs.astral.sh/uv/getting-started/installation/)挑别的办法，公司的电脑先问能不能装。

- Mac：`curl -LsSf https://astral.sh/uv/install.sh | sh`；平时用 Homebrew 的，`brew install uv`。
- Windows：`winget install --id=astral-sh.uv -e`

装完关掉终端，重新打开，再敲 `uv --version`。

然后到平时放练习的地方，用这个文件夹。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

### 跳过小题

1. （第 2 步）`uv add` 做了哪几件事？
2. （第 3 步）两个项目要同一个包的不同版本，怎么办？
3. （第 4 步）`.venv`、`pyproject.toml`、`uv.lock`，哪些交进 Git？

### 学完能做到

- 用 uv 建一个项目，装一个包，跑起来。
- 说得出虚拟环境隔开了什么，怎么看自己在不在里面。
- 说得清 `pyproject.toml`、`uv.lock` 和 `.venv` 各管什么，哪些交进 Git。

### 不讲

把自己的代码发布成包、`requirements.txt` 怎么搬过来、只在开发时用的包、用 uv 换 Python 版本。

### 依据

[uv：安装](https://docs.astral.sh/uv/getting-started/installation/)、[uv：项目](https://docs.astral.sh/uv/guides/projects/)、[uv：只建 pyproject.toml](https://docs.astral.sh/uv/concepts/projects/init/#creating-a-minimal-project)、[uv：项目的结构](https://docs.astral.sh/uv/concepts/projects/layout/)、[Python：venv](https://docs.python.org/zh-cn/3/library/venv.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 在 `python-practice` 里敲 `uv init --bare uv-try`，进到 `uv-try`，看里面有什么 | 只有一个 `pyproject.toml`；找得到 `dependencies`，它现在是空的 |
| 2 | 新建 `show.py`（内容 AI 给），先 `uv run show.py`，再 `uv add rich`，再跑一次 | 先看到 `No module named 'rich'`，后看到绿色的字、一个版本号和一个以 `.venv` 结尾的路径；说得出 `dependencies` 里有几个包，`uv.lock` 里为什么更多 |
| 3 | 回到 `python-practice`，再建一个 `uv-old`，装 `"rich<15"`，把同一份 `show.py` 复制过去，两边各跑一次 | 两个版本号不一样，两个路径也不一样；`uv-try` 的版本没有被改掉 |
| 4 | 在 `uv-try` 里删掉 `.venv`，敲 `uv sync`，再跑 `show.py` | 版本号和删之前一样；说得出哪些交进 Git，为什么 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：`uv init` 新建一个项目，`--bare` 是只要最少的那一个文件。
- 必讲：`pyproject.toml` 写着项目叫什么、要哪个 Python、要哪些包，和 `package.json` 差不多。
- 提示：① 名字写在最后：`uv init --bare uv-try`。 ② 用 `cd uv-try` 进去，再 `ls`。 ③ 用编辑器打开那个文件，找 `dependencies`。
- 过关前问：现在有 `.venv` 吗？
- 参考答案：还没有。第一次 `uv run`、`uv add` 或 `uv sync` 的时候才建。用 `ls -a` 看得到点开头的。

**第 2 步**
- 给他这份 `show.py`，不用他写：

  ```python
  import sys
  from importlib.metadata import version

  import rich

  rich.print("[bold green]环境好了[/bold green]")
  print(version("rich"))
  print(sys.prefix)
  ```

- 先讲：`rich` 是让终端里的字有颜色的包。`version("rich")` 说装的是哪一版，`sys.prefix` 说用的是哪一间。
- 必讲：`uv add` 一次做四件事：没有 `.venv` 就建，把包放进去，写进 `pyproject.toml`，把准确的版本记进 `uv.lock`。
- 提示：① 第一次报错是应该的，读最后一行。 ② `uv add rich`，再跑一次。 ③ 在 `uv.lock` 里搜 `[[package]]`，数一数。
- `uv.lock` 里除了 `rich`，还有它要用的几个包，和这个项目自己。数目会随版本变，不用对数字。
- 过关前问：不写 `uv run`，直接 `python3 show.py`（Windows 是 `python show.py`），会怎样？先猜，再试。
- 参考答案：多半又是 `No module named 'rich'`，因为用的是电脑上的 Python，不是这一间的。要是以前在外面装过 `rich`，就跑得通，可是路径不带 `.venv`。

**第 3 步**
- 先讲：先用 `cd ..` 回到 `python-practice`，用 `pwd` 确认，再建第二个。
- 必讲：两个项目各有各的 `.venv`，所以同一个名字的包可以有两个版本，谁也不挤谁。
- `"rich<15"` 要带引号，不然 `<` 会被终端当成别的意思。写这份 prompt 时，最新的是 15.0.0。他那里要是连新的一边都不到 15，就看 `uv-try` 打出的是几，换成比它小的数。
- 提示：① `uv init --bare uv-old`，`cd uv-old`。 ② `uv add "rich<15"`。 ③ 在 `uv-old` 里复制：`cp ../uv-try/show.py .`。
- 过关前问：要是大家都装在电脑公用的 Python 里，这两个项目会怎样？
- 参考答案：只留得下一个版本，后装的把先装的换掉，其中一个项目可能就坏了。

**第 4 步**
- 先讲：先记下现在的版本号。要删的只有 `uv-try` 里的 `.venv`，那是照单子摆出来的，摆得回来。
- 删之前请他敲 `pwd`，看到结尾是 `uv-try` 才继续。命令是 `rm -r .venv`，讲清 `-r` 是连里面的一起删，删了不进废纸篓。
- 必讲：`pyproject.toml` 是要什么，`uv.lock` 是装的到底是哪一版，`.venv` 是装好的东西。前两个交，`.venv` 不交。
- 提示：① 删完用 `ls -a` 看一眼。 ② `uv sync` 照着 `uv.lock` 装。 ③ 再跑一次，和记下的比。
- 过关前问：同事只拿到 `pyproject.toml`，没拿到 `uv.lock`，会差在哪？
- 参考答案：装得上，可版本可能比你的新。你这儿没有的毛病，他那儿可能有。

### 跳过小题的答案（只给 AI 看）

1. 建虚拟环境（没有的话），装包，写进 `pyproject.toml`，把准确版本记进 `uv.lock`。
2. 各建各的项目，各有各的 `.venv`。
3. 交 `pyproject.toml` 和 `uv.lock`，不交 `.venv`。

### 常见错误（只给 AI 看）

- 把 `uv-old` 建在了 `uv-try` 里面。uv 会把它们当成一家，共用一个环境，版本就对不上。退出来，重新建在旁边。
- 把项目文件夹起成和包一样的名字，比如 `rich`。项目不能依赖和自己同名的包，`uv add` 会报错。换个名字。
- 在 uv 的项目里又敲 `pip install`。装没装进去先不说，单子上没有记，下次就丢了。用 `uv add`。
- Windows 上删 `.venv` 说正在使用：VS Code 或别的终端占着它，关掉再删。

### 讲清楚

1. 项目拿到新电脑上，没有 `.venv`，要做什么？为什么这样就够了？
2. 英文试一句：Why do we use a virtual environment for each project?

答案要点（只给 AI 看）：

1. 装好 uv，在项目里敲 `uv sync`。要哪些包、哪一版，`pyproject.toml` 和 `uv.lock` 都记着，照着装就是同一套。
2. So each project has its own packages and versions, and installing something for one project can't break another.

### 下一个主题

变量、字符串和缩进。
