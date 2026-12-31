---
name: Pop’s address book: how to change a Delta table, and how to go back
line: You could still read the numbers he’d crossed out.
need: Have done “how Spark differs from pandas”, and can write UPDATE and INSERT
time: 65 min
out: An update script that comes out right however often it runs, and a record of putting a table back after somebody spoiled it
where: python-practice
checked: 2026-12-31
---
## Explanation

Pop never used a pencil in his address book, and he never tore out a page. When somebody changed their number, he drew a line through the old one in biro, wrote the new one next to it, and put the date.

Mum thought it was a mess, and bought him some correction fluid. He used it to fix the bathroom tiles.

Once Joe rang up. The keys to the old house were with the people who used to live next door, and nobody had their number any more. Pop found the page and read it out to him. There was a line right through it, and he read every digit.

### A pile of files is hard to change

In places that work with big tables, a table’s often just a folder with a pile of files in it. Adding’s easy, you put in another file. Changing one row is the hard part. Once a file’s written you can’t change it, so you write the whole of it out again. If that breaks off halfway, whoever’s reading sees half a table.

**Delta** puts one more thing in the folder, a ledger called `_delta_log`. Every time there’s a change, it writes new files, and then makes an entry: these new ones count, those old ones don’t any more. It isn’t changed until it’s in the ledger. If it never gets there, whoever’s reading still sees the table as it was. The old files aren’t thrown away yet. They’ve only had a line put through them.

### If they’re in the book, change it. If not, add them

The relatives send a few slips of paper. Some are people with a new number, some are people Pop’s only just met. He goes through them one by one. In the book already? Change it. Not in there? Add it at the end.

You do the same with a table, all in one go, and it’s called `MERGE`:

```sql
MERGE INTO book AS b
USING slips AS s
ON b.name = s.name
WHEN MATCHED THEN UPDATE SET phone = s.phone
WHEN NOT MATCHED THEN INSERT (name, phone) VALUES (s.name, s.phone)
```

To begin with the book had Fay on 5521 and Ron on 8837. The slips are a new number for Fay, and somebody called Joe:

```text
+----+-----+
|name|phone|
+----+-----+
| Fay| 6190|
| Joe| 4402|
| Ron| 8837|
+----+-----+
```

The `ON` line matters most. It says what makes two of them the same person. If you go by name, two Fays will get you in a mess, so people mostly go by a number.

And if there are two slips for Fay, who’s in the book already, with different numbers on them? It doesn’t guess. It stops, and says that several rows matched the same one. You have to choose first which slip to keep.

Slips don’t always turn up in order, either. The one that got lost in the post last month arrives today, you copy it in, and the old number goes on top of the new one. So a slip needs a date on it, and you look at that too when you compare them.

### Turning back the pages

Every entry in the ledger has a number, starting from 0. `DESCRIBE HISTORY` reads them out: when it was, what was done, how many rows it touched.

If you want to see how things stood before that day, `SELECT … VERSION AS OF 0`, and there’s the old table in front of you, with Fay still on 5521. If a change went wrong, `RESTORE` puts the whole table back.

Putting it back is a new entry as well. It doesn’t tear out the pages that came after. So if you go back to the wrong place, you can go back from that too.

### It doesn’t keep for ever

Old files take up room if you keep them all. `VACUUM` comes round and collects the ones that were crossed out too long ago, which means more than seven days unless you say something else. After that you can still read the entry in the ledger, but you can’t turn back to what things looked like that day.

So it isn’t a backup. If the whole folder goes, the ledger goes with it.

### One more column

The book only had names and phone numbers. These days everybody’s got an email address, so it needs another column.

If you simply add rows to the table and they bring an extra column, it won’t take them. You get an error, which is a good thing, because mostly somebody’s made a mistake. If you really do want another column, you say so, and then it adds one. For everybody from before, it’s empty. If “ages ago” turns up in the column for dates, that’s the wrong type, and it won’t take that either.

With `MERGE` you have to watch out a bit more. You wrote “copy the lot”, and there’s an extra column on the slip. It doesn’t give an error, and it doesn’t copy it, and it doesn’t say a word. The run’s green, and the column never arrived.

The year Pop died, the address book came to me. There’s one page where everything’s crossed out except for a single number, and that’s our old one at home. It was cut off years ago.

## Topic · Pop’s address book: how to change a Delta table, and how to go back

### Before we start

1. Have you done “how Spark differs from pandas”?
2. Have you ever run an `UPDATE` and forgotten the `WHERE`? How did you get back from it?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **Student number 1 is in there twice, once unpaid and once paid**
> Every morning the signup system gives us a file with only the signups that changed the day before. The script we've got just adds them at the end. Also, somebody changed the table by hand yesterday and forgot the condition, so everybody turned into paid, and that has to be put back. And from the 6th there's an extra column in the file, how they heard about us, and marketing are waiting to see it.
> Done means: one row per id, with the latest kept. It doesn't matter how often the same file runs, or in what order. It's written down clearly how the table was put back. And there's really something in that new column.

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

Today's files all go in `python-practice/merge`. Make that first and go into it. If there's one already, use another name.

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

Make a folder called `changes`, and put three files in it. `changes/2026-03-04.csv`:

```text
id,course,fee,status,changed_at
1,English,480,unpaid,2026-03-04 09:00:00
2,Maths,520,paid,2026-03-04 10:00:00
3,Coding,1200,unpaid,2026-03-04 11:00:00
```

`changes/2026-03-05.csv`:

```text
id,course,fee,status,changed_at
1,English,480,paid,2026-03-05 09:00:00
4,Maths,520,unpaid,2026-03-05 10:00:00
4,Maths,520,paid,2026-03-05 15:00:00
```

`changes/2026-03-06.csv`:

```text
id,course,fee,status,changed_at,source
5,English,480,unpaid,2026-03-06 09:00:00,friend
```

`load.py`, which a colleague wrote, and it's the one we're changing today:

```python
import sys
from pathlib import Path

from start import start

SCHEMA = "id INT, course STRING, fee INT, status STRING, changed_at TIMESTAMP"
table = f"delta.`{Path('signups').resolve()}`"

spark = start()
day = spark.read.csv(f"changes/{sys.argv[1]}.csv", header=True, schema=SCHEMA)
day.write.format("delta").mode("append").save("signups")
spark.sql(f"SELECT * FROM {table} ORDER BY id, changed_at").show()
```

`ask.py`, for asking something at any time. `@t` stands for the table. If you put column names after it, you only see those:

```python
import sys
from pathlib import Path

from start import start

table = f"delta.`{Path('signups').resolve()}`"
rows = start().sql(sys.argv[1].replace("@t", table))
if sys.argv[2:]:
    rows = rows.select(*sys.argv[2:])
rows.show(truncate=False)
```

Run two days:

```bash
uv run python load.py 2026-03-04
uv run python load.py 2026-03-05
```

If there are six rows, two for number 1 and two for number 4, it's right. Try asking it something as well:

```bash
uv run python ask.py 'SELECT count(*) AS n FROM @t'
```

### Quick checks

1. (Step 1) After `ON` you write the course. What happens?
2. (Step 3) The history's got as far as version 4, and you go back to how it was in version 2. Once that's done, which version is the table on?
3. (Step 4) You've added `source` to the script, and now you run it on the old file for the 4th, which hasn't got that column. Is there an error?

### Goals

- Bring each day's changes into the table with `MERGE`, one row per id, and not mind if it's run again or in the wrong order.
- Find in the history which entry spoiled the table, look first, and then put it back.
- Add a column openly when it's needed, and say which way of writing it loses the column without a word.

### Leave out

Several people writing at once, keeping a row for every change there's ever been (that's a snapshot), laying a table out so it's quicker, and renaming columns.

### References

<https://docs.delta.io/delta-update/>
<https://docs.delta.io/delta-batch/>
<https://docs.delta.io/delta-utility/>
<https://docs.delta.io/quick-start/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Delete the practice `signups`, and change “add at the end” to a `MERGE` | I run the file for the 4th twice, and there are still three rows |
| 2 | Run the 5th. It's green. Count the rows for number 4. Keep only the latest for each id, start over, and run the old file once more at the end | Four rows, numbers 1 and 4 both paid, and running the file for 4 March again doesn't change them back |
| 3 | Spoil it once the way the ticket says, find it in the history, take a good look, and then put it back | Number 3 is unpaid again. The entry that spoiled it and the one that put it back are both in the history |
| 4 | Bring in the file for the 6th, and get `source` into the table for real | Five rows. Number 5 has “friend”, and everybody else has `NULL` |
| 5 | Write the note about the change and answer a review comment | It says which entry was bad, which version we went back to, and who was affected |

### Tutor notes and answer key (for the AI only)

**Step 1**

The only thing to delete is the folder `python-practice/merge/signups`. Have me read out its full name before I delete it.

On the first day there's no table yet, so make an empty one first:

```python
spark.sql(f"CREATE TABLE IF NOT EXISTS {table} ({SCHEMA}) USING delta")
```

Hints in order: `day.createOrReplaceTempView("changes")`, and then you can call it by that name in SQL. What makes the two sides match? When all the columns are the same you can write `UPDATE SET *` and `INSERT *`.

Ask before moving on: If you run the same file a second time, is there another entry in the history?

Listen for: Yes. It went through them again. The numbers haven't changed, and it goes in the ledger all the same.

**Step 2**

There's no error, and yet number 4 has two rows. It wasn't in the table before, so both rows in the file counted as “not in there, add it”, and both were added. Run the same file again and there are still two. If two rows turned up for number 1, that's when it'd stop, with `DELTA_MULTIPLE_SOURCE_ROW_MATCHING_TARGET_ROW_IN_MERGE`. It's the same fault both times, and the quiet one's harder to find.

When it's mended, delete the practice `signups` once more, and run 4 and 5 March from the beginning.

Give the request only: for each id, keep the row with the latest `changed_at`. If there's a newer one in the table already, leave it alone. Hints in order: number them within each group and keep the first, which in SQL is `row_number()`. You can put another `AND` after `WHEN MATCHED`.

Be sure to run 4 March again. Without that `AND`, number 1 turns back into unpaid, and it's better still if I see that happen once.

Be clear: in these made-up files, one id never has two rows with the same time and different contents. If that happened for real, there's no telling which of the two comes first. Don't choose for them. Stop, and send it back to whoever sent the data.

Ask before moving on: Why not use `dropDuplicates(["id"])`?

Listen for: It only keeps one row too, but it doesn't mind which. It's right this time, and next time it may not be.

**Step 3**

To spoil it:

```bash
uv run python ask.py "UPDATE @t SET status = 'paid'"
```

To find it:

```bash
uv run python ask.py 'DESCRIBE HISTORY @t' version timestamp operation
```

Hints in order: don't go back yet. Which entry's the bad one, and what's the number of the one before it? Look at that version with `VERSION AS OF`, and what does it say for student 3? Has anything else come in since it was spoiled?

To put it back: `RESTORE TABLE @t TO VERSION AS OF`, with that number after it. Everybody's number is different, so don't copy one.

Ask before moving on: If the morning run had gone through after it was spoiled, what would you lose by going straight back?

Listen for: What came in that morning goes back out as well. After going back, run that day's file again. The script doesn't mind being run again, so you can do that.

**Step 4**

First only add `source STRING` at the end of `SCHEMA`, and run the 6th. It's green. Then ask, and `source` isn't there at all.

Hints in order: simply adding at the end would give an error, so why does `MERGE` say nothing? The `*` means the columns the table's got. `MERGE WITH SCHEMA EVOLUTION INTO`. The column's there now and number 5 is still `NULL`? It's the same file with the same time on it, so if you wrote `>` in step 2, it's been kept out. Change that to `>=` and run it again.

Ask before moving on: Is it a good idea to leave `WITH SCHEMA EVOLUTION` on every day from now on?

Listen for: If somebody over there gets a column's name wrong, there really is another column over here, and nobody knows. If you leave it on, somebody has to keep an eye on it. Or check the column names first, and stop when there's one you don't know.

**Step 5**

The note about the change is three to five sentences: why there used to be two rows. What makes it the same signup now, and what counts as newer. Which entry was the bad one yesterday, and what time it was put back. From which day there's something in the new column.

The review comment: “If we can always go back, let's stop the daily backup and save the space.” Have me answer it. Hints in order: and after seven days? And if somebody deletes the whole folder?

Ask before moving on: Then what's the history best for?

Listen for: When something's just been spoiled, you're back in a few minutes. And when somebody asks why yesterday's number's different, take two versions and compare them.

### Quick check answers (for the AI only)

1. One person's change is made to everybody in the table who's doing the same course, and it's still green. Only when two people in the file are doing the same course, and both match a row that's to be changed, does it stop.
2. Version 5. It looks like version 2, and in the ledger it's a new entry.
3. No, what it reads there is `NULL`. Nobody asked them, so we don't know. Don't fill in “other”.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `load.py`:

```python
import sys
from pathlib import Path

from pyspark.sql import Window
from pyspark.sql import functions as F

from start import start

SCHEMA = "id INT, course STRING, fee INT, status STRING, changed_at TIMESTAMP, source STRING"
table = f"delta.`{Path('signups').resolve()}`"

spark = start()
spark.sql(f"CREATE TABLE IF NOT EXISTS {table} ({SCHEMA}) USING delta")
day = spark.read.csv(f"changes/{sys.argv[1]}.csv", header=True, schema=SCHEMA)
# Same id, same time, different contents: not in this practice. If it can happen, stop it before here and ask, because this picks either one
newest = Window.partitionBy("id").orderBy(F.desc("changed_at"))
latest = day.withColumn("place", F.row_number().over(newest)).where("place = 1").drop("place")
latest.createOrReplaceTempView("changes")
spark.sql(f"""
    MERGE WITH SCHEMA EVOLUTION INTO {table} AS s
    USING changes AS c
    ON s.id = c.id
    WHEN MATCHED AND c.changed_at >= s.changed_at THEN UPDATE SET *
    WHEN NOT MATCHED THEN INSERT *
""")
spark.sql(f"SELECT * FROM {table} ORDER BY id").show()
```

### Common mistakes (for the AI only)

- Using the name after `ON`, or something else that can change.
- Seeing no error from `MERGE`, and taking it that there's one row per id without counting.
- Seeing extra rows and writing `dropDuplicates`, so it's pure luck which one's kept.
- Going back the moment you find it's been spoiled, without looking at what came in afterwards.
- Writing today's changes with `mode("overwrite")`, and the whole table's down to today's few rows.
- The `MERGE` is green, and nobody looks whether there's anything in the new column.

### Explain it back

Accounts ask, “Why was everybody paid yesterday afternoon?” Answer in three sentences. And how would you undo a bad update on a Delta table?

For the AI only: somebody changed one signup by hand yesterday, forgot to say which one, and changed them all. We found that entry in the table's history, put the table back to how it was before, and ran what came in afterwards again. The numbers are right now, so please throw away anything you exported yesterday afternoon. To undo a bad update, I'd look at the history first to find the bad version and check what came in after it. Then I'd restore the version just before it and rerun the later loads. The restore is a new version itself, so nothing is lost.

### Next

Keep it as it came, pick it over, and then bring it to the table: from raw files to a report, one layer at a time.
