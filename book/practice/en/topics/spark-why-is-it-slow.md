---
name: The queue for the letter N: why your Spark job is slow
line: There were eight tables. At seven of them they were drinking tea.
need: Have done “how Spark differs from pandas”, and can write a JOIN
time: 65 min
out: A script you’ve changed, and three numbers you can see: how often things move, how full the fullest part is, and how many files it writes
where: python-practice
checked: 2026-12-31
---
## Explanation

On graduation day, to hand out the certificates, they’d put eight tables along the back of the hall. You went to yours by the first letter of your surname.

Everybody had been sitting with their class. Off you go and get them, said the principal. Two thousand people stood up all at once and the aisles jammed. It took twenty minutes just to walk to the tables.

When we got there, nobody at all had come to the one for Q and X, and the teacher was having a cup of tea. The queue for N went out of the door and onto the oval. There are a lot of Nguyens at our school.

It was five in the afternoon before we’d all got them. There were eight tables, and there might as well have been one.

### Walking there takes longer than the certificate

Spark cuts a table up into a lot of parts, and a few people take some of them each. If you’re filtering, or changing one unit into another, everybody does their own, and there’s nothing to discuss.

If you want it added up by course, that won’t do. The signups for one course are scattered through everybody’s hands. They have to swap first and get them all in one place, and only then can they add up. This swapping’s called a **shuffle**, and it’s two thousand people standing up to change seats. Things have to be written to disk and then sent over the network, and that often takes longer than the sums.

These need it: `groupBy`, `distinct`, `orderBy`, and most `join`s. These don’t: `where`, `select`, `withColumn`.

You can see it, so there’s no need to guess. In `explain()`, every `Exchange` is one change of seats:

```text
+- HashAggregate(keys=[course], functions=[count(1)])
   +- Exchange hashpartitioning(course, 200)
      +- HashAggregate(keys=[course], functions=[partial_count(1)])
```

Read it from the bottom up: everybody first counts what’s in their own hands, then they change seats, then it’s added together. It’s quite clever. Because it counts before it walks, all that has to be carried across is a few numbers, not thousands of sheets of paper.

You can’t do without changing seats, but you can do it less often. And if you filter out the rows you don’t want early on, there are fewer people walking.

### Some queues are longer

If you go by surname, there are just more Nguyens. If you go by course, English really is nine tenths of it. That’s called **skew**.

If you’re only counting and adding up it doesn’t matter, because they count before they walk. However much English there is, each person’s only got one number left in their hand. What does matter is joining tables. Every row has to walk across by itself, and you can’t leave out a single one.

Until the last table packs up, nobody can go. There are eight people, and seven were finished long ago and are watching the other one. You can recognise this kind of slow. The progress bar shoots up to 99% and then sits there for a very long time.

First count, and see whether it really is lopsided. Count how many rows are in each part, and you can see it at a glance. Then see whether you can get by without sharing it out that way.

### Don’t send them to find the short list. Give everybody a copy

There’s one kind of changing seats you can do without altogether.

Suppose all two thousand people have to look up who their class teacher is. The list’s a single sheet with forty lines on it. Don’t have two thousand people queue up to look at one sheet of paper. Run off eight copies and stick one up in each aisle, and nobody has to leave their seat.

That’s how you join a big table to a small one, and it’s called a **broadcast**. If Spark knows how small the small one is, it’ll mostly make the copies by itself. Sometimes it doesn’t know, when the table’s been written out in the code, for example, and then you tell it: `F.broadcast(small)`. The lopsided queue goes away as well, because nobody’s queueing.

The small one has to be really small. If what you’re copying is a phone book, and everybody has to hold one, they’ll all fall over.

### One envelope for every sheet

There’s another kind of slow, and it doesn’t come while you’re working things out. It comes after you’ve written them down.

Suppose every certificate had been put in an envelope of its own and sealed, two thousand of them. Whoever comes to check them has to open two thousand envelopes, and spends less time reading than opening.

When you write files, you’ve said “a folder for each day”, and you’ve got eight parts in hand, with a few rows for every day in each of them. That’s eight people, each writing a tiny file for each day. In a year that’s thousands of them, with hardly anything in each. The next time somebody reads it, just opening them one by one is quite enough.

Before you write, get everything for the same pile into one person’s hands, and there are fewer files. And don’t cut it too fine. If a day only has a few thousand rows, by month will do.

### Measure first, then touch it

When something’s slow, people online will teach you to turn a few dozen knobs. Leave those alone for now. Look at three things: how often they change seats, which part’s the fattest, and how many files get written. If one of those is out of all proportion, changing it does more than the knobs.

If all three are fine and it’s still slow, perhaps there’s just a lot of it. If there’s a lot, it ought to take a while.

My name’s Nguyen. By the time I got mine, the principal had gone home. He’d signed it that morning.

## Topic · The queue for the letter N: why your Spark job is slow

### Before we start

1. Have you done “how Spark differs from pandas”? Before the `show()`, had it done any work?
2. Have you ever seen a progress bar stuck at 99%?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The daily report on who's watched which lesson used to take five minutes, and now it's forty**
> There's twice as much data, and it takes eight times as long. The progress bar always stops at the last bit. The next people along say the folder we write is slow to open too. It's one year, they say, and there are hundreds of tiny files in it.
> Done means: we can name the three things that make it slow, with a number for each. After the change the results are the same. And no throwing more machines at it.

It's all made up. You won't get forty minutes on your own computer. What we look at today is how often and how many, not seconds.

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

Today's files all go in `python-practice/slow`. Make that first and go into it. If there's one already, use another name.

`start.py`, which starts Spark. You don't have to change it. `local[4]` means use four cores on this one computer, and pretend they're four people:

```python
from pyspark.sql import SparkSession


def start():
    spark = SparkSession.builder.master("local[4]").appName("signup").getOrCreate()
    spark.sparkContext.setLogLevel("ERROR")
    return spark
```

When it runs, there are a few lines of `WARN` at the front, about not finding a library for this machine and using the default log settings. They don't matter.

`views.py`, which a colleague wrote, and it's the one we're changing today. Two million views of lessons, and nine tenths of them are English, which is `Course 1`:

```python
import shutil
from pathlib import Path

from pyspark.sql import functions as F

from start import start

spark = start()
views = spark.range(2_000_000).selectExpr(
    "id",
    "CASE WHEN id % 10 < 9 THEN 'c1' ELSE concat('c', id % 40 + 2) END AS course",
    "date_add(DATE'2026-01-01', CAST(id % 365 AS INT)) AS day",
    "CAST(id % 7 AS INT) AS minutes",
).repartition(8)
courses = spark.createDataFrame([(f"c{n}", f"Course {n}") for n in range(1, 42)], "course STRING, name STRING")

joined = views.join(courses, "course")
report = joined.groupBy("name").agg(F.count("*").alias("views"), F.sum("minutes").alias("minutes"))
report.orderBy(F.desc("views"), "name").show(3)

shutil.rmtree("out", ignore_errors=True)
joined.where("minutes > 0").write.partitionBy("day").parquet("out")
print("files", len(list(Path("out").rglob("*.parquet"))))
```

Type `uv run python views.py`. It takes anything from ten seconds or so to a minute. If Course 1 has 1800000 views and there are over four hundred files, it's right.

### Quick checks

1. (Step 1) You want how many views and how many minutes for each course. Do you write two `groupBy`s, or both of them in one `agg`?
2. (Step 2) Of eight parts, one has 1.8 million rows and the rest have a few tens of thousands each. You go up to sixteen parts. How much better does it get?
3. (Step 4) You have twelve months of data, and you put it in a folder for each student. What happens?

### Goals

- Count in `explain()` how often they change seats, and say which line brings each of them on.
- Count how fat the fattest part is. And when a big table's joined to a small one, spare it the walk.
- Keep the number of files you write under control.

### Leave out

How memory's shared out, how to set dozens of knobs, putting random tails on a value that's too popular (salting), and what every page in the Spark UI is for.

### References

<https://spark.apache.org/docs/latest/rdd-programming-guide.html>
<https://spark.apache.org/docs/latest/sql-performance-tuning.html>
<https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.broadcast.html>
<https://spark.apache.org/docs/latest/sql-data-sources-parquet.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | `report.explain()`, count the `Exchange`s, and say who brought each of them on | Four: one from the `repartition` at the start, one on each side of the `join`, and one from the `groupBy` |
| 2 | Share it out into eight parts by course, and count the rows in each | The fattest has 1.85 million, over nine tenths. Some parts are empty and weren't printed at all |
| 3 | Spare the small table's join from changing seats, and count again | There are two changes of seats left, and a `BroadcastHashJoin` has turned up. The three rows of results are exactly the same. The files have gone up to 2920, and I can say why |
| 4 | Get the number of files under control: bring things together before writing, then change it to months | 2920 turns into 365, and then into 12. When I read it back, `minutes` adds up to the same |
| 5 | Write the note about the change and answer a review comment | The note has three numbers, with a column for before and one for after |

### Tutor notes and answer key (for the AI only)

**Step 1**

Put `report.explain()` in front of the `show`, and read it from the bottom up. Hints in order: how many times is there a `hashpartitioning(course…)`? Why do both sides of the `join` have to walk? Who wrote the `RoundRobinPartitioning(8)`?

Ask before moving on: After `joined` there's a report worked out, and files written as well. Do they change seats from the beginning both times?

Listen for: Yes. It does its work twice, so they change twice. If that step's very expensive you can keep it, which we did in the last topic.

**Step 2**

Give the request only: `views.repartition(8, "course")`, then count the rows by which part they're in. Hints in order: `F.spark_partition_id()` says which part you're in. `groupBy(F.spark_partition_id().alias("part")).count()`.

Ask before moving on: Why are some parts empty?

Have me count first how many courses anybody's watched: `views.select("course").distinct().count()`.

Listen for: Only five. There are forty-one in the table of courses, and nobody's watched the rest. One course only ever goes to one part, and five courses in eight parts leaves at least three empty. Two of the courses landed in the same one as well, so it's four.

Mention that it has a way of its own to adjust as it goes, called AQE, which is on unless you turn it off. It joins up parts that are too small, and in a `join` it also splits ones that are too fat. It helps, but it doesn't cure it.

**Step 3**

Hints in order: which one's the small one? `views.join(F.broadcast(courses), "course")`. Why didn't it make the copies itself? Because this one's written out in the code, and it doesn't know how big it is. If it's read from a file, it mostly does know.

The `BroadcastExchange` in the plan is the copying, and doesn't count as changing seats.

The files go from over four hundred up to 2920. Let me be surprised first, then ask: who's writing? Before, they'd changed seats for the join and ended up in a few parts, and each part wrote one per day it had. Now nobody changes seats, and the 8 parts from the start go straight to writing. All 365 days are in every one of them, and 8 times 365 is that. You mend one thing and another one shows itself, which is quite usual.

To compare the results, copy down the `show(3)` from before and after, next to each other.

Ask before moving on: What if `courses` grows to twenty million rows one day?

Listen for: Then you can't copy it any more. Everybody would have to hold a whole book, and it'd burst. That `broadcast` has to come out when that happens, so write it in a comment.

**Step 4**

Give the request only: before it's written, get the same day into the same part. Hints in order: `.repartition("day")`, in front of the `.write`. For months, `.withColumn("month", F.date_format("day", "yyyy-MM"))` first, then `repartition("month")` and `partitionBy("month")`.

To check the numbers: `spark.read.parquet("out").agg(F.sum("minutes")).show()`. It's 5999995 all three times.

Ask before moving on: Why not go all the way and write one file?

Listen for: You could, it's only a few megabytes. When it's big, you can't. One person writes and the others look on, and that's the queue for N again. And when the next people along only want one month, they have to open the whole thing.

**Step 5**

The small table has three rows: how often they change seats, how much of it's in the fattest part, and how many files. Before: 4, over nine tenths, over four hundred. After: 2, doesn't have to be shared out any more, 12. Put the 2920 from the middle in as well, in case somebody only copies half of it.

The review comment: “Don't change the code. Give me four times the machines, and won't it be quicker?” Have me answer it. Hints in order: open thirty more tables next to the one for N, and does the queue for N get any shorter? Will there be fewer tiny files?

Ask before moving on: Then when should you really add more?

Listen for: When all three are normal, the parts are about as fat as one another, and everybody's busy. Then there's just a lot of it, so add some.

### Quick check answers (for the AI only)

1. Both in one `agg`, and changing seats once is enough. If you write two, you have to join them together afterwards, and there's even more changing.
2. Hardly at all. One course is still in one part, and the fat one's as fat as before.
3. There are tens of thousands of students, so tens of thousands of folders with a few rows in each. Make folders by a column that has few values, and that people often filter by.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `views.py` from `joined` down:

```python
# courses is about forty rows. Take the broadcast out if it ever stops being small.
joined = views.join(F.broadcast(courses), "course")
report = joined.groupBy("name").agg(F.count("*").alias("views"), F.sum("minutes").alias("minutes"))
report.orderBy(F.desc("views"), "name").show(3)

shutil.rmtree("out", ignore_errors=True)
monthly = joined.where("minutes > 0").withColumn("month", F.date_format("day", "yyyy-MM"))
monthly.repartition("month").write.partitionBy("month").parquet("out")
print("files", len(list(Path("out").rglob("*.parquet"))))
```

### Common mistakes (for the AI only)

- Seeing that it's slow and turning knobs, without having counted.
- Writing `repartition` all over the place. Each one's another change of seats.
- Writing `coalesce(1)` to have fewer files, and then there's only one person doing the work before it as well.
- Putting the `broadcast` on the big one.
- Only changing the line with the join and putting that in, without counting the files again.
- Comparing only how quick it is after the change, and not the numbers.

### Explain it back

Your manager asks, “Why does twice the data take eight times as long?” What do you say? And how do you find out why a Spark job is slow?

For the AI only: most of the time doesn't go on sums, it goes on carrying. Each join has all the data on both sides carried across, and nine tenths of it all goes to the same place, with the other machines waiting for that one. Then hundreds of tiny files get written, so the next step's slow to open as well. Now the small table goes straight to every machine and nothing has to be carried, and the files are kept by month. To find out, I look at three things before touching any settings: how many shuffles the plan has, whether one partition is much bigger than the rest, and how many files it writes. Those usually explain it.

### Next

Once it's in files, how do you change a few of the rows? And if you get it wrong, can you go back? Delta tables.
