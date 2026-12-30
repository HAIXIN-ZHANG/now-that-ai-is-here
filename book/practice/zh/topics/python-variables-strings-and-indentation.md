---
name: 变量、字符串和缩进
line: 少按了两下空格，意思就变了。
need: 跑过一个 Python 文件，写过一点 JavaScript
time: 约 30 分钟
out: 一段会算人数、会拼句子的小程序
where: python-practice
checked: 2026-12-30
---
## 讲解

奶茶店的杯子上贴着小条：小陈，少冰，三分糖。小条不是奶茶。撕下来，贴到另一杯上，那一杯就成了小陈的。

Python 里的变量，就是这张小条。

### 直接贴

```python
name = "小陈"
cups = 2
cups = cups + 1
print(name, cups)
```

打印出来：

```text
小陈 3
```

没有 `let`，也没有 `const`。第一次写 `cups = 2`，这个名字就有了；再写一次，小条换个地方贴。

不想让人改的，习惯上用大写：`MAX_CUPS = 20`。这只是打个招呼，真去改，它也不拦。名字里有两个词，用下划线连：`cup_size`，不写 `cupSize`。

### 字和数字，不会自己凑到一起

`"还差 " + 3`，JavaScript 会替你拼好。Python 不肯，它停下来报 `TypeError`：一边是字，一边是数，你到底想做什么？

要拼句子，在引号前面写一个 `f`，花括号里放变量。这就是 Python 的模板字符串，没有反引号，也没有美元符号：

```python
name = "小陈"
price = 13.5
print(f"{name}，两杯一共 {price * 2} 元")
print(f"{name}，两杯一共 {price * 2:.2f} 元")
```

打印出来：

```text
小陈，两杯一共 27.0 元
小陈，两杯一共 27.00 元
```

冒号后面是怎么显示，`.2f` 是留两位小数。

反过来，外面来的往往都是字。问别人要几杯，`input()` 交给你的是 `"2"`，不是 `2`。拿去乘 3，得到 `222`。先用 `int("2")` 换成数，再算。

### 字符串改不了，只能换一张

```python
order = "  少冰  "
order.strip()
print(f"[{order}]")
order = order.strip()
print(f"[{order}]")
```

打印出来：

```text
[  少冰  ]
[少冰]
```

`strip` 去掉两头的空格。可它不改原来那张，是抄一张新的给你。没人接，新的就扔了。

常用的几个长得和 JavaScript 有点像，又不全一样：`len(order)` 是几个字，`order.replace("少", "去")` 换字，`"冰" in order` 问有没有，`order.split("，")` 按逗号切开。

### 缩进是真的

JavaScript 用花括号圈出一段，缩进是给人看的。Python 把花括号省了，缩进就是那一段本身。

```python
cups = 1
if cups >= 2:
    print("第二杯半价")
    print("送一根吸管")
print("请到旁边等")
```

打印出来：

```text
请到旁边等
```

冒号开头，往里缩四格的，都归 `if` 管。回到最左边，就不归了。

现在把“送一根吸管”那行，往左挪四格。没有报错，每个人都有吸管了。

少缩一次，不是难看，是意思变了。粘贴别人的代码，头一件事是看看它们站得齐不齐。用 VS Code 的话，按一次 Tab 就是四个空格，别混着来。

小陈那天拿错了一杯。小条贴得很牢，只是贴的时候，手里拿的是别人的。

## 主题 · 变量、字符串和缩进

### 开始前问

1. JavaScript 里，`"3" * 2` 是几？`"3" + 2` 呢？
2. 用的是 Mac 还是 Windows？跑过 `.py` 文件没有？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建 `notice.py`。已经有同名的，换个名字：

```python
course = " 编程 "
price = "120"
people = 2
left = 1

print("课程：" + course)
print("一共：", price * people)
if left < people:
    print("位子不够")
    print("先记在候补名单上")
print("我们会再联系你")
```

运行：Mac 用 `python3 notice.py`，Windows 用 `python notice.py`。

### 跳过小题

1. （第 1 步）`"120" * 2` 在 Python 里是什么？
2. （第 2 步）写了一行 `course.strip()`，`course` 变了吗？
3. （第 3 步）`if` 管到哪一行为止，看什么？

### 学完能做到

- 分得清数字和看着像数字的字，会用 `int` 换。
- 用 f 字符串拼一句话，留两位小数。
- 用缩进说清楚哪几行归 `if` 管。

### 不讲

正则、多行的长文字、编码、`match`。

### 依据

[Python：非正式介绍](https://docs.python.org/zh-cn/3/tutorial/introduction.html)、[Python：f 字符串](https://docs.python.org/zh-cn/3/tutorial/inputoutput.html#formatted-string-literals)、[PEP 8：缩进和起名字](https://peps.python.org/pep-0008/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜“一共”那行打印什么，再运行；把钱算对 | 改之前是 `120120`，改之后是 `240` |
| 2 | 去掉课程两头的空格，把前两行合成一句：`编程，2 个人，一共 240.00 元` | 一个字不差，用的是 f 字符串 |
| 3 | 把 `left` 改成 5，看打印什么；再故意把“先记在候补名单上”往左挪四格，跑一次，说说变了什么，改回来 | 位子够的时候，只有“我们会再联系你”；说得出挪了以后，谁会被错记到候补上 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先写下猜的，再运行。
- 必讲：引号里的 120 是三个字，不是数。字乘以 2，是重复两遍。JavaScript 会悄悄换成数，Python 不会。
- 提示：① 哪一个该是数？ ② `int(price)`。
- 过关前问：价钱是从网页上填来的，有人填了“一百二”，`int` 会怎样？
- 参考答案：报 `ValueError`，停在那一行。怎么接住它，“异常和 with”那个主题讲。

**第 2 步**
- 必讲：`strip()` 交回一张新的，要接住：`course = course.strip()`。
- 提示：① 引号前面写 `f`。 ② 花括号里可以直接算。 ③ `:.2f` 写在花括号里、算式的后面。
- 忘了写 `f`，打印出来就是花括号本身，不报错。
- 过关前问：f 字符串和 JavaScript 的 `` `${x}` ``，写法差在哪几处？
- 参考答案：前面有 `f`，用普通引号，花括号前没有美元符号。

**第 3 步**
- 先请他猜，再改。
- 必讲：冒号开头，缩进圈范围。挪一行，它就从“位子不够才做”变成“每次都做”，不会报错。
- 提示：① 归 `if` 管的，左边对齐。 ② 要是报 `IndentationError`，看是不是有的用了 Tab，有的用了空格。
- 过关前问：为什么这种错比报错更麻烦？
- 参考答案：程序照跑，每个人都进了候补，要等有人来问才知道。

### 跳过小题的答案（只给 AI 看）

1. `"120120"`。
2. 没变。它交回一张新的，没人接就没了。
3. 看缩进。回到和 `if` 一样靠左的那一行，就不归它了。

### 常见错误（只给 AI 看）

- `if` 后面忘了冒号，报 `expected ':'`。
- 用 `&&`、`||`、`!`。这边写 `and`、`or`、`not`。
- `cups++` 是 `SyntaxError`，写 `cups += 1`。
- 整数除法 `/` 出来带小数点，`8 / 2` 是 `4.0`。

### 讲清楚

1. 同事把一段 Python 粘过来，跑起来没报错，结果不对。你先看什么？
2. 英文试一句：Why does indentation matter in Python?

答案要点（只给 AI 看）：

1. 看缩进。粘贴的时候可能有一行往左挪了，归不归 `if` 或循环管，全看它站在哪儿。
2. Python has no braces, so indentation is what groups lines into a block. If I move one line to the left, it still runs, but it no longer belongs to the if.

### 下一个主题

列表、字典、元组和集合：一个名字，管一堆东西。
