---
name: 会 JavaScript 的人，最容易写错什么
line: 没报错，也没做对，因为你写的是另一门语言。
need: 会 JavaScript；Python 的列表、字典和函数各写过一点
time: 约 40 分钟
out: 三段改对的 Python，和一个自己翻译过来的函数
where: python-practice
checked: 2026-12-29
---
## 讲解

开惯了右边方向盘的车，到了左边方向盘的国家，头一个路口就会露馅。想打转向灯，手往老地方一拨，大晴天，雨刷刷刷地动起来了。

不是不会开车。会，而且会到手比脑子快。

会 JavaScript 的人写 Python，也是这个路口。两门语言长得像，`if`、列表、函数都在，抄过来改改就能跑。跑错的地方分两种：一种当场报错，算是有人按喇叭；另一种一声不吭，只有雨刷在动。这里先看不吭声的。

### 空的，在 Python 里不算数

租车行收车，每辆车记一张单子，伤痕写在一个列表里。这辆车完好，列表是空的：

```python
damage = []
if damage:
    print("车上有伤")
else:
    print("没有伤")
```

打印出来：

```text
没有伤
```

同样的 `if (damage)`，JavaScript 会走上面那条，因为空数组也是真的。Python 的规矩是：空列表、空字典、空文字、`0` 和 `None`，放进 `if` 里全算假。

这规矩很顺手，直到你分不清“没有”和“零”：

```python
for fuel in [40, 0, None]:
    print(fuel, "没填" if not fuel else "填了")
```

打印出来：

```text
40 填了
0 没填
None 没填
```

中间那辆，人家填了，填的是 0，油箱见底。单子上却成了没填。要问“到底有没有这个值”，就直说：`if fuel is None`。`None` 大致就是 `null` 和 `undefined` 合成的一个。

顺便认一认这段里的 `A if 条件 else B`，它就是 `条件 ? A : B`，只是把条件夹在了中间。

### 没有这一格，它不给你 undefined

读一个不存在的属性，JavaScript 递给你一个 `undefined`，你拿着它继续走，走到很远的地方才摔一跤。Python 当场就停。

一辆车写成 `car = {"plate": "XK-204"}`，去问 `car["color"]`，得到的是 `KeyError: 'color'`。写成 `car.color` 也不行，字典里的东西要用方括号拿，不能用点。

确实可能没有的，用 `car.get("color")`，没有就给 `None`；`car.get("color", "没登记")`，没有就给后面那一句。该有的就老老实实用方括号，让它停。单子上缺了车牌，这种事越早知道越好。

列表也一样，超出去就是 `IndexError`。有一个例外，方向盘又换了边：

```python
stops = ["机场", "酒店", "海边"]
print(stops[-1])
```

打印出来：

```text
海边
```

负数是从后面数，`-1` 是最后一个。JavaScript 里这么写是 `undefined`。所以位置要是算错了，算成 -1，Python 不会报错，它会客客气气地把最后一个给你。

### 一样，是哪种一样

两张备件单，内容一模一样，写在两张纸上：

```python
mine = ["备胎", "千斤顶"]
yours = ["备胎", "千斤顶"]
print(mine == yours)
print(mine is yours)
```

打印出来：

```text
True
False
```

Python 的 `==` 比里面的东西，`is` 才问是不是同一张纸。JavaScript 对着两个数组用 `===`，问的是后一种。Python 里没有 `===`，看见 `is` 觉得它更严格，就拿来当替身，这是最常见的一次拨错。平时一律用 `==`，`is` 留给 `None`。

### 有些活，干完不交东西

把几趟里程从小到大排好：

```python
trips = [900, 15000, 82]
result = trips.sort()
print(result)
print(trips)
```

打印出来：

```text
None
[82, 900, 15000]
```

活干了，`trips` 自己排好了，可是 `sort()` 什么也没交回来。JavaScript 的 `sort` 会把数组再递给你，于是大家习惯写 `x = x.sort()`。在 Python 里，这一句会把整个列表换成 `None`。想要一份新的，用 `sorted(trips)`，它交回排好的，原来的不动。

倒也有一样好处。JavaScript 默认把数字当文字排，15000 会站到 82 前面。Python 按大小排，不用另外写怎么比。

除法也有个小动静：

```python
print(9 / 2, 8 / 2, 9 // 2)
```

打印出来：

```text
4.5 4.0 4
```

`/` 出来的总带小数点，除得尽也带。要整数，用两道斜杠，它往小里取。

### 当场按喇叭的那些

| 手上的习惯 | 它会说 | 换成 |
|---|---|---|
| `"还剩 " + 3` | `TypeError`，文字和数字不相加 | `f"还剩 {3}"` |
| `trips.length` | `AttributeError` | `len(trips)` |
| `true`、`null` | `NameError` | `True`、`None` |
| `a && b`、`!a` | `SyntaxError` | `a and b`、`not a` |
| 忘了冒号，缩进没对齐 | `SyntaxError` 或 `IndentationError` | 冒号代替左大括号，缩进代替右大括号 |

起名字的习惯也不同：`seatsLeft` 在这边写成 `seats_left`。写错不会报错，只是一看就知道是外地车。

### AI 也会拨错

请 AI 把一段 JavaScript 换成 Python，它多半换得又快又像样。喇叭那一类，它几乎不会犯，犯了你也马上看得见。要留神的是另一类：原来的 `if (list)`，它照样写成 `if list:`，读着一点毛病没有。

所以换过来的代码，专门拿空的、零的、缺的各试一次。这三样都对了，雨刷才算停下来。

## 主题 · 会 JavaScript 的人，最容易写错什么

### 开始前问

1. JavaScript 里，`if ([])` 走哪一条？`[1] === [1]` 是真是假？
2. 用的是 Mac 还是 Windows？敲 `python3 --version`（Windows 敲 `python --version`），打出什么？要 3.11 以上，太旧或没有，从官网装最新的稳定版。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建三个文件。已经有同名的，换个名字。

`empty.py`：

```python
classes = [
    {"name": "英语", "seats": 8, "signed": ["小林", "阿明"]},
    {"name": "数学", "seats": 2, "signed": ["王芳", "李雷"]},
    {"name": "编程", "seats": 5, "signed": []},
    {"name": "物理", "seats": 3, "signed": None},
]

for item in classes:
    if item["signed"]:
        print(item["name"], "已报", len(item["signed"]), "人")
    else:
        print(item["name"], "名单还没开")
```

`missing.py`：

```python
coding = {"name": "编程", "seats": 5, "signed": []}

print("老师：", coding["teacher"])
print("最后报名的：", coding["signed"][-1])
```

`silent.py`：

```python
today = ["英语", "数学"]
picked = ["英语", "数学"]
seats = [10, 9, 100]

print("选的就是今天这两门：", picked is today)
print("从小到大：", seats.sort())
print("8 个人分两组，每组：", 8 / 2)
```

运行：Mac 用 `python3 empty.py`，Windows 用 `python empty.py`。

### 跳过小题

1. （第 1 步）`[]`、`0`、`None` 放进 `if`，各算真还是假？
2. （第 2 步）字典里没有这一项，用方括号拿会怎样？用 `.get` 呢？
3. （第 3 步）`names = names.sort()` 之后，`names` 是什么？

### 学完能做到

- 看得出哪些从 JavaScript 搬来的写法，在 Python 里不报错却是错的。
- 分得清“空的”“零”和“没有”，会挑 `if x`、`is None` 和 `.get`。
- 把一个 JavaScript 函数写成地道的 Python。

### 不讲

默认参数的坑（“函数、默认参数的坑”讲）、类、`async`、装包。

### 依据

[Python：真值检测](https://docs.python.org/zh-cn/3/builtins/stdtypes.html#truth-value-testing)、[Python：内置类型](https://docs.python.org/zh-cn/3/builtins/stdtypes.html)、[Python：排序指南](https://docs.python.org/zh-cn/3/howto/sorting.html)、[Python：is 和 ==](https://docs.python.org/zh-cn/3/reference/expressions.html#is-not)、[PEP 8：起名字](https://peps.python.org/pep-0008/#naming-conventions)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜 `empty.py` 四行各打印什么，再运行；改到“编程”那门说已报 0 人 | 四行依次是：英语 2 人，数学 2 人，编程 0 人，物理名单还没开 |
| 2 | 运行 `missing.py`，读报错的最后一行；改到没有老师就说“待定”，没人报名就说“还没有人” | 见过 `KeyError` 和 `IndexError`；最后两行是 `老师： 待定` 和 `最后报名的： 还没有人` |
| 3 | 先猜 `silent.py` 三行，再运行，再改对 | 三行依次是 `True`、`[9, 10, 100]` 和 `4`；说得出每一处在 JavaScript 里原本是怎么想的 |
| 4 | 把 AI 给的一个 JavaScript 函数，写成 `summary.py` | 三门课各打印一句，和 AI 手里的答案一样；没有 `+` 拼的文字，名字是 `snake_case` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先写下四行的猜测，再运行。
- 必讲：Python 里空列表、空字典、空文字、`0`、`None` 都算假。JavaScript 的空数组是真的，所以同一句 `if` 换了意思。
- 改之前，“编程”和“物理”都说“名单还没开”，可编程的名单开了，只是没人报。
- 提示：① “编程”的名单是什么，“物理”的又是什么？ ② 你想问的是“有没有人”，还是“有没有这份名单”？ ③ 问有没有，用 `is None` 或 `is not None`。
- 过关前问：什么时候直接写 `if names:` 就很好？
- 参考答案：只想知道里面有没有东西，空的和没有的要一样对待的时候。

**第 2 步**
- 先讲：一次只看一个报错，改好一处再运行。
- 必讲：该有的用方括号，缺了就让它停。真的可能没有的，才用 `.get(名字, 替补)`。全都用 `.get`，写错字也不会有人告诉你。
- 提示：① 最后一行说少了哪个名字？ ② 老师那行用 `.get`，第二个位置写没有时说什么。 ③ 报名的那行，先看 `coding["signed"]` 空不空，再拿。
- 过关前问：把 `signed` 换成 `["小林", "阿明"]`，`[-1]` 是谁？JavaScript 里这么写呢？
- 参考答案：是阿明，负数从后面数。JavaScript 里是 `undefined`，要写 `.at(-1)`。

**第 3 步**
- 先讲：这三行都不报错，所以最值得猜。运行出来是 `False`、`None` 和 `4.0`。
- 必讲：`is` 问是不是同一个，`==` 问内容一不一样；`sort()` 改原来的，交回 `None`，`sorted(…)` 交回新的；`/` 总给小数，`//` 往小里取整。
- 提示：① 两份名单内容一样，是不是同一份？ ② 打印的是排序交回来的东西，它交回了吗？ ③ 两道斜杠。
- 过关前问：`is` 平时用在哪？
- 参考答案：几乎只用来问是不是 `None`。

**第 4 步**
- 先讲：给他下面这段 JavaScript 和三门课，请他写成 Python，三门课都打印一次。

  ```js
  function seatsMessage(course) {
    const seatsLeft = course.seats - course.signed.length;
    return seatsLeft > 0 ? course.name + '还剩 ' + seatsLeft + ' 个' : course.name + '满了';
  }
  ```

- 三门课用 `empty.py` 里的前三门，只说要求，不给写法。
- 必讲：这边的习惯是函数和变量用小写加下划线，拼文字用 `f"…{ }…"`。
- 提示：① 冒号代替左大括号，缩进代替右大括号。 ② 长度用 `len(…)`。 ③ 三元写成 `A if 条件 else B`，嫌挤就老实写 `if`。
- 答案：`英语还剩 6 个`、`数学满了`、`编程还剩 5 个`。
- 过关前问：把“物理”也交进去，会怎样？
- 参考答案：`len(None)` 报 `TypeError`。JavaScript 读 `null.length` 也一样会报错。要不要替它兜底，得先定好 `None` 算什么。

### 跳过小题的答案（只给 AI 看）

1. 都算假。
2. 方括号报 `KeyError`；`.get` 给 `None`，或者给你写在后面的替补。
3. `None`。`sort()` 排的是原来那份，什么也不交回。

### 常见错误（只给 AI 看）

- 把练习文件起名叫 `random.py`、`json.py`。Python 会先找到它，别处一 `import` 就乱了。换个名字。
- 用 `for i in range(len(classes))` 数着拿。直接 `for item in classes`，拿到的就是里面的东西，不是位置。
- 把 `is` 当成 `===`。两个小数字用 `is` 比，有时恰好是 `True`，更容易信以为真。

### 讲清楚

1. AI 刚把一个 JavaScript 函数换成了 Python，你会拿哪几样东西试它？
2. 英文试一句：What surprised you when you moved from JavaScript to Python?

答案要点（只给 AI 看）：

1. 空列表、零和 `None`、缺一项的字典。这几样最容易不报错却走错路。
2. An empty list is falsy in Python, so `if items` doesn't mean "the list exists". I check `is None` when that's the question.

### 下一个主题

按 Python 清单做的，这是最后一个，接下来可以去写第一个 FastAPI 接口。
