---
name: 条件、循环和推导式
line: 一边挑一边扔，总会漏掉一颗。
need: 用过 Python 的列表和字典，写过 JavaScript 的 for 和 filter
time: 约 35 分钟
out: 几段会挑、会数、不漏人的循环
where: python-practice
checked: 2026-12-30
---
## 讲解

一盒草莓买回来，倒在盘子里，一颗一颗看过去。坏的扔掉，好的留下，特别大的那颗，先吃了。

循环干的就是这件事。每次拿起一颗，看一眼，决定怎么办。

### 拿起来的就是草莓

```python
grams = [22, 9, 31, 18]
for gram in grams:
    if gram >= 30:
        print(gram, "先吃")
    elif gram >= 15:
        print(gram, "留着")
    else:
        print(gram, "太小")
```

打印出来：

```text
22 留着
9 太小
31 先吃
18 留着
```

`for … in` 在 JavaScript 里拿到的是第几个，在 Python 里拿到的是那一颗本身，相当于那边的 `for … of`。`else if` 缩成了一个词，`elif`。条件不用括号，后面要冒号。

还能连着写：`15 <= gram < 30`，读起来和数学课上一样。

### 要知道是第几颗

不用自己备一个 `i`，再加一。`enumerate` 一次给你两样，几号和是谁：

```python
fruits = ["草莓", "蓝莓", "桑葚"]
for number, fruit in enumerate(fruits, start=1):
    print(number, fruit)
for week in range(1, 4):
    print("第", week, "周")
```

打印出来：

```text
1 草莓
2 蓝莓
3 桑葚
第 1 周
第 2 周
第 3 周
```

`range(1, 4)` 是 1、2、3，到 4 就停，4 不算。没有东西可以一颗颗拿，只想做几遍，就用它。

过一遍字典，用 `prices.items()`，每次也是两样：名字和值。

### 别一边走一边扔

```python
grams = [22, 9, 8, 31]
for gram in grams:
    if gram < 15:
        grams.remove(gram)
print(grams)
```

打印出来：

```text
[22, 8, 31]
```

8 克的那颗躲过去了。扔掉第二颗，后面的全往前挪一格，手却照样伸向第三格。刚好挪过来的那颗，谁也没看见。

它不报错，只是盘子里多了一颗坏的。办法是别在原来的盘子里扔，另拿一个盘子，把好的挑过去。

### 换一个盘子，一行写完

```python
grams = [22, 9, 8, 31]
good = [gram for gram in grams if gram >= 15]
labels = [f"{gram} 克" for gram in good]
print(good, labels)
```

打印出来：

```text
[22, 31] ['22 克', '31 克']
```

这种写法叫推导式。它是 `filter` 和 `map` 合在一起，三段分开读：要什么，从哪儿一个个拿，什么样的才要。

换成花括号，就能做字典和集合：`{name: len(name) for name in fruits}`。

写着写着，一行里塞了两个 `for`，三个条件，那就退回普通的循环。写的时候省两行，读的时候多花两分钟，不划算。

只想数一数，或者问一问有没有，也不必自己转圈：`sum(grams)` 加起来，`any(gram > 30 for gram in grams)` 问有没有一颗超过 30。

盘子最后洗得很干净。先吃掉的那颗，其实有点酸。

## 主题 · 条件、循环和推导式

### 开始前问

1. JavaScript 的 `for … in` 和 `for … of`，各拿到什么？
2. 用的是 Mac 还是 Windows？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建 `roster.py`。已经有同名的，换个名字：

```python
signups = [
    {"name": "小林", "course": "编程", "paid": True},
    {"name": "阿梅", "course": "英语", "paid": False},
    {"name": "李雷", "course": "英语", "paid": False},
    {"name": "王芳", "course": "编程", "paid": True},
]

for signup in signups:
    if not signup["paid"]:
        signups.remove(signup)

print("交了钱的：")
for signup in signups:
    print(signup["name"])
```

运行：Mac 用 `python3 roster.py`，Windows 用 `python roster.py`。

### 跳过小题

1. （第 1 步）一边循环一边从同一个列表里删，会怎样？
2. （第 2 步）`[x * 2 for x in nums if x > 0]`，先做哪一段？
3. （第 3 步）`range(1, 5)` 有几个数？

### 学完能做到

- 用 `for`、`if`、`elif` 把一份名单过一遍。
- 用推导式挑出一份新名单，不动原来的。
- 知道什么时候该退回普通的循环。

### 不讲

`while` 的细节、`match`、生成器、`itertools`。

### 依据

[Python：流程控制](https://docs.python.org/zh-cn/3/tutorial/controlflow.html)、[Python：列表推导式](https://docs.python.org/zh-cn/3/tutorial/datastructures.html#list-comprehensions)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜会打印谁，再运行，找出不该在的那个；改成不漏人 | 改之前有李雷；改之后只有小林和王芳，`signups` 里还是四个人 |
| 2 | 用推导式做两样：没交钱的人名的列表；每个人对应哪门课的字典 | 打印出 `['阿梅', '李雷']`，和一个有四个人的字典 |
| 3 | 按课分组，打印成“1. 编程：小林、王芳”“2. 英语：阿梅、李雷” | 两行一字不差，编号不是手写的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先写下猜的名字。猜错了更好。
- 必讲：删掉阿梅，李雷往前挪了一格，循环下一次看的是王芳。请他在纸上画四个格子，走一遍。
- 提示：① 不要动 `signups`。 ② 准备一个空的列表，交了钱的 `append` 进去。 ③ 或者直接用推导式。
- 过关前问：要是阿梅和李雷没有挨着，这个错还看得出来吗？
- 参考答案：看不出来，结果正好是对的。所以这种错常常过几个月才冒出来。

**第 2 步**
- 只说要求。没写过的，先给他看讲解里草莓的那一段。
- 提示：① 要什么，写在最前面。 ② `[signup["name"] for signup in … if …]`。 ③ 字典是 `{名字: 课 for …}`。
- 必讲：f 字符串或方括号里又有引号，看着乱，拆成两行也行。
- 过关前问：同一个人报了两门，这个字典里会有几条？
- 参考答案：一条，后来的盖掉前面的。字典里，一个名字只有一份。

**第 3 步**
- 不限写法，先让他自己试。
- 提示：① 先准备 `groups = {}`。 ② 每个人：`groups.setdefault(课, [])`，再往里 `append`。 ③ 打印用 `enumerate(groups.items(), start=1)`，人名用 `"、".join(names)` 连起来。
- `enumerate(….items())` 拿到的是编号和一对，写成 `for number, (course, names) in …`，中间那对括号不能少。
- 过关前问：这一步能不能硬写成一行推导式？该不该？
- 参考答案：能凑出来，但是读的人要想半天。分组这种一边走一边攒的，普通循环清楚得多。

### 跳过小题的答案（只给 AI 看）

1. 会漏掉紧挨着的下一个，不报错。
2. 先拿 `x`，再看 `x > 0`，最后算 `x * 2`。
3. 四个，5 不算。

### 常见错误（只给 AI 看）

- `for i in 5`：数字不能拿来循环，写 `range(5)`。
- 写成 `else if`。这边是 `elif`。
- 把 `print` 缩进到循环里，本来打印一次的，打印了四次。
- 推导式只为了打印，写成 `[print(x) for x in …]`。那就用普通的循环。

### 讲清楚

1. 同事的清理脚本，每次都要跑两三遍才删得干净。毛病多半在哪儿？
2. 英文试一句：What is a list comprehension?

答案要点（只给 AI 看）：

1. 一边循环一边从同一个列表里删，挨着的下一个被跳过了。改成把要留的挑到新列表里。
2. It builds a new list from an old one in one line: what I want, where each item comes from, and an optional condition. It's like map and filter together, and the original list stays the same.

### 下一个主题

函数、默认参数的坑：把做熟的几行，起个名字。
