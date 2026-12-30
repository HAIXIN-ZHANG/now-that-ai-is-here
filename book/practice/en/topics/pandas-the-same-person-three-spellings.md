---
name: One person, three spellings
line: Removing the duplicates takes one line. It doesn’t say who it removed.
need: Have done “A messy file: read it as it is first”
time: 60 min
out: A number of signups you can count on, a list of the rows that were merged, and a table of how people spell the subjects
where: python-practice
checked: 2026-12-31
---
## Explanation

School reunion, back room of the pub. Nobody’s touched the fish yet.

Somebody says, do you remember Thongs? Bare feet in thongs, all through winter. Somebody else says there was one in their year as well, they called him K. Also thongs. The woman across the table puts her fork down. Kevin, she says. He sat behind me.

All three have a story about him. They get as far as the day the basketball hoop came down, and suddenly nobody’s talking. It’s one person.

A little later the door opens, and in come two Jenny Nguyens.

### Written differently, and the same thing

The words in a table were typed by people. For the same city, one of them types Sydney, one types sydney with a space after it that nobody can see, and one types SYD. Group by that column and you’ve got three cities.

Deal with what you can’t see first. Spaces at the ends, capitals, and wide letters, which people get from a Japanese or Chinese keyboard. `ＡＢ` and `AB` look much alike, and to a computer they’re two different things. You don’t have to ask anybody about these. Python has `unicodedata.normalize("NFKC", …)` for the wide letters, and `strip` and `lower` for the other two.

What’s left is that SYD is Sydney. That’s knowledge, and the program hasn’t got it. Write it down as a table, where anybody can see it and change it:

```python
import unicodedata

import pandas as pd

cities = pd.Series(["Sydney", "sydney ", "ＳＹＤ", "Melbourne", "Melbs"])
known = {"sydney": "Sydney", "syd": "Sydney", "melbourne": "Melbourne"}

tidy = cities.map(lambda word: unicodedata.normalize("NFKC", word).strip().lower())
city = tidy.map(known)
print(city.value_counts())
print("Don't know:", cities[city.isna()].tolist())
```

It prints:

```text
Sydney       3
Melbourne    1
Name: count, dtype: int64
Don't know: ['Melbs']
```

`map` changes each one by looking it up in the table, and whatever isn’t there turns into nothing. Then `value_counts` doesn’t count nothing. That’s how Melbs went missing, and the last line is there to go and fetch it. When you’ve got it back, don’t guess, even though you could. Ask. Once you know, add a line to the table. Next month somebody else will write Melbs, and nobody has to ask.

You can also have a program look for words that are nearly alike. To pick out suspicious ones for a person to check, that’s very good. To merge them by itself, it isn’t. Sooner or later it’ll turn Jenny Nguyen and Jenna Nguyen into one woman.

### The same name, and two people

The other way round is more trouble. One Jenny Nguyen has a noodle shop in Cabramatta, and the other works at the hospital. Remove duplicates by name and there’s one of them left. As far as the table’s concerned, the other never came this year.

So before you remove anything, answer this: **what has to match for it to be the same one?** The name’s never enough. If there’s a number, use the number. If there isn’t, put a few things together, such as the phone and the birthday. Even then there’ll be some you can’t be sure of. Pick those out and ask, and don’t decide for them.

In pandas you do it with `drop_duplicates`. If you don’t say which columns, only rows that match in every last box count as duplicates. One second’s difference, and they don’t. If you do say, it keeps the first one it comes to and throws away the rest, and it doesn’t tell you who they were.

Don’t throw them away yet. Look first:

```python
import pandas as pd

table = pd.DataFrame(
    [["Jenny", "1970", "fish"], ["Jenny", "8812", "soup"], ["Kevin", "3306", "fish"], ["Kevin", "3306", "fish"]],
    columns=["name", "phone_end", "ordered"],
)
print(table[table.duplicated(["name", "phone_end"], keep=False)])
print("Going by the name:", table["name"].nunique())
print("Going by the name and the phone:", len(table.drop_duplicates(["name", "phone_end"])))
```

It prints:

```text
    name phone_end ordered
2  Kevin      3306    fish
3  Kevin      3306    fish
Going by the name: 2
Going by the name and the phone: 3
```

`keep=False` points out all of the ones that repeat, and none of them stays in the dark. Look at them, then decide which row to keep.

### Which one do you keep?

Both rows are Kevin, and suppose he’d ordered something different in each. Which do you go by? The earliest, the latest, the one with the most filled in? There’s no right answer, only one that’s been written down and one that hasn’t.

If somebody double-clicked, keep the first row. If they changed their mind later, keep the last. So find out first how you came to have two. Where they came from decides what to do, and it can be the exact opposite.

Then there are the ones that look like duplicates and aren’t. Somebody’s signed up for two courses. Whether that’s a duplicate depends on what one row of this table means. If it means “a person”, it is. If it means “a person taking a course”, there should be two rows.

### Keep a list of what you threw out

The rows that were merged go in a table of their own, with a note of which row they went into. One day somebody will ask, I’m sure I signed up twice, and you can look it up. Both times are there.

So the sum from last time has grown a bit. What you read in is what you counted, plus what you merged, plus what you have to ask about.

When everybody went home that night, one Jenny took the other Jenny’s coat. They were both black, and they were both a medium.

## Topic · One person, three spellings

### Before we start

1. Have you done “A messy file: read it as it is first”? Can you say why it needs `dtype=str`?
2. Have you ever seen the same person in a system twice? What was done about it?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **How many people signed up for each subject in March**
> The website was slow for a few days, and some people clicked more than once. The last person's `count.py` says 6 people altogether. But the parents of both Nadias have been in to ask.
> The subject column has short forms in it, and typos. The teachers say, “You can tell what it means.”
> Done means: one number for each subject. Somebody who clicked twice counts once. The two with the same name are both there. And you can show us which rows were merged.

The names and phone numbers are made up.

### Starting code

Go to wherever you keep your practice work. If you already have `python-practice`, go straight into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once.

Then see whether any names are taken: `ls march.csv repeats.csv questions-march.csv count.py people.py test_people.py`. You want `No such file` for all of them. If you already have one, give the new one another name and change it further down too.

Install the packages. This needs the internet, and it does no harm if they're installed already:

```bash
uv add pandas
```

```bash
uv add --dev pytest
```

Open the folder in VS Code and make `march.csv`. **Copy it as it is, spaces and wide letters too, and don't tell me yet what's wrong with it**:

```text
id,name,phone_end,subject,signed_at
00301,Lin,1188,Maths,2026-03-01 09:00
00302,Lin,1188,Maths ,2026-03-01 09:01
00303,Nadia,2046,Eng,2026-03-02 10:15
00304,Nadia,7731,English,2026-03-02 18:40
00305,Joe,3390,math,2026-03-03 08:20
00306,Joe,3390,Coding,2026-03-03 08:25
00307,Colin,5512,Olympiad,2026-03-04 12:00
00308,Mina,6607,Eng lish,2026-03-05 20:11
00309,Rosa,8124,ＭＡＴＨ,2026-03-06 09:30
00310,Mina,6607,English,2026-03-05 20:12
```

`count.py`, left by a colleague. Don't change it yet:

```python
import pandas as pd

table = pd.read_csv("march.csv", dtype=str, keep_default_na=False)
table = table.drop_duplicates("name")

print(table["subject"].value_counts())
print("Altogether", len(table), "people")
```

Run it with `uv run python count.py`. The results here came from pandas 3.1.2.

### Quick checks

1. (Step 1) You remove duplicates by name and there are 3 rows fewer. Can you say that 3 people filled it in twice?
2. (Step 2) The table of spellings has `brisbane`. In the data it's `Brisbane` with a space after it. If you `map` it just like that, does it change?
3. (Step 3) In an attendance sheet, one row is one person on one day. Joe has a row for Monday and one for Tuesday. Is that a duplicate?

### Goals

- Bring several spellings of one thing together. Pick out the ones you don't know, and don't guess.
- Before removing duplicates, say what has to match for two rows to be the same one, and look at who's about to go.
- When handing over the number of people, be able to show the rows that were merged.

### Leave out

Finding words that look alike, removing duplicates inside a database, and matching up one person's numbers across several systems.

### References

<https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html>
<https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html>
<https://pandas.pydata.org/docs/reference/api/pandas.Series.map.html>
<https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html>
<https://docs.python.org/3/library/unicodedata.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `count.py`. Say which four rows it threw out, and which of those shouldn't have gone | I can say that one Nadia is missing, and so is Joe's Coding. Maths has been split into three |
| 2 | Make `people.py` and write `subject`: tidy up what can't be seen first, then look it up in the table of spellings | English 4 rows, Maths 4 rows, Coding 1 row, and 1 row it doesn't know, which is Olympiad |
| 3 | Write down what has to match to be the same one. Then write `split`, which divides the rows into counted, merged and to ask about | English 3, Maths 3, Coding 1. 10 read, 7 counted, 2 merged, 1 to ask about |
| 4 | Write three tests, then the note about the change, and answer a review comment | All three pass. The note has the rule in it, and says who was merged |

### Tutor notes and answer key (for the AI only)

If I haven't seen some piece of pandas before, just give me that line, explain it, and have me use it on my own column.

**Step 1**

It prints 6 people altogether and six spellings with 1 each. `Maths`, `math` and `ＭＡＴＨ` are counted separately. First have me cross them out by hand in the file. The ones thrown out are 00302, 00304, 00306 and 00310. Then ask which two should go and which two shouldn't.

The essential point: 00302 clicked twice and should be merged. 00304 is the other Nadia, with a different phone, and shouldn't go. 00306 is the same person signing up for something else, and shouldn't go either. 00310 clicked twice. It threw out two rightly and two wrongly, and said nothing about any of them. Hints in order: print `table` once without removing duplicates, and compare. Look at the column with the phone.

Ask before moving on: Take out `"name"` and write `drop_duplicates()`. How many rows does it throw out?

Listen for: None at all. Every row has a different signup number, so no two are exactly alike.

**Step 2**

Give the request only: `subject(word)` takes one spelling and hands back `English`, `Maths` or `Coding`, or `None` if it doesn't know it. Hints in order: `unicodedata.normalize("NFKC", word)` first, then take out all the spaces, the ones in the middle as well, with `"".join(word.split())`, then `lower()`. The table of spellings is a dictionary, and `KNOWN.get(…)` gives `None` for anything that isn't in it. For the whole column, `raw["subject"].map(subject)`.

Taking out the spaces in the middle is fine for subjects and not for people's names. `Mary Ann` would turn into `MaryAnn`. Have me say why.

Ask before moving on: Could you just put Olympiad in the table and count it as Maths?

Listen for: Ask the teacher first. It might be a separate group, at another price. Once you know, add a line, and note who said so and when.

**Step 3**

Have me write the rule in plain words first. The one in this answer is: if the name, the end of the phone and the subject all match, it's one signup, and we keep the earliest row. If mine is different and I can give a reason, that's fine.

Give the request only: `split(raw)` hands back three tables, `good, repeats, ask`. Change the subjects first, then pick out the ones it doesn't know, sort the rest by time, and only then look for duplicates. Hints in order: the order matters. `Eng lish` and `English` have to become the same before you can see that they repeat. After `sort_values("signed_at")`, the ones `duplicated([...])` points to are the later ones. The end of the phone is only four digits, so two people with the same name could have the same ones by chance. Have me say so in the note.

Add one more check at the end: if the three together aren't what was read, `raise ValueError`.

Ask before moving on: How many people are there? Is that the same number as “7 counted”?

Listen for: No. 7 is signups. Joe has two of them, so there are 6 people. The colleague also said 6, but that 6 was missing a Nadia and had one too many, Colin, whose subject nobody can make out. A number can come out right by accident.

**Step 4**

The three tests: of two clicks, only the earlier stays. The same name with different phones, both stay. A subject it doesn't know goes to the ones to ask about and isn't lost. Run `uv run pytest test_people.py`. Then take the phone out of the rule and run it again. The second one should go red. Put it back.

The note about the change is three to five sentences: how many people it was, how many there are for each subject now, what the rule is, which two rows were merged, and who we're waiting to hear from about Olympiad.

The review comment: “That table of spellings is a bit basic. Get a package that finds similar words by itself, and nobody will have to look after it.” Have me answer it. Hints in order: can two words be similar and mean different things? If it's wrong once, who would notice?

Ask before moving on: When would they be right?

Listen for: When there are hundreds of spellings. Then it can pick out the suspicious ones, a person looks at them, and they go in the table. For three subjects a little table is clearest, and you can see a mistake at a glance.

### Quick check answers (for the AI only)

1. No. They might share a name, or one person might have filled it in four times. Print them with `keep=False` and look.
2. No, it turns into nothing. Take out the space and make it lower case first, then look it up.
3. No. It would be if there were two rows for the same person on the same day.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `people.py`:

```python
import unicodedata

import pandas as pd

KNOWN = {"english": "English", "eng": "English", "maths": "Maths", "math": "Maths", "coding": "Coding"}
SAME = ["name", "phone_end", "subject"]  # all three have to match to be one signup


def subject(word):
    word = unicodedata.normalize("NFKC", word)
    return KNOWN.get("".join(word.split()).lower())


def split(raw):
    table = raw.assign(subject=raw["subject"].map(subject)).sort_values("signed_at")
    unknown = table["subject"].isna()
    known = table[~unknown]
    again = known.duplicated(SAME)
    return known[~again], known[again], raw.loc[table.index[unknown]]


if __name__ == "__main__":
    raw = pd.read_csv("march.csv", dtype=str, keep_default_na=False, encoding="utf-8-sig")
    good, repeats, ask = split(raw)
    if len(good) + len(repeats) + len(ask) != len(raw):
        raise ValueError("Some rows have gone missing")

    repeats.to_csv("repeats.csv", index=False, encoding="utf-8-sig")
    ask.to_csv("questions-march.csv", index=False, encoding="utf-8-sig")
    print(good["subject"].value_counts())
    print(f"Read {len(raw)}, counted {len(good)}, merged {len(repeats)}, to ask about {len(ask)}")
    print(f"{len(good.drop_duplicates(['name', 'phone_end']))} people altogether")
```

`test_people.py`:

```python
import pandas as pd

from people import split


def table(*rows):
    columns = ["name", "phone_end", "subject", "signed_at"]
    return pd.DataFrame(rows, columns=columns)


def test_clicking_twice_counts_once():
    good, repeats, _ = split(table(["Lin", "1188", "Maths ", "09:01"], ["Lin", "1188", "Maths", "09:00"]))
    assert good["signed_at"].tolist() == ["09:00"]
    assert len(repeats) == 1


def test_two_people_can_share_a_name():
    good, repeats, _ = split(table(["Nadia", "2046", "Eng", "10:15"], ["Nadia", "7731", "English", "18:40"]))
    assert len(good) == 2
    assert len(repeats) == 0


def test_unknown_subject_is_kept_to_ask():
    good, _, ask = split(table(["Colin", "5512", "Olympiad", "12:00"]))
    assert len(good) == 0
    assert ask["subject"].tolist() == ["Olympiad"]
```

After it runs, `repeats.csv` has 00302 and 00310 in it, and `questions-march.csv` has 00307.

### Common mistakes (for the AI only)

- Removing duplicates first and tidying the spellings afterwards. While they're still spelled differently you can't see that they repeat.
- Removing duplicates without sorting, so that the one that stays is whichever happened to be first.
- Using a name as if it were a number, to join another table.
- Clicking “Remove Duplicates” in Excel and saving. The originals are gone.
- Keeping the table of spellings in several scripts, each changed on its own. Put it in one place.

### Explain it back

A parent asks, “I signed up twice. Why is there only one?” How do you check, and what do you say? And how do you decide which rows are duplicates?

For the AI only: find their row in the list of merged ones. You can say that the two were a minute apart with the same subject, so it counts as one, and the earlier was kept. If they did mean to sign up for two, ask which the other one is. To decide: ask what one row should mean, then choose the columns that have to match. Look at the duplicates before removing them, write down which one you keep, and save the rows you dropped.

### Next

Joining two tables: when it's done there are a few rows too many, and one's missing.
