---
name: Read a photo, then check what it read
line: Two rows of spring onions, and a water bill of $28,042.
need: Can write a little Python (functions, dictionaries, reading files), and have run a test or two
time: 60 min
out: A small program that looks at whether a photo’s any good, has AI read the number, and then checks it, with six tests standing guard
checked: 2026-12-31
---
## Explanation

Merv was away for ten days, and asked me to look after his tortoise. Her name’s Doris. Every morning I had to put her on the kitchen scales and ring him with the number. He’s been writing it down for eleven years.

On the second day I rang him up and said, “Eighteen kilos.”

He said, “Yesterday she had a strawberry. Bend down and look again.”

I bent down. One point eight.

### Being able to see isn’t the same as seeing right

A lot of models can look at photos now. Take a picture, ask what it says, and the answer comes quickly, and it’s every bit as sure of itself as I was.

That’s the hard part, too. A number that’s been misread looks just like one that’s been read right. They’re both numbers. It missed the decimal point, it took an 8 for a 0, there was a reflection on the bar at the top of the 7 and it turned into a 1. From the answer alone, you can’t see any of that.

Merv couldn’t see the scales. How did he know I was wrong? He knew that yesterday she’d had a strawberry.

And that’s how you check it: take something **from outside the photo that you knew already**, and hold the number up against it.

### First, let it say it can’t tell

If I’d bent down and still couldn’t make it out, I’d have said so. AI may not. Ask it “how much?” and it’ll give you a how much.

So leave it a way out when you ask. If you can read it, give me the number. If you can’t, say you can’t, and say why. And when “can’t tell” comes back, don’t write it down as 0 because that’s easier. Zero means there’s no tortoise on the scales. Can’t tell means you don’t know. In eleven years of notebooks, that’s a very big difference.

### Two sieves for what it read

```python
import re


def check(text, most):
    if not re.fullmatch(r"\d+\.\d", text):
        return "take another photo"
    return "write it down for now" if float(text) <= most else "ring somebody"


for text in ("1.8", "18.0", "can't tell", "2.8"):
    print(text, "→", check(text, most=3))
```

It prints:

```text
1.8 → write it down for now
18.0 → ring somebody
can't tell → take another photo
2.8 → write it down for now
```

The first sieve goes by how it looks: is it a number with one decimal place? The second goes by sense. She’s a small tortoise, so if it’s over three kilos, ask.

That 2.8 at the end was really 1.8 as well, misread. It got through both.

Sieves catch what’s way out. They don’t catch what’s only a little bit out. So you need one more thing: put the photo and the number next to each other, and have somebody who knows about it run their eye over them. And every so often pull out a few, read them from scratch yourself, and count how many it got wrong. What one mistake costs you decides how often you do that.

### What can you check it against?

Merv had the strawberry. With another kind of photo, there’s always something you know beforehand as well:

| What’s in the photo | What to check it against |
|---|---|
| The odometer in a car | The last reading. It only ever goes up |
| A receipt | Whether all the lines add up to the number at the bottom |
| The number on a parcel | Whether it’s on your own list of what you sent |
| The date on a packet of tablets | Whether there’s a thirteenth month in it, and whether it was over long ago |

Finding one of those is cheaper than changing to a bigger model, and it often does more good. If you can’t find anything at all, be honest about it, and have somebody look at every one.

What about asking it a second time? Sometimes that helps. But the photo hasn’t changed, the reflection’s still there, and it’ll quite likely get it wrong again, and be even surer of itself.

### Have a look before you send it off, too

There are a few things you can do before it’s even seen the photo.

- **Is it a photo?** Something called `.png` may have a piece of writing in it. Go by the first few bytes, not the name.
- **Is it big enough?** Claude’s documentation says that pictures under 200 pixels, or crooked, or blurred ones are easy to get wrong. If it’s too small, have them take it again, and don’t send it off and hope for the best.
- **Is it too big?** A big photo gets shrunk first, and small writing goes blurry along with it. Going up close to the number is better than getting the whole wall in, as long as you don’t cut off the label that says which one it is. Size is money too: looked up on 31 December 2026, Claude counts in little squares of 28 by 28, and a picture of a thousand pixels each way comes to about 1,296 tokens.
- **Is there anything else in it?** There’s more in a photo file than the picture. Your phone writes the time in there, what sort of phone it is, and sometimes where you were standing. Claude’s documentation says that its models don’t get to see any of that. But by then you’ve posted the file, and there’s a copy in your own logs and wherever you keep the photos. If you don’t need it, take it out before you send it.

You can’t take out what’s in the picture itself. The envelope on the windowsill, the number on the door, the child who was walking past. Crop what you can. And if it’s somebody else’s place you’re photographing, ask them first.

### Ringing somebody doesn’t mean it’s wrong

If something doesn’t get through the sieve, don’t have it thrown out by itself, and don’t have it corrected by itself. All it means is that a person has to look at this one.

On the ninth morning I rang him and said, “Nothing. Zero point zero.”

“That can’t be right,” said Merv. “Look again.”

I said there was nothing wrong with the scales. I was standing right next to them, and the back door was open.

## Topic · Read a photo, then check what it read

### Before we start

1. Have you ever had somebody read a number out for you and get it wrong? How did you find out?
2. Are you on a Mac or on Windows?

### Starting code

“Ten Plots” is a community garden with ten plots. The people and the place are made up. Every plot has a water meter. At the end of the month everybody sends in a photo of theirs, AI reads the number, and a program works out the bill, at $3.50 a kilolitre. Today's ticket:

```text
PLOT-31  The water bill for plot 4

Mr Tran wants to know why his water comes to $28,042 this month. He grows two rows of spring onions.
Last month his meter was on 00871.

Done means:
- a number like that stops before there's a bill, and a person looks at it
- if it can't be read, or it's the wrong meter, we can say which of the two it is
- the ones with nothing wrong go through as usual, and I don't have to look at all ten
```

Type `python3 --version` first. It has to be 3.12 or newer. On Windows write `python`, here and in everything below. If you haven't got it, install it from [the official page](https://www.python.org/downloads/). There's nothing else to install, no network and no key: the AI that reads the numbers is a fake one, and its eight answers were written beforehand, and made up as well.

Have me make a new folder called `ten-plots` where I keep my practice things, or use another name if there's one already. Make `make_photos.py` in it, and paste this in as it is. I shouldn't look too closely at the numbers in it yet:

```python
"""Draw ten photos of water meters and put them in photos. Only uses what comes with Python."""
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
    sys.exit("There is a folder called photos already. Nothing was changed.")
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
    10: "The photo won't send, I'll take another one tomorrow".encode(),
}
for plot, data in photos.items():
    (folder / f"{plot}.png").write_bytes(data)
print("made", len(photos), "files")
```

Then make `fake_ai.py`, pasted in as it is as well:

```python
"""A fake AI: no network, no cost, and the answers were written long ago. A real one should have only this one way in too."""

ANSWERS = {
    1: {"reading": "00327", "serial": "101"},
    2: {"reading": "01421", "serial": "102"},
    3: {"reading": "00104", "serial": "103"},
    4: {"reading": "08883", "serial": "104"},
    5: {"reading": None, "serial": "105", "why": "glare over the last few digits"},
    6: {"reading": "00241", "serial": "107"},
    7: {"reading": "00241", "serial": "107"},
    8: {"reading": "00592", "serial": "108"},
}
sent = []  # keeps a copy of everything that's sent, because a test looks at it


def read(plot, data):
    sent.append(data)
    return ANSWERS[plot]


LAST = {1: "00312", 2: "01408", 3: "00098", 4: "00871", 5: "00655",
        6: "00233", 7: "00229", 8: "00540", 9: "00410", 10: "00077"}
```

Type `python3 make_photos.py`. If it says “made 10 files”, it's right.

### Quick checks

1. (Step 2) Somebody changed the name of `cat.gif` to `cat.png`. How can you tell?
2. (Step 3) The photo of a thermometer's too dark, AI says it can't tell, and the program writes down 0. What does the morning report say?
3. (Step 4) It's the weight on a parcel label. AI reads 2.3 kilos, and it's really 2.8. There's a check that says “no more than thirty kilos”. What does the check say?

### Goals

- Before sending a photo, tell whether it is one and whether it's big enough, and take out any words that came along with it.
- Let AI say that it can't tell, and never have the program take that for 0.
- Check it against things from outside the photo: last month's reading, the number on the meter.
- Say what these checks can't see, and what to do about the rest.

### Leave out

How to connect a real model (that's in the list about calling a model from code). How sure it has to be about scanned forms, and checking their totals. How people upload a photo, which is in “Take in a photo, and nothing else”.

### References

<https://platform.claude.com/docs/en/build-with-claude/vision>
<https://www.w3.org/TR/png-3/>
<https://docs.python.org/3/library/struct.html>
<https://docs.python.org/3/library/unittest.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the ten files, read them myself and write it down in `mine.py`. Where I can't, write `None` | All ten are in there. I can say how $28,042 was worked out |
| 2 | In `meter.py`, write `look` (is it any good?) and `clean` (take out what came along) | It says number 9 is too small and number 10 isn't a PNG. The sentence in number 3 can't be found any more once it's been taken out |
| 3 | Write `check`: first how it looks, then which meter it is, with a case of its own for what can't be read | It says number 5 can't be read, and number 6 is a photo of meter 107. Not one of them turns into 0 |
| 4 | Then compare with last month: if it's gone down, or it's more than 30 kilolitres in a month, ask a person. Run all ten, and work out the bills | 4 are fine, 4 go to a person, 2 are taken again. I hold them up against `mine.py`, and find the one that got through and is wrong |
| 5 | Write six tests. Write three lines for the ticket, and answer a comment | All six pass. If the sentence in number 3 is left in, one of the tests goes red |

### Tutor notes and answer key (for the AI only)

**Step 1**

Tell me first: read it myself, and only then look at what AI read. The other way round, my eyes follow along. Hints in order: in `mine.py` write a dictionary, `MINE = {1: "00327", ...}`, with the numbers as text, because that's the only way to keep the 0s at the front. Zoom in on number 2. Is there a bar at the top of the last digit? The small plate underneath is the number of the meter, and for plot 1 it's 101.

What I should get: 00327, 01427, 00104, 00883, None, None (the plate says 107, it's next door's meter), 00241, 00592, None, None. If I write 01421 for number 2, don't say anything yet. We'll look at it in step 4.

Where $28,042 comes from: AI read 00883 as 08883. Take away 871 and it's 8,012 kilolitres, times 3.50.

Ask before moving on: On a meter like this, how many bars are there between an 8 and a 0?

Listen for: One, the one in the middle. That's why a single mistake is thousands out.

**Step 2**

Tell me first: the first eight bytes of a PNG are always the same, and after that it's one chunk after another, and each says how long it is and what it's called. The width and height are in the first one. Hints in order: `data[:8] == b"\x89PNG\r\n\x1a\n"`. `struct.unpack(">II", data[16:24])` is the width and the height. A chunk is as long as it says, plus 12, and that gets you to the next one. Only keep it if its name's in `KEEP`.

The line's drawn at 200 each way. Number 9 is 120 by 60.

Be sure to say: phone photos are mostly JPEG or HEIC, and what comes along in those is EXIF, which you don't take out like this. In a real project, use a picture library. We use PNG here so that I can see what's inside without installing anything. HEIC isn't one of the four kinds Claude takes (JPEG, PNG, GIF and WebP), so it has to be converted first.

Ask before moving on: If `look` says it's fine, is it certain to be a photo of a water meter?

Listen for: No. It only looked at the start and the size. If there's a cat in it, it says that's fine too. And if the second half of the file is broken, it doesn't know.

**Step 3**

Tell me first: an answer is something that came in from outside as well, so look at what it's like before using it. Hints in order: if `reading` is `None`, answer “can't be read”, with the reason it gave. `re.fullmatch(r"[0-9]{5}", reading)` is five digits, and not one more. The number on the meter should be `100 + plot`.

The order: which meter it is comes first, and then the number. If it isn't even the right meter, it doesn't matter how well the number was read.

Ask before moving on: Plot 6 has 00241, and it was 00233 last month. Is that normal?

Listen for: Perfectly normal, 8 more. From the number alone, you'd never see that it's next door's meter. You need the plate for a mistake like that.

**Step 4**

Tell me first: a water meter only goes up. If it's gone down, something has happened. If it's gone up too fast, something may have.

What I should see: 1, 2, 3 and 7 are fine. 4, 5, 6 and 8 go to a person. 9 and 10 are taken again.

Number 8 has gone up by 52 kilolitres, and it was read right. Ask me to think what to do about it. The answer: go and ask, there might be a pipe leaking. The program says “ask a person”, not “misread”.

Number 2 was read as 01421 and is really 01427. That's six kilolitres short, $21. It got through everything.

Ask before moving on: If you change the 30 to 10, does that catch number 2? And what else do you get?

Listen for: It does, because for that one it works out 13. But then a person has to look at 1 and 7 as well, and there's nothing wrong with those at all. The tighter you draw the line, the more people have to look at, and when there's too much to look at they stop looking.

**Step 5**

The six tests: one that isn't a PNG. One that's too small. The copy that was sent hasn't got that sentence in it. What can't be read doesn't count as 0. The wrong meter. Going down and going up too fast both go to a person. Hints in order: use `unittest`, and read the pictures straight from `photos`. The third test looks in `fake_ai.sent` at what was really sent, not at what `clean` returns, and does a `sent.clear()` first.

The three lines should have in them: what gets stopped now. What it can't see, which is 1 of the 10 this time. Before there are any bills, everybody gets their photo and their number together, and is asked to say yes to it.

The comment: “Have it read every one twice, and only count it if both are the same. Then we'd have caught number 2, wouldn't we?”

I should come up with: not necessarily. The photo's the same, that bar's as faint as before, and it may well be wrong the same way twice, and it costs twice as much. We could try it on twenty photos first, count how often the two are really different, and then say whether it's worth it.

### Quick check answers (for the AI only)

1. Look at the bytes at the start. A GIF starts with the four letters `GIF8`, and changing the name doesn't change what's inside.
2. That the patient's temperature is zero. It should say “can't be read, take it again”.
3. That it's fine. It only knows what's way out, and neither 2.3 nor 2.8 is.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `meter.py`:

```python
import re
import struct
from pathlib import Path

import fake_ai

SIGN = b"\x89PNG\r\n\x1a\n"
KEEP = {b"IHDR", b"PLTE", b"tRNS", b"IDAT", b"IEND"}
PRICE = 3.5  # dollars for a kilolitre


def look(data):
    """None if it's fine, and if not, why not. Only looks at the start and the size."""
    if data[:8] != SIGN or len(data) < 24:
        return "not a PNG photo"
    width, height = struct.unpack(">II", data[16:24])
    return "photo is too small" if min(width, height) < 200 else None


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
        return "ask a person", f"this is meter {answer['serial']}"
    if reading is None:
        return "ask a person", "can't be read: " + answer.get("why", "didn't say")
    if not re.fullmatch(r"[0-9]{5}", reading):
        return "ask a person", "not five digits"
    used = int(reading) - int(last)
    if used < 0:
        return "ask a person", "less than last month"
    if used > 30:
        return "ask a person", f"{used} kilolitres in a month"
    return "fine", f"{used} kilolitres, ${used * PRICE:.2f}"


def handle(plot, data):
    wrong = look(data)
    if wrong:
        return "take it again", wrong
    return check(plot, fake_ai.read(plot, clean(data)), fake_ai.LAST[plot])


if __name__ == "__main__":
    for plot in fake_ai.LAST:
        print(plot, *handle(plot, Path(f"photos/{plot}.png").read_bytes()), sep=" | ")
```

`test_meter.py`, which you run with `python3 -m unittest`:

```python
import unittest
from pathlib import Path

import fake_ai
from meter import check, handle, look


def photo(plot):
    return Path(f"photos/{plot}.png").read_bytes()


class MeterTest(unittest.TestCase):
    def test_not_a_picture(self):
        self.assertEqual(look(photo(10)), "not a PNG photo")

    def test_too_small(self):
        self.assertEqual(look(photo(9)), "photo is too small")

    def test_note_is_not_sent(self):
        self.assertIn(b"blue pot", photo(3))
        fake_ai.sent.clear()
        handle(3, photo(3))
        self.assertEqual(len(fake_ai.sent), 1)
        self.assertNotIn(b"blue pot", fake_ai.sent[0])

    def test_unreadable_is_not_zero(self):
        self.assertEqual(handle(5, photo(5)), ("ask a person", "can't be read: glare over the last few digits"))

    def test_wrong_meter(self):
        self.assertEqual(handle(6, photo(6)), ("ask a person", "this is meter 107"))

    def test_backwards_or_too_fast(self):
        for reading in ("00870", "08883"):
            state, _ = check(4, {"reading": reading, "serial": "104"}, "00871")
            self.assertEqual(state, "ask a person")


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- Keeping the reading as a whole number. The 0s at the front are gone, and there's no way to check whether it had five digits.
- Filling in 0 when it can't be read. The next month it looks as if every one of those plots used hundreds.
- Number 8 gets stopped, so you change the 30 to 60 to let it through.
- Checking the ten, finding one wrong, and saying it's ninety per cent right. It really read eight of them, and that's too few as well. All you can say is how these ten went.

### Explain it back

Explain it to Mr Tran: why won't there be another $28,042 next month, and why do we still ask you to look at the number? And how do you know the model read the photo correctly?

For the AI only: if it's wildly more than last month, it stops, and somebody goes and looks at the meter. But if it's only a few out, the program can't see that. You know your own meter, so we send you the photo with the number, and your eye's the best check there is. As for the model, from the answer alone, I don't know. I check it against things I already know: last month's reading and the meter's serial number. Small mistakes still get through, so people see the photo next to the number, and I re-read a sample myself.

### Next

This time it looked at a photo. Next time, ask it to draw one. First say what you want, and then see whether you can use what comes back.
