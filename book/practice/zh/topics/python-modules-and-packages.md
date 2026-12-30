---
name: 模块和包
line: 公司里来了第二个小王，信就开始送错了。
need: 会写 Python 函数，用过 JavaScript 的 import
time: 约 35 分钟
out: 一个拆成几个文件、从哪儿都能借来用的小程序
where: python-practice
checked: 2026-12-30
---
## 讲解

公司里原来有个小王，在财务。后来销售也来了一个小王。从那天起，发票常常出现在销售的桌上，客户的喜糖送去了财务。

谁也没叫错。只是喊一声“小王”，离得近的那个先抬了头。

Python 找文件，也是这么找的。

### 借一样东西来用

标准库是跟着 Python 一起装好的，不用再装，拿来就用：

```python
import math
from datetime import date

print(math.ceil(7 / 2))
print(date(2030, 1, 31).year)
```

打印出来：

```text
4
2030
```

`import math` 是把整个柜子搬来，用的时候说清楚是哪个柜子的：`math.ceil`。`from datetime import date` 是只拿一样，直接叫名字。

自己写的文件也一样借。旁边有个 `prices.py`，里面有个函数 `with_tax`，就写 `from prices import with_tax`。不写 `./`，也不写 `.py`。那边也不用 `export`，文件里最外层的名字，全都借得到。

### 借的时候，它会从头跑一遍

`prices.py` 的最下面，你留了一句试算用的 `print`。别的文件一借它，那句就跑出来了。

因为 `import` 是把那个文件从第一行跑到最后一行，跑完了，再把名字递给你。再借第二次，不会重跑，拿的是上次的结果。

想让一段只在“直接跑我”的时候才做，用这一句把它圈起来：

```python
def with_tax(price):
    return round(price * 1.1, 2)


if __name__ == "__main__":
    print("试算：", with_tax(100))
```

打印出来：

```text
试算： 110.0
```

`__name__` 是 Python 给每个文件写的名牌。直接跑的那个，名牌上写着 `__main__`；被借来的，写着自己的文件名。这行样子怪，满世界的 Python 文件里都有，认得就好。

### 两个小王

练习随机数，顺手把文件叫做 `random.py`。里面写：

`import random`

`print(random.randint(1, 6))`

一跑，它说 `random` 里没有 `randint`。

你喊的是标准库那个，抬头的是你自己。Python 先看眼前这个文件夹，再去看标准库，再去看装的包。你那个文件近，它就用你的。

最坏的是它不一定当天出事。文件夹里躺着一个 `email.py`、一个 `calendar.py`，哪天装了别的包，那个包去喊标准库，喊来的也是你，报错却报在别人的文件里。

起名字，避开标准库就行：`dice.py`，`my_random.py`。看见“明明有，它却说没有”，先看看自己有没有一个文件同名。

### 文件夹就是包

文件多了，放进一个文件夹，它就叫包。里面放一个空的 `__init__.py`，说明这是一个整体。借的时候用点代替斜杠：`from shop.prices import with_tax`。

这个 `shop` 从哪儿找起？从你跑的那个文件所在的地方。所以要在 `shop` 的外面跑，别钻进去单独跑里面的文件。真要跑，就在外面敲 `python3 -m shop.prices`，`-m` 是按包的名字去找。

两个小王后来都改了口，一个叫小王，一个叫王哥。喊的人还是原来那些。

## 主题 · 模块和包

### 开始前问

1. JavaScript 里从另一个文件拿函数，要写哪两句？
2. 用的是 Mac 还是 Windows？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建一个文件夹 `school`，在 `school` 里新建两个文件。

`school/fees.py`：

```python
def fee(classes, price=120):
    return classes * price


print("试一试：", fee(3))
```

`school/random.py`：

```python
import random

print("抽中的是：", random.choice(["小林", "阿梅", "李雷"]))
```

运行时先进到里面：`cd school`，再敲 `python3 random.py`（Windows 是 `python random.py`）。

### 跳过小题

1. （第 1 步）自己的文件叫 `random.py`，里面再 `import random`，拿到的是谁？
2. （第 2 步）别的文件借了 `fees.py`，它最下面的 `print` 会不会跑？
3. （第 3 步）`from school.fees import fee`，要站在哪个文件夹里跑？

### 学完能做到

- 从标准库和自己的文件里借东西来用。
- 用 `if __name__ == "__main__"` 分开“直接跑”和“被借用”。
- 遇到找不到、或者找错了，知道查名字和站的位置。

### 不讲

发布自己的包、相对导入（`from . import`）、循环导入（FastAPI 的“拆成多个文件”讲）、装别人的包（“虚拟环境和用 uv 装包”讲）。

### 依据

[Python：模块](https://docs.python.org/zh-cn/3/tutorial/modules.html)、[Python：__main__](https://docs.python.org/zh-cn/3/library/__main__.html)、[Python：去哪儿找模块](https://docs.python.org/zh-cn/3/library/sys_path_init.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行 `random.py`，读懂报错；改个名字让它抽得出人 | 说得出它为什么说没有 `choice`；改名以后打印出三个人里的一个 |
| 2 | 在 `school` 里新建 `bill.py`，借 `fee` 来算 5 节课多少钱；让“试一试”不再跑出来 | `bill.py` 只打印一行 `600`；直接跑 `fees.py`，“试一试”还在 |
| 3 | 回到 `python-practice`，新建 `front_desk.py`，也借那个 `fee`；再从外面直接跑 `school` 里的 `fees.py` | `front_desk.py` 打印 `240`，算的是 2 节；从外面用 `-m` 也跑得动 `fees` |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先读最后一行，它自己可能就说出了原因。
- 必讲：先找眼前的文件夹，再找标准库。它借到的是自己，跑到一半的自己，里面还没有 `choice`。
- 提示：① 文件名和标准库重名了。 ② 改成 `draw.py`。 ③ 在 VS Code 里改名，不用删。
- 过关前问：同事的代码报 `module 'json' has no attribute 'loads'`，你先看哪儿？
- 参考答案：看他的文件夹里有没有一个 `json.py`。

**第 2 步**
- 必讲：借一个文件，它会从头跑一遍。
- 提示：① `from fees import fee`，两个文件在同一个文件夹里，不用写文件夹的名字。 ② 把那句 `print` 缩进到 `if __name__ == "__main__":` 下面。两边各是两条下划线。
- 过关前问：两个文件都借了 `fees`，它跑几遍？
- 参考答案：一遍。第二次拿的是上次的结果。

**第 3 步**
- 先请他猜，`from fees import fee` 在外面还行不行。
- 必讲：从跑的那个文件所在的地方找起。站在外面，要写 `from school.fees import fee`。
- 提示：① 在 `school` 里放一个空的 `__init__.py`。 ② 从外面跑里面的：`python3 -m school.fees`，用点，不写 `.py`。
- 没放 `__init__.py` 也可能跑得动，放上是告诉别人和工具：这是一个包。
- `bill.py` 里写的是 `from fees import fee`，从外面借 `bill` 会找不到。请他说说为什么，不用改。
- 过关前问：`python3 school/fees.py` 也跑得动，那 `-m` 有什么不同？
- 参考答案：前一种从 `school` 里面找起，后一种从现在站的地方找起。里面的文件要是写了 `from school.…`，前一种就找不到。

### 跳过小题的答案（只给 AI 看）

1. 拿到自己，不是标准库的。
2. 会，除非圈在 `if __name__ == "__main__"` 里。
3. `school` 的外面。

### 常见错误（只给 AI 看）

- `import fees.py`：多写了 `.py`，它会说 `'fees' is not a package`。
- 文件名里有减号，`my-fees.py` 借不了。用下划线。
- 用 `from fees import *`，名字从哪儿来的，谁也说不清。
- 改了文件，在 `>>>` 里再 `import` 一次，还是旧的。退出来重开。

### 讲清楚

1. 新同事问：“这个 `if __name__ == "__main__"` 是干什么的，能不能删？”你怎么说？
2. 英文试一句：Python says a standard module has no such function. What do you check first?

答案要点（只给 AI 看）：

1. 直接跑这个文件的时候才做，被别的文件借用的时候不做。删了，里面那几句就会在每次被借的时候跑出来。
2. I check whether I have a file with the same name in my folder. Python looks there first, so my own random.py hides the real one.

### 下一个主题

异常和 with：出了错，谁来接。
