---
name: 列表、字典、元组和集合
line: 去一趟超市，四种都用上了。
need: 用过 Python 的变量和 f 字符串，见过 JavaScript 的数组和对象
time: 约 35 分钟
out: 一份能查、能改、不重复的报名名单
where: python-practice
checked: 2026-12-30
---
## 讲解

去超市之前，你在手机上记了一串：鸡蛋，牛奶，纸巾。有先有后，可以加，可以划掉。到了店里，你要看的是另一种东西：货架上的价签，一样东西对一个价。

一串东西，和一样对一样。Python 里最常用的，就是这两种。

### 列表和字典

```python
shopping = ["鸡蛋", "牛奶"]
shopping.append("纸巾")
prices = {"鸡蛋": 12.8, "牛奶": 6.5}
print(shopping[0], len(shopping))
print(prices["牛奶"])
```

打印出来：

```text
鸡蛋 3
6.5
```

列表（list）就是数组，`push` 在这边叫 `append`。字典（dict）像 JavaScript 的对象，不过名字要加引号，拿的时候一律用方括号，没有 `prices.牛奶` 这种写法。

不确定有没有的，先问一声：`"纸巾" in prices`。或者用 `prices.get("纸巾")`，没有就给你 `None`。直接去拿没有的，它会停下来报 `KeyError`。

列表还能切一段出来：

```python
shopping = ["鸡蛋", "牛奶", "纸巾", "酱油"]
print(shopping[1:3])
print(shopping[:2], shopping[-1])
```

打印出来：

```text
['牛奶', '纸巾']
['鸡蛋', '牛奶'] 酱油
```

从 1 开始，到 3 为止，3 不算。和 `slice(1, 3)` 一个脾气。

### 定下来就不改的，用元组

牛奶在 7 号通道、第 2 层。这两个数是一起的，也不该有人往里再加一个。写成圆括号，叫元组（tuple）：

```python
milk_at = (7, 2)
aisle, shelf = milk_at
print(f"{aisle} 号通道，第 {shelf} 层")
```

打印出来：

```text
7 号通道，第 2 层
```

中间那行是拆开，一个名字接一个，就是 JavaScript 的解构，只是不用写方括号。元组改不了，写 `milk_at[0] = 8` 会报错。正因为改不了，它可以拿来当字典的名字，列表就不行。

### 只问有没有，用集合

家里有人对花生和虾过敏。你不关心谁先谁后，也不关心写了几遍，只想问：有没有。这是集合（set）：

```python
avoid = {"花生", "虾", "花生"}
snack = {"面粉", "糖", "花生"}
print(len(avoid))
print(avoid & snack)
```

打印出来：

```text
2
{'花生'}
```

重复的自己就没了。`&` 是两边都有的，`|` 是合在一起的，`-` 是这边有那边没有的。

小心一处：空的花括号 `{}` 是字典，不是集合。空的集合要写 `set()`。

### 两个人，一张清单

```python
mine = ["鸡蛋", "牛奶"]
yours = mine
yours.append("薯片")
print(mine)
```

打印出来：

```text
['鸡蛋', '牛奶', '薯片']
```

`yours = mine` 没有抄一份，只是给同一张清单又起了个名字。这一点和 JavaScript 完全一样，坑也一样。要各买各的，写 `yours = mine.copy()`。

四种怎么挑，不用背：有先后的用列表，按名字找的用字典，几样固定凑一起的用元组，只问有没有的用集合。

薯片最后还是买了。清单上写着的，总不好不买。

## 主题 · 列表、字典、元组和集合

### 开始前问

1. JavaScript 里，`const b = a` 以后改 `b`，`a` 会不会变？`a` 是数组呢？
2. 用的是 Mac 还是 Windows？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建 `signups.py`。已经有同名的，换个名字：

```python
english = ["小林", "阿梅", "小林", "王芳"]
coding = ["阿梅", "李雷"]
seats = {"英语": 10, "编程": 5}
backup = english

print("英语报了", len(english), "人")
print("英语还剩", seats["英语"] - len(english))
print("数学还剩", seats["数学"])
```

运行：Mac 用 `python3 signups.py`，Windows 用 `python signups.py`。

### 跳过小题

1. （第 1 步）字典里没有“数学”，方括号去拿会怎样？`.get` 呢？
2. （第 2 步）想知道两份名单里都有谁，用哪一种最省事？
3. （第 3 步）`backup = english` 是备份吗？

### 学完能做到

- 用列表和字典存、取、加、切一段。
- 用集合去掉重复，找出两边都有的。
- 说得出什么时候两个名字指着同一份东西，怎么真的抄一份。

### 不讲

嵌套得很深的抄写（`deepcopy`）、排序、`collections` 里那些、哪种快。

### 依据

[Python：数据结构](https://docs.python.org/zh-cn/3/tutorial/datastructures.html)、[Python：集合](https://docs.python.org/zh-cn/3/tutorial/datastructures.html#sets)、[Python：copy](https://docs.python.org/zh-cn/3/library/copy.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，读懂报错；没有的课，打印“数学：还没开” | 改之前是 `KeyError: '数学'`；改之后三行都有，程序走到最后 |
| 2 | 小林报了两次，用集合数出真正几个人；再打印两门都报了的人，和只报了英语的人 | 英语是 3 个人；两门都有的是阿梅；只有英语的是小林和王芳，谁先谁后不管 |
| 3 | 往 `english` 里加一个“赵敏”，看看 `backup`；让 `backup` 成为真的备份，再试一次。最后用元组记下教室 `(1, 204)`，拆成楼层和房号打印出来 | 改之前两份都有赵敏，改之后只有 `english` 有；打印出“1 楼 204” |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：JavaScript 的对象没有这一格，会给 `undefined`。先请他猜 Python 会给什么。
- 必讲：该有的用方括号，可能没有的用 `in` 先问，或者用 `.get`。
- 提示：① `if "数学" in seats:`。 ② 或者 `seats.get("数学")`，是 `None` 就是没有。
- 过关前问：全都改成 `.get("数学", 0)`，不就省事了？
- 参考答案：那就分不清“没开这门课”和“开了，满了”。0 是一个真的答案。

**第 2 步**
- 只说要求，不给写法。
- 提示：① `set(english)` 把列表变成集合。 ② 两边都有用 `&`，这边有那边没有用 `-`。
- 必讲：集合没有先后，每次打印的次序可能不同，这不是错。要固定次序，用 `sorted(…)`。
- 过关前问：名单要按报名的先后排候补，还能不能换成集合？
- 参考答案：不能。变成集合，先后就丢了。

**第 3 步**
- 先请他猜 `backup` 里有没有赵敏。
- 必讲：等号是给同一份东西再起一个名字。抄一份用 `english.copy()`，要在加人之前抄。
- 提示：① 元组拆开写成 `floor, room = (1, 204)`。 ② 名字的个数要对得上，多一个少一个都报错。
- 过关前问：把名单交给一个函数，函数在里面 `append`，外面的变不变？
- 参考答案：变。交进去的也是同一份。

### 跳过小题的答案（只给 AI 看）

1. 报 `KeyError`；`.get` 给 `None`。
2. 集合，用 `&`。
3. 不是。两个名字，同一份名单。

### 常见错误（只给 AI 看）

- 用 `{}` 当空集合，`.add` 的时候报 `'dict' object has no attribute 'add'`。
- `list.length`。这边是 `len(list)`。
- 一个元素的元组少写逗号：`(204)` 是数字，`(204,)` 才是元组。
- 拿列表当字典的名字，报错里有 `unhashable type: 'list'`。

### 讲清楚

1. 有人说：“我把名单存了备份，怎么一改全改了？”你怎么解释？
2. 英文试一句：When would you use a set instead of a list?

答案要点（只给 AI 看）：

1. `b = a` 只是多了一个名字，指着同一份名单。要真的抄一份，用 `.copy()`。
2. When order doesn't matter and I only ask "is it in there?". A set drops duplicates by itself, and it can tell me what two groups have in common.

### 下一个主题

条件、循环和推导式：把名单一个一个过一遍。
