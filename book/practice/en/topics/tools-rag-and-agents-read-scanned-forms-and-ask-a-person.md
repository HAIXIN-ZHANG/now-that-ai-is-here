---
name: Scanned forms: when it isn’t sure, ask a person
line: It read a 7 as a 1. Confidence, 0.97.
need: Can write a little Python (functions, dictionaries, lists)
time: 60 min
out: Code that can tell “this one’s fine” from “show this to somebody”, and a table that says why the line goes where it does
checked: 2026-12-31
---
## Explanation

In the herbalist’s on the corner, old Mr Fong holds the prescription up to the light and looks at it for a long time.

The doctor’s handwriting is well known. Tangerine peel, says Mr Fong, six grams. The apprentice leans over to see. That, he says, is a worm.

### Whatever does the reading will tell you how sure it is

A scanned form’s a photo. There’s no text in it. A service that reads text looks it over and hands it back to you field by field: supplier, date, total. Next to each field there’s a number from 0 to 1, which is how sure it was. Azure calls it confidence. Textract at AWS has it too, and counts from 0 to 100.

Once you’ve got that number, what to do seems obvious. What it’s sure of goes through, and what it isn’t sure of goes to a person. Draw a line somewhere, say at 0.8.

You can also give the picture straight to a model that understands images. When the forms come in every shape there is, that’s less trouble. But it won’t necessarily give you this number. Ask it how sure it is and it’ll answer. That’s something it said, though, and nobody measured it.

### It can be sure and wrong

Take a perfectly clear 7 whose top bar came out a bit short. It looks like a 1. The machine saw it very clearly, so it’s very sure. It doesn’t know it’s misread it. If it knew, it wouldn’t have written that.

That’s not how Mr Fong does it. He can read “liquorice root, 71 grams” without any trouble, and his hand stops in mid-air. He’s been weighing out liquorice root for forty years, and nobody’s ever taken 71 grams of it.

```python
usual = {"liquorice root": (2, 10), "tangerine peel": (3, 10), "hawthorn": (9, 15)}
lines = [("tangerine peel", 6, 0.98), ("liquorice root", 71, 0.97), ("hawthorn", 12, 0.62), ("liquorice root", None, 0.0)]

for herb, grams, sure in lines:
    low, high = usual[herb]
    if grams is None:
        why = "blank"
    elif not low <= grams <= high:
        why = f"nobody takes {grams} grams of {herb}"
    elif sure < 0.8:
        why = "hard to read"
    else:
        why = "fine"
    print(f"{herb}: {why}")
```

It prints:

```text
tangerine peel: fine
liquorice root: nobody takes 71 grams of liquorice root
hawthorn: hard to read
liquorice root: blank
```

On the second line the confidence is 0.97. It wasn’t that number that stopped it. It was something people already knew from somewhere else.

Forms have things like that too. The goods plus the tax have to come to the total. The date isn’t the year after next. The supplier has to be on your list. The same number shouldn’t come in twice. You don’t have to ask a model about any of these. They’re a few lines each, and what they catch is exactly the kind of mistake it was surest about.

### Blank isn’t zero

It couldn’t make out one field at all. Put a 0 there because it’s handy, and all the sums afterwards work. It goes through without a murmur, and now there’s a delivery in the books that was free.

If it’s blank, leave it blank, and ask somebody to look.

### Where does the line go?

Put it high, and everything goes to a person, so what’s the machine for? Put it low, and the wrong ones slip by.

You can’t get this by thinking. You need a pile of forms that somebody’s typed in already, and you try it out. With the line at 0.8, how many go to a person, and how many slip through? And at 0.9? Put it all in a table, and then ask yourself two things. How long does it take to check one? What does it cost to pay one wrongly? For the bill for bottled water and the bill for the piano, the line can be in different places.

Get a new scanner, or a new supplier, and that table’s out of date. Measure again.

### There’s always one that nothing stops

15 November gets read as 11 November. Confidence, 0.96. The date makes sense and the sums come out. The rules can’t see it, and neither can the line.

So out of the pile with nothing wrong, pull a few and show those to somebody as well. If they’re all right, you know where you stand. If one’s wrong, think about whether there’s a rule missing.

What it costs is a few minutes more, spent mostly on forms that are perfectly fine. If you don’t, all you can do is wait for the supplier to ring.

### When you show it to somebody, don’t make them type it all again

Whoever’s checking needs three things: which field, why it was stopped, and where on the paper it is. Give them the whole form and say “please verify”, and by the twentieth they’ll just be pressing OK.

Keep what they changed it to and what the machine read, both of them, with who changed it and when. Some day somebody will ask why this number isn’t the one on the paper, and you can look it up. Count the corrections every so often, too. They’ll show you which field the machine keeps tripping over.

Mr Fong put the prescription down and rang the doctor.

There was some hunting for glasses at the other end. Seven grams, said the doctor. The one’s where I crossed something out.

## Topic · Scanned forms: when it isn't sure, ask a person

### Before we start

1. Have you ever seen somebody typing in what's on a sheet of paper? How long does one take?
2. If one field's wrong, what's the worst that can happen?
3. Are you on a Mac or Windows?

### Starting code

Headland Cinema gets a few hundred delivery bills every month. The cinema, the suppliers and the money are all made up. Deb, who does the accounts, opened this ticket:

```text
CIN-31  Stop typing in the bills one by one

The service that reads them is connected, and what it read is in scans.json.
Last month I typed in sixty by hand all the same. They're in typed.json, so you can compare.

Done when:
- the ones with nothing in doubt go through, and the rest come to me, saying which field and why
- at most two wrong ones slip by, and I check no more than half
- we can look up both what I changed and what the machine read
```

First type `python3 --version`. It has to be 3.12 or newer. On Windows, write `python` here and everywhere below. If it isn't there, install it from [the official page](https://www.python.org/downloads/). Nothing else has to be installed. It doesn't go online and costs nothing.

Have me make a new empty folder wherever I keep my practice, make `make_scans.py` in it, paste this in, read through what it does, and then run it. If there's already a `scan-check`, it stops and touches nothing:

```python
"""Makes the three files for this topic: the delivery bills of Headland Cinema. The cinema, the suppliers and the money are made up."""
import json
from pathlib import Path
from random import Random

here = Path("scan-check")
if here.exists():
    raise SystemExit("There is already a scan-check folder. Run this somewhere else")
here.mkdir()
dice = Random(7)
suppliers = ["Crackle Popcorn", "North Shore Cleaning", "Bright Bulbs", "Sea Breeze Drinks"]


def money(cents):
    return f"{cents // 100:,}.{cents % 100:02}"


scans, typed = [], []
for n in range(1, 61):
    net = (4 + int(dice.random() * 240)) * 500
    gst = net // 10
    true = {
        "supplier": suppliers[int(dice.random() * 4)],
        "number": f"S{1000 + n * 7}",
        "date": f"{1 + int(dice.random() * 28):02}/11/2026",
        "net": money(net),
        "gst": money(gst),
        "total": money(net + gst),
    }
    fields = {}
    for place, (name, text) in enumerate(true.items()):
        # a dirty sheet means a lower confidence. Mostly it is still right
        sure = 0.99 - dice.random() * 0.06 - (0.25 * dice.random() if dice.random() < 0.08 else 0)
        fields[name] = {"text": text, "confidence": round(sure, 2), "box": [40, 60 + place * 30, 220, 24]}
    scans.append({"file": f"scan-{n:03}.png", "fields": fields})
    typed.append({"file": f"scan-{n:03}.png", **true})


def misread(n, name, change, sure):
    field = scans[n - 1]["fields"][name]
    field["text"], field["confidence"] = change(field["text"]), sure


def other(text, place, digits):
    """Swap that digit for one that looks like it, and make sure it is really different."""
    new = digits[0] if text[place] != digits[0] else digits[1]
    return text[:place] + new + text[place + 1 :]


misread(4, "total", lambda text: other(text, 0, "71"), 0.97)
misread(9, "date", lambda text: "31" + text[2:], 0.71)
misread(14, "number", lambda text: text.replace("0", "O", 1), 0.94)
misread(21, "net", lambda text: None, 0.0)
misread(27, "supplier", lambda text: "Crackle Popcom", 0.83)
misread(33, "gst", lambda text: text.replace(".", ""), 0.90)
misread(38, "total", lambda text: other(text, -4, "83"), 0.78)
misread(46, "date", lambda text: text.replace("2026", "2028"), 0.95)
misread(52, "net", lambda text: other(text, -4, "38"), 0.88)
misread(41, "date", lambda text: other(text, 1, "17"), 0.96)
scans[57]["fields"] = json.loads(json.dumps(scans[17]["fields"]))  # the same sheet, scanned twice
typed[57] = {**typed[17], "file": "scan-058.png"}


def save(name, rows):
    lines = ",\n".join(json.dumps(row, ensure_ascii=False) for row in rows)
    (here / name).write_text(f"[\n{lines}\n]\n", encoding="utf-8")


save("scans.json", scans)
save("typed.json", typed)
(here / "suppliers.txt").write_text("\n".join(suppliers) + "\n", encoding="utf-8")
print("Done. Go in and have a look: cd scan-check")
```

Run `python3 make_scans.py`, then `cd scan-check`. The reading has been done for you. This is about what comes after it.

### Quick checks

1. (Step 1) Unit price $3, 12 boxes, and the total was read as $63. All three fields have a confidence over 0.95. Can you trust it?
2. (Step 2) It couldn't read the tax field. Can you treat it as no tax for now?
3. (Step 5) Last month fifty were spot-checked and they were all right. Do you still spot-check this month?

### Goals

- Use the form's own rules to catch mistakes the machine was very sure about.
- Find a line by trying it on forms a person has typed, and say how many more it gets checked and how many fewer slip by.
- Keep what the machine read, what a person changed it to, and who that was.

### Leave out

How to sign up for a service that reads text, how to train it on your own forms, and building a web page for checking them. For a PDF that was never scanned and has text in it already, see "Get text out of a PDF".

### References

<https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/concept/accuracy-confidence>
<https://docs.aws.amazon.com/textract/latest/dg/textract-best-practices.html>
<https://docs.aws.amazon.com/textract/latest/dg/invoices-receipts.html>
<https://docs.python.org/3/library/decimal.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `look.py`. Compare what the machine read with what Deb typed, field by field | 10 of 360 fields are wrong, sorted from the most confident down. I can point to the top one |
| 2 | Write `doubt.py`. Turn the text into money and dates first, then write the rules | Without looking at confidence, the rules alone stop 9. The blank field is `None` |
| 3 | Add the line for confidence | For every form that's in doubt, I can say which field and why |
| 4 | Write `choose.py`. Try the line from 0 to 0.97 and put it in a table | I choose one and write a sentence saying why, using "how many get checked" and "how many slip by" |
| 5 | Write `review.py` and the tests. Answer one comment from Deb | I've really corrected one. The record has the old value, the new one and who. The tests are green |

### Tutor notes and answer key (for the AI only)

**Step 1**

Don't think about how to stop them yet. See what kind of mistakes they are.

If I'm stuck: `zip` the two files and compare `text` field by field. Sort by `confidence` from high to low. The `box` in `scans.json` is where the field is on the paper. We'll need it later.

What I should see: at the top is the total on `scan-004.png`. It read 715 as 115, with a confidence of 0.97.

Ask before moving on: Going by confidence alone, when would this one be stopped?

Listen for: The line would have to be above 0.97. Then all sixty go to a person, and we might as well not have bothered.

Mention this too: a real service works out its confidence in its own way. 0.9 from one isn't the same as 0.9 from another, so if you change, measure again.

**Step 2**

Have me say first how you can tell a form's wrong without seeing the paper.

This has to come up: read money with `Decimal` and store it as whole cents. If it can't be read, it's `None`. For dates, write down whether the day or the month comes first. 03/11 makes sense both ways.

If I'm stuck: the goods plus the tax come to the total. The tax is a tenth of the goods, and a cent or two either way is rounding. The date's before today, and within ninety days. The supplier's in `suppliers.txt`. The same number from the same supplier is taken once. Pass "today" in from outside, as `date(2026, 12, 1)`, or in two months everything will be too old.

What I should see: nine stopped, numbers 4, 9, 21, 27, 33, 38, 46, 52 and 58. Every field on number 58 is right. It's number 18, scanned twice.

On real bills some things aren't taxed, so a tax that isn't a tenth may still be right. Ask whoever does the accounts about the rules.

Ask before moving on: On number 27 it says "Popcom". Can the program change that to "Popcorn" by itself?

Listen for: It can guess, but it mustn't change it quietly. If there are two suppliers with nearly the same name, you've paid the wrong one. Write the guess next to it and have somebody click on it.

**Step 3**

What the rules can't stop, leave to the confidence. Start with every line at 0.80.

If I'm stuck: one line for each field, in a dictionary, so that they can be moved separately later. `doubts` gives back a list of reasons, and only an empty one goes through. Don't just give back `True`.

What I should see: the number to be checked goes from 9 to 18. The 9 extra ones are all perfectly right.

Ask before moving on: What have we got for checking nine more?

Listen for: In these sixty, nothing. Next month it may be different. That's why we need the table.

**Step 4**

Look at both halves together: confidence only, and with the rules as well.

If I'm stuck: "slipped by" means it's wrong and didn't go to a person. Every field on number 58 is right, but it would be paid twice, so it counts as wrong.

What I should see:

```text
        confidence only     with the rules as well
line    check   slip by     check   slip by
0.00        0        11         9         2
0.70        1        10         9         2
0.80       13         7        18         2
0.90       24         4        27         1
0.93       28         3        30         1
0.95       54         0        54         0
0.97       60         0        60         0
```

With confidence only, and the line at 0.93, 28 get checked and 3 still slip by. With the rules and no line at all, 9 get checked and 2 slip by.

Any choice will do as long as there's a reason. 0.80 meets the ticket, with 18 checked and 2 missed. 0.90 checks 27 and misses 1, and that's still under half.

The ones that slip by are 14 and 41. A 0 in a number was read as an O, and a date's wrong but makes sense.

Ask before moving on: Two in sixty slipped by. Can we say it'll be one in thirty from now on?

Listen for: We can't tell. Sixty is too few, and only about ten are wrong, so one more or less makes a big difference. Use it, and keep counting.

**Step 5**

Whoever's checking should know within three seconds where to look.

If I'm stuck: two piles, one that goes through and one for a person. Out of those with nothing in doubt, pull one in ten, worked out from the file name, so that running it again pulls the same ones. Put corrections in a new copy with `deepcopy` and leave the original alone. After a correction, check the rules once more, this time without the confidence. Write one line per form to `reviewed.jsonl`, so that you can stop halfway and carry on next time.

Have me really run `python3 review.py Deb`. On number 4, change the total to 715.00, press Enter on everything else, and then type `stop`.

At least six tests: a good one goes through. Blank isn't 0. The day comes first. If it doesn't add up, it's stopped however sure the machine was. The same form is stopped the second time. What the machine read is still there.

Break it once: take out "the goods plus the tax come to the total", and see which test goes red.

Play Deb and leave only this comment: "Half of those eighteen were perfectly all right. I checked them for nothing. Let's put the line down to 0.6. It's hardly ever wrong anyway."

She's half right. In these sixty, lowering it really doesn't let any more through. But with a low line, if next month there's a new supplier with faint printing, nothing will warn us. We can lower it now, keep the spot checks, and write down that we'll measure again in a month. Lowering it and dropping the spot checks as well won't do.

As Deb, nod when you hear "we can lower it, and keep the spot checks", or when I use the table to say why not.

### Quick check answers (for the AI only)

1. No. 3 times 12 is 36. It saw it clearly and still read it wrong. It takes a sum to catch that.
2. No. Blank means it couldn't be read. It doesn't mean there isn't any. Store it as blank and give it to a person.
3. Yes. One new supplier may bring a mistake that neither the rules nor the confidence can see.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `look.py`:

```python
import json
from pathlib import Path

scans = json.loads(Path("scans.json").read_text(encoding="utf-8"))
typed = json.loads(Path("typed.json").read_text(encoding="utf-8"))
wrong = []
for scan, true in zip(scans, typed):
    for name, field in scan["fields"].items():
        if field["text"] != true[name]:
            wrong.append((field["confidence"], scan["file"], name, field["text"], true[name]))
print(len(scans) * 6, "fields, wrong:", len(wrong))
for row in sorted(wrong, key=lambda row: row[0], reverse=True):
    print(*row)
```

`doubt.py`:

```python
"""What is in doubt on one bill. It goes through by itself only if there is nothing."""
import json
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path

SUPPLIERS = set(Path("suppliers.txt").read_text(encoding="utf-8").splitlines())
LINE = {"supplier": 0.80, "number": 0.80, "date": 0.80, "net": 0.80, "gst": 0.80, "total": 0.80}


def cents(text: str | None) -> int | None:
    """Money as whole cents. If it cannot be read it is None, not 0."""
    try:
        value = Decimal((text or "").replace(",", ""))
    except InvalidOperation:
        return None
    return int(value * 100)


def day(text: str | None) -> date | None:
    try:
        return datetime.strptime(text or "", "%d/%m/%Y").date()  # the day first, then the month
    except ValueError:
        return None


def clean(scan: dict) -> dict:
    text = {name: field["text"] for name, field in scan["fields"].items()}
    return {
        "supplier": text["supplier"],
        "number": text["number"],
        "date": day(text["date"]),
        **{name: cents(text[name]) for name in ("net", "gst", "total")},
    }


def doubts(scan: dict, seen: set, today: date, line: dict = LINE) -> list[str]:
    slip = clean(scan)
    found = [f"{name} is blank or cannot be read" for name, value in slip.items() if value is None]
    found += [f"{name} is only {field['confidence']}" for name, field in scan["fields"].items() if field["confidence"] < line[name]]
    if slip["supplier"] not in SUPPLIERS:
        found.append(f"no such supplier: {slip['supplier']}")
    if None not in (slip["net"], slip["gst"], slip["total"]):
        if slip["net"] + slip["gst"] != slip["total"]:
            found.append("net and gst do not come to the total")
        if abs(slip["gst"] * 10 - slip["net"]) > 10:
            found.append("gst is not a tenth")
    if slip["date"] and not 0 <= (today - slip["date"]).days <= 90:
        found.append(f"strange date: {slip['date']}")
    if (slip["supplier"], slip["number"]) in seen:
        found.append("we have had this one already")
    seen.add((slip["supplier"], slip["number"]))
    return found


def load(name: str) -> list[dict]:
    return json.loads(Path(name).read_text(encoding="utf-8"))
```

`choose.py`:

```python
"""Where the line goes: try each one on the sixty that were typed by hand."""
from datetime import date

from doubt import doubts, load

scans, typed = load("scans.json"), load("typed.json")
TODAY = date(2026, 12, 1)


def bad(scan, true):
    if scan["file"] == "scan-058.png":
        return True  # every field is right, but paying it twice is wrong too
    return any(field["text"] != true[name] for name, field in scan["fields"].items())


print("        confidence only     with the rules as well")
print("line    check   slip by     check   slip by")
for percent in (0, 70, 80, 90, 93, 95, 97):
    line = dict.fromkeys(scans[0]["fields"], percent / 100)
    seen, only, both = set(), [], []
    for scan, true in zip(scans, typed):
        low = any(field["confidence"] < percent / 100 for field in scan["fields"].values())
        only.append((low, bad(scan, true)))
        both.append((bool(doubts(scan, seen, TODAY, line)), bad(scan, true)))
    row = [(sum(s for s, _ in rows), sum(b and not s for s, b in rows)) for rows in (only, both)]
    print(f"{percent / 100:.2f}    {row[0][0]:5}   {row[0][1]:7}     {row[1][0]:5}   {row[1][1]:7}")
```

`review.py`:

```python
"""Show the ones in doubt to a person, one by one. Use: python3 review.py Deb"""
import json
import sys
from copy import deepcopy
from datetime import date, datetime
from hashlib import sha256
from pathlib import Path

from doubt import LINE, doubts, load

NO_LINE = dict.fromkeys(LINE, 0.0)


def spot(file: str) -> bool:
    """One in ten of those with nothing in doubt. It goes by the file name, so running it again picks the same ones."""
    return int(sha256(file.encode()).hexdigest(), 16) % 10 == 0


def sort_out(scans: list[dict], today: date) -> tuple[list[dict], list[tuple[dict, list[str]]]]:
    """Two piles: what goes through, and what a person looks at, with the reasons."""
    passed, queue, seen = [], [], set()
    for scan in scans:
        why = doubts(scan, seen, today)
        if not why and spot(scan["file"]):
            why = ["nothing in doubt, spot check"]
        if why:
            queue.append((scan, why))
        else:
            passed.append(scan)
    return passed, queue


def fix(scan: dict, right: dict[str, str]) -> dict:
    """Corrections go in a new copy. What the machine read stays as it is."""
    fixed = deepcopy(scan)
    for name, text in right.items():
        fixed["fields"][name]["text"] = text
    return fixed


def main(who: str) -> None:
    passed, queue = sort_out(load("scans.json"), date(2026, 12, 1))
    print(f"{len(passed)} went through, {len(queue)} to look at. Press Enter if it is right, type stop to stop")
    log = Path("reviewed.jsonl")
    done = {json.loads(row)["file"] for row in log.read_text(encoding="utf-8").splitlines()} if log.exists() else set()
    for scan, why in queue:
        if scan["file"] in done:
            continue
        print(f"\n{scan['file']}: {'; '.join(why)}")
        right = {}
        for name, field in scan["fields"].items():
            answer = input(f"  {name}  {field['text']}  (on the paper: {field['box']})> ").strip()
            if answer == "stop":
                return
            if answer:
                right[name] = answer
        left = [reason for reason in doubts(fix(scan, right), set(), date(2026, 12, 1), NO_LINE)]
        row = {
            "file": scan["file"],
            "why": why,
            "read": {name: scan["fields"][name]["text"] for name in right},
            "right": right,
            "still": left,
            "who": who,
            "at": datetime.now().isoformat(timespec="seconds"),
        }
        with log.open("a", encoding="utf-8") as file:
            file.write(json.dumps(row, ensure_ascii=False) + "\n")
        if left:
            print("  saved, but still not right: " + "; ".join(left))


if __name__ == "__main__":
    main(sys.argv[1])
```

`test_doubt.py`, run with `python3 -m unittest`:

```python
import unittest
from datetime import date

from doubt import cents, day, doubts
from review import fix

TODAY = date(2026, 12, 1)


def slip(sure=0.99, **change):
    text = {"supplier": "Sea Breeze Drinks", "number": "S1", "date": "20/11/2026", "net": "1,000.00", "gst": "100.00", "total": "1,100.00"}
    return {"file": "a.png", "fields": {name: {"text": value, "confidence": sure} for name, value in (text | change).items()}}


class Doubt(unittest.TestCase):
    def test_a_good_slip_passes_alone(self):
        self.assertEqual(doubts(slip(), set(), TODAY), [])

    def test_empty_is_not_zero(self):
        self.assertIsNone(cents(None))
        self.assertEqual(cents("0.00"), 0)
        self.assertEqual(cents("1,180.50"), 118050)

    def test_the_day_comes_first(self):
        self.assertEqual(day("03/11/2026"), date(2026, 11, 3))
        self.assertIsNone(day("31/11/2026"))

    def test_each_mistake_is_caught_however_sure_the_reader_was(self):
        for change in ({"total": "7,100.00"}, {"gst": "10.00", "total": "1,010.00"}, {"net": None}, {"date": "20/11/2028"}, {"supplier": "Sea Breeze Drlnks"}):
            with self.subTest(change):
                self.assertEqual(len(doubts(slip(**change), set(), TODAY)), 1)

    def test_low_confidence_goes_to_a_person(self):
        self.assertTrue(doubts(slip(sure=0.5), set(), TODAY))

    def test_the_second_copy_is_stopped(self):
        seen = set()
        self.assertEqual([len(doubts(slip(), seen, TODAY)) for _ in range(2)], [0, 1])

    def test_what_the_machine_read_is_kept(self):
        scan = slip(total="7,100.00")
        self.assertEqual(doubts(fix(scan, {"total": "1,100.00"}), set(), TODAY), [])
        self.assertEqual(scan["fields"]["total"]["text"], "7,100.00")


if __name__ == "__main__":
    unittest.main()
```

### Common mistakes (for the AI only)

- Doing the money with `float` and then comparing for equal, so that perfectly good forms don't add up.
- Moving the line with `typed.json`, and then using the same file to say how accurate it is. To really say that, you need forms you haven't looked at.
- Sending the whole form back when something's in doubt, without saying which field.
- Writing over what the machine read. Later nobody can tell whose mistake it was.
- Going straight for a more expensive service, when the few lines that check the sums haven't been written yet.

### Explain it back

1. Explain it to Deb. Now that she's got this, does she still have to look at the bills? Which ones?
2. Why don't you just trust the confidence score?

For the AI only: She still has to, but far fewer. The ones that don't add up, can't be read or came in twice go to her, with a finger on the field. So do a few with nothing wrong. She checks those to find the faults we don't know about yet. For the second: it tells us how sure the reader was, not whether it was right. A clear 7 can look like a 1. So we also check that the numbers add up, and we still sample some that look fine.

### Next

Split documents into chunks: where to cut, so that what's left still says something whole.
