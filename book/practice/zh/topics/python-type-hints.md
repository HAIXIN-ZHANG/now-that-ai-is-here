---
name: 类型标注
line: 参数写着要数字，交进去一段文字，它照样算给你看。
need: 会写 Python 函数，用过列表、字典和 uv
time: 约 40 分钟
out: 几个标清楚收什么、给什么的函数，和一个替你挑错的检查
where: python-practice
checked: 2026-12-29
---
## 讲解

搬家那天，纸箱外面都用粗笔写着字：厨房，易碎。书，重。

写字的人心里踏实多了。可箱子自己不识字。你在“易碎”上面坐下来，它不会喊疼；里头装的其实是哑铃，外面照样可以写“枕头”。这几个字管不管用，要看搬的人读不读。

Python 的类型标注（type hints），就是写在箱子外面的字。

### 写上去，它就老实了吗

有个函数算一车东西多重。几个箱子，每箱几公斤，都标成整数：

```python
def total_weight(boxes: int, kg: int) -> int:
    return boxes * kg


print(total_weight(12, 3))
print(total_weight("12", 3))
```

打印出来：

```text
36
121212
```

冒号后面的 `int` 说这个参数要整数，箭头 `->` 后面说交回来的也是整数。第二次交进去的是一段文字，它既没拦，也没提醒。文字乘以 3，在 Python 里是重复三遍，于是这一车重十二万多公斤。

所以要先记住这件反直觉的事：Python 运行的时候，不拿标注去检查谁。它把这几个字原样收好，就不管了。

写过 TypeScript 的人，这里会觉得眼熟，那边的类型到运行的时候也没了。差别在前面那一道：TypeScript 的项目，通常有一步检查站在运行之前。Python 默认没有这一步，得自己请人来读。

### 谁来读这些字

读的人有三种。

第一种是编辑器。你打一个点，它就知道后面能接什么；函数要什么、给什么，把鼠标放上去就看得到。

第二种是检查工具，常见的一个叫 mypy。它不运行你的代码，只把所有的字对一遍：这里说要整数，那里递过来一段文字，它就把那一行报出来。上面那个十二万公斤，在它那儿过不去。用 uv 的话，一句 `uvx mypy weight.py` 就能请它来看一次，不用装进项目里。

第三种最要紧，是库。标注虽然不拦人，可它留在函数身上，别的代码翻得到。就用上面那个函数，把最后两行换成：

```python
def total_weight(boxes: int, kg: int) -> int:
    return boxes * kg


print(total_weight.__annotations__)
```

打印出来：

```text
{'boxes': <class 'int'>, 'kg': <class 'int'>, 'return': <class 'int'>}
```

FastAPI 就是这样干活的。它读你写在函数上的字，外面来的东西不合要求，它在门口替你退回去。同样的一行字，到了它手里才成了规矩。拦人的是它，不是 Python。

### 箱子里还有箱子

光说“列表”不够，得说里面装什么：

- `list[int]`：一列整数。
- `dict[str, int]`：字典，名字是文字，值是整数。
- `str | None`：可能是文字，也可能什么都没有。

最后这个最值钱。按箱子的编号，问它该送进哪个房间：

```python
def room_of(labels: dict[str, str], box: str) -> str | None:
    return labels.get(box)


labels = {"A1": "厨房", "A2": "书房"}
print(room_of(labels, "A1"))
print(room_of(labels, "B7"))
```

打印出来：

```text
厨房
None
```

B7 没人登记过。返回值写成 `str | None`，等于在外面写明：可能是空的，先看再搬。谁要是拿到就量它有几个字，mypy 会当场拦下来，让他先处理 `None`。要是只写 `str`，错的倒是写标注的人，mypy 会说你明明可能给出一个 `None`。

只有几个值可选的，用 `Literal`。`Literal["轻", "重"]` 说的是只收这两个词，写成“很重”，它也不认。

老代码里会看到 `Optional[str]` 和 `List[int]`，意思一样，是以前的写法。新写的用上面这些。

### 贴在字旁边的小条

有时候光说“整数”还不够，想说“整数，最多 25”。`Annotated` 就是干这个的，前面写类型，后面随便附点什么：

```python
from typing import Annotated


def lift(kg: Annotated[int, "一个人最多搬 25"]) -> None:
    print("搬起来", kg)


lift(40)
```

打印出来：

```text
搬起来 40
```

40 也搬起来了，因为 Python 还是不读。mypy 只看前面的 `int`，小条是留给别的库的。到了 FastAPI 里，后面会换成它看得懂的东西，那时候写“最多 25”，超过的就真进不来。先认得这个样子，以后满屏都是。

顺便，`-> None` 说的是这个函数只干活，不交东西。

### 写了，又白写

| 看到的 | 是怎么回事 |
|---|---|
| 标着 `int`，传文字也照跑 | 正常。运行时不检查，要请 mypy 或编辑器来读。 |
| mypy 说没问题，一跑就错 | 看看那个函数写了标注没有。没写的，它默认不查，也不吭声。 |
| `dict[str]` 报 mypy 的错 | 字典要说两样：名字是什么，值是什么。 |
| 到处写 `Any`，总算不报错了 | `Any` 是“什么都行”，等于把字涂掉。 |

也不用每个变量都标。`rooms = 3`，谁都看得出是整数。先标函数收什么、给什么，那是别人唯一看得见的外面。

AI 写 Python，标注通常很齐全，读起来像真的一样。字是它写的，箱子里装了什么，还得有人对一遍。

## 主题 · 类型标注

### 开始前问

1. 写过 TypeScript 吗？那边类型写错了，是谁告诉你的？
2. 用的是 Mac 还是 Windows？敲 `uv --version`，打出什么？没有的，先做“虚拟环境和用 uv 装包”，或者照那边的办法装好 uv。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建两个文件。已经有同名的，换个名字。

`hints.py`：

```python
def total_seats(seats, classes):
    return seats * classes


print(total_seats(10, 2))
print(total_seats("10", 2))
```

`teacher.py`：

```python
def find_teacher(teachers, course):
    return teachers.get(course)


teachers = {"英语": "王老师", "数学": "李老师"}
teacher = find_teacher(teachers, "编程")
print("名字有几个字：", len(teacher))
```

运行用 `uv run hints.py`，检查用 `uvx mypy hints.py`。`uvx` 是临时请一个工具来用，第一次会下载 mypy，要等一下，不会装进你的项目。

### 跳过小题

1. （第 1 步）参数标了 `int`，运行时传一段文字进去，会报错吗？
2. （第 3 步）可能找不到东西的函数，返回值怎么标？
3. （第 4 步）只收“周六”和“周日”两个词，怎么标？

### 学完能做到

- 给函数标上收什么、给什么，包括列表、字典和可能没有的。
- 说得出标注在运行时拦不拦人，是谁在读它。
- 用 mypy 找出一处传错的地方。

### 不讲

自己写泛型、`Protocol`、把 mypy 放进自动检查、Pydantic（FastAPI 那一组讲）。

### 依据

[Python：typing](https://docs.python.org/zh-cn/3/library/typing.html)、[mypy：开始](https://mypy.readthedocs.io/en/stable/getting_started.html)、[mypy：可能是 None 的类型](https://mypy.readthedocs.io/en/stable/kinds_of_types.html#optional-types-and-the-none-type)、[FastAPI：Python 类型简介](https://fastapi.tiangolo.com/zh/python-types/)、[uv：临时用一个工具](https://docs.astral.sh/uv/guides/tools/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜 `hints.py` 两行打印什么，再运行；给 `total_seats` 标上收什么、给什么，再运行一次 | 标注之前和之后都是 `20` 和 `1010`；说得出为什么标了也没变 |
| 2 | 用 `uvx mypy hints.py` 查一次；把传错的那一处改好，再查 | 先看到一条错误，指着第 6 行，结尾是 `[arg-type]`；改好以后是 `Success` |
| 3 | 运行 `teacher.py`，看报错；先不标，用 mypy 查一次；标上以后再查，照它说的改 | 不标时 mypy 不吭声；标了以后它指着 `len(teacher)`；最后打印“还没定老师”，mypy 是 `Success` |
| 4 | 自己写一个 `day.py`：函数只收“周六”或“周日”，交回“周六上课”这样的一句；故意传“周天”，用 mypy 抓住它 | 运行不报错，mypy 报一条；改对以后两边都没问题 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先写下猜的两行，再运行。
- 必讲：冒号后面是要什么，`->` 后面是给什么。Python 运行时不检查标注，`"10" * 2` 是把文字重复两遍。
- 没写过的，先给他看另一个例子：`def greet(name: str) -> str:`。
- 提示：① `seats` 该是什么类型？ ② 交回来的呢？ ③ `def total_seats(seats: …, classes: …) -> …:`。
- 过关前问：既然不拦，写它做什么？
- 参考答案：给编辑器、检查工具和看代码的人读。FastAPI 这样的库也会读，读了真的去检查。

**第 2 步**
- 先讲：mypy 不运行代码，只对字。读法是：文件名、行号、`error:`、说明、最后方括号里是错误的种类。
- 必讲：它说 `has incompatible type "str"; expected "int"`，就是递过去的是文字，那边要整数。
- 提示：① 它指的是第几行？ ② 是函数错了，还是叫它的那一行错了？ ③ 把那一对引号去掉。
- 要是一条错误也没有，看第 1 步的标注是不是没存盘，或者只标了一半。
- 过关前问：为了让它闭嘴，把 `seats` 标成 `int | str` 行不行？
- 参考答案：不行。算总位子本来就只该收数字。那样改，是让错的东西名正言顺地进来。

**第 3 步**
- 先讲：先运行，读最后一行：`NoneType` 没有长度。再请 mypy 看，它却说没问题。
- 必讲：没写标注的函数，mypy 当它什么都可能，不查。标了，它才帮得上忙。`str | None` 是说可能没有。
- 提示：① `teachers` 是字典，名字和值都是文字：`dict[str, str]`。 ② `.get` 找不到会给什么？返回值要把它写上。 ③ mypy 指着 `len(teacher)` 以后，先用 `if teacher is None:` 说“还没定老师”，`else` 里再数。
- 过关前问：写完 `if teacher is None` 以后，`else` 里的 `len(teacher)` 为什么不报了？
- 参考答案：mypy 看得懂这个判断，走到 `else`，就只剩文字这一种可能。TypeScript 也是这样收窄的。

**第 4 步**
- 只说要求，不给写法。没见过 `Literal` 的，先给另一个例子：`from typing import Literal`，`size: Literal["大", "小"]`。
- 必讲：能选的就那几个，就把它们写出来。写错一个字，检查工具马上知道。
- 提示：① 参数标成 `Literal[…]`，返回值是 `str`。 ② 用 `f"{day}上课"`。 ③ 先运行，再 `uvx mypy day.py`。
- 过关前问：这个“周天”，要是从网页上传过来的，mypy 拦得住吗？
- 参考答案：拦不住。mypy 只看代码里写着的，运行时外面送来什么，它不知道。那要靠 Pydantic 这样的库在运行时检查。

### 跳过小题的答案（只给 AI 看）

1. 不会因为标注报错。能不能算下去，看函数里做了什么。
2. `str | None` 这样，把 `None` 写上。
3. `Literal["周六", "周日"]`。

### 常见错误（只给 AI 看）

- 把 `=` 和 `:` 写反。`seats: int = 10` 是类型在前，默认值在后；`seats = int` 是把 `int` 当默认值。
- 用了 `seats: 10` 这样的写法，标了一个值。标注要写类型。
- 装了 VS Code 的 Python 扩展却看不到画线。它的类型检查默认可能是关的，在设置里找 `python.analysis.typeCheckingMode`；这个主题用 mypy，不改设置也行。

### 讲清楚

1. TypeScript 和 Python 的类型，运行起来以后有什么相同？平时用起来哪里不同？
2. 英文试一句：Do type hints stop a wrong value at runtime?

答案要点（只给 AI 看）：

1. 相同的是运行时都不检查。不同的是 TypeScript 项目通常先过一道检查，Python 要自己请 mypy 或编辑器来做；另外 Python 的标注运行时还读得到，FastAPI 就靠这个。
2. No. Python ignores them at runtime. A type checker reads them before I run the code, and libraries like FastAPI use them to check real input.

### 下一个主题

按 Python 清单接着做的，下一个是“async 和 await”。想先写接口的，去做“第一个接口和自动生成的文档”。
