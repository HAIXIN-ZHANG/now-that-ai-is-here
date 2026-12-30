---
name: 看一张照片，再查它看得对不对
line: 两垄葱，水费两万八。
need: 会写一点 Python（函数、字典、读文件），跑过一两个测试
time: 约 60 分钟
out: 一个先看照片合不合格、再让 AI 念数、念完还要查一遍的小程序，和六个守着它的测试
checked: 2026-12-31
---
## 讲解

老周出门十天，请我每天早上替他看一眼院子里的雨量筒。他记这个，记了十一年。

第二天我打电话给他：“十八。”

他说：“昨天那是毛毛雨。你蹲下去，再看看。”

我蹲下去。一点八。

### 它看得见，不等于看得准

现在很多模型能看照片。拍一张，问它上面是多少，它很快就答，口气和我一样肯定。

难的也在这儿。念错的数，长得和念对的一样，都是数。小数点没看见，8 看成 0，7 上面那一横反了光，变成 1。光看它的回答，什么也看不出来。

老周没看见雨量筒，他怎么知道我错了？他知道昨天下的是毛毛雨。

查它的办法就是这一句：拿**照片外面的、你本来就知道的事**，去和它对一下。

### 先让它能说看不清

我要是蹲下去还看不清，会说看不清。AI 不一定。你问它“是多少”，它就给你一个多少。

所以问的时候留一个出口：看得清，给数；看不清，说看不清，再说为什么。拿到“看不清”，也别顺手记成 0。零是没下雨，看不清是不知道，十一年的本子里，这两件事差得很远。

### 念完，过两道筛子

```python
import re


def check(text, most):
    if not re.fullmatch(r"\d+\.\d", text):
        return "再拍一张"
    return "先记下" if float(text) <= most else "打个电话"


for text in ("1.8", "18.0", "看不清", "2.8"):
    print(text, "→", check(text, most=10))
```

打印出来：

```text
1.8 → 先记下
18.0 → 打个电话
看不清 → 再拍一张
2.8 → 先记下
```

第一道看样子，是不是一位小数。第二道看道理，毛毛雨，超过十毫米，就问一声。

最后那个 2.8，其实也是 1.8 看错的。两道筛子它都过了。

筛子拦得住离谱的，拦不住差一点点的。所以还要留一手：把照片和数放在一起，让认得这件事的人扫一眼；再隔三差五抽几张，自己从头念一遍，数数它错几张。错一张要赔多少钱，决定你抽得多勤。

### 拿什么去对

老周靠的是昨天的天气。换一种照片，也总有一件事是你早就知道的：

| 照片上是 | 拿什么对它 |
|---|---|
| 油表、里程表 | 上一次的数。它只会往前走 |
| 收据 | 每一行加起来，等不等于最下面那个数 |
| 包裹上的单号 | 自己的发货单里，有没有这一个 |
| 药盒上的日期 | 有没有第十三个月，是不是早就过了 |

找这样东西，比换一个更大的模型便宜，也常常更管用。一样都找不到的时候，就老实一点，每张都请人看。

再问它一遍，行不行？有时候有用。可是照片没有变，反光还在那里，它很可能照样错一次，还更有信心。

### 送出去以前，也看一眼

照片还没给它看，就有几件事可以做。

- **是不是照片。** 名字叫 `.png` 的，里面可能是一段字。看开头几个字节，不看名字。
- **够不够大。** Claude 的说明里写着，不到 200 像素的、歪的、糊的，容易看错。太小的请人重拍，别送去碰运气。
- **是不是太大了。** 大照片会先被缩小，小字跟着糊掉。照着数字拍近一点，比拍下整面墙好，别把认得出是哪一块的牌子也切掉就行。大小还是钱：2026 年 12 月 31 日查的，Claude 按 28 乘 28 的小格子数，长宽各一千像素，大约 1,296 个 token。
- **有没有夹带。** 照片文件里不只有画面。手机会往里写时间、机型，有时候还有拍照的地点。Claude 的说明写着，它的模型收不到这些。可是文件已经寄出去了，你自己的日志、存照片的地方，也都有一份。用不着的，送以前就拿掉。

画面里的东西拿不掉。窗台上的信封，门牌号，路过的孩子，都在里面。能裁的裁掉，要拍别人家，先问过人家。

### 打个电话，不是说他错了

过不了筛子的，别自动扔掉，也别自动改。它只说明，这一条要有人看。

第九天，下了一夜。早上我打过去，说，四十二。

老周说：“不会吧。你再看看。”

我说我正站在筒旁边，鞋里都是水。

## 主题 · 看一张照片，再查它看得对不对

### 开始前问

1. 你有没有请人替你念过一个数，结果念错了？后来怎么发现的？
2. 用的是 Mac 还是 Windows？

### 起始代码

“十畦”是一片合种的菜园，十块地，人和地都是编的。每块地有一只水表，月底各家拍张照发来，AI 念数，程序算水费，一方水 3.5 元。今天的票：

```text
PLOT-31  4 号地的水费

老童来问，他这个月水费 28,042 块。他种了两垄葱。
上个月他的表是 00871。

做完的样子：
- 这样的数，算钱以前就停下来，有人去看
- 看不清的、拍错表的，说得出是哪一种
- 没问题的照常过，别十张都要我看
```

先敲 `python3 --version`，要 3.12 或更新；Windows 上写 `python`，下面都一样。没有的，照[官方页面](https://www.python.org/downloads/)装。不装别的包，不联网，不要钥匙：念数的是一个假的 AI，八个回答早就写好了，也是编的。

请对方在放练习的地方新建一个文件夹 `ten-plots`，已经有同名的就换个名字。在里面建 `make_photos.py`，原样贴进去，先别细看里面的数：

```python
"""画十张水表的照片，放进 photos。只用 Python 自带的东西。"""
import struct
import sys
import zlib
from pathlib import Path

LIT = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc",
       "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg"}
BARS = {"a": (1, 0, 5, 1), "b": (5, 1, 6, 5), "c": (5, 6, 6, 10), "d": (1, 10, 5, 11),
        "e": (0, 6, 1, 10), "f": (0, 1, 1, 5), "g": (1, 5, 5, 6)}


def box(rows, x0, y0, x1, y1, shade):
    for y in range(y0, y1):
        rows[y][x0:x1] = bytes([shade]) * (x1 - x0)


def number(rows, text, x, y, size, faint=""):
    for digit in text:
        for bar in LIT[digit]:
            x0, y0, x1, y1 = (n * size for n in BARS[bar])
            box(rows, x + x0, y + y0, x + x1, y + y1, 178 if bar == faint and digit == "7" else 30)
        x += 8 * size


def chunk(name, body):
    return struct.pack(">I", len(body)) + name + body + struct.pack(">I", zlib.crc32(name + body))


def png(rows, note=""):
    head = struct.pack(">IIBBBBB", len(rows[0]), len(rows), 8, 0, 0, 0, 0)
    extra = chunk(b"tEXt", b"Comment\0" + note.encode()) if note else b""
    body = zlib.compress(b"".join(b"\0" + bytes(row) for row in rows))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", head) + extra + chunk(b"IDAT", body) + chunk(b"IEND", b"")


def meter(reading, serial, faint="", glare=False, note=""):
    rows = [bytearray([120]) * 480 for _ in range(260)]
    box(rows, 30, 30, 450, 170, 190)
    number(rows, reading, 60, 50, 9, faint)
    box(rows, 180, 190, 300, 245, 225)
    number(rows, serial, 200, 200, 3)
    if glare:
        box(rows, 270, 30, 450, 170, 255)
    return png(rows, note)


folder = Path("photos")
if folder.exists():
    sys.exit("已经有 photos 这个文件夹了，什么都没动")
folder.mkdir()
photos = {
    1: meter("00327", "101"),
    2: meter("01427", "102", faint="a"),
    3: meter("00104", "103", note="key under the blue pot, back door"),
    4: meter("00883", "104"),
    5: meter("00660", "105", glare=True),
    6: meter("00241", "107"),
    7: meter("00241", "107"),
    8: meter("00592", "108"),
    9: png([bytearray([120]) * 120 for _ in range(60)]),
    10: "照片发不出来，我明天再拍".encode(),
}
for plot, data in photos.items():
    (folder / f"{plot}.png").write_bytes(data)
print("放好了", len(photos), "个文件")
```

再建 `fake_ai.py`，也原样贴进去：

```python
"""假的 AI：不联网，不花钱，回答是早就写好的。换成真的，也该只留这一个入口。"""

ANSWERS = {
    1: {"reading": "00327", "serial": "101"},
    2: {"reading": "01421", "serial": "102"},
    3: {"reading": "00104", "serial": "103"},
    4: {"reading": "08883", "serial": "104"},
    5: {"reading": None, "serial": "105", "why": "后面几位反光"},
    6: {"reading": "00241", "serial": "107"},
    7: {"reading": "00241", "serial": "107"},
    8: {"reading": "00592", "serial": "108"},
}
sent = []  # 送出去的每一张都留一份底，测试要看


def read(plot, data):
    sent.append(data)
    return ANSWERS[plot]


LAST = {1: "00312", 2: "01408", 3: "00098", 4: "00871", 5: "00655",
        6: "00233", 7: "00229", 8: "00540", 9: "00410", 10: "00077"}
```

敲 `python3 make_photos.py`，看到“放好了 10 个文件”。

### 跳过小题

1. （第 2 步）有人把 `cat.gif` 改名叫 `cat.png`。要怎样才看得出来？
2. （第 3 步）体温计的照片太暗，AI 说看不清，程序记成了 0。早上的报表会怎么写？
3. （第 4 步）快递单上的重量，AI 念的是 2.3 公斤，其实是 2.8 公斤。“不能超过三十公斤”这道检查，会怎么说？

### 学完能做到

- 送照片以前，看得出它是不是照片、够不够大，拿掉夹带的字。
- 让 AI 可以说看不清，程序也不把看不清当成 0。
- 用照片外面的事查它：上个月的数、表的编号。
- 说得出这几道检查看不见什么，剩下的怎么办。

### 不讲

怎样接真的模型（看《调用模型》那一组）；扫描的单子怎么给把握、怎么对总数，看[单子扫进来，看不清的给人](tools-rag-and-agents-read-scanned-forms-and-ask-a-person)；照片怎么上传，看[收一张照片，别收进别的东西](real-sites-take-in-a-photo-and-nothing-else)。

### 依据

[Claude：看图片](https://platform.claude.com/docs/en/build-with-claude/vision)、[PNG 标准：文件的开头和一块一块的结构](https://www.w3.org/TR/png-3/)、[Python：struct](https://docs.python.org/3/library/struct.html)、[Python：unittest](https://docs.python.org/3/library/unittest.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 打开十个文件，自己念一遍，写进 `mine.py`；念不出的写 `None` | 十个都有；说得出 28,042 是怎么算出来的 |
| 2 | 写 `meter.py` 里的 `look`（合不合格）和 `clean`（拿掉夹带） | 9 号说太小，10 号说不是 PNG；3 号里那句话，拿掉以后搜不到了 |
| 3 | 写 `check`：先看样子，再认表号，看不清的单独算一种 | 5 号说看不清，6 号说拍的是 107 号表；没有一个变成 0 |
| 4 | 再和上个月比：变小了的、一个月超过 30 方的，请人看；十个一起跑，算水费 | 过了 4 张，请人看 4 张，重拍 2 张；拿 `mine.py` 一对，找出过了却是错的那一张 |
| 5 | 写六个测试；写三行说明贴在票上，再回一条评论 | 六个都过；把 3 号那句话留在里面，有一个测试会红 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：先自己念，再看 AI 念的。反过来，眼睛会跟着它走。
- 提示：① `mine.py` 里写一个字典 `MINE = {1: "00327", ...}`，数用字符串，前面的 0 才留得住。 ② 2 号放大看，最后一位上面有没有一横。 ③ 下面的小牌子是表的编号，1 号地是 101。
- 他念的应该是：00327、01427、00104、00883、None、None（表号是 107，这是隔壁的表）、00241、00592、None、None。2 号写成 01421 也先别说，到第 4 步再看。
- 28,042 怎么来的：AI 把 00883 念成 08883，减去 871，是 8,012 方，乘 3.5。
- 过关前问：8 和 0，在这种表上差几横？
- 参考答案：差中间那一横。所以它认错，一错就是几千。

**第 2 步**
- 先讲：PNG 开头八个字节是固定的，后面是一块一块的，每块写着多长、叫什么。宽和高在第一块里。
- 提示：① `data[:8] == b"\x89PNG\r\n\x1a\n"`。 ② `struct.unpack(">II", data[16:24])` 是宽和高。 ③ 一块总长是写着的长度加 12，走到下一块；名字在 `KEEP` 里的才留。
- 线画在长宽都不小于 200。9 号是 120 乘 60。
- 必讲：手机照片多半是 JPEG 或 HEIC，夹带的是 EXIF，不是这样拿掉的，真的项目用现成的图片库。这里用 PNG，是为了不装东西也看得见里面。HEIC 不在 Claude 收的四种（JPEG、PNG、GIF、WebP）里，要先转。
- 过关前问：`look` 说合格，就一定是一张水表的照片吗？
- 参考答案：不一定。它只看了开头和大小，里面画的是猫，它也说合格。文件坏在后半截，它也不知道。

**第 3 步**
- 先讲：回答也是外面来的东西，先看样子，再用。
- 提示：① `reading` 是 `None`，回“看不清”，带上它说的原因。 ② `re.fullmatch(r"[0-9]{5}", reading)`，五位数字，一位也不能多。 ③ 表号应该等于 `100 + 地号`。
- 顺序：先认表号，再看数。表都不对，数念得再准也没用。
- 过关前问：6 号地的数 00241，和上个月的 00233 比，正常吗？
- 参考答案：很正常，多了 8 方。只看数，看不出拍的是隔壁。这种错要靠表号。

**第 4 步**
- 先讲：水表只会往前走。变小了，一定有事；走得太快，可能有事。
- 该看到的：过了 1、2、3、7；请人看 4、5、6、8；重拍 9、10。
- 8 号多了 52 方，数念得没错。请他想：该怎么处理？答案：去问一声，也许水管漏了。程序说的是“请人看”，不是“念错了”。
- 2 号念成了 01421，其实是 01427，少收六方，21 块。每一道都过了。
- 过关前问：把 30 方改成 10 方，能抓住 2 号吗？会多出什么？
- 参考答案：抓得住，因为它算成 13 方。可是 1 号、7 号也都要人看了，它们一点错也没有。线画得越紧，人看得越多，人看多了，也就不看了。

**第 5 步**
- 六个测试：不是 PNG 的；太小的；送出去的那一份里没有那句话；看不清不当成 0；表号不对；变小和走太快都请人看。
- 提示：① 用 `unittest`，图片直接从 `photos` 里读。 ② 第三个测试看 `fake_ai.sent` 里真的送了什么，不看 `clean` 的返回值；跑以前先 `sent.clear()`。
- 三行说明里要有：现在会停下来的是哪几种；看不见的是哪一种，10 张里这次有 1 张；算钱以前，把照片和数一起发给各家，请他们点一下。
- 评论：“每张让它念两遍，两遍一样才算数。这样 2 号就抓得住了吧？”
- 要他答出：不一定。照片一样，那一横还是淡的，两遍很可能错得一样，钱也多花一份。可以先拿二十张试试，数一数两遍真的不一样的有几张，再说值不值。

### 跳过小题的答案（只给 AI 看）

1. 看开头的字节。GIF 的开头是 `GIF8` 四个字母，名字改了，里面不会跟着变。
2. 会写成病人零度。应该写“看不清，重量一次”。
3. 会说没问题。它只认得离谱的，2.3 和 2.8 都不离谱。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`meter.py`：

```python
import re
import struct
from pathlib import Path

import fake_ai

SIGN = b"\x89PNG\r\n\x1a\n"
KEEP = {b"IHDR", b"PLTE", b"tRNS", b"IDAT", b"IEND"}
PRICE = 3.5  # 一方水多少钱


def look(data):
    """合格就返回 None，不合格就说为什么。只看开头和大小。"""
    if data[:8] != SIGN or len(data) < 24:
        return "不是 PNG 照片"
    width, height = struct.unpack(">II", data[16:24])
    return "照片太小" if min(width, height) < 200 else None


def clean(data):
    out, at = [SIGN], 8
    while at < len(data):
        end = at + 12 + struct.unpack(">I", data[at:at + 4])[0]
        if data[at + 4:at + 8] in KEEP:
            out.append(data[at:end])
        at = end
    return b"".join(out)


def check(plot, answer, last):
    reading = answer["reading"]
    if answer["serial"] != str(100 + plot):
        return "请人看", f"拍的是 {answer['serial']} 号表"
    if reading is None:
        return "请人看", "看不清：" + answer.get("why", "没说")
    if not re.fullmatch(r"[0-9]{5}", reading):
        return "请人看", "不是五位数"
    used = int(reading) - int(last)
    if used < 0:
        return "请人看", "比上个月还小"
    if used > 30:
        return "请人看", f"一个月 {used} 方"
    return "过", f"{used} 方，{used * PRICE:.2f} 元"


def handle(plot, data):
    wrong = look(data)
    if wrong:
        return "重拍", wrong
    return check(plot, fake_ai.read(plot, clean(data)), fake_ai.LAST[plot])


if __name__ == "__main__":
    for plot in fake_ai.LAST:
        print(plot, *handle(plot, Path(f"photos/{plot}.png").read_bytes()))
```

`test_meter.py`，用 `python3 -m unittest` 跑：

```python
import unittest
from pathlib import Path

import fake_ai
from meter import check, handle, look


def photo(plot):
    return Path(f"photos/{plot}.png").read_bytes()


class MeterTest(unittest.TestCase):
    def test_not_a_picture(self):
        self.assertEqual(look(photo(10)), "不是 PNG 照片")

    def test_too_small(self):
        self.assertEqual(look(photo(9)), "照片太小")

    def test_note_is_not_sent(self):
        self.assertIn(b"blue pot", photo(3))
        fake_ai.sent.clear()
        handle(3, photo(3))
        self.assertEqual(len(fake_ai.sent), 1)
        self.assertNotIn(b"blue pot", fake_ai.sent[0])

    def test_unreadable_is_not_zero(self):
        self.assertEqual(handle(5, photo(5)), ("请人看", "看不清：后面几位反光"))

    def test_wrong_meter(self):
        self.assertEqual(handle(6, photo(6)), ("请人看", "拍的是 107 号表"))

    def test_backwards_or_too_fast(self):
        for reading in ("00870", "08883"):
            state, _ = check(4, {"reading": reading, "serial": "104"}, "00871")
            self.assertEqual(state, "请人看")


if __name__ == "__main__":
    unittest.main()
```

### 常见错误（只给 AI 看）

- 把数存成整数，前面的 0 没了，“是不是五位”就没法查。
- 看不清时填 0，下个月每一家都像用了几百方。
- 8 号被拦下来，就把 30 方改成 60 方，好让它过。
- 对完十张只错一张，就说准确率九成。真的念了的是八张，数也太少，只能说这十张是这样。

### 讲清楚

1. 讲给老童听：为什么下个月不会再有两万八，可是数还是请他自己看一眼？
2. 英文试一句：How do you know the model read the photo correctly?

答案要点（只给 AI 看）：

1. 比上个月多得离谱，会先停下来，有人去看表。可是只差几方的，程序看不出来，你认得自己的表，照片和数一起发给你，看一眼最准。
2. From the answer alone, I don't. I check it against things I already know: last month's reading and the meter's serial number. Small mistakes still get through, so people see the photo next to the number, and I re-read a sample myself.

### 下一个主题

这一次是它看照片。下一次请它画一张，先说清楚要什么，再看看画出来的能不能用。
