---
name: 用 pytest 写测试
line: 先放一袋知道多重的米上去。
need: 会写 Python 函数，用 uv 装过一个包
time: 约 40 分钟
out: 一组抓得住错的测试
where: python-practice
checked: 2026-12-30
---
## 讲解

新买了一台体重秤。站上去，比上礼拜重了三公斤。

你下来，去厨房抱了一袋米。袋子上印着十公斤。放上去，显示十三公斤。于是心情好多了。

测试就是那袋米。拿一个早就知道答案的东西，放上去，看它说什么。

### 一个函数，一句 assert

pytest 是 Python 里最常用的测试工具，要装：`uv add --dev pytest`，`--dev` 是说只有写代码的时候用。

先有一个要测的 `scale.py`，按重量算寄东西的钱：

```python
def postage(kg):
    if kg <= 0:
        raise ValueError("重量要大于 0")
    if kg <= 1:
        return 12
    return 12 + (kg - 1) * 5
```

再写一个 `test_scale.py`，放在它旁边：

```python
import pytest

from scale import postage


def test_first_kilo_has_one_price():
    assert postage(1) == 12


@pytest.mark.parametrize("kg, money", [(0.5, 12), (2, 17), (3, 22)])
def test_known_weights(kg, money):
    assert postage(kg) == money


def test_nothing_to_send():
    with pytest.raises(ValueError, match="大于 0"):
        postage(0)
```

敲 `uv run pytest`，最后一行是 `5 passed`。

没有 `describe`，也没有 `expect(…).toBe(…)`。文件名用 `test_` 开头，函数名也用 `test_` 开头，它自己会找到。要验的事，就写一句 `assert`，后面是你认为对的那句话。

中间那个 `parametrize`，是同一件事换几组数。一个函数，三组，算三条，坏了哪一组，它单独告诉你。

最后那个是反过来的：这一段里就该报错，不报才算坏。

### 坏的时候，它很会说话

把 `* 5` 改成 `* 6` 再跑，它会把两边都摆出来：

```text
E       assert 18 == 17
E        +  where 18 = postage(2)
```

算出来 18，应该是 17，18 是从 `postage(2)` 来的。别的工具要你挑一个合适的说法，它才告诉你这些；这里一个 `assert` 就够。

### 袋子上的数，要自己知道

有种测试写得很快，也很没用：

`assert postage(3) == 12 + (3 - 1) * 5`

右边抄的是代码里的算式。代码错了，它跟着错，两个错的站在一起，互相点头。

右边要写你在别处算好的那个数。拿纸算，或者翻价目表。请 AI 写测试的时候，这里最值得看：它常常是先看了代码，再写“应该是几”。

还有一样要防。一条测试从写好那天起，从来没有失败过，谁知道它是不是醒着。写完以后，故意把代码弄坏一次，看它叫不叫。叫了，再改回来。

### 小数点后面的事

`assert 0.1 + 0.2 == 0.3` 过不了，电脑里存小数，本来就有一点点出入。写成 `assert 0.1 + 0.2 == pytest.approx(0.3)`，意思是差不多就行。

挑哪些来测？挑边上的：刚好一公斤，零，没有，最多的那一个。中间的那些，一个就够了。

体重秤退掉了。新换的这台，放上米，正好十公斤。然后你站了上去。

## 主题 · 用 pytest 写测试

### 开始前问

1. 平时怎么知道自己写的函数是对的？
2. 敲 `uv --version`，打出什么？没有的，先做“虚拟环境和用 uv 装包”，或者照那边的办法装好 uv。

### 起始代码

到平时放练习的地方。已经有 `python-practice` 的，直接进去：

```bash
mkdir python-practice &&
cd python-practice
```

里面还没有 `pyproject.toml` 的，敲一次 `uv init --bare`。再装 pytest，它只在写代码的时候用：

```bash
uv add --dev pytest
```

用 VS Code 打开这个文件夹，新建 `price.py`。已经有同名的，换个名字。规矩是：一门 120 元；三门或三门以上，打九折；一次最多报五门：

```python
def price(classes):
    if classes < 1 or classes > 5:
        raise ValueError("一次报 1 到 5 门")
    money = classes * 120
    if classes > 3:
        money = money * 0.9
    return money
```

运行测试：`uv run pytest`，它会找这个文件夹里 `test_` 开头的文件。

### 跳过小题

1. （第 1 步）pytest 怎么知道哪些函数是测试？
2. （第 2 步）几组数要测同一件事，怎么写最省？
3. （第 3 步）怎么测“这里应该报错”？

### 学完能做到

- 写测试，跑起来，读懂它为什么说不对。
- 用 `parametrize` 测几组，用 `raises` 测该报错的。
- 挑边上的数来测，写完故意弄坏一次。

### 不讲

`fixture`、假的对象（mock）、覆盖率、测接口（FastAPI 的“测试接口”讲）。

### 依据

[pytest：开始](https://docs.pytest.org/en/stable/getting-started.html)、[pytest：parametrize](https://docs.pytest.org/en/stable/how-to/parametrize.html)、[pytest：该报错的](https://docs.pytest.org/en/stable/how-to/assert.html#assertions-about-expected-exceptions)、[uv：只在开发时用的包](https://docs.astral.sh/uv/concepts/projects/dependencies/#development-dependencies)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 新建 `test_price.py`，测一门是 120，跑通；再测“刚好三门”，按规矩用纸算好应该是多少 | 一条过，一条不过；读得出它算成了 360，应该是 324。按规矩改好代码，两条都过 |
| 2 | 把一门到五门写成一个 `parametrize` | 一个函数，显示 5 条都过；五个应该是多少，不是照着代码写的算式 |
| 3 | 测 0 门和 6 门会报错；再故意弄坏代码三次，看哪条叫起来 | 一共 7 条全过；三次弄坏，每次至少有一条红的，改回来又全绿 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先不看代码，看规矩，在纸上写下“三门”该是多少。
- 必讲：文件名和函数名都用 `test_` 开头，里面写 `assert`。左边是它算的，右边是你算的。
- 提示：① `from price import price`。 ② `assert price(3) == 324`。 ③ 规矩说“三门或三门以上”，代码里写的是 `> 3`。
- 说 `no tests ran`，看两个名字是不是都对。
- 过关前问：测试不过，一定是代码错吗？
- 参考答案：不一定，也可能是右边算错了，或者规矩没讲清楚。先看规矩，再定改哪边，不要为了变绿去改右边的数。

**第 2 步**
- 没写过的，先给他看讲解里寄东西的那段。
- 提示：① `@pytest.mark.parametrize("classes, money", [(1, 120), …])`。 ② 函数的参数名和前面那串里的一样。 ③ 五个数是 120、240、324、432、540。
- 必讲：这里的小数正好比得上。哪天除出一长串小数，用 `pytest.approx`。
- 过关前问：让 AI 写这五个数，要核对什么？
- 参考答案：核对数是从规矩来的，不是从代码跑出来的。代码那时候要是错的，它会把错的当成标准答案。

**第 3 步**
- 提示：① `with pytest.raises(ValueError):`，叫函数的那句缩进在里面。 ② 两个数也可以用 `parametrize`。
- 弄坏三次，一次一处：把 `0.9` 改成 `0.8`；把 `>=` 改回 `>`；把 `> 5` 改成 `> 6`。
- 要是有一次没人叫，说明那条边上没有人守着，补一条。
- 过关前问：只测了两门和四门，刚才那三次弄坏，会漏掉哪些？
- 参考答案：会漏掉后面两处。中间的数看不出边上的错。

### 跳过小题的答案（只给 AI 看）

1. 看名字，文件和函数都用 `test_` 开头。
2. `@pytest.mark.parametrize`。
3. `with pytest.raises(哪一种错):`。

### 常见错误（只给 AI 看）

- 文件叫 `price_test.py` 也找得到，叫 `testprice.py` 找不到。
- 一个 `with pytest.raises` 里放好几句，第一句就报错，后面的根本没跑。
- 测试里打印一下，用眼睛看。没有 `assert`，它永远是过的。
- `No module named 'price'`：不在这个文件夹里跑。试试 `uv run python -m pytest`。

### 讲清楚

1. 同事说：“测试全绿，所以没问题。”你会多问一句什么？
2. 英文试一句：How do you know your test really works?

答案要点（只给 AI 看）：

1. 问测了哪些数，应该是多少是从哪儿来的，有没有故意弄坏试过。全绿只说明写到的那些对，没写到的不知道。
2. I break the code on purpose and check that the test fails. If it stays green, it isn't testing what I think it is.

### 下一个主题

会 JavaScript 的人，最容易写错什么：专挑那些不报错的。
