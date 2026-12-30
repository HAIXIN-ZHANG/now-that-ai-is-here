---
name: Three weeks of clearing out the garage: how Spark differs from pandas
line: The list ran to two pages. The garage was the same old garage.
need: Have used groupby in pandas, and can run Python in a terminal
time: 60 min
out: A table of which lines really do any work, and one sentence on whether this job needs Spark
where: python-practice
checked: 2026-12-31
---
## Explanation

My cousin said he was going to clear out the garage. He said it for three weeks.

The first week he wrote a list: carry all the boxes out, wipe them down, put labels on them. The second week he added to it: line them up by size. The third week he added some more: the old newspapers and the broken fan can go, throw them out.

The garage was the same old garage all along.

On Saturday morning my aunt said, somebody’s coming this afternoon to look at the garage. They might rent it. He was finished in two hours.

### However long the list gets, nobody’s lifted a thing

**Spark** is for working with very big tables, so big that they don’t fit on one computer and get shared out among dozens. It feels like pandas to use. It has tables, and it has a `groupBy`. The first time people use it, it mostly gives them a surprise. Read a year of data, and it’s done before you blink. Filter it, the same. Group it and add it up, the same again.

It hasn’t done anything. It’s writing a list.

```python
boxes = spark.createDataFrame([("newspapers", 12), ("tools", 5), ("fan", 9)], ["what", "kilos"])
keep = boxes.where("what = 'tools'").withColumn("label", F.concat(F.lit("shelf: "), "what"))
print("the list is written")
keep.show()
```

When it gets to the `print`, nobody’s opened the garage door yet. `show()` is my aunt’s sentence. Somebody’s going to look at it, and that’s when the work starts:

```text
the list is written
+-----+-----+------------+
| what|kilos|       label|
+-----+-----+------------+
|tools|    5|shelf: tools|
+-----+-----+------------+
```

What only goes on the list is called a transformation, and `where`, `select`, `withColumn`, `groupBy`, `join` and `orderBy` all are. What asks for a result is called an action: `show`, `count`, `collect`, and writing to a file. Those are the ones that set it to work.

### There’s something to be said for starting late

If my cousin had gone down the list one line at a time, he’d have carried the old newspapers out as well, wiped them down, put a label on them, and then thrown them away.

He isn’t that silly. He read the whole list first, threw things out, and then moved what was left.

So does Spark. It has the whole list in front of it, and puts it in a new order first. Rows that can go early go early, and columns nobody needs don’t get read at all. You can have it tell you what it means to do, with `keep.explain()`. Read that from the bottom up.

pandas does each thing as you say it. When each one’s done, the result’s in memory, and you can pick it up and look at it. For a small table that’s the handiest way.

### You hear about mistakes later, too

Starting late has its bad side as well. If you get a column’s name wrong, it says so on the spot, because it’s been keeping track of which columns the table has. But if there’s something wrong inside a box, letters where there should be a number, say, it doesn’t know. It has to start work and get as far as that row before it falls over.

So the line with the error often isn’t the line with the mistake. When `show()` gives you an error, don’t stare at `show()`. Look further up.

### Clear it out again for every visitor

There’s one more thing, and it’s the one that costs most. If you ask for a result three times, it does all of it three times from the beginning. It starts with reading the files, and reads them three times. It doesn’t remember that it did it before.

If you’re going to use the same table in the middle several times, tell it to keep that one, with `cache()`. That’s only a line on the list too. It gets kept the next time there’s real work. When you’ve finished with it, `unpersist()` gives the space back. If you only use it once, don’t keep it. Keeping takes effort as well.

### Do you need it?

If one computer can open the table, pandas is mostly quicker, and less trouble. Getting four people together, sharing out the work and putting it all back in one place takes time in itself. When there isn’t much of it, the sharing out takes longer than the work.

When the table’s too big to open, or it gets longer every day and one machine still hasn’t finished by the next morning, then ask it in. Plenty of places use it because the data was there to begin with, and it’d be more trouble to move it out. That’s a good reason too.

In the end nobody rented the garage. The people who came to look said it was too clean. It didn’t look like somewhere you could keep things.

## Topic · Three weeks of clearing out the garage: how Spark differs from pandas

### Before we start

1. Have you got Java on your computer? How much memory is there? It's more comfortable with 8 GB or more.
2. Have you used pandas? About how many rows were in the biggest table?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **“It reads a year of data in under a second.” So why's the whole thing still slow?**
> A colleague wrote in the notes: reading the files 0.8 seconds, grouping 0.1 seconds, quick enough, nothing to change. But after that, each number you look at means another wait, and the more data there is, the longer it gets.
> Done means: we can say which lines the time goes on. The same thing isn't worked out more than once. And there's one sentence at the end on whether this job needs Spark for now.

The data's made up.

### Starting code

Go to wherever you keep your practice things. If you've got a `python-practice` already, just go into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once.

Spark needs Java. Type `java -version` first, and 17, 21 or 25 will do. If you haven't got it, or it's too old, install a JRE 21 from Temurin, <https://adoptium.net/temurin/releases/>, then open a new terminal and look again. On a work computer, ask first whether you're allowed to.

On Windows, do this in WSL. Run straight on Windows, it's missing a few things.

Then install pyspark. This needs the internet, and when we looked in December 2026 it was about 450 MB. If you've installed it before, it does no harm to type it again:

```bash
uv add pyspark==4.3.0
```

Today's files all go in `python-practice/lazy`. Make that first and go into it. If there's one already, use another name.

`start.py`, which starts Spark. You don't have to change it. `local[4]` means use four cores on this one computer, and pretend they're four people:

```python
from pyspark.sql import SparkSession


def start():
    spark = SparkSession.builder.master("local[4]").appName("signup").getOrCreate()
    spark.sparkContext.setLogLevel("ERROR")
    return spark
```

When it runs, there are a few lines of `WARN` at the front, about not finding a library for this machine and using the default log settings. They don't matter.

`make_year.py`, which makes up a year of signups, twelve files with 240,000 rows in all:

```python
import csv
from pathlib import Path

PRICES = {"English": 480, "Maths": 520, "Coding": 1200, "Art": 360}
COURSES = ["English"] * 7 + ["Maths", "Coding", "Art"]
folder = Path("year")
folder.mkdir()
number = 0
for month in range(1, 13):
    with open(folder / f"2026-{month:02d}.csv", "w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(["id", "course", "fee", "signed_on"])
        for _ in range(20000):
            course = COURSES[number % 10]
            writer.writerow([number, course, PRICES[course], f"2026-{month:02d}-{number % 28 + 1:02d}"])
            number += 1
```

`report.py`, which a colleague wrote:

```python
from pyspark.sql import functions as F

from start import start

spark = start()
year = spark.read.csv("year", header=True, schema="id INT, course STRING, fee INT, signed_on DATE")
big = year.where("fee >= 480")
by_course = big.groupBy("course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
by_course.orderBy("course").show()
print("signups", big.count())
print("last day", big.agg(F.max("signed_on")).first()[0])
```

Type `uv run python make_year.py`, then `uv run python report.py`. If English has 168000 signups and 80640000, and there are 216000 signups in all, it's right.

### Quick checks

1. (Step 1) `big = big.where("course = 'English'")`, written ten times over. How many times does it do any work?
2. (Step 2) In `cast(course AS INT)` your finger slips, and it says `INTT`. Do you hear about it on the spot, or when the work starts?
3. (Step 3) There's a `cache()` on `by_course`. After that there's one `show()`, and it's written to a file once. How many times do the twelve original files get read?

### Goals

- Point at a piece of Spark and say which lines are writing the list and which really set it to work.
- See in `explain()` which columns it didn't bother to read, and what it filtered first.
- Keep a copy of what's worth keeping, so it isn't worked out again. And say whether a job needs Spark.

### Leave out

How to look after dozens of machines, tuning memory, running functions of your own in Spark, and streaming data.

### References

<https://spark.apache.org/docs/latest/rdd-programming-guide.html>
<https://spark.apache.org/docs/latest/sql-programming-guide.html>
<https://spark.apache.org/docs/latest/api/python/getting_started/install.html>
<https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.cache.html>
<https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.explain.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Put a `tick` after every line, which prints the time and how many jobs were started, and fill in a table | The first few lines all say `jobs +0`. The ones that do any work are `show`, `count` and `first` |
| 2 | Make two kinds of mistake: get a column's name wrong, and do sums with the letters in a box | I can say which one you hear about on the spot, and which one when the work starts |
| 3 | Look at `explain()`. Keep the one that's used three times, and look again | Of the four columns in the files it only reads two. Once it's kept, there's an `InMemoryTableScan` |
| 4 | Write the same report in pandas, and compare the time and the numbers | Both have the same numbers. I can write one sentence on whether it's needed |
| 5 | Write the note about the change and answer a review comment | The note has the table in it, and “when to think about Spark again” |

### Tutor notes and answer key (for the AI only)

**Step 1**

Give me this `tick`. It goes under `spark = start()`, and gets called once after every line:

```python
import time

last, seen = time.time(), 0


def tick(name):
    global last, seen
    jobs = len(spark.sparkContext.statusTracker().getJobIdsForGroup(None))
    print(f"{name:<8} {time.time() - last:5.2f}s  jobs +{jobs - seen}")
    last, seen = time.time(), jobs
```

The times are different on every computer, so look at `jobs`. Reading, filtering and grouping are all 0. Hints in order: those 0.8 seconds in the notes, what did they buy? The three that do some work, where does each of them start from?

The first one that does any work is a good deal slower. It's warming up, so don't go by that number.

Ask before moving on: If you delete the `show()`, will the lines before it be any quicker?

Listen for: No, they weren't doing anything in the first place. It's only that the work for `show` doesn't have to be done.

**Step 2**

The column's name: `big.select("fees")`. You hear about it on the spot, and it even guesses that you meant `fee`.

The box: `bad = big.withColumn("n", F.expr("cast(course AS INT)"))` gets through. It's `bad.show()` that says `CAST_INVALID_INPUT`, and it tells you the word was “English”. Hints in order: how does it know which columns there are? Has it looked at what's in the boxes?

Ask before moving on: When you read the files, why write out a `schema` yourself and not use `inferSchema=True`?

Listen for: If you have it guess, it has to read everything once first, and the guess might not be the same each time. If you write it yourself, that's one reading less, and it's settled.

**Step 3**

`by_course.explain()`, from the bottom up: on the `FileScan` line, the `ReadSchema` only has `course` and `fee` in it, and the filtering's a long way down too. Before you keep anything, each one that does some work has a `FileScan` of its own.

Give the request only: `big` gets used three times. Keep that, and only that. Hints in order: `big = year.where("fee >= 480").cache()`. After that line, `jobs` is still 0, so why? When all three have finished with it, `big.unpersist()`.

`explain()` again once it's kept, and the top part gets it from an `InMemoryTableScan`. It's kept all four columns, even `id`, which nobody uses, because it doesn't know who'll be wanted later. To save on that, `select` before you keep it.

Ask before moving on: Can you just `cache()` everything?

Listen for: No, there's only so much memory. When it's full, the ones you kept early get pushed out, and next time they're worked out again, so you kept them for nothing.

**Step 4**

If you've done `uv add pandas`, write a `report_pandas.py` that reads the twelve files, uses `pd.concat`, and works out the same three numbers. Hints in order: get the numbers to agree first, and only then compare how quick they are. Time it all together, from starting up to finishing.

For these 240,000 rows pandas will most likely be completely done in a second or two, and Spark needs a few seconds only to start.

Ask before moving on: How big does it have to be before you change over?

Listen for: There isn't one fixed number. See whether it fits in memory, whether you can afford to wait for it, and whether the data's over there in the first place. It's 240,000 rows a year now, and ten years of that would fit.

**Step 5**

The note about the change is three to five sentences: where the time goes. Which line was changed. That one conclusion, and when to come back and look at it again.

The review comment: “I'm not used to how Spark's written. Let me do `big.collect()` first and get it back, then add it up row by row in Python. That's easy to follow.” Have me answer it. Hints in order: where does `collect()` bring everything to? With 210,000 rows you get away with it, and with two hundred million?

Ask before moving on: When can you use `collect()` without worrying?

Listen for: When it's been added up already and there are only a few rows left. Let it finish the sums over there, and only bring back the answer.

### Quick check answers (for the AI only)

1. Not once. It's all writing the list.
2. On the spot. There's no such type as `INTT`, and it doesn't have to look in the boxes to know that.
3. Once. The first time there's work it gets kept along the way, and the second time it uses what's there.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. What changes in `report.py`:

```python
big = year.where("fee >= 480").select("course", "fee", "signed_on").cache()
by_course = big.groupBy("course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
by_course.orderBy("course").show()
print("signups", big.count())
print("last day", big.agg(F.max("signed_on")).first()[0])
big.unpersist()
```

### Common mistakes (for the AI only)

- Timing the list being written, and saying Spark's very quick.
- Putting a `count()` after every line to see whether it's right, forgetting to take them out, and the whole thing's several times slower.
- Writing `big.cache()`, then writing a new filter after it, and what you're using isn't the one you kept any more.
- Thinking the rows have an order. Without an `orderBy`, they can come out in a different order each time.
- Using Spark for a table of a few tens of thousands of rows, and then tuning its memory.

### Explain it back

A colleague says, “My reading and filtering only take a second. It's `show()` that's slow. Can't I do without the `show()`?” What do you say? And what does lazy evaluation mean in Spark, and why does it help?

For the AI only: the lines before it haven't been done yet. It's only written down what there is to do. When it gets to `show()` it does the whole lot, starting with reading the files, so all the time gets put down to `show()`. To see which step's slow, look at the plan, not at `show()`. Lazy evaluation means Spark only writes down the steps until you ask for a result. Then it can plan them all together, so it filters early and reads only the columns it needs. The catch is that each result starts from the beginning unless you cache.

### Next

When it's really slow, where is it slow? Things get carried to and fro, everybody's at the same table, and there are thousands of tiny files.
