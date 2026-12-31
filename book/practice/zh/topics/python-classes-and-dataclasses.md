---
name: 类和 dataclass
line: 每个人一张集点卡，别盖到别人那张上。
need: 会写 Python 函数，知道默认参数的坑
time: 约 40 分钟
out: 一个会拦住超额报名的课程类
where: python-practice
checked: 2026-12-30
---
## 讲解

咖啡店的集点卡，都是一个版印出来的：十个小圆圈，一行小字。印出来以后，就各是各的了。你那张盖了七个，我这张盖了两个，谁也不碍着谁。

印卡片的版，是类。你口袋里那张，是对象。

### self 是手上这一张

```python
class Card:
    def __init__(self, owner):
        self.owner = owner
        self.stamps = 0

    def buy(self, cups=1):
        self.stamps += cups
        return self.stamps >= 10


mine = Card("小周")
mine.buy()
print(mine.owner, mine.stamps)
print(mine.buy(9))
```

打印出来：

```text
小周 1
True
```

`__init__` 是刚印出来那一刻要做的事，就是 JavaScript 的 `constructor`。造一张新的，不用写 `new`，直接 `Card("小周")`。

`self` 就是 `this`，指的是手上这一张。差别是它要写出来：每个方法的第一个参数都是它。叫的时候不用给，`mine.buy()` 里的 `mine`，自动就成了 `self`。

忘了写，会看到一句很怪的话：`takes 0 positional arguments but 1 was given`。你明明什么也没给。多出来的那一个，就是它。

好处也在这儿。JavaScript 的 `this` 有时候会走丢，`self` 是个普通的参数，丢不了。

### 盖到版上去了

```python
class Card:
    gifts = []

    def win(self, gift):
        self.gifts.append(gift)


a, b = Card(), Card()
a.win("杯套")
print(b.gifts)
```

打印出来：

```text
['杯套']
```

写在 `__init__` 外面的，是印在版上的，所有人共用一份。店名印在版上很好。自己的东西，要写在 `__init__` 里，每张一份。

### 只装东西的，让它替你写

很多类没什么本事，就是把几样东西放在一起。为这个写一遍 `__init__`，再写一遍怎么打印，有点冤。在上面贴一个 `@dataclass`：

```python
from dataclasses import dataclass, field


@dataclass
class Order:
    drink: str
    cups: int = 1
    notes: list[str] = field(default_factory=list)


first = Order("拿铁")
second = Order("拿铁")
first.notes.append("少糖")
print(first)
print(second)
print(Order("美式") == Order("美式"))
```

打印出来：

```text
Order(drink='拿铁', cups=1, notes=['少糖'])
Order(drink='拿铁', cups=1, notes=[])
True
```

你只说有哪几格，它替你写好了 `__init__`，打印出来看得懂，两张内容一样的也算相等。普通的类，后面这两样都没有。

列表要写成 `field(default_factory=list)`，意思是每次现做一个。直接写 `= []`，它当场就不肯，会叫你换。默认参数的那个坑，这里有人替你拦着。

有一样它不管：冒号后面写着 `int`，你给一段字，它照收。要在门口检查的，那是 Pydantic 的事，长得很像，后面写接口的时候会遇到。

### 什么时候用不上

只有一个函数，就写函数。只是临时放两三样东西，用字典。

东西和管它的规矩老是一起出现，比如“满十个换一杯”，每次都要写一遍，还总有人写错，这时候放进类里，规矩就只有一份。

我口袋里有四张集点卡，每张都差得远。大概是用错了办法。

## 主题 · 类和 dataclass

### 开始前问

1. 写过 JavaScript 的 `class` 吗？`this` 让你头疼过没有？
2. 用的是 Mac 还是 Windows？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建 `course.py`。已经有同名的，换个名字：

```python
class Course:
    students = []

    def __init__(self, name, seats):
        self.name = name
        self.seats = seats

    def join(student):
        self.students.append(student)


english = Course("英语", 2)
coding = Course("编程", 1)

english.join("小林")
coding.join("阿梅")
print(english.name, english.students)
print(coding.name, coding.students)
```

运行：Mac 用 `python3 course.py`，Windows 用 `python course.py`。

### 跳过小题

1. （第 1 步）`takes 1 positional argument but 2 were given`，多半是忘了什么？
2. （第 1 步）`students = []` 写在 `__init__` 外面，两门课是一份名单还是两份？
3. （第 3 步）`@dataclass` 里写了 `seats: int`，给一段字，它拦不拦？

### 学完能做到

- 写一个类，说得出 `self` 是谁。
- 分得清哪些是每个对象一份，哪些是大家共用一份。
- 只装东西的，用 `@dataclass`，列表的默认值写对。

### 不讲

继承、`@property`、类方法和静态方法、抽象类、Pydantic。

### 依据

[Python：类](https://docs.python.org/zh-cn/3/tutorial/classes.html)、[Python：共用的和各自的变量](https://docs.python.org/zh-cn/3/tutorial/classes.html#class-and-instance-variables)、[Python：dataclasses](https://docs.python.org/zh-cn/3/library/dataclasses.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，读懂报错，让它跑起来；再看两份名单对不对，改到各有各的 | 先是 `TypeError`；跑起来以后两门课都有两个人；最后英语只有小林，编程只有阿梅 |
| 2 | 把“满了不收”写进 `join`：满了交回 `False`，收下了交回 `True`；再写 `left()`，说还剩几个 | 编程收了阿梅，第二个人是 `False`，`coding.left()` 是 0；名单里还是一个人 |
| 3 | 用 `@dataclass` 写 `Signup`：名字、课、备注的列表。造两条一样的，比一比；给其中一条加备注，再比 | 打印出来看得懂；先是 `True`，后是 `False`；另一条的备注还是空的 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他读报错的最后一行，数一数自己给了几个。
- 必讲：`english.join("小林")`，Python 实际交过去两样：`english` 和 `"小林"`。方法的第一个参数要留给 `self`。
- 提示：① `def join(self, student):`。 ② 跑起来以后，两份名单一样，看 `students = []` 写在哪儿。 ③ 挪进 `__init__`，写成 `self.students = []`。
- 过关前问：什么东西写在 `__init__` 外面正合适？
- 参考答案：所有课都一样、也不会去改的，比如学校的名字。

**第 2 步**
- 只说要求，不给写法。
- 必讲：规矩放在 `join` 里，谁来报名都绕不过去。
- 提示：① 还剩几个：`self.seats - len(self.students)`。 ② `join` 里先问 `self.left()`，等于 0 就 `return False`。 ③ 在方法里叫自己的方法，前面也要写 `self.`。
- 过关前问：有人在外面直接写 `coding.students.append("李雷")`，拦得住吗？
- 参考答案：拦不住。Python 靠约定，名字前面加一条下划线，`_students`，是在说：别从外面碰。

**第 3 步**
- 没写过的，先给他看讲解里咖啡的那段。
- 必讲：`@dataclass` 照着那几格写好 `__init__`、打印的样子和怎么算相等。
- 提示：① 三格：`name: str`、`course: str`、`notes: list[str] = …`。 ② 备注直接写 `= []` 试一次，读读它怎么说，再换成 `field(default_factory=list)`。 ③ 有默认值的要放在没有的后面。
- 过关前问：`Course` 要不要也改成 `@dataclass`？
- 参考答案：可以，它也能有方法。不过它的重点是规矩，不是装东西，改不改都行。

### 跳过小题的答案（只给 AI 看）

1. 忘了 `self`。
2. 一份。
3. 不拦。

### 常见错误（只给 AI 看）

- `__init__` 写成一条下划线，或者拼成 `__int__`，造的时候报 `takes no arguments`。
- 方法里写 `students` 忘了 `self.`，报 `NameError`。
- `print(english)` 出来是 `<__main__.Course object at …>`：普通的类就这样，想好看，用 `@dataclass`，或者自己写 `__repr__`。
- 造对象的时候写了 `new`。

### 讲清楚

1. 两个对象明明是分开造的，改了一个，另一个也变了。你先看哪里？
2. 英文试一句：What does @dataclass do for you?

答案要点（只给 AI 看）：

1. 看那个列表写在哪儿。写在 `__init__` 外面，就是整个类共用一份。挪进去，写成 `self.` 开头的。
2. I list the fields, and it writes the constructor, a readable printout and equality for me. It doesn't check the types at runtime, though.

### 下一个主题

模块和包：东西多了，放到几个文件里。
