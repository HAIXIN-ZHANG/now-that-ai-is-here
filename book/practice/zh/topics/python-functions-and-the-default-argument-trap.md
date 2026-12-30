---
name: 函数、默认参数的坑
line: 酒店的牙刷，你以为是一次性的。
need: 写过 Python 的循环，用过列表
time: 约 30 分钟
out: 两个默认值写对了的函数
where: python-practice
checked: 2026-12-30
---
## 讲解

你住进一家酒店。洗手台上有一支牙刷，没有拆封的样子，也没有写什么。你用了。

第二天前台说，那支啊，我们一直放在那儿的，每位客人都用。

Python 有一处默认的东西，也是这么放着的。先把函数看完，再说这支牙刷。

### 名字、参数、交回来的

```python
def room_price(nights, breakfast=False):
    total = nights * 300
    if breakfast:
        total += nights * 40
    return total


print(room_price(2))
print(room_price(2, breakfast=True))
```

打印出来：

```text
600
680
```

`def` 相当于 `function`，冒号加缩进圈出函数的身子。`breakfast=False` 是没说就当不要，和 JavaScript 的默认参数一样写。

叫它的时候，可以把名字写出来：`breakfast=True`。JavaScript 里要绕一下，传一个对象进去；这边直接就能写。`room_price(2, True)` 也跑得动，可是半年后没人记得那个 `True` 是什么。

忘了写 `return`，交回来的是 `None`。没有报错，后面拿它去算，才会停下来。

少给一个，或者多给一个，它当场就不干，不像 JavaScript，多的扔掉，少的算 `undefined`。

### 那支牙刷

客人要东西，前台记一笔。没给单子，就用一张新的：

```python
def ask_for(thing, notes=[]):
    notes.append(thing)
    return notes


print(ask_for("毛巾"))
print(ask_for("拖鞋"))
```

打印出来：

```text
['毛巾']
['毛巾', '拖鞋']
```

第二位客人只要了拖鞋，单子上却有别人的毛巾。

`notes=[]` 不是“每次给一张新的”。Python 读到 `def` 这一行的时候，就把那张单子拿出来放在那儿，只有这一张。以后谁没带单子，用的都是它。JavaScript 是每次叫的时候才现拿一张，所以从那边过来的人，几乎都会在这里用上别人的牙刷。

改法是放一个“没给”的记号，进来再拿新的：

```python
def ask_for(thing, notes=None):
    if notes is None:
        notes = []
    notes.append(thing)
    return notes


print(ask_for("毛巾"))
print(ask_for("拖鞋"))
```

打印出来：

```text
['毛巾']
['拖鞋']
```

哪些要小心？改得动的：列表、字典、集合。数字、字和 `None` 改不动，放着没关系。

还有一种不太像的：`def check_in(day=date.today())`。程序开着不关，到了下个礼拜，它还以为是开门那天。道理是一样的，那一天是读到 `def` 的时候拿的。

### 里面改了，外面知道吗

把一张列表交给函数，函数往里添，外面的也多一条，它们是同一张。可要是在里面写 `notes = []`，那是换了一张，外面的不受影响。

想少操心，就别改人家交来的东西。做一份新的，`return` 出去，叫它的人看得见。

那家酒店后来在牙刷旁边放了张小卡片：请勿使用。字不大。

## 主题 · 函数、默认参数的坑

### 开始前问

1. JavaScript 里写 `function f(list = [])`，叫两次，两次拿到的是同一个数组吗？
2. 用的是 Mac 还是 Windows？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建 `cart.py`。已经有同名的，换个名字：

```python
def add_course(course, cart=[]):
    cart.append(course)
    return cart


def total(cart, price=120, discount=0):
    money = len(cart) * price * (1 - discount)


lin = add_course("英语")
mei = add_course("编程")

print("小林的：", lin)
print("阿梅的：", mei)
print("阿梅要付：", total(mei))
```

运行：Mac 用 `python3 cart.py`，Windows 用 `python cart.py`。

### 跳过小题

1. （第 1 步）函数里忘了 `return`，交回来的是什么？
2. （第 2 步）`def f(items=[])`，叫两次，用的是一个列表还是两个？
3. （第 2 步）默认值写成 `count=0`，有没有同样的毛病？

### 学完能做到

- 写带默认值的函数，用名字传参数。
- 看见 `=[]`、`={}` 当默认值，知道会出什么事，怎么改。
- 说得出一个函数是改了交来的东西，还是交回一份新的。

### 不讲

`*args` 和 `**kwargs`、装饰器、`lambda`、闭包。

### 依据

[Python：定义函数](https://docs.python.org/zh-cn/3/tutorial/controlflow.html#defining-functions)、[Python：参数默认值](https://docs.python.org/zh-cn/3/tutorial/controlflow.html#default-argument-values)、[Python：为什么默认值会被共用](https://docs.python.org/zh-cn/3/faq/programming.html#why-are-default-values-shared-between-objects)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 先猜三行打印什么，再运行；让 `total` 真的交回钱数，再给阿梅打九折，写出参数的名字 | 改之前最后一行是 `None`；叫它的那句里看得见 `discount=0.1` |
| 2 | 让两个人的购物车分开；再试一次自己带着车来的：`add_course("数学", mei)` | 小林只有英语，阿梅只有编程；加了数学以后，阿梅有两门 |
| 3 | 写 `without(cart, course)`：交回去掉一门以后的新车，原来的不动 | 原来的车一门没少，新的少了一门；要去掉的那门不在车里，也不报错 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：三行都先写下来再跑。前两行会一模一样，先记着，下一步讲。
- 必讲：没有 `return`，交回来的是 `None`。
- 提示：① 最后一行加 `return money`。 ② `total(mei, discount=0.1)`，中间的 `price` 不用写。
- 这时阿梅的车里有两门，九折是 `216.0`。先不管它对不对。
- 过关前问：`total(mei, 0.1)` 会怎样？
- 参考答案：0.1 成了价钱。不报错，只是一门课卖一毛钱。所以有默认值的，写上名字。

**第 2 步**
- 先请他说，为什么两行一样。猜不到的，请他在函数里 `print(id(cart))`，两次是同一个数。
- 必讲：默认值在读到 `def` 时做一次，后面都用这一个。
- 提示：① 默认值换成 `None`。 ② `if cart is None:`，里面拿一张新的。 ③ 不要写成 `if not cart`：人家带着一辆空车来，也会被你换掉。
- 分开以后，阿梅只有一门，九折是 `108.0`。
- 过关前问：为什么 `price=120` 不用改？
- 参考答案：数字改不动。函数里写 `price = 100`，只是换了张小条，默认的那个还是 120。

**第 3 步**
- 只说要求，不给写法。
- 提示：① 不用 `cart.remove`，它改的是原来那辆，没有还会报错。 ② 用推导式挑出不是这门的。
- 过关前问：改原来的，和交回新的，叫它的人怎么分得清？
- 参考答案：光看有没有 `return` 分不清。这个主题里的 `add_course`，改了你带来的那辆车，又把它交回来，两样都做了。要看的是原来那辆变了没有：叫完以后，把原来的打印出来；或者读函数里面，对收进来的东西有没有 `append` 这一类。
- 自己写的时候，挑一样做到底：改原来的，就不 `return`；交回新的，就不碰原来的。

### 跳过小题的答案（只给 AI 看）

1. `None`。
2. 一个。
3. 没有。数字改不动。

### 常见错误（只给 AI 看）

- 有默认值的参数写在没有默认值的前面，是 `SyntaxError`。
- 叫函数忘了括号，打印出来是 `<function …>`。
- 函数里给外面的变量重新赋值，外面没变，或者报 `UnboundLocalError`。要用的东西当参数交进来，结果 `return` 出去。

### 讲清楚

1. 代码审查时看见 `def save(rows, errors=[]):`，你会写什么意见？
2. 英文试一句：What's wrong with a list as a default argument?

答案要点（只给 AI 看）：

1. 默认的列表只有一个，上一次的错误会混进下一次。改成 `errors=None`，进来再给新的。
2. The default is created once, when the function is defined, so every call shares the same list. I use None as the default and create the list inside the function.

### 下一个主题

类和 dataclass：东西和管它的函数，放在一起。
