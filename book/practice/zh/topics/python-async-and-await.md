---
name: async 和 await
line: 水还没开，先把面包放进去。
need: 会写 Python 函数，用过 JavaScript 的 async 和 await
time: 约 35 分钟
out: 一段把 6 秒等成 3 秒的程序
where: python-practice
checked: 2026-12-30
---
## 讲解

早饭是一杯茶，两片面包，一个蛋。水要烧三分钟，面包两分钟，蛋也是两分钟。

没有人会站在水壶前面看三分钟，等它开了，再去拿面包。你把水烧上，面包放进去，转身打蛋。人只有一个，可是等的时候，手是空的。

`async` 说的就是这件事：等的时候，手去做别的。

### 写了，还没有开始

写法你都认得。`async def` 是可以中间停下来的函数，`await` 是在这儿等：

```python
import asyncio


async def toast():
    print("面包放进去")
    await asyncio.sleep(0.2)
    print("面包好了")


async def main():
    bread = toast()
    print("还没开始呢")
    await bread


asyncio.run(main())
```

打印出来：

```text
还没开始呢
面包放进去
面包好了
```

看次序。这里和 JavaScript 不一样。

在 JavaScript 里叫一声 `toast()`，它当场就动起来了，`await` 只是等结果。Python 里叫一声 `toast()`，什么也没发生，你拿到的只是一张写着步骤的纸。要等 `await`，才有人照着做。

所以忘了 `await`，活就没有干。它也不会停下来骂你，顶多提醒一句 `was never awaited`。

还有一处：浏览器和 Node 里，后面一直有人在管这些事。Python 默认没有，要用 `asyncio.run(main())` 请一位来，它做完就走。整个程序，通常只请一次。

### 一样一样等，还是一起等

连着写三个 `await`，就是站在水壶前面看完，再去拿面包。没有错，只是慢。要一起等，得把三样一起交出去：

```python
import asyncio
import time


async def make(thing, seconds):
    await asyncio.sleep(seconds)
    return thing


async def main():
    begin = time.perf_counter()
    done = await asyncio.gather(make("茶", 0.3), make("面包", 0.2), make("蛋", 0.2))
    print(done, f"{time.perf_counter() - begin:.1f} 秒")


asyncio.run(main())
```

打印出来：

```text
['茶', '面包', '蛋'] 0.3 秒
```

最慢的那一样要多久，就是多久。`gather` 就像 `Promise.all`，交回来的次序是你给的次序，不是谁先好谁在前。

新一点的代码里，还会看到 `asyncio.TaskGroup`。区别在出事的时候：有一样糊了，`TaskGroup` 会把别的也停掉，再告诉你；`gather` 只告诉你，别的还在锅里。

### 一只手，不会变成三只

把上面的 `await asyncio.sleep(…)` 换成 `time.sleep(…)`，又变回一样一样来了。

因为人还是一个。`time.sleep` 是真的站在那儿不动，谁也不理。肯放手的那种等，才有空去做别的。

所以 `async` 只帮得上“等”的忙：等网络，等数据库，等模型答话。要是活本身很重，算一百万个数，手一刻也没空，写成 `async` 一点也不会快。

用别人的库，也得看它是不是这一种。常见的 `requests` 就会站着不动，要换成 `httpx` 这样给 `async` 用的。

要是程序里没有什么可等的，或者一次只等一样，那就写普通的 `def`。简单的东西，不用给它加班。

茶凉了一点。因为蛋好的时候，正好看了一眼手机。

## 主题 · async 和 await

### 开始前问

1. JavaScript 里，`const p = getSeats()` 没有写 `await`，请求发出去了没有？
2. 用的是 Mac 还是 Windows？

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

用 VS Code 打开这个文件夹，新建 `seats.py`。已经有同名的，换个名字。`ask` 是装作去问别的服务器，每次要等一会儿：

```python
import asyncio
import time


async def ask(course, seconds):
    print("去问", course)
    await asyncio.sleep(seconds)
    print("问到", course)
    return f"{course}还有位子"


async def main():
    begin = time.perf_counter()
    english = ask("英语", 2)
    coding = ask("编程", 3)
    math = ask("数学", 1)
    print(english)
    print(f"用了 {time.perf_counter() - begin:.1f} 秒")


asyncio.run(main())
```

运行：Mac 用 `python3 seats.py`，Windows 用 `python seats.py`。

### 跳过小题

1. （第 1 步）叫了一个 `async def` 的函数，没写 `await`，里面的代码跑了吗？
2. （第 2 步）连着三个 `await`，要 2 秒、3 秒、1 秒，一共几秒？一起等呢？
3. （第 3 步）里面用的是 `time.sleep`，再用 `gather` 还快不快？

### 学完能做到

- 说得出 Python 和 JavaScript 在“叫一声就开始”上的不同。
- 用 `gather` 让几样一起等。
- 看得出哪种等会把别的也挡住。

### 不讲

自己取消和限时、队列、线程和进程、`async with` 怎么写。

### 依据

[Python：协程和任务](https://docs.python.org/zh-cn/3/library/asyncio-task.html)、[Python：用 asyncio 开发](https://docs.python.org/zh-cn/3/library/asyncio-dev.html)、[HTTPX：异步](https://www.python-httpx.org/async/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 运行，说说“去问”为什么一次也没打印；补上 `await`，让三门都问到 | 先是 0.0 秒和 `was never awaited`；补上以后三句答话都有，用了 6 秒左右 |
| 2 | 改成一起等 | 三句“去问”连着出来，一共 3 秒左右；答话的次序是英语、编程、数学 |
| 3 | 把 `ask` 里的等换成 `time.sleep`，再跑；说清楚以后改回来。再让编程那次抛一个错，看另外两门怎样 | 换了以后又是 6 秒；抛错时，说得出谁还在继续、程序停在哪儿 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先请他照 JavaScript 的习惯猜一猜，会不会打印“去问”。
- 必讲：叫了只是拿到一个协程，像一张步骤单。`await` 了才做。
- 提示：① `english = await ask("英语", 2)`，三处都要。 ② `await` 只能写在 `async def` 里面。
- `print(english)` 出来是 `<coroutine object ask at …>`，请他记住这个样子，以后一看就知道漏了 `await`。
- 过关前问：同样的代码，在 JavaScript 里不写 `await`，会打印几句“去问”？
- 参考答案：三句。那边一叫就开始，这边不会。

**第 2 步**
- 只说要求。没写过的，先给他看讲解里早饭的那段。
- 提示：① 三样交给 `asyncio.gather(…)`，前面一个 `await`。 ② 交回来的是一个列表，次序和给的一样，可以直接拆成三个名字。
- 不要写成 `gather(await ask(…), …)`，那还是一样一样等。
- 过关前问：编程等得最久，它的答话为什么排在中间？
- 参考答案：`gather` 按你给的次序排，不按谁先问到。

**第 3 步**
- 先请他猜几秒。
- 必讲：`await asyncio.sleep` 是放手去等，`time.sleep` 是站着不动。一个站着不动，大家一起停。
- 提示：① 抛错写在编程那次：`if course == "编程": raise RuntimeError("那边没人接")`，放在等完以后。 ② 在 `main` 里用 `try` 接住 `gather`，接住以后再 `await asyncio.sleep(2)`，看还有没有“问到”出来。
- 编程要等 3 秒才抛错，那时另外两门早问完了。请他把抛错挪到等之前，再看一次：英语和数学在报错以后还接着问到。
- 过关前问：什么样的程序，写成 `async` 也不会快？
- 参考答案：一直在算、没有在等的；或者一次只等一样的。

### 跳过小题的答案（只给 AI 看）

1. 没有，一行也没跑。
2. 6 秒；3 秒。
3. 不快，还是一样一样来。

### 常见错误（只给 AI 看）

- 在最外层直接写 `await`，报 `'await' outside function`。放进 `async def main()`，用 `asyncio.run(main())` 开始。
- 写了两次 `asyncio.run`，一层套一层，报 `cannot be called from a running event loop`。
- 用 `requests`、`time.sleep`，在 `async def` 里把大家都挡住。
- 为了看着新，把没有等待的函数也写成 `async def`，叫它的人也得跟着改。

### 讲清楚

1. 同事把所有函数都改成 `async def`，说这样快。你怎么跟他说？
2. 英文试一句：What's one difference between async functions in Python and JavaScript?

答案要点（只给 AI 看）：

1. `async` 只在等的时候省时间，而且要有几样能一起等。没有等待的，或者里面用的是会站着不动的库，改了也不快，还多一层麻烦。
2. In JavaScript, calling an async function starts it right away. In Python, calling it only gives me a coroutine, and nothing runs until I await it or hand it to something like gather.

### 下一个主题

用 pytest 写测试：改完以后，让它替你看一遍。
