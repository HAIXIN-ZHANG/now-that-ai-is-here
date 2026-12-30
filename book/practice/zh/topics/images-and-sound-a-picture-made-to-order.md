---
name: 请它画一张：说清楚，查一遍，标出来
line: 画得很好看，就是不是那只猫。
need: 会写一点 Python（函数、字典、读文件），做过“看一张照片，再查它看得对不对”更好
time: 约 55 分钟
out: 一张能照着查的画图单，一个查得出尺寸和留白的小程序，和一张写着谁要的、谁看过的卡
checked: 2026-12-31
---
## 讲解

奶奶请人给家里的猫画一张像，照片没有带，只说，黄的，胖，很神气。

画送来了，黄的，胖，很神气。两只耳朵竖得笔直。

奶奶家的猫，左边那只耳朵少半截。

### 它把没说的，都补上了

请 AI 画图，说一句“画一只胖黄猫”，它真的能画，几秒钟就好。你没说的那些，它也不会来问。背景是什么、光从哪边来、几只耳朵，它都照最常见的样子补上。补得很自然，所以更不容易发现。

所以先想清楚，哪几样错了就不能用。别的，随它去。

- **给谁看，放在哪。** 手机上的小图，和一面墙，不是一回事。
- **一定要有的，一定不能有的。** 几样东西，几个人，哪里要空着。
- **多大，横的竖的。** 一开始就要对的形状，比画好了再裁强。

最后那样，算一下就知道：

```python
width, height, want = 1024, 1024, 1200 / 630

keep = width / want
print(f"裁成横图，高只剩 {keep:.0f}，切掉了 {1 - keep / height:.0%}")
```

打印出来：

```text
裁成横图，高只剩 538，切掉了 48%
```

一张方的裁成横的，差不多一半没了。猫的耳朵，多半就在那一半里。

### 字别让它写

画里要有日期、店名、价钱，它有时候写得对，有时候少一笔，有时候是一个不存在的字。现在好多了，可是你还是得一个字一个字地看，改一个字，又要重画一张，这一张里别的地方又变了。

省事的办法是，请它把那一块空出来，字放在网页上，压在图的上面。字是真的字，改得动，搜得到，看不见图的人，读屏的软件也念得出来。

### 哪些程序查，哪些人看

大小对不对，左边空不空，文件是不是太大，程序查，每一张都查。

蜡烛是不是五支，手有没有六根指头，像不像哪个真的人，有没有别人家的商标，要人看。也可以请另一个 AI 先看一遍，它也会数错，所以只能帮忙，不能替你点头。

### 能不能用，标不标

这一段是 2026 年 12 月 31 日查的，各地不一样，也会变，不是法律意见。真的要拿去卖、拿去印，问懂的人。

- **它归谁。** 美国版权局 2025 年 1 月说过，只写了一句提示，画出来的不算你的作品；你自己画进去、改出来、编排出来的那部分，才可能算。别的地方另有说法。
- **能不能拿去做生意。** 看你用的那一家的条款，看完记下哪天看的。
- **像真的人，像真的事。** 没有答应过的真人，别画。欧盟的规矩从 2026 年 8 月 2 日起，看着像真人真事、会让人当真的图，用它的人要说明是 AI 做的。
- **标出来。** 中国从 2025 年 9 月 1 日起，在网上发 AI 做的图，发的人要主动说明。就算你那里没有这样的规矩，写一行小字“图片由 AI 生成”，也不费事。

有的图，文件里还带着一段看不见的记录，写着是用什么做的，像 Content Credentials 那样。有是好的，可是换个格式存一遍，它可能就没了；它也只说图是怎么来的，不说图里的事是真的。

所以自己也留一张卡：谁要的，怎么说的，用什么画的，哪天，谁看过。半年以后有人来问，不用去翻聊天记录。

奶奶把那张画挂在门厅里，没有退。

客人来了，问，这是谁家的猫？

奶奶说，是它年轻的时候。

## 主题 · 请它画一张：说清楚，查一遍，标出来

### 开始前问

1. 你请人做过图，或者用 AI 画过图吗？哪一次最不像你要的？
2. 用的是 Mac 还是 Windows？

### 起始代码

“灯下读书会”是编的。票：

```text
READ-5  五周年的图

小禾：读书会五周年了，1 月 17 号聚一次，网站最上面要放一张图。
温馨一点的，有蜡烛。

老许（做网页的）：最上面那张是 1200×630 的横图，左边要放标题，别画东西。

做完的样子：
- 老许拿到就能放上去，不用再裁
- 小禾看过，点了头
- 以后有人问这张图哪来的，答得出
```

先敲 `python3 --version`，要 3.12 或更新；Windows 上写 `python`，下面都一样。没有的，照[官方页面](https://www.python.org/downloads/)装。不装别的，不联网，不花钱：画图的是一台假的，五张画和毛病都是写好的。

新建一个文件夹 `read-five`，已经有同名的就换个名字。在里面建 `fake_painter.py`，原样贴进去，先别看最后那几行：

```python
"""假的画图机：不联网，不花钱。五张画是程序画的，毛病也是故意留的。"""
import struct
import sys
import zlib
from pathlib import Path

WALL, TABLE, WAX, FIRE, INK = (238, 228, 208), (134, 92, 64), (250, 248, 240), (236, 140, 40), (40, 40, 60)
LIT = {"0": "abcdef", "1": "bc", "7": "abc"}
BARS = {"a": (1, 0, 5, 1), "b": (5, 1, 6, 5), "c": (5, 6, 6, 10), "d": (1, 10, 5, 11),
        "e": (0, 6, 1, 10), "f": (0, 1, 1, 5), "g": (1, 5, 5, 6)}


def chunk(name, body):
    return struct.pack(">I", len(body)) + name + body + struct.pack(">I", zlib.crc32(name + body))


def png(rows, note=""):
    head = struct.pack(">IIBBBBB", len(rows[0]) // 3, len(rows), 8, 2, 0, 0, 0)
    extra = chunk(b"tEXt", b"Software\0" + note.encode()) if note else b""
    body = zlib.compress(b"".join(b"\0" + bytes(row) for row in rows))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", head) + extra + chunk(b"IDAT", body) + chunk(b"IEND", b"")


def paint(width, height, candles, first, gap, date=""):
    rows = [bytearray(bytes(WALL) * width) for _ in range(height)]

    def box(x0, y0, x1, y1, colour):
        for y in range(y0, y1):
            rows[y][x0 * 3:x1 * 3] = bytes(colour) * (x1 - x0)

    box(0, height - 120, width, height, TABLE)
    for n in range(candles):
        x = first + n * gap
        box(x, height - 320, x + 36, height - 120, WAX)
        box(x + 10, height - 370, x + 26, height - 326, FIRE)
    for at, digit in enumerate(date):
        for bar in LIT[digit]:
            x0, y0, x1, y1 = (n * 10 for n in BARS[bar])
            box(620 + at * 90 + x0, 60 + y0, 620 + at * 90 + x1, 60 + y1, INK)
    return png(rows, "fake-painter")


if __name__ == "__main__":
    folder = Path("tries")
    if folder.exists():
        sys.exit("已经有 tries 这个文件夹了，什么都没动")
    folder.mkdir()
    for name, data in {
        "1.png": paint(1024, 1024, 5, 300, 100),
        "2.png": paint(1200, 630, 5, 120, 200),
        "3.png": paint(1200, 630, 6, 520, 100),
        "4.png": paint(1200, 630, 5, 560, 110, date="0711"),
        "5.png": paint(1200, 630, 5, 560, 110),
    }.items():
        (folder / name).write_bytes(data)
    print("画好了 5 张")
```

### 跳过小题

1. （第 1 步）“画得高级一点”，画回来不高级。能退回去重画吗？
2. （第 3 步）请另一个 AI 数图里有几个人，它说八个。能就这样写进新闻稿吗？
3. （第 4 步）图里带着一段记录，写明是 AI 做的。发到群里，别人存下来再转发，那段记录还在吗？

### 学完能做到

- 把一句“温馨一点的”，变成几条能查的要求。
- 让程序查尺寸和留白，把程序查不了的留给人。
- 把字放在网页上，不画进图里。
- 每张用出去的图，都有一行说明、一段给读屏软件念的话，和一张卡。

### 不讲

哪一家画得好、怎样写出漂亮的风格，不讲。真的图片要用图片库来读，这里的程序只认得这台假画图机存的文件。

### 依据

[美国版权局：AI 做的东西算不算作品，2025 年 1 月 29 日](https://www.copyright.gov/newsnet/2025/1060.html)、[欧盟 AI 法第 50 条](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-50)、[人工智能生成合成内容标识办法](https://www.cac.gov.cn/2025-03/14/c_1743654684782215.htm)、[Content Credentials 是什么，不是什么](https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html)、[W3C：图片的替代文字](https://www.w3.org/WAI/tutorials/images/)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 写 `order.md`：一定要有的、一定不能有的、尺寸、留白；每条标上“程序查”还是“人看” | 至少六条，每一条都答得出“是”或者“不是” |
| 2 | 敲 `python3 fake_painter.py`；写 `check.py` 查尺寸和左边 400 像素空不空 | 1 号说大小不对，2 号说左边不空，3、4、5 号程序看不出毛病 |
| 3 | 打开剩下的三张，照单子用眼睛看 | 说得出 3 号、4 号各错在哪；挑出能用的一张，再请一个人看 |
| 4 | 写 `card`：没人看过就不给开；写上说明和替代文字 | 有一个 `5.card.json`；不写谁看过，会停下来 |
| 5 | 写五个测试；再回一条评论 | 五个都过；说得出重新存一遍，图里那段记录去哪了 |

### 每步怎么带（只给 AI 看）

**第 1 步**
- 先讲：“温馨”没法查，“五支点着的蜡烛”可以查。先替小禾把想的说出来，再去问小禾是不是。
- 他的单子里该有：横的，1200×630；左边 400 像素空着；正好五支蜡烛；图里没有字；没有真的人；没有商标。
- 必讲：日期放在网页上，不放进图里。1 月 17 号写错成 7 月 11 号，两百个人跑空。
- 过关前问：“温馨一点”就这么丢掉吗？
- 参考答案：不丢。写在“随它去”那一栏，当口味说给画图的听，不拿它来判过不过。

**第 2 步**
- 先讲：从省事的查起，大小不对的，后面不用看了。
- 提示：① 宽和高在 PNG 的第一块里。 ② 把 `IDAT` 接起来，用 `zlib` 解开，每一行前面多一个字节。 ③ 一行的左边 400 像素，要和这一行最左边那个点颜色一样，才算空。
- 该看到的：1 号是 1024×1024；2 号有 244 行画了东西。
- 真的照片墙面不会每个点都一样，要容一点差。真的项目用图片库。
- 过关前问：1 号裁一下不就行了？
- 参考答案：裁成横的，要切掉快一半，蜡烛就没了头。请它照对的形状重画。

**第 3 步**
- 先讲：程序说“看不出毛病”，不是“没有毛病”。
- 该看到的：3 号是六支蜡烛；4 号多了 0711，日期还是错的；5 号可以用。
- 提示：照着单子一条一条看，别先问自己喜不喜欢。
- 过关前问：4 号把那几个数字涂掉，能不能用？
- 参考答案：能，涂过要再看一遍，也要在卡上写明改过。不过 5 号本来就好，用 5 号。

**第 4 步**
- 先讲：图用出去以后，文件会被改名、裁剪、转存。卡是自己的，跟着这张图走。
- 卡上要有：文件的指纹、用什么画的、怎么说的、谁看过、哪天、给人看的那一行说明、替代文字。
- 替代文字写图里有什么：“木桌上五支点着的蜡烛”。不写“一张温馨的图片”。
- 说明那一行，放在人看得到的地方。要不要标、怎么标，照发的那个地方的规矩，讲解里那几条是查的那天的。
- 过关前问：指纹有什么用？
- 参考答案：半年后看到一张很像的，算一下，就知道是不是当时点过头的那一张。改过一个点，就不一样了。

**第 5 步**
- 五个测试：尺寸不对；左边不空；六支蜡烛程序看不出来；没人看过就不给开；重新存一遍，那段记录没了。
- 第三个测试看着奇怪，是故意的：把程序看不见的写成测试，后来的人就不会以为它看得见。
- 小禾的评论：“五号有点素。能不能照着那位很有名的插画家的样子再来一张？还有，把老许抱着蜡烛的照片也放进去。”
- 要他答出：老许的照片，先问老许答不答应，也看用的那一家会怎么用传上去的图。照着在世的画家画，容易让人以为是那位画的，法律上各地说法不一；说出想要的样子，暖黄的灯、粗一点的线，别点名字，真的喜欢那位的画，就去约一张。

### 跳过小题的答案（只给 AI 看）

1. 说不清。没有写什么叫高级，两边都有理。先找两张你觉得高级的，说出它们有什么。
2. 不能。它会数错，人多的时候更容易。自己数一遍。
3. 多半不在了。很多软件转存的时候会把它去掉。看得见的那一行，也要写在图的旁边。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`check.py`，看过以后敲 `python3 check.py 小禾`：

```python
import hashlib
import json
import struct
import sys
import zlib
from pathlib import Path

ORDER = {"size": (1200, 630), "empty_left": 400}  # 左边 400 像素要空着，放字


def parts(data):
    at = 8
    while at < len(data):
        long = struct.unpack(">I", data[at:at + 4])[0]
        yield data[at + 4:at + 8], data[at + 8:at + 8 + long]
        at += 12 + long


def read(data):
    """只认得这台假画图机存的 PNG。真的图片用现成的图片库来读。"""
    found = list(parts(data))
    width, height, depth, kind = struct.unpack(">IIBB", found[0][1][:10])
    if (depth, kind) != (8, 2):
        raise ValueError("不是这台画图机存的")
    raw, line = zlib.decompress(b"".join(body for name, body in found if name == b"IDAT")), width * 3 + 1
    return width, height, [raw[y * line + 1:(y + 1) * line] for y in range(height)]


def problems(data):
    width, height, rows = read(data)
    if (width, height) != ORDER["size"]:
        return [f"大小是 {width}×{height}"]
    left = ORDER["empty_left"] * 3
    busy = [y for y, row in enumerate(rows) if row[:left] != row[:3] * ORDER["empty_left"]]
    return [f"左边不空，有 {len(busy)} 行画了东西"] if busy else []


def note(data):
    return [body.split(b"\0")[1].decode() for name, body in parts(data) if name == b"tEXt"]


def card(name, asked, looked):
    """一张图一张卡。没有人看过，就不给开。"""
    data = Path(name).read_bytes()
    if problems(data) or not looked:
        raise ValueError("还不能用")
    return {"file": name, "sha256": hashlib.sha256(data).hexdigest(), "made_with": note(data) or ["不知道"],
            "asked": asked, "looked_by": looked, "day": "2026-12-31",
            "label": "图片由 AI 生成", "alt": "木桌上五支点着的蜡烛"}


if __name__ == "__main__":
    for path in sorted(Path("tries").glob("*.png")):
        print(path.name, problems(path.read_bytes()) or "程序看不出毛病")
    if len(sys.argv) > 1:
        made = card("tries/5.png", "五周年的横图，五支蜡烛，左边空着，不要字", sys.argv[1])
        Path("5.card.json").write_text(json.dumps(made, ensure_ascii=False, indent=2), encoding="utf-8")
        print("写好了 5.card.json")
```

`test_check.py`，用 `python3 -m unittest` 跑：

```python
import unittest
from pathlib import Path

from check import card, note, problems, read
from fake_painter import png


def tried(number):
    return Path(f"tries/{number}.png").read_bytes()


class PictureTest(unittest.TestCase):
    def test_wrong_size(self):
        self.assertEqual(problems(tried(1)), ["大小是 1024×1024"])

    def test_left_is_busy(self):
        self.assertIn("左边不空", problems(tried(2))[0])

    def test_program_cannot_count_candles(self):
        self.assertEqual(problems(tried(3)), [])

    def test_nobody_looked(self):
        with self.assertRaises(ValueError):
            card("tries/5.png", "五支蜡烛", "")

    def test_note_is_lost_when_saved_again(self):
        self.assertEqual(note(tried(5)), ["fake-painter"])
        self.assertEqual(note(png(read(tried(5))[2])), [])


if __name__ == "__main__":
    unittest.main()
```

### 常见错误（只给 AI 看）

- 单子上写满了形容词，没有一条查得出。
- 程序过了，就当人也看过了。
- 日期写进图里，改期的时候要重画。
- 以为图里带着记录，就不用在旁边写说明了。

### 讲清楚

1. 讲给小禾听：为什么三张程序都说没毛病，最后只留了一张？
2. 英文试一句：How do you check an AI-generated image before you publish it?

答案要点（只给 AI 看）：

1. 程序只量了大小，看了左边空不空。六支蜡烛、写错的日期，它都看不出来，要人照着单子看。
2. I turn the brief into yes-or-no checks. Code checks the size and the empty space. A person checks the count, the text, faces and logos. Then I label it as AI-generated, write the alt text, and keep a record of the prompt, the tool, the date and who approved it.

### 下一个主题

看和画都做过了。下一次给它一段录音，看它听成了什么。
