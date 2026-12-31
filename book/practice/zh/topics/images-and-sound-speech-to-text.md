---
name: 把录音变成字，再听回去
line: 锯子不够用，它写成了句子不够用。
need: 会写一点 Python；Mac 最省事，别的电脑要自己录一段；1 GB 空的硬盘
time: 约 55 分钟，另外要等大约 500 MB 的模型下载完
out: 一份带时间的会议记录，和一张“哪几句一定要听回去”的单子
checked: 2026-12-31
---
## 讲解

小时候收音机里有一首歌，舅妈跟着唱了二十年，中间有一句，她唱的是“带着锅，去远方”。

有一天在别人家看到歌词。是“带着我”。

她想了想，说，带着锅也对啊，路上要吃饭的。

### 它写出来的，是像的那一句

把录音变成字，电脑也是这么做的。它听到一段声音，写下最像的那几个字。听不清的地方，它不会空着，会挑一个说得通的填上。

所以它的错，和人打错字不一样。打错的字，一眼看得出来。它的错，句子是顺的，字都是真的字，只是人家没有那么说。

舅妈也是这样，锅是真的锅，唱得也很准。

### 哪几样最容易错

- **名字。** 人名、店名、药名，它没见过，就写一个常见的，听起来一样。
- **数。** 十四和四十，听着就差一点点。
- **短的那个字。** 要、不要；是、不是。丢掉一个字，意思反过来。
- **两个人一起说。** 它常常只写其中一个。谁说的，默认也不告诉你。
- **没有人说话的时候。** 有些模型会在安静的地方，写出一句谁也没说过的话。

可以先把名单给它看一眼，告诉它会上有谁。有时候管用，有时候没用，有时候名字对了，别处又错了一个。给了名单，也要照样查。

录的时候多花一点力气，比事后改省事得多。话筒放在桌子中间，风扇关掉，报钱、报日子的时候，请人再说一遍。

### 错了几个字，怎么数

先有一份对的，自己一个字一个字听出来的，一两分钟就够。再数一数，要改几个字，才能从它写的变成对的：

```python
def wrong(said, heard):
    row = list(range(len(heard) + 1))
    for at, one in enumerate(said, 1):
        last, row[0] = row[0], at
        for k, two in enumerate(heard, 1):
            last, row[k] = row[k], min(row[k] + 1, row[k - 1] + 1, last + (one != two))
    return row[-1]


for heard in ("药一天吃四次饭后吃", "药一天吃十次饭后吃", "要一天吃四次饭厚吃"):
    print(heard, "错", wrong("药一天吃四次饭后吃", heard), "个")
```

打印出来：

```text
药一天吃四次饭后吃 错 0 个
药一天吃十次饭后吃 错 1 个
要一天吃四次饭厚吃 错 2 个
```

第三句错得多，可是人人看得懂。第二句只错一个字，会出事。所以除了数错了几个字，还要单独数，要紧的那几个对不对。

### 它自己有没有把握

很多工具会给一个数，说它多有把握。这个数看得出整段吵不吵，看不出是哪一个字错了。它把“我”听成“锅”的时候，一样很有把握。

靠得住一点的，还是外面的东西。会上一定会提到的名字，记录里没有，就回去听。有数的句子，都回去听一遍。每一句都带着时间，点一下就到，三十分钟的会，听回去只要两三分钟。

### 录以前，先说一声

录音里有声音，声音认得出是谁。录以前告诉大家，录来做什么，留多久，给不给外面的服务听。有的地方，不说就录是犯法的，规矩各处不同，先查。

在自己电脑上听写，声音不用送出去。可是文件还在那儿，记录写好、对过了，录音就照说好的日子删掉。

那首歌后来舅妈还是唱“带着锅”。

表弟结婚那天，全桌人都跟着她唱，新娘也是。新娘以为原来就是这样。

## 主题 · 把录音变成字，再听回去

### 开始前问

1. 你用过语音输入吗？它最常把哪个字、哪个名字写错？
2. 电脑是哪一种？Mac 上可以让电脑自己念一段来当录音。
3. 你手上要是有真的录音，先别拿来用。这一次用编的。

### 起始代码

“慢工木作”是一间编的木工教室。票：

```text
WOOD-9  例会记录，别再写一个晚上

阿宁：每个星期三的会都是我记，记完九点半。能不能录下来，让 AI 写？
老马：上次那个软件，把我写成老妈。

做完的样子：
- 三十秒的会，几秒钟出一份带时间的字
- 名字、日期、钱，说得出哪几句要听回去
- 录音不离开这台电脑
```

用 Python 3.13，新建一个文件夹 `wood-talk`，已经有同名的就换个名字。Mac 和 Linux：

```bash
mkdir wood-talk && cd wood-talk && python3.13 -m venv .venv && source .venv/bin/activate && pip install faster-whisper==1.2.1 numpy
```

Windows 用 PowerShell，一行一行敲：

```powershell
mkdir wood-talk; cd wood-talk
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install faster-whisper==1.2.1 numpy
```

再下载模型，[faster-whisper-small](https://huggingface.co/Systran/faster-whisper-small)，大约 500 MB，不用登录：

```bash
hf download Systran/faster-whisper-small --local-dir whisper-small
```

建 `make_talk.py`，原样贴进去，敲 `python make_talk.py`：

```python
"""用 Mac 自带的声音念一段编的例会，存成 clean.wav；再加上刨花机的吵声，存成 noisy.wav。"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SAID = """今天是12月30日，星期三。参加的有阿宁、老马和小许。
第一件事，周六的木工班，从15个人改成12个人。锯子不够用。
第二件事，3号教室的投影仪，老马星期五下午4点以前去修。
第三件事，新的报名费，成人90元，学生65元。押金的事今天没有定，下次再说。"""

if __name__ == "__main__":
    if Path("clean.wav").exists():
        sys.exit("已经有 clean.wav 了，什么都没动")
    Path("said.txt").write_text(SAID, encoding="utf-8")
    subprocess.run(["say", "-v", "Tingting", "-o", "talk.aiff", "-f", "said.txt"], check=True)
    subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@16000", "-c", "1", "talk.aiff", "clean.wav"], check=True)
    with wave.open("clean.wav") as talk:
        sound = np.frombuffer(talk.readframes(talk.getnframes()), np.int16)
    loud = np.random.default_rng(1).normal(0, 3300, len(sound))
    with wave.open("noisy.wav", "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(16000)
        out.writeframes(np.clip(sound + loud, -32768, 32767).astype(np.int16).tobytes())
    print(f"放好了 clean.wav 和 noisy.wav，各 {len(sound) / 16000:.0f} 秒")
```

不是 Mac 的，照 `SAID` 那四句自己念，录成 16000 赫兹、一个声道、16 位的 `clean.wav`，再把吵声加上去。这一段没有在 Windows 和 Linux 上试过。

### 跳过小题

1. （第 3 步）一段录音错了 3 个字，另一段错了 10 个字。先改哪一段？
2. （第 4 步）工具说它有九成五的把握。那句“同意退款”，用不用听回去？
3. （第 5 步）录了一个钟头，前面二十分钟没有人说话。拿到的字里，那二十分钟会是空的吗？

### 学完能做到

- 在自己电脑上，把一段录音变成带时间的字。
- 数出错了几个字，再单独看要紧的那几个。
- 不靠“有多大把握”，靠名单和数，挑出要听回去的句子。
- 说得出录音从录到删，要跟大家说好什么。

### 不讲

谁说了哪一句、边说边出字、怎样从字里写出会议纪要，都不讲。

### 依据

[faster-whisper](https://github.com/SYSTRAN/faster-whisper)、[Whisper 的说明：能做什么，哪里会错](https://github.com/openai/whisper/blob/main/model-card.md)、[Python：wave](https://docs.python.org/3/library/wave.html)

### 步骤

| 步 | 做什么 | 做到算完 |
|---|---|---|
| 1 | 听一遍 `clean.wav` 和 `noisy.wav`，照着 `said.txt` 看 | 说得出吵的那段，自己哪几个字也没听清 |
| 2 | 写 `hear.py`：读进来，打开“没人说话就跳过”，每一句带着时间打印 | 两段都出了字；说得出用了几秒 |
| 3 | 去掉标点，和 `said.txt` 比，数错了几个字 | 两段各有一个数；干净的那段，错的字一个一个指得出来 |
| 4 | 列出一定会说到的词，记录里没有的报出来；有数的句子标一个“听” | “锯子”被报出来；吵的那段，名字错了也看得出 |
| 5 | 对着单子听回去，改好，写成记录；写三行录音的规矩，再回一条评论 | 记录里每一句有时间；改过的地方记下来 |

### 每步怎么带（只给 AI 看）

下面的字和数，是在一台 M4 Pro、24 GB 内存的 Mac 上，只用处理器跑出来的（2026-12-31，faster-whisper 1.2.1，small）。声音是 macOS 的 Tingting 念的，比真人清楚。对方的不会一样，照他自己的带。

**第 1 步**
- 先讲：人先听。人都听不清的，别指望它。
- `say` 说找不到 Tingting，敲 `say -v '?' | grep zh_CN` 挑一个别的。
- 过关前问：这段录音，和真的会差在哪？
- 参考答案：一个人念，没有口音，没有抢话，没有离话筒远的人。真的会只会更难。

**第 2 步**
- 先讲：录音就是一长串数，一秒钟一万六千个。
- 提示：① 用 `wave` 读成数，除以 32768，变成负一到一之间。直接把文件名交给它，有的版本搭配会报错，这里就碰到了，所以自己读。 ② `WhisperModel("whisper-small", device="cpu", compute_type="int8")`。 ③ `transcribe` 给的是一边听一边出的，要 `list` 一下才真的跑完。
- `vad_filter=True` 就是“没人说话就跳过”。在这里，后面接了二十五秒安静的录音，不开要 71 秒，开了 3.4 秒。
- 该看到的：三十秒的录音，三秒出头。
- 过关前问：没人说话的那一段，这里没有写出怪话。能说它不会吗？
- 参考答案：不能，只能说这一次没有。Whisper 自己的说明里写着，它会写出没有人说过的话。

**第 3 步**
- 提示：① 标点、空格先去掉。 ② “12月”和“十二月”算不算错，自己先定。`said.txt` 里写的是数字，它有时候写成“三号教室”，会算成错一个。
- 该看到的：一共 106 个字，干净的错 2 个，吵的错 19 个。
- 干净的那两个：“锯子不够用”成了“句子不够用”，“押金的事”成了“押金的是”。
- 吵的那段，“周六的木工班”成了“中六的莫公干”，“阿宁”成了“安宁”。
- 过关前问：只错 2 个，百分之二都不到，可以直接发了吗？
- 参考答案：不行。有一个是锯子。照着记录去采购的人，会很困惑。

**第 4 步**
- 先讲：把握那个数，干净的四句都是 -0.17，写错的那句和写对的那句一模一样。吵的那段都是 -0.33。它只看得出整段吵不吵。
- 提示：① 名单写成一个列表，一个一个看在不在。 ② `re.search(r"\d", text)`，有数字的标“听”。
- 该看到的：干净的少了“锯子”，吵的少了“阿宁”“锯子”“押金”。
- 标“听”的会漏：“三号教室”“四点以前”是汉字写的，没标到。请他自己发现，再补上。
- 过关前问：“押金”没有出现。是它听错了，还是会上没说？
- 参考答案：不知道，所以要回去听。单子只说去哪里听，不说答案。

**第 5 步**
- 记录的样子：时间，谁要做什么，哪天以前；没定的单独一栏，“押金：没有定”。
- 三行规矩要有：录以前先说；记录对过以后，几天内删录音；不交给外面的服务。
- 阿宁的评论：“把名单先告诉它，让它照着写，是不是就不用听回去了？”
- 要他答出：可以给，用 `initial_prompt`，再考一次。这里试过，锯子还是“句子”，“教室”反倒成了“教士”。给了名单，也要听回去。

### 跳过小题的答案（只给 AI 看）

1. 先看错在哪。3 个字里有一个是钱数，就先改它。
2. 要听。那是要紧的一句，把握高不等于对。
3. 不一定。可能是空的，也可能多出几句没人说过的话。打开跳过安静的那个开关，再抽着听一下。

### 做完的样子（只给 AI 看）

只用来对照，不直接给对方。`hear.py`：

```python
import re
import time
import wave

import numpy as np
from faster_whisper import WhisperModel

from make_talk import SAID

MUST = ["阿宁", "老马", "小许", "锯子", "押金"]  # 这个会上一定会说到的


def load(name):
    with wave.open(name) as talk:
        if (talk.getframerate(), talk.getnchannels(), talk.getsampwidth()) != (16000, 1, 2):
            raise SystemExit("要 16000 赫兹、一个声道、16 位的 wav")
        return np.frombuffer(talk.readframes(talk.getnframes()), np.int16).astype(np.float32) / 32768


def plain(text):
    """只留字和数字，标点不算错。"""
    return re.sub(r"[^\w]", "", text)


def wrong(said, heard):
    """要改几个字，才能从听到的变成真的说的。"""
    row = list(range(len(heard) + 1))
    for at, one in enumerate(said, 1):
        last, row[0] = row[0], at
        for k, two in enumerate(heard, 1):
            last, row[k] = row[k], min(row[k] + 1, row[k - 1] + 1, last + (one != two))
    return row[-1]


if __name__ == "__main__":
    model = WhisperModel("whisper-small", device="cpu", compute_type="int8")
    truth = plain(SAID)
    for name in ("clean.wav", "noisy.wav"):
        start = time.time()
        parts = list(model.transcribe(load(name), language="zh", vad_filter=True)[0])
        text = "".join(part.text for part in parts)
        print(f"== {name}：{time.time() - start:.1f} 秒，{len(truth)} 个字里错 {wrong(truth, plain(text))} 个")
        for part in parts:
            mark = "听" if re.search(r"\d", part.text) else " "
            print(f"{part.start:5.1f} {mark} {part.avg_logprob:.2f} {part.text.strip()}")
        print("没听到：", [word for word in MUST if word not in text])
```

### 常见错误（只给 AI 看）

- 看着通顺就发出去。
- 只报“对了九成八”，不说错的是哪几个。
- 用把握那个数来挑要听的句子。
- 拿真的会议、真的客人来练手。

### 讲清楚

1. 讲给老马听：为什么它还会把你写成老妈，可是这一次你不用担心？
2. 英文试一句：How do you check a transcript without listening to the whole recording?

答案要点（只给 AI 看）：

1. 它写的是听着最像的，名字最容易错。可是我们有一张名单，老马该出现，没有出现，就会报出来，有人回去听那几秒。
2. I keep a list of names and terms that must appear, and I flag every line with a number, a date or money. Each line has a timestamp, so I replay just those few seconds. The model's confidence score doesn't tell me which word is wrong.

### 下一个主题

它听完一整段，再给你字。要是一边说，一边答呢？先得知道，人什么时候算说完了。
