---
name: Order a picture: say what you want, check it, label it
line: It was a lovely painting. It just wasn’t that cat.
need: Can write a little Python (functions, dictionaries, reading files). It helps to have done “Read a photo, then check what it read”
time: 55 min
out: An order for a picture that you can check against, a small program that checks the size and the empty space, and a card that says who asked for it and who looked at it
checked: 2026-12-31
---
## Explanation

Auntie Joy had somebody paint a portrait of her cat. She’d forgotten to bring a photo, so she just told them: ginger, fat, very pleased with himself.

The painting came. Ginger, fat, very pleased with himself. Both his ears stood up straight.

Auntie Joy’s cat has half an ear on the left.

### Whatever you didn’t say, it filled in

When you ask AI for a picture and say “draw a fat ginger cat”, it really can, and in a few seconds. Whatever you didn’t say, it won’t come and ask you about. What’s behind him, where the light’s coming from, how many ears: it fills all that in the way it’s most often seen. And it does it so naturally that you’re even less likely to notice.

So think first about which things would make it no use to you if they were wrong. The rest it can do as it likes.

- **Who’s it for, and where does it go?** A small picture on a phone and a whole wall are two different things.
- **What has to be in it, and what mustn’t be?** How many of this, how many people, which part stays empty.
- **How big, and which way up?** Having the right shape from the start is better than cutting it down afterwards.

You can work that last one out:

```python
width, height, want = 1024, 1024, 1200 / 630

keep = width / want
print(f"Cut to a wide picture, {keep:.0f} of the height is left. That's {1 - keep / height:.0%} gone.")
```

It prints:

```text
Cut to a wide picture, 538 of the height is left. That's 48% gone.
```

Cut a square one down to a wide one, and nearly half of it’s gone. The cat’s ears were most likely in that half.

### Don’t let it do the writing

If there has to be a date in the picture, or the name of a shop, or a price, sometimes it writes it right, sometimes there’s a letter missing, and sometimes it’s a word that doesn’t exist. It’s a lot better than it was, but you still have to go through it letter by letter. And if you want one letter changed, the whole picture’s drawn again, and something else in it is different now.

The way that saves trouble is to have it leave that part empty, and put the words on the web page, on top of the picture. Then they’re real words. You can change them, people can search for them, and for somebody who can’t see the picture, a screen reader can read them out.

### What a program checks, and what a person checks

Is the size right, is the left side empty, is the file too big: a program checks that, and does it for every single picture.

Are there five candles, has anybody got six fingers, does it look like some real person, is there somebody’s trademark in it: that takes a person. You can have another AI look first, but it miscounts as well, so it can help you, and it can’t say yes for you.

### May you use it, and do you have to say so?

This part was looked up on 31 December 2026. It’s different from place to place, it changes, and it isn’t legal advice. If you’re really going to sell it or print it, ask somebody who knows.

- **Who does it belong to?** The US Copyright Office said in January 2025 that if all you wrote was a prompt, what gets drawn isn’t your work. Only what you drew in yourself, or changed, or arranged may be. Other places see it differently.
- **Can you use it for business?** Read the terms of the service you’re using, and write down which day you read them.
- **Looks like a real person, looks as if it really happened.** Don’t draw real people who haven’t said yes. In the European Union, since 2 August 2026, whoever uses a picture that looks like real people or events, and that people would take for real, has to say it was made with AI.
- **Labelling it.** In China, since 1 September 2025, anybody who posts a picture made by AI has to say so themselves. Even if there’s no such rule where you are, a small line that says “Image made with AI” is no trouble.

Some pictures carry a note inside the file that you can’t see, saying what they were made with. Content Credentials is one kind. It’s good to have, but save the picture again in another format and it may be gone. And it only tells you where the picture came from, not that what’s in it is true.

So keep a card of your own as well: who asked for it, what they said, what it was drawn with, which day, and who looked at it. When somebody asks in six months, you won’t have to go through your old messages.

Auntie Joy hung the painting in the hall. She didn’t send it back.

When people come round they ask, whose cat’s that?

That’s him when he was young, she says.

## Topic · Order a picture: say what you want, check it, label it

### Before we start

1. Have you ever had somebody make a picture for you, or made one with AI? Which was furthest from what you wanted?
2. Are you on a Mac or on Windows?

### Starting code

The “Lamplight Book Club” is made up. The ticket:

```text
READ-5  A picture for the fifth birthday

Hattie: The book club is five years old. We're getting together on 17 January, and we'd like
a picture at the top of the website. Something cosy, with candles.

Col (who does the website): The one at the top is wide, 1200×630. The title goes on the left, so nothing there please.

Done means:
- Col can put it up as it comes, with no cutting
- Hattie's seen it and said yes
- when somebody asks where this picture came from, we can tell them
```

Type `python3 --version` first. It has to be 3.12 or newer. On Windows write `python`, here and in everything below. If you haven't got it, install it from [the official page](https://www.python.org/downloads/). There's nothing else to install, no network, and it doesn't cost anything: what does the drawing is a fake, and its five pictures and what's wrong with them were written beforehand.

Make a new folder called `read-five`, or use another name if there's one already. In it make `fake_painter.py`, and paste this in as it is. Don't look at the last few lines yet:

```python
"""A fake picture machine: no network, no cost. A program draws the five pictures, and what's wrong with them is on purpose."""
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
        sys.exit("There is a folder called tries already. Nothing was changed.")
    folder.mkdir()
    for name, data in {
        "1.png": paint(1024, 1024, 5, 300, 100),
        "2.png": paint(1200, 630, 5, 120, 200),
        "3.png": paint(1200, 630, 6, 520, 100),
        "4.png": paint(1200, 630, 5, 560, 110, date="1107"),
        "5.png": paint(1200, 630, 5, 560, 110),
    }.items():
        (folder / name).write_bytes(data)
    print("drew 5 pictures")
```

### Quick checks

1. (Step 1) “Make it look classy.” What comes back doesn't look classy. Can you send it back and have it done again?
2. (Step 3) You ask another AI to count the people in a picture, and it says eight. Can you put that in the press release?
3. (Step 4) There's a note inside the picture that says it was made by AI. You post it in a group chat, and somebody saves it and passes it on. Is the note still there?

### Goals

- Turn a sentence like “something cosy” into a few things you can check.
- Have a program check the size and the empty space, and leave what it can't check to a person.
- Put the words on the web page, and don't have them drawn into the picture.
- For every picture that goes out, have a line that says what it is, a sentence for screen readers, and a card.

### Leave out

Which service draws best, and how to ask for a beautiful style. For real pictures you need a picture library. The program here only knows files that this fake machine has saved.

### References

<https://www.copyright.gov/newsnet/2025/1060.html>
<https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-50>
<https://www.cac.gov.cn/2025-03/14/c_1743654684782215.htm>
<https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html>
<https://www.w3.org/WAI/tutorials/images/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `order.md`: what has to be in it, what mustn't be, the size, the empty space. Mark each one “program” or “person” | There are at least six, and each can be answered with “yes” or “no” |
| 2 | Type `python3 fake_painter.py`. Write `check.py` to check the size, and whether the 400 pixels on the left are empty | It says number 1 is the wrong size and number 2 isn't empty on the left. With 3, 4 and 5, the program can't see anything wrong |
| 3 | Open the three that are left, and go down the order with my own eyes | I can say what's wrong with number 3 and number 4. I choose the one we can use, and have one more person look at it |
| 4 | Write `card`: if nobody's looked at it, it doesn't give one out. Put in the label and the alternative text | There's a `5.card.json`. If I don't write who looked at it, it stops |
| 5 | Write five tests, and then answer a comment | All five pass. I can say where the note in the picture goes when it's saved again |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: you can't check “cosy”, and you can check “five candles, all lit”. Say for Hattie what she might be thinking of, and then go and ask Hattie whether that's it.

My order should have: wide, 1200×630. The 400 pixels on the left stay empty. Exactly five candles. No words in the picture. No real people. No trademarks.

Be sure to say: the date goes on the web page, not in the picture. Write 17 January as 11 July, and two hundred people turn up to a dark room.

Ask before moving on: So do we just throw “something cosy” away?

Listen for: No. It goes under “do as you like”, as a taste to tell whoever's drawing about. We just don't use it to decide whether a picture passes.

**Step 2**

Tell me first: start with what's least trouble. If the size is wrong, you don't have to look at the rest. Hints in order: the width and height are in the first chunk of the PNG. Join the `IDAT`s up and undo them with `zlib`, and there's one extra byte at the front of every line. The 400 pixels on the left of a line have to be the same colour as the very first one on that line to count as empty.

What I should see: number 1 is 1024×1024. Number 2 has something drawn on 244 lines.

In a real photo the wall isn't the same at every point, so you'd have to allow for a small difference. In a real project, use a picture library.

Ask before moving on: Couldn't we just cut number 1 down?

Listen for: To make it wide you'd have to cut off nearly half, and the candles would lose their heads. Have it drawn again in the right shape.

**Step 3**

Tell me first: when the program says “nothing I can see”, that isn't “nothing wrong”.

What I should see: number 3 has six candles. Number 4 has an extra 1107 in it, and it isn't even the right date. Number 5 will do.

Hints in order: go down the order one line at a time, and don't ask yourself first whether you like it.

Ask before moving on: If you painted over those figures in number 4, could you use it?

Listen for: Yes. After painting over them you have to look at it again, and write on the card that it's been changed. But there's nothing wrong with number 5 as it is, so use that.

**Step 4**

Tell me first: once a picture's out there, the file gets a new name, gets cut, gets saved again. The card's ours, and it stays with this picture.

On the card: the file's fingerprint, what it was drawn with, what was asked for, who looked at it, which day, the line that people see, and the alternative text.

The alternative text says what's in the picture: “Five lit candles on a wooden table”. Not “a cosy picture”.

The label goes where people can see it. Whether you have to, and how, goes by the rules of the place where it's posted. What's in the explanation is how it was on the day it was looked up.

Ask before moving on: What's the fingerprint for?

Listen for: In six months you see a picture that looks a lot like it. Work it out, and you know whether it's the very one that got a yes. If a single dot's been changed, it's different.

**Step 5**

The five tests: the wrong size. The left side isn't empty. The program can't see that there are six candles. If nobody's looked, there's no card. Save it again, and the note's gone.

The third one looks odd, and that's on purpose: write down as a test what the program can't see, and whoever comes after you won't think it can.

Hattie's comment: “Number five's a bit plain. Could we have one more in the style of that very famous illustrator? And put in the photo of Col hugging a candle.”

I should come up with: for Col's photo, first ask Col, and look at what the service does with pictures you upload. If you copy a living artist, people will easily think it's by them, and the law isn't the same everywhere. Say what you want it to look like, warm yellow light, thicker lines, and don't give a name. If you really love that person's drawings, order one from them.

### Quick check answers (for the AI only)

1. There's no telling. Nobody wrote down what classy means, so you're both right. First find two pictures that you think are, and say what they've got.
2. No. It miscounts, and the more people there are the easier it is. Count them yourself.
3. Most likely not. A lot of apps take it out when they save the picture again. So put a line that people can see next to it as well.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `check.py`. When somebody's looked at the picture, type `python3 check.py Hattie`:

```python
import hashlib
import json
import struct
import sys
import zlib
from pathlib import Path

ORDER = {"size": (1200, 630), "empty_left": 400}  # 400 pixels on the left stay empty, for the title


def parts(data):
    at = 8
    while at < len(data):
        long = struct.unpack(">I", data[at:at + 4])[0]
        yield data[at + 4:at + 8], data[at + 8:at + 8 + long]
        at += 12 + long


def read(data):
    """Only knows PNGs saved by this fake machine. For real pictures use a picture library."""
    found = list(parts(data))
    width, height, depth, kind = struct.unpack(">IIBB", found[0][1][:10])
    if (depth, kind) != (8, 2):
        raise ValueError("not saved by this machine")
    raw, line = zlib.decompress(b"".join(body for name, body in found if name == b"IDAT")), width * 3 + 1
    return width, height, [raw[y * line + 1:(y + 1) * line] for y in range(height)]


def problems(data):
    width, height, rows = read(data)
    if (width, height) != ORDER["size"]:
        return [f"the size is {width}×{height}"]
    left = ORDER["empty_left"] * 3
    busy = [y for y, row in enumerate(rows) if row[:left] != row[:3] * ORDER["empty_left"]]
    return [f"the left is not empty, something is drawn on {len(busy)} lines"] if busy else []


def note(data):
    return [body.split(b"\0")[1].decode() for name, body in parts(data) if name == b"tEXt"]


def card(name, asked, looked):
    """One card for each picture. If nobody has looked at it, there isn't one."""
    data = Path(name).read_bytes()
    if problems(data) or not looked:
        raise ValueError("can't be used yet")
    return {"file": name, "sha256": hashlib.sha256(data).hexdigest(), "made_with": note(data) or ["unknown"],
            "asked": asked, "looked_by": looked, "day": "2026-12-31",
            "label": "Image made with AI", "alt": "Five lit candles on a wooden table"}


if __name__ == "__main__":
    for path in sorted(Path("tries").glob("*.png")):
        print(path.name, problems(path.read_bytes()) or "nothing a program can see")
    if len(sys.argv) > 1:
        made = card("tries/5.png", "a wide picture for the fifth birthday, five candles, empty on the left, no words", sys.argv[1])
        Path("5.card.json").write_text(json.dumps(made, ensure_ascii=False, indent=2), encoding="utf-8")
        print("wrote 5.card.json")
```

`test_check.py`, which you run with `python3 -m unittest`:

```python
import unittest
from pathlib import Path

from check import card, note, problems, read
from fake_painter import png


def tried(number):
    return Path(f"tries/{number}.png").read_bytes()


class PictureTest(unittest.TestCase):
    def test_wrong_size(self):
        self.assertEqual(problems(tried(1)), ["the size is 1024×1024"])

    def test_left_is_busy(self):
        self.assertIn("the left is not empty", problems(tried(2))[0])

    def test_program_cannot_count_candles(self):
        self.assertEqual(problems(tried(3)), [])

    def test_nobody_looked(self):
        with self.assertRaises(ValueError):
            card("tries/5.png", "five candles", "")

    def test_note_is_lost_when_saved_again(self):
        self.assertEqual(note(tried(5)), ["fake-painter"])
        self.assertEqual(note(png(read(tried(5))[2])), [])


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- The order's full of adjectives, and there isn't one you can check.
- The program said yes, so you take it that a person's looked as well.
- Having the date drawn into the picture, and when the day's moved it has to be drawn again.
- Thinking that because there's a note inside the picture, you don't need a line next to it.

### Explain it back

Explain it to Hattie: the program said there was nothing wrong with three of them, so why did we only keep one? And how do you check an AI-generated image before you publish it?

For the AI only: the program only measured the size and looked whether the left side was empty. Six candles, a wrong date, it can't see any of that. It takes a person going down the order. In general, I turn the brief into yes-or-no checks. Code checks the size and the empty space. A person checks the count, the text, faces and logos. Then I label it as AI-generated, write the alt text, and keep a record of the prompt, the tool, the date and who approved it.

### Next

It's looked, and it's drawn. Next, give it a recording, and see what it heard.
