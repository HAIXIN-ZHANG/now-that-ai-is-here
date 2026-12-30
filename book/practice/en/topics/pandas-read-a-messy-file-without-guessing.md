---
name: A messy file: read it as it is first
line: It didn’t give an error. It just came out two thousand dollars short.
need: Python functions, having installed a package with uv, and having written a pytest test or two
time: 60 min
out: A count of the fees that adds up and can say which rows it left out, and a note about the change for a colleague
where: python-practice
checked: 2026-12-31
---
## Explanation

While you were out, your flatmate tidied the fridge.

Three tubs of leftovers have become one. There are two clean tubs upside down by the sink. He’s very pleased, and he’s waiting for you to be pleased too.

You stand there holding the one tub and look at it for a long time. Some of it’s from yesterday. Some of it’s from last week.

### It means well too

pandas is the Python package for tidying tables. A table you’ve read in is called a DataFrame. It’s like a sheet in Excel, except that you work on it with code and not with a mouse.

Reading a CSV takes one line, and while it’s reading it tidies up for you. Here’s the members’ list of a swimming pool. The card numbers have four digits. Some of the lockers have names like 12, and one is called NA, for north side, row A:

```python
from io import StringIO

import pandas as pd

text = """card,name,locker,visits
0071,Ana,12,8
0120,Gus,NA,3
0305,Rory,,twelve
"""
print(pd.read_csv(StringIO(text)))
```

It prints:

```text
   card  name  locker  visits
0    71   Ana    12.0       8
1   120   Gus     NaN       3
2   305  Rory     NaN  twelve
```

`StringIO` lets you read a piece of text as if it were a file, which saves making one. The 0, 1, 2 down the left are row numbers pandas made up. They aren’t in the table.

Look at what it’s tidied. The card numbers look like numbers, so they’ve become numbers, and the 0 in front has gone. `NA` is what people often write for “not available”, so it’s been taken as empty. `NaN` is how pandas writes “nothing here”. And now that the locker column has empty boxes in it, 12 has turned into 12.0.

Gus has a locker. Rory hasn’t. Now they look the same, and however clever you are from here on, you can’t tell them apart from this table.

There wasn’t a sound. It doesn’t think anything went wrong.

### Don’t tidy yet

Tell it that everything’s text, and to take what it sees as it is:

```python
from io import StringIO

import pandas as pd

text = """card,name,locker,visits
0071,Ana,12,8
0120,Gus,NA,3
0305,Rory,,twelve
"""
raw = pd.read_csv(StringIO(text), dtype=str, keep_default_na=False)
print(raw)

clear = raw["visits"].str.fullmatch("[0-9]+")
print("Visits altogether:", raw["visits"][clear].astype(int).sum())
print("Can't make this out:")
print(raw[~clear])
```

It prints:

```text
   card  name locker  visits
0  0071   Ana     12       8
1  0120   Gus     NA       3
2  0305  Rory         twelve
Visits altogether: 11
Can't make this out:
   card  name locker  visits
2  0305  Rory         twelve
```

`dtype=str` means don’t guess the types. `keep_default_na=False` means don’t guess what counts as empty. You need the two together. Leave out the second and `NA` disappears all the same.

Now you have it the way it came, and you change it one column at a time. Turn something into a number only if you’re going to add it up, and into a date only if you’re going to sort by month. Card numbers, phone numbers and postcodes look like numbers, but nobody adds two phone numbers together. Leave them as text.

`clear` is a whole column of true and false. Put it in square brackets and you keep only the rows that are true. Put a `~` in front and it’s the other way round. You don’t write many loops in pandas. Mostly it goes like this, one question to a whole column.

### Where did the ones that wouldn’t change go?

What you’ll often see online is `pd.to_numeric(…, errors="coerce")`, which means that anything that can’t be changed turns into nothing. That’s what would happen to Rory’s “twelve”.

And after that? `sum()` comes to an empty box and steps over it. `groupby()` sorts the rows by some column, and if that column’s empty it leaves out the whole row. Both are in the official docs, and neither makes a sound. What you end up with is a very clean number that’s a bit smaller than the real one, and nobody knows how much smaller.

You can use `coerce`. Just ask one more question straight after it: which rows went empty? Pick them out, put them in a table of their own with the reason, and go and ask somebody.

So there’s a sum you can check every time. **The rows you read in are the rows you counted, plus the rows you have to ask about.** If that doesn’t come out, don’t look at the money yet.

### Somebody has to say what counts

Once they’re picked out, there’s one thing the code can’t do for you.

You and I can see that “twelve” is 12. What about “eight or nine”? “8?”? “same as above”? You take one look, and in your head you’ve already tidied it, every bit as smoothly as your flatmate.

So write the rules down in plain words first, and the code after that. For example: digits only, count it. A comma in the middle, take it out and count it. Anything else, don’t guess, ask. The rules can be loose or strict, and two people will choose differently. What matters is that you can write them down, and that next month they’re still the same ones.

Dates are where people go soft. `03/04/2026` is the third of April here and the fourth of March in America. It never gives an error, because it makes sense both ways. Ask whoever wrote it, or look at the system it was exported from, and find out once which one it is. Then put that format in the code, and pick out whatever doesn’t fit.

The table of rows you picked out isn’t for keeping in a drawer either. Every one of them has to end up somewhere. If you find out, put it right at the source. If you can’t find out, write down that you couldn’t.

### Sometimes it does shout

There’s one kind of mess where pandas stops with a `ParserError`. Say somebody writes one thousand five hundred as `1,500` and doesn’t put quotes round it. In a CSV a comma is the edge of a box, so that row now has one box too many:

`Expected 4 fields in line 3, saw 5`

There should be four, and line 3 has five. It’s a very useful sentence. Go to that line and look.

There’s a remedy as well, and you’ll find it in the first search result. `on_bad_lines="skip"`, skip the bad lines. The error’s gone at once. So is the row, and you’re back in front of the fridge.

### Leave the one you were given alone

Don’t change a word of a file you’ve been sent. Whatever needs changing goes in the program. Then whoever asks, you can run it from the beginning again and point to the step that turned one thing into another.

Above all, don’t double-click it to have a quick look in Excel and then press save on the way out. Excel means well too.

Your flatmate ate what was in the tub in the end. He said there was a lot going on in it.

## Topic · A messy file: read it as it is first

### Before we start

1. Have you installed a package with `uv add`? Have you written a pytest test or two?
2. Have you used filters or pivot tables in Excel? It's fine if you haven't.
3. Has a number worked out from a table ever not matched the one in your head?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **How much did each room take in January**
> The school teaches English, Maths and Coding in three rooms. `NA` is North A, and `SA` and `SB` are in the south building.
> The last person left a `total.py`, and it says 2480 dollars altogether. But there are people in the north building every day. Why isn't it in the table?
> Done means: one number for each room. Every row in the file is either counted, or on a list of things to ask about, with the reason. Don't change `january.csv`, that's what we were sent.

The school, the people and the money are all made up.

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once.

Then see whether any names are taken: `ls january.csv february.csv questions.csv total.py clean.py test_clean.py`. You want `No such file` for all six. If you already have one of them, give the new one another name and change it further down too.

Install two packages. This needs the internet:

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

Open the folder in VS Code and make `january.csv`. **Copy it as it is, don't correct anything, and don't tell me yet what's wrong with it.** Look at it in VS Code. Don't open it in Excel and save it:

```text
id,name,subject,room,fee,signed_on
00101,Lin,English,NA,480,2026-01-03
00102,Nadia,Maths,SB,520,2026-01-03
00103,Joe,Coding,SB,"1,200",2026-01-05
00104,Priya,English,NA,480,2026-01-06
00105,Theo,Maths,SB,520,2026-01-08
00106,Mina,Coding,SA,not yet,2026-01-09
00107,Colin,English,SA,480,2026-01-10
00108,Asha,Maths,SB,520 dollars,2026-01-12
00109,Finn,English,NA,480,2026-01-32
00110,Rosa,Coding,SA,960,2026-01-15
```

`total.py`, left by a colleague. Don't change it yet:

```python
import pandas as pd

table = pd.read_csv("january.csv")
table["fee"] = pd.to_numeric(table["fee"], errors="coerce")
by_room = table.groupby("room")["fee"].sum()

print(by_room)
print("Altogether", by_room.sum(), "dollars")
```

Run it with `uv run python total.py`. The results here came from pandas 3.1.2. In another version the layout may look different. The numbers should be the same.

### Quick checks

1. (Step 2) The other way round: you write only `keep_default_na=False` and leave out `dtype=str`. A whole column of card numbers looks like `0012`. What do they turn into?
2. (Step 3) After `errors="coerce"` there are three empty boxes. One of them was empty to begin with. How many rows couldn't be changed?
3. (Step 5) Halfway through reading you get `Expected 6 fields in line 3, saw 7`. Why not write `on_bad_lines="skip"`?

### Goals

- Read a messy file in as it is, without losing the 0s in front or the boxes that say `NA`.
- Turn it into numbers and dates one column at a time, and pick out what won't change, with a reason.
- Check for anything missing with “this many read, this many counted, this many to ask about”.
- Read a `ParserError`, and say why you shouldn't skip past it.

### Leave out

Repeated rows, several spellings of one subject, joining two tables, charts, storing it in a database, and files too big to fit in memory.

### References

<https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html>
<https://pandas.pydata.org/docs/user_guide/missing_data.html>
<https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html>
<https://pandas.pydata.org/docs/reference/api/pandas.Series.str.fullmatch.html>
<https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html>
<https://pandas.pydata.org/docs/getting_started/install.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `total.py`. Go through the file by hand and find which rows' money it lost | I can name five rows: the three in the north building, `1,200` and `520 dollars`. It didn't mention any of them. `not yet` has no money, but it wasn't mentioned either |
| 2 | Make `clean.py` and write `read`, which reads the file as it is. Print the whole table | Ten rows. The first is `00101`, not `101`. All three `NA`s are there |
| 3 | Write `split`, which divides the table into what's clear and what to ask about. The second lot goes into `questions.csv` with reasons | NA 960, SA 1440, SB 2240, 4640 altogether. 10 rows read, 7 counted, 3 to ask about |
| 4 | Write three tests. Then write a note about the change and answer a review comment | All three pass. Break one thing on purpose and at least one goes red. The note has the number before and the number after |
| 5 | February's file has arrived, and it stops at once. Read the error, and write one sentence to whoever sent the file | I can say which line, that it has one box too many, and why. I didn't skip it and I didn't change the original |

### Tutor notes and answer key (for the AI only)

There are many ways to write things in pandas. If I haven't seen one before, just give me that line, explain it, and have me use it on my own column. Don't give me the whole of `clean.py` at once.

**Step 1**

Start with the numbers and not the code. Have me add up the four `SB` rows by hand. `total.py` prints SA 1440.0, SB 1040.0 and 2480.0 altogether. There's no NA.

The essential point: two things happen without a sound. `read_csv` takes `NA` as empty, and `groupby` then drops the whole empty group. And `1,200`, `not yet` and `520 dollars` can't be turned into numbers, so they become empty and `sum` steps over them. Hints in order: add `print(table)` before the grouping. Which boxes have turned into `NaN`? What was in those boxes originally? How did 480 become 480.0? Once there's something empty in a column, pandas switches to numbers with a decimal point.

Finn's date is the 32nd of January. Nobody has looked at the dates yet, so make a note of it for step 3.

Ask before moving on: If your colleague's number had only been 20 dollars short, would you have noticed?

Listen for: Probably not. So don't go by a feeling. The program itself has to say how many rows it lost.

**Step 2**

Give the request only: write a `read(name)` that reads the file in as it is and hands it back. Hints in order: `dtype=str`. `keep_default_na=False`. And `encoding="utf-8-sig"`, because some programs hide an invisible mark at the very front when they save a CSV, and with this it reads correctly whether the mark's there or not. Have me take out `keep_default_na=False` once on purpose, see `NA` disappear again, and put it back.

Ask before moving on: Should the signup number be turned into a number?

Listen for: No. It's a name, not an amount. Change it and `00101` becomes 101, which won't match any other table.

**Step 3**

First have me set the rules, three lines in plain words. Does `1,200` count as a number? What about `520 dollars`? If the date's wrong but the money came in, does it count? The rules in this answer are: take out the comma and count it. Anything with other words in it, don't guess, ask. A date that's wrong, ask as well, because nobody knows whether it was January. If mine are different and I can give a reason, that's fine, and the numbers change with them.

Then have me write `split(raw)`, which hands back two tables, `good, bad`. Hints in order: to take out the comma, `raw["fee"].str.strip().str.replace(",", "")`, and to see whether it's all digits, `.str.fullmatch("[0-9]+")`. For the dates, `pd.to_datetime(…, format="%Y-%m-%d", errors="coerce")`. What can't be changed is `NaT`, and `.isna()` finds it. For the reasons, start with a column of empty text, `reason = pd.Series("", index=raw.index)`, then `reason[the_rows] += "fee unclear; "`. Whatever isn't empty at the end is what to ask about.

The essential points: `errors="coerce"` is used here too, and the difference is asking straight away which rows went empty. And `split` doesn't change `raw`. `assign` makes a new table, and because the old one's still there, you can check back against it.

Add one more check at the end: if counted plus to ask about isn't what was read, `raise ValueError`. Save `questions.csv` with `encoding="utf-8-sig"`, so that names with accents come out right when somebody opens it in Excel. Each run writes over the last one, because it was worked out and not sent to us.

Ask before moving on: Can you just give the teacher 4640?

Listen for: Yes, along with the other half of the sentence: “Three more rows aren't in it, and here's the list.” With only the first half, it has the same fault as the colleague's, just a smaller one.

**Step 4**

In a test, a little table with one row that you make yourself is enough. There's no need to read a file. The three tests: `1,200` counts as 1200. `not yet` stays with the ones to ask about, with its reason. With two things wrong, both reasons are written down. You can give me the little function that makes the table. It's under “What it looks like when it's done”. Run `uv run pytest test_clean.py`. Then delete the part of `split` that takes out the comma and run it again. The first one should go red. Put it back.

The note about the change is three to five sentences: what the number was, what it is now and why they differ, what the rules are, and who still has to be asked. Then give me this review comment to answer: “Why so long? One `errors="coerce"` does it. It skips the empty ones by itself, and it doesn't give an error.” Hints in order: which part of that is true? Is there a number you can put in front of them?

Ask before moving on: How do you answer so that it doesn't sound like an argument?

Listen for: Start with the half that's right: one line does run, and there's no error. Then the number: January comes out 2160 dollars short and nothing says so. Then what it costs: about ten more lines, and for that you know who to ask.

**Step 5**

Make `february.csv`:

```text
id,name,subject,room,fee,signed_on
00201,Lin,Maths,SB,520,2026-02-02
00202,Tess,Coding,SA,1,200,2026-02-03
00203,Joe,English,NA,480,2026-02-04
```

Have me change the file name to February's, run it, and look from the bottom up for this one line: `pandas.errors.ParserError: Error tokenizing data. C error: Expected 6 fields in line 3, saw 7`. Have me say it in my own words.

The essential point: this time it shouted, and that's good. The line numbers count the header as 1, so you can go to the file and count. Hints in order: how many commas are there in line 3? Why was January's `1,200` all right? The difference is the quotes on either side.

Try `on_bad_lines="skip"` once. There's no error, there are two rows, and Tess has disappeared. What's worse, it has only read 2 rows, so the sum with the rows still comes out. Take it out again after looking.

Have me write one sentence to whoever sent the file: which file, which line, what it looks like now and what it should look like.

Ask before moving on: You can't wait for them to send it again. Can you correct it yourself?

Listen for: Save a copy and correct that. Make it clear from the name that it's been corrected, and note which line was changed and why. Keep the one that was sent. The next file will need all of that again, so it's still best to ask them to fix the export.

### Quick check answers (for the AI only)

1. Into `12`. It's stopped guessing what's empty, but it still guesses the types.
2. Two rows. Pick out both kinds, and give them different reasons.
3. That row disappears completely, and the number of rows goes down with it, so you can't find it afterwards.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `clean.py`:

```python
import pandas as pd


def read(name):
    return pd.read_csv(name, dtype=str, keep_default_na=False, encoding="utf-8-sig")


def split(raw):
    fee = raw["fee"].str.strip().str.replace(",", "")
    day = pd.to_datetime(raw["signed_on"].str.strip(), format="%Y-%m-%d", errors="coerce")

    reason = pd.Series("", index=raw.index)
    reason[~fee.str.fullmatch("[0-9]+")] += "fee unclear; "
    reason[day.isna()] += "no such day; "

    is_bad = reason != ""
    bad = raw[is_bad].assign(reason=reason[is_bad].str.strip("; "))
    good = raw[~is_bad].assign(fee=fee[~is_bad].astype(int), signed_on=day[~is_bad])
    return good, bad


if __name__ == "__main__":
    raw = read("january.csv")
    good, bad = split(raw)
    if len(good) + len(bad) != len(raw):
        raise ValueError(f"Read {len(raw)} rows, but only sorted {len(good) + len(bad)}")

    bad.to_csv("questions.csv", index=False, encoding="utf-8-sig")
    by_room = good.groupby("room")["fee"].sum()
    print(by_room)
    print(f"Read {len(raw)} rows, counted {len(good)}, to ask about {len(bad)}")
    print(f"Counted, altogether: {by_room.sum()} dollars")
```

`test_clean.py`:

```python
import pandas as pd

from clean import split


def table(fee, day):
    return pd.DataFrame({"id": ["00001"], "room": ["NA"], "fee": [fee], "signed_on": [day]})


def test_comma_is_still_a_number():
    good, bad = split(table("1,200", "2026-01-05"))
    assert good["fee"].tolist() == [1200]
    assert len(bad) == 0


def test_unknown_fee_is_kept_with_a_reason():
    good, bad = split(table("not yet", "2026-01-05"))
    assert len(good) == 0
    assert bad["reason"].tolist() == ["fee unclear"]


def test_both_wrong_says_both():
    _, bad = split(table("not yet", "2026-01-32"))
    assert bad["reason"].tolist() == ["fee unclear; no such day"]
```

After it runs, `questions.csv` has 00106 Mina, 00108 Asha and 00109 Finn in it.

### Common mistakes (for the AI only)

- `No module named 'pandas'`: there's no `uv run` in front, or it was installed in another folder.
- `if raw["fee"] == "not yet":` gives `The truth value of a Series is ambiguous`. That's a whole column and not one value. Use square brackets to pick rows.
- Going straight to `astype(int)`, which stops at `not yet`. Pick out the ones that are clear first, then change them.
- Leaving out `format` for the dates and letting it guess. Is `3/1/2026` the third of January or the first of March? It can't be sure and neither can you, so ask.
- Using `questions.csv` as a bin. Somebody has to ask about every row in it, and what gets corrected is the source, not this list.

### Explain it back

Your number and a colleague's are different, and the teacher asks which one to believe. What do you say? And what do you check first when another team sends you a CSV file?

For the AI only: don't compare who's cleverer, compare the rows. I can say where each of my ten went. The other one lost six and didn't mention it. Then show the three to ask about. With a new file: load every column as text first, so that nothing's changed silently. Then convert the columns you need, keep the rows that fail along with a reason, and check that the row counts add up.

### Next

The same person has signed up twice and there are three ways of writing “Maths”. Which ones count as the same, and who gets to say?
