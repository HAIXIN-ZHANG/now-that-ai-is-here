---
name: 异常和 with
line: 嫌它吵，把烟雾报警器的电池抠了。
need: 会写 Python 函数和循环，见过几次报错
time: 约 35 分钟
out: 一段坏了一行也不停、还说得出坏在哪儿的读文件程序
where: python-practice
checked: 2026-12-30
---
## 讲解

煎牛排，烟大了一点，报警器响了。你挥着毛巾，响。打开窗户，还响。最后搬把椅子站上去，把电池抠了。

安静了。牛排很好吃。报警器还挂在天花板上，看着和从前一样。

程序里也有人这么干。

### 接住你认得的那一种

`int("三")` 会报 `ValueError`，程序停在那儿。要是知道外面来的字未必是数，就先准备好接：

```python
def minutes(text):
    try:
        return int(text)
    except ValueError:
        print(f"看不懂“{text}”，先按 5 分钟")
        return 5


print(minutes("8"))
print(minutes("一会儿"))
```

打印出来：

```text
8
看不懂“一会儿”，先按 5 分钟
5
```

`try` 里放可能出事的那一句，`except` 后面写清楚，接的是哪一种。这是 JavaScript 的 `try` 和 `catch`，多出来的就是“哪一种”。那边一把全接，进来再分；这边在门口就分好了。

不是你认得的那种，它不接，接着往外冒。这是好事。

### 抠电池

```python
def cook(plan):
    try:
        return plan["minuts"] * 60
    except:
        return 0


print(cook({"minutes": 8}))
```

打印出来：

```text
0
```

牛排煎零秒。

原因是 `minutes` 拼错了，本来会报 `KeyError`，一眼就看得见。可是 `except:` 后面什么也没写，什么错都接，接了一声不吭。

看见 `except: pass`，就当看见一个没装电池的报警器。要么写清楚接哪一种，要么别接。真要全接，写 `except Exception as error`，至少把 `error` 记下来。

### 自己也可以按响它

```python
def set_timer(minutes):
    if minutes <= 0:
        raise ValueError(f"时间要大于 0，收到的是 {minutes}")
    return f"定好了，{minutes} 分钟"


try:
    print(set_timer(-3))
except ValueError as error:
    print("没定成：", error)
```

打印出来：

```text
没定成： 时间要大于 0，收到的是 -3
```

`raise` 就是 `throw`。话说具体一点，把收到的东西也写上，明天读到它的人多半是你。

### 关火这件事，交给 with

开了火，不管牛排成不成，火都要关。文件也是，打开了要关上，中间出了错也要关。

```python
from pathlib import Path

with open("menu.txt", "w", encoding="utf-8") as menu:
    menu.write("牛排\n沙拉\n")

print(menu.closed)
print(Path("menu.txt").read_text(encoding="utf-8").splitlines())
```

打印出来：

```text
True
['牛排', '沙拉']
```

`with` 后面缩进的那一段，做完了，或者半路炸了，出来的时候都会把文件关好。你不用记得写，也就不会忘。以后用数据库、发网络请求，常见的也是这个样子。

`encoding="utf-8"` 顺手写上。有的 Windows 默认用的是别的编码，中文读出来是一堆怪字。

报警器响，常常真的只是牛排。可还是把电池装回去吧。它不认识牛排，也不认识别的。

## 主题 · 异常和 with

### 开始前问

1. JavaScript 里写过 `try … catch` 吗？`catch` 里你一般写什么？
2. 用的是 Mac 还是 Windows？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹。新建 `signups.csv`，第三行是故意写坏的，最后不要留空行：

```text
小林,英语,2
阿梅,编程,1
李雷,英语,两个
王芳,数学,3
```

再新建 `count.py`。已经有同名的，换个名字：

```python
file = open("signups.csv", encoding="utf-8")
total = 0
for line in file:
    name, course, people = line.strip().split(",")
    total += int(people)
file.close()

print("一共", total, "人")
```

运行：Mac 用 `python3 count.py`，Windows 用 `python count.py`。

### 跳过小题

1. （第 1 步）`except:` 后面什么都不写，有什么坏处？
2. （第 2 步）`with open(…)` 里面抛了错，文件关了没有？
3. （第 3 步）自己发现东西不对，用哪个词报出去？

### 学完能做到

- 只接自己认得的错，别的让它冒出来。
- 用 `with` 打开文件，不用记着关。
- 用 `raise` 说清楚哪里不对。

### 不讲

自己定义一种异常、`finally` 和 `else` 的细节、写自己的 `with`、日志。

### 依据

[Python：错误和异常](https://docs.python.org/zh-cn/3/tutorial/errors.html)、[Python：读写文件](https://docs.python.org/zh-cn/3/tutorial/inputoutput.html#reading-and-writing-files)、[Python：内置的异常](https://docs.python.org/zh-cn/3/library/exceptions.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，读懂报错；让坏的那行跳过去，说出是第几行、写了什么，别的照样算 | 打印“第 3 行看不懂：李雷,英语,两个”，最后是 6 人 |
| 2 | 换成 `with`；再把文件名故意打错，只对“没有这个文件”说一句人话 | 名字错的时候打印“没有找到名单”，没有一长串红字；改回来还是 6 人 |
| 3 | 把 `people` 是 0 或者负数的也当成坏的，自己用 `raise` 报出来；在名单最后加一行 `赵敏,英语,-1` 试 | 第 5 行也说得出原因；最后还是 6 人；故意把 `total` 拼错一处，它会报错，不会被悄悄吃掉 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他读报错的最后一行，里面写着它看不懂的那两个字。
- 必讲：`try` 里只放会出事的一两句，`except` 写清楚 `ValueError`。
- 提示：① `for number, line in enumerate(file, start=1):`。 ② `try` 放在循环里面，坏一行只影响一行。 ③ `except ValueError:` 里打印，不用再写别的，循环自己会去下一行。
- 有一行少了一格的，拆开时也是 `ValueError`，一样接得住。
- 过关前问：把 `try` 放在整个循环的外面，会怎样？
- 参考答案：碰到第三行就出去了，王芳没算进来，数成 3 人。

**第 2 步**
- 只说要求，不给写法。
- 必讲：`with` 里缩进的那段一结束，文件就关了，出错也关。
- 提示：① `with open(…) as file:`，下面的整段往里缩。 ② 文件没有，报的是 `FileNotFoundError`。 ③ 这一个 `try` 包在 `with` 的外面。
- 过关前问：打印最后人数的那句，放在 `try` 里面，还是外面？没找到文件的时候，该不该打印“一共 0 人”？
- 参考答案：不该。没找到名单和名单上没有人，是两回事。放在里面，或者没找到就先结束。

**第 3 步**
- 提示：① 换成数以后，`if people < 1: raise ValueError("人数要大于 0")`。 ② 它在同一个 `try` 里，会被同一个 `except` 接住。 ③ `except ValueError as error:`，把 `error` 也打印出来。
- 最后一项：把 `total += …` 里的 `total` 改成 `totl`，跑一次，看到 `NameError`，再改回来。
- 要是一点动静也没有，看他是不是写成了 `except:` 或者 `except Exception:`。
- 过关前问：为了保险，把 `except ValueError` 换成 `except Exception`，是更保险了吗？
- 参考答案：没有。自己拼错名字这种错也会被当成“坏的一行”跳过去，最后人数是 0，还不知道为什么。

### 跳过小题的答案（只给 AI 看）

1. 什么错都吃掉，连自己拼错的也看不见。
2. 关了。
3. `raise`。

### 常见错误（只给 AI 看）

- 中文读出来是乱码，或者报 `UnicodeDecodeError`：漏了 `encoding="utf-8"`，或者文件不是这个编码存的。
- 用 `"w"` 打开已有的文件，里面的东西一下就清空了。要接着写用 `"a"`，只读什么也不写。
- `except` 里又写 `raise "出错了"`，不能抛一段字，要抛一个异常。
- 把几十行都包进 `try`，接住了也不知道是哪一行。

### 讲清楚

1. 代码里有一句 `except: pass`，写的人说这样更稳定。你怎么回？
2. 英文试一句：Why use `with` to open a file?

答案要点（只给 AI 看）：

1. 不是更稳，是坏了不出声。只接我们料得到、也知道怎么办的那一种；其余的让它报出来，或者至少记下来。
2. It closes the file for me when the block ends, even if something goes wrong inside. I don't have to remember to close it.

### 下一个主题

类型标注：在箱子外面写上，里头装的是什么。
