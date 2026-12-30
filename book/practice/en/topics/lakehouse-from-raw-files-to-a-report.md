---
name: Grit in the leeks: from raw files to a report, one layer at a time
line: The bag was still there, and so was the receipt.
need: Have done the topic on Delta, and can use groupBy
time: 70 min
out: Three layers of tables, a bowl for what was sent back, and one line of numbers that add up
where: python-practice
checked: 2026-12-31
---
## Explanation

Priya had people over and made a leek pie. Uncle Les took one mouthful, chewed, stopped, and said there was grit in it.

She didn’t argue. She went and looked in the bowl, where there were still a few leeks she’d washed, and ran her finger down one. Clean. Then she looked at the bag. There was a layer of dirt at the bottom, and the receipt was still in it. They were from the stall by the car park.

She took the pie away and made another one. The next week she bought her leeks somewhere else.

Uncle Les said she was a very methodical cook. She said no, she was lazy, she hadn’t cleared up.

### The bag, the bowl and the plate

Between how it came and how it gets to the table, stop twice, and keep something each time. When there’s trouble you can go back one stop at a time. People who work with data put things away like that too, in three layers, and they’ve given them very grand names, bronze, silver and gold:

- **bronze, the bag.** Whatever came, that’s what you keep. There’s dirt on it and some of it’s yellow, and you leave all that alone. You only write down which file it came from.
- **silver, the bowl.** Picked over and washed. One row for each signup, numbers are numbers, dates are dates, and the doubles are out.
- **gold, the plate.** This is what people eat. Added up by day and by course, and whoever reads the report only ever touches this layer.

It doesn’t have to be exactly three, and the names don’t matter. What matters is that you’ve still got it the way it came, and that it’s kept apart from what you worked out.

### Why not straight into the pan?

You can go from the files to the report in one step, and it’s shorter too. For the first few days that’s lovely.

Then one day a number’s wrong, and all you’ve got in your hand is a pie. Was the oven too hot, did you not wash them, or were they like that when you bought them? You can’t tell. If you want to make it again, the old file’s been written over by a new one. You threw out the bag.

Three layers are a bit slower and take up a bit more room. What you get for it is that when the way you work something out changes, you start again from the bag, and don’t have to go and ask anybody for it a second time.

### Don’t drop the yellow leaves on the floor

When Priya’s picking them over and isn’t sure about one or two, she puts them in a little bowl to the side.

Do that with the rows you can’t use. Put them in a table of their own, and write down why you didn’t want them. Don’t throw them out on the quiet. If you do, the report’s a few signups short and nobody knows it’s short. Worse still, you turn whatever you couldn’t read into an empty box, mix it in with the rest, and carry on adding up.

And once they’re to one side, count them. So many in the bag, so many in the big bowl, so many in the little one. Only when that adds up does it go to the table:

```python
bowl = bag.where("NOT yellow")
aside = bag.where("yellow")
print(bag.count(), "=", bowl.count(), "+", aside.count())
```

```text
7 = 5 + 2
```

It’s not much of a line to look at. It’s the first one you look at in the morning.

### Somebody has to look in the little bowl

One or two a day in there is normal. If it’s half full one day, there’s something wrong at the stall. It isn’t you. So somebody has to watch that number too, and you agree beforehand how many it takes before you stop and don’t bring anything to the table.

When you mend it, mend it where it came from. You can pick the grit out on the plate, and today’s plate will be clean, and tomorrow there’ll be more. You can write a line in the bowl, “anything from number 4, change it to this”, and in six months nobody will remember why. Have them send a new file that’s right, and take it through from the bag again.

### You can do every layer over

Doing it over has to come out the same as the first time, and not leave you with two of anything. The bag gets changed file by file: whichever one comes again, its own rows get swapped. As long as the bowl and the plate are small, make them again from scratch, which is the least trouble. When they’re big, think of something else.

Uncle Les came for dinner again later on. It was leeks. He moved them about with his fork first. Priya saw him, and didn’t say anything.

## Topic · Grit in the leeks: from raw files to a report, one layer at a time

### Before we start

1. Have you done the topic on Delta? What's the difference between `overwrite` and `append`?
2. Have you ever seen a report with a wrong number in it, and no way to trace it back?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The March report's short of money from two signups, and nobody knows whose**
> The signup system gives us a file every day, and `report.py` goes from there to the end in one step. The principal says that on 2 March there's one person each for English and Art, with nothing under the money. And there's one Maths signup too many. When they've corrected a file over there, they send us the same one again.
> Done means: three layers, kept apart. The rows we can't use are in a table of their own, and it says why. What went in and what came out add up. When the same file comes again it's swapped, and nothing's doubled.

It's all made up.

### Starting code

Go to wherever you keep your practice things. If you've got a `python-practice` already, just go into it:

```bash
mkdir python-practice &&
cd python-practice
```

If there's no `pyproject.toml` in there yet, type `uv init --bare` once.

You need Java 17, 21 or 25. Type `java -version` to see. If you haven't got it, install a JRE 21 from Temurin, <https://adoptium.net/temurin/releases/>. On Windows, do this in WSL.

Then install two things. This needs the internet, and if you've installed them before, it does no harm to type it again:

```bash
uv add pyspark==4.3.0 delta-spark==4.5.0
```

Today's files all go in `python-practice/layers`. Make that first and go into it. If there's one already, use another name.

`start.py`, which starts Spark. You don't have to change it. The first time it runs, it downloads two jars for Delta from Maven, a bit over ten megabytes, and after that it doesn't have to:

```python
from delta import configure_spark_with_delta_pip
from pyspark.sql import SparkSession


def start():
    builder = (
        SparkSession.builder.master("local[4]")
        .appName("signup")
        .config("spark.sql.extensions", "io.delta.sql.DeltaSparkSessionExtension")
        .config("spark.sql.catalog.spark_catalog", "org.apache.spark.sql.delta.catalog.DeltaCatalog")
        .config("spark.sql.shuffle.partitions", "4")
    )
    spark = configure_spark_with_delta_pip(builder).getOrCreate()
    spark.sparkContext.setLogLevel("OFF")
    return spark
```

The few lines of `WARN` at the front don't matter. When an error's very long, only look at the sentence with square brackets in the last `Traceback`.

Make a folder called `raw`, and put three files in it. `raw/2026-03-01.csv`:

```text
id,course,fee,signed_on
1,English,480,2026-03-01
2,Maths,520,2026-03-01
2,Maths,520,2026-03-01
```

`raw/2026-03-02.csv`. There's a space after “Coding”, and it stays there:

```text
id,course,fee,signed_on
3,Coding ,1200,2026-03-02
4,English,four eighty,2026-03-02
5,Art,,2026-03-02
```

`raw/2026-03-03.csv`:

```text
id,course,fee,signed_on
6,English,480,2026-03-03
7,English,480,2026-03-03
```

`report.py`, which a colleague wrote. Read it, and don't change it:

```python
from pyspark.sql import functions as F

from start import start

spark = start()
rows = spark.read.csv("raw", header=True, schema="id INT, course STRING, fee INT, signed_on DATE")
rows.groupBy("signed_on", "course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees")).orderBy(
    "signed_on", "course"
).show()
```

Type `uv run python report.py`. If Maths on 1 March has 2 signups and 1040, and English and Art on 2 March have 1 each with `NULL` for the money, it's right. Those are the very places that are wrong.

### Quick checks

1. (Step 1) In bronze, is the fee column numbers or text?
2. (Step 2) A course has come in as “Englsih”, which isn't in the table of courses. Do you change it to “English”, or put it in the table of what's sent back?
3. (Step 4) You correct a number in silver by hand. Tomorrow morning it runs again. Is your correction still there?

### Goals

- Take a script that does it all in one step, split it into three layers, and say what each layer promises.
- Put the rows you can't use to one side with a reason, and have the numbers add up after every run.
- Start from a number in the report that looks wrong, and go back layer by layer to the line in the file it came from.

### Leave out

Data that comes in as a stream, how to do only the new part when there are hundreds of millions of rows, who's allowed to see which layer, and writing these layers in dbt (that's in the dbt topics).

### References

<https://docs.databricks.com/aws/en/lakehouse/medallion>
<https://docs.delta.io/delta-batch/>
<https://docs.delta.io/delta-utility/>
<https://spark.apache.org/docs/latest/sql-ref-ansi-compliance.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `layers.py`, starting with bronze: give it a day, and it takes the file in as it came, with the file's name | After three days there are 8 rows, and “four eighty” is still there. I run the 2nd again, and there are still 8 |
| 2 | Make silver, and the table of what's sent back | silver has 5 rows, all with a number for the fee. 2 rows are sent back, with the reason |
| 3 | Make gold, and print a line at the end that checks the numbers | `8 = 5 + 1 + 2`. gold has four rows, 3160 in all |
| 4 | Somebody asks why English has gone on the 2nd. Find that line. Put in the corrected file and run it again | I start from gold and get to “four eighty” in `2026-03-02.csv`. After swapping it, `8 = 7 + 1 + 0`, and 4000 in all |
| 5 | Write the note about the change and answer a review comment | It says what each of the three layers promises, and how many sent back it takes to stop |

### Tutor notes and answer key (for the AI only)

**Step 1**

Give the request only: `uv run python layers.py 2026-03-01` takes in one day. All four columns come in as text. There's one more column, `file`. When the same file comes again, swap its own rows. Hints in order: everything as text is `schema="id STRING, course STRING, fee STRING, signed_on STRING"`. `F.lit(…)` puts the file's name on. To swap only a part: `.mode("overwrite").option("replaceWhere", "file = '…'")`.

Ask before moving on: While you're there, why not take out the space after “Coding”?

Listen for: Then later on you can't say whether they sent the space or we made it. This layer promises only one thing, that it's the way it came.

**Step 2**

Give the request only: take out the spaces, and turn the fee and the date into the types they should be. If something can't be turned, or it's missing, the row goes in the table of what's sent back, with what it looked like when it came, and the reason. Keep only one row per id. Hints in order: when `cast` meets “four eighty” the whole thing falls over, and `try_cast` gives you a `NULL`. Write good and bad as one condition, use that for the good ones and its opposite for the bad ones, and not a single row can get lost. For the reason, `F.when(…)`.

Ask before moving on: Two rows for number 2, one says 520 and one says 540. Which one do you keep?

Listen for: I don't know, and I shouldn't guess for them. If there's no time to go by, both go back with a question. Today's two are the same to the last letter, so it doesn't matter which.

**Step 3**

To check the numbers: the rows in bronze = silver + the doubles + what's sent back. You really have to count the doubles, not get them by taking away. If you take away, it always adds up. Hints in order: the doubles are the number of good rows, less the number of different ids among the good ones. If it doesn't add up, `raise`, don't only print.

gold: `2026-03-01` Maths 1 for 520 and English 1 for 480, `2026-03-02` Coding 1 for 1200, `2026-03-03` English 2 for 960.

Ask before moving on: Can the people who read the report ask silver directly?

Listen for: Better not. If everybody adds it up for themselves, there are as many ways of adding up as there are people. If they want a new number, make another gold table.

**Step 4**

To find it: it's not in gold, so go to silver and look for number 4. It's not there, so look in the table of what's sent back, see the reason and the file's name, and open that file.

To swap it: in `raw/2026-03-02.csv` change “four eighty” to `480` and put `360` in the Art row, as if they'd sent it again, then run `layers.py 2026-03-02`. Hints in order: can you still see the old one? bronze is a Delta table, so ask its history.

Ask before moving on: Why not just write a line in silver that changes number 4 to 480?

Listen for: If you change it in the table, it's all made again tomorrow and it's gone. If you write it into the code, nobody will remember why.

**Step 5**

The note about the change is three to five sentences: what each of the three layers promises. Who was missing on the 2nd. How big a share has to be sent back before we stop and don't update the report. Who goes and asks when it stops.

The review comment: “You're keeping the same thing three times, what a waste. Delete bronze after each day's run.” Have me answer it. Hints in order: tomorrow you find that the rule for the fee was written wrong, and where do you start again from? How big is it, and what does it cost to keep for a month?

Ask before moving on: Do you keep bronze for ever?

Listen for: Not necessarily. There are students' names and phone numbers in there, so how long you keep it goes by the rules. When the time comes it really has to be deleted, and cleared out of the history as well.

### Quick check answers (for the AI only)

1. Text. If it's numbers, “four eighty” is gone the moment it comes in, and you'll never see again what it said.
2. If there's a list everybody's agreed on, that says what to change to what, go by the list. If there isn't, send it back, and don't decide by yourself.
3. No. silver's made again from bronze, all of it.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `layers.py`:

```python
import sys

from pyspark.sql import functions as F

from start import start

spark = start()


def save(rows, name):
    rows.write.format("delta").mode("overwrite").save(name)
    return spark.read.format("delta").load(name)


file = f"{sys.argv[1]}.csv"
raw = spark.read.csv(f"raw/{file}", header=True, schema="id STRING, course STRING, fee STRING, signed_on STRING")
raw.withColumn("file", F.lit(file)).write.format("delta").mode("overwrite").option(
    "replaceWhere", f"file = '{file}'"
).save("bronze")
bronze = spark.read.format("delta").load("bronze")

typed = bronze.select(
    F.expr("try_cast(id AS INT)").alias("id"),
    F.trim("course").alias("course"),
    F.expr("try_cast(fee AS INT)").alias("fee"),
    F.expr("try_cast(signed_on AS DATE)").alias("signed_on"),
    F.col("fee").alias("fee_as_sent"),
    "file",
)
usable = F.col("id").isNotNull() & F.col("fee").isNotNull() & F.col("signed_on").isNotNull()
good = typed.where(usable).drop("fee_as_sent")
reason = F.when(F.col("fee_as_sent").isNull(), "no fee").when(F.col("fee").isNull(), "fee is not a number")
rejected = save(typed.where(~usable).withColumn("reason", reason.otherwise("id or date is wrong")), "rejected")
silver = save(good.dropDuplicates(["id"]), "silver")
repeated = good.count() - good.select("id").distinct().count()

counts = [bronze.count(), silver.count(), repeated, rejected.count()]
print("{} = {} + {} + {}".format(*counts))
if counts[0] != sum(counts[1:]):
    raise SystemExit("It doesn't add up, so the report stays as it is")

daily = silver.groupBy("signed_on", "course").agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
gold = save(daily, "gold")
gold.orderBy("signed_on", "course").show()
rejected.select("id", "course", "fee_as_sent", "reason", "file").show()
```

### Common mistakes (for the AI only)

- Changing types in bronze already. The bad box turns into `NULL`, and you'll never know what it said.
- Filtering the bad rows out with a `where` and leaving it at that. They aren't kept, and nobody counts them.
- Getting the number of doubles by taking away, so the line that checks the numbers is always right.
- Writing `overwrite` and forgetting `replaceWhere`, and today's file is all there is in bronze.
- Changing a box in gold by hand the moment something's wrong.

### Explain it back

The principal asks, “Why has English gone on 2 March?” Answer in two sentences. And why do you keep the raw data when you already have a clean table?

For the AI only: the fee for that signup came as the words “four eighty”, not as a number, so it's been put to one side for now and isn't in the total. We've asked the signup people for a new file, and once it's here we run it again and it'll be there. I keep the raw rows because, if a rule turns out to be wrong, I can rebuild everything from them without asking for the files again. It also lets me trace a number in the report back to the line it came from.

### Next

What all this looks like once you move it to Databricks.
