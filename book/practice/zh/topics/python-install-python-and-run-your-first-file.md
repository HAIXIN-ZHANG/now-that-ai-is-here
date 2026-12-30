---
name: 装 Python，跑第一个文件
line: 新锅买回来，先烧一壶水。
need: 会打开终端，会用 VS Code 新建文件
time: 约 25 分钟
out: 一个跑得起来的 Python，和一条看懂了的报错
where: python-practice
checked: 2026-12-30
---
## 讲解

买回来一口新锅，没有人第一顿就炖佛跳墙。先烧一壶水，看它漏不漏，灶台着不着，手柄烫不烫。

学一门语言也是。第一个文件写什么都行，要紧的是知道：我写的，它真的跑了。

### 一个读文件的程序

会 JavaScript 的话，你已经见过这件事。`node hello.js`，是请 Node 来读这个文件，从第一行读到最后一行。Python 也是，换个人来读：

```python
kettle = "水壶"
print("先烧一", kettle)
print("水开了")
```

存成 `water.py`，在终端里敲 `python3 water.py`，打印出来：

```text
先烧一 水壶
水开了
```

`print` 就是 `console.log`。逗号隔开的几样，中间会自己空一格。变量前面没有 `const` 和 `let`，行尾没有分号。

### 你的电脑里可能已经有一个

在 Mac 上敲 `python3`，十有八九有反应。那是苹果给自己的开发工具留的，通常旧一些，也不全。别删它，也别往里装东西，到[官网](https://www.python.org/downloads/)另装一个自己用的。

名字也有点乱。Mac 上敲 `python3`，Windows 上敲 `python`。照着网上的教程敲，说 `command not found`，先试试另一个名字。

版本认前两个数。`3.15.2` 看 `3.15` 就行，后面那个小数字是修补。眼下 3.11 以上都还有人维护，新装就装最新的。

### 掉进三个尖括号

只敲 `python3`，后面忘了写文件名，眼前会变成这样：

```text
>>>
```

这是另一种用法，你说一句，它答一句，像在浏览器的 Console 里。拿来试一小句很方便。

麻烦在于，新手常常没发现自己进来了，继续在里面敲 `python3 water.py`，它回一个 `SyntaxError`。命令没错，说错了地方。那是对终端说的话，不是对 Python 说的。敲 `quit()` 出来，再敲一遍。

### 报错从最后一行读起

把 `kettle` 少打一个字母：

```python
kettle = "水壶"
print("先烧一", ketle)
```

它的最后一行是：

```text
NameError: name 'ketle' is not defined. Did you mean: 'kettle'?
```

前半句是哪一类错，后半句是怎么了，这次连猜都替你猜好了。往上一点，还写着哪个文件、第几行。

一大段红字里，先看最后一行，再找自己的文件名。其他的，多半是别人的文件。

第一壶水通常不拿来喝。倒掉，擦干，锅就是你的了。

## 主题 · 装 Python，跑第一个文件

### 开始前问

1. 用的是 Mac 还是 Windows？电脑是自己的还是公司的？
2. 写过 JavaScript 吗？在终端里跑过 `node 文件名` 没有？

### 起始代码

先不装，看看有没有。Mac 敲 `python3 --version`，Windows 敲 `python --version`。写着 3.11 以上的，跳过安装。没有，或者太旧，由他自己从官网装，公司的电脑先问能不能装：

- Mac：打开[官网的下载页](https://www.python.org/downloads/)，下最新的稳定版，双击装好。
- Windows：同一个页面，下 Python install manager，或者从 Microsoft Store 装，两个是一样的。装好后敲 `py install 3.15`。

装完关掉终端，重新打开，再看一次版本。

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建 `hello.py`：

```python
seats = 8
print("周六上午的编程，还有", seats, "个位子")
```

运行：Mac 用 `python3 hello.py`，Windows 用 `python hello.py`。后面都一样，照自己的电脑换。

### 跳过小题

1. （第 2 步）眼前是 `>>>` 的时候，敲 `python3 hello.py` 会怎样？
2. （第 3 步）一大段报错，先看哪一行？

### 学完能做到

- 装好 Python，说得出自己用的是哪一版。
- 写一个文件，跑起来，改一改，再跑。
- 从报错里找到是哪一行、哪一类错。

### 不讲

装第三方的包、虚拟环境（下一个主题讲）、VS Code 里的运行按钮和断点。

### 依据

[Python：在 Windows 上用](https://docs.python.org/zh-cn/3/using/windows.html)、[Python：在 Mac 上用](https://docs.python.org/zh-cn/3/using/mac.html)、[Python：解释器](https://docs.python.org/zh-cn/3/tutorial/interpreter.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 看版本，跑 `hello.py`；把 8 改成 3，再加一行，打印自己想上的课 | 版本是 3.11 以上；改完再跑，两行都变成新的 |
| 2 | 只敲 `python3`（Windows 是 `python`），进到 `>>>`，算 `12 * 8`，再出来 | 认得出自己在终端还是在 `>>>`；出来以后，`hello.py` 还跑得动 |
| 3 | 故意弄坏三次：名字少一个字母，少一个引号，少一个括号。每次先读最后一行，再改好 | 三次都说得出是第几行、哪一类；名字错是 `NameError`，另外两次是 `SyntaxError` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他猜 `print` 里几样东西中间会不会有空格。
- 必讲：存盘才算数。终端要站在 `python-practice` 里。
- 说 `can't open file`、`No such file or directory`，是终端不在这个文件夹，或者文件名打错了。用 `ls` 看一眼。
- 过关前问：`node hello.js` 和 `python3 hello.py`，哪里一样？
- 参考答案：都是请一个程序来读文件，从上往下一行一行做。

**第 2 步**
- 必讲：终端听的是命令，`>>>` 听的是 Python。同一句话，说错了地方就不懂。
- 提示：① 在 `>>>` 里不写 `print`，它也会把结果给你看。 ② 出来敲 `quit()`。
- 过关前问：在 `>>>` 里写的东西，关掉以后还在吗？
- 参考答案：不在。要留着的，写进文件。

**第 3 步**
- 一次只弄坏一处，读懂了，改好，跑通，再来下一处。
- 必讲：`SyntaxError` 是整个文件读不通，一行也不会跑；`NameError` 是跑到那一行才发现，前面的已经跑过了。
- 提示：① 最后一行，冒号前面是哪一类。 ② 往上找 `line` 后面的数字。 ③ 少了括号的，它说 `was never closed`，指着没关上的那一个。
- 过关前问：把第二行的名字打错，第一行跑了没有？
- 参考答案：跑了。少了引号的那次才是一行都没跑。

### 跳过小题的答案（只给 AI 看）

1. `SyntaxError`。那是终端的命令，先用 `quit()` 出来。
2. 最后一行，再往上找自己的文件和行号。

### 常见错误（只给 AI 看）

- Mac 上敲 `python` 说没有：用 `python3`。
- 装完了还是旧版本：终端没有重新打开。
- 用了中文的引号或括号，报 `invalid character`。换成英文的。
- 文件存成了 `hello.py.txt`。在 VS Code 里看全名。

### 讲清楚

1. 朋友说：“我装了 Python，敲文件名它报 SyntaxError。”你先请他看什么？
2. 英文试一句：How do you read a Python error message?

答案要点（只给 AI 看）：

1. 看眼前是不是 `>>>`。是，就先 `quit()` 出来，在终端里敲。不是，再读最后一行。
2. I start at the last line, which says what kind of error it is. Then I look up for my own file name and the line number.

### 下一个主题

虚拟环境和用 uv 装包。想先多写几行的，去做“变量、字符串和缩进”，回头再来。
