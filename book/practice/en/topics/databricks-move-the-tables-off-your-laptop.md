---
name: The kitchen at the surf club: move the morning run to Databricks
line: The menu was the same. The salt wasn’t where your hand goes.
need: Have done “from raw files to a report, one layer at a time”, and know how one step waits for another in Airflow
time: 60 min, or about 35 without an account
out: A list of what only your computer has, three steps you can move, and a Job that runs by itself every day
where: python-practice
checked: 2026-12-31
---
## Explanation

For Dad’s seventieth there were forty people coming. Our stove wasn’t going to manage that, so we borrowed the kitchen at the surf club.

The menu didn’t change, it was what we always make. There were six burners, all of them fierce. Mum stood in the middle, reached out to her left, and her hand closed on nothing.

At home, that’s where the salt is.

For an hour that morning the whole family was looking for things. The salt, the slotted spoon, the blue cloth for wiping the table. Nobody had any trouble with the cooking.

### The menu’s the same

What you wrote in the last few topics, reading files, making three layers, `groupBy`, `MERGE`, is all Spark and Delta. **Databricks** is a place where somebody’s installed both of them and keeps them running for you. You open a web page and start writing. When you move there, the lines that do the sums hardly change.

One thing first. We haven’t got an account. What this topic says about how things look over there comes from the official pages as they were on 31 December 2026, and we haven’t run any of it there. If it doesn’t match the page, go by the page.

### What you can’t find is the salt

What has to change is whatever you never wrote down, because at home you didn’t need to.

- **Where things are kept.** On your own computer you write `raw/`, and that’s the folder next to you. Over there, who knows what “next to you” is, and the official pages say the same: don’t use relative paths. The files go in something called a volume, and you write out all of it: `/Volumes/catalog/schema/name/`.
- **Who lights the stove.** You don’t need `start.py`. When you open things up over there, `spark` is on already.
- **What day it is.** You used to type that on the end when you ran it. Nobody’s typing now, so somebody has to hand it in.
- **What’s been installed.** The packages on your own computer aren’t over there. Write them down, and have it install them.

This list’s useful wherever you’re moving to, not only there.

### There are names on the cupboards

The cupboards at the surf club have names on them. Some you can open, some you can look into, and some are locked.

You don’t go looking for a table by its folder over there either. It has a name in three parts, the catalog, the schema and the table, written `catalog.schema.table`. What looks after this is called Unity Catalog, and it’s where it says who can see which one. People who read the report get gold. What’s in bronze is just what the students put, word for word, so they don’t get that.

At home there’s none of this. Anybody can look in anything, because there’s only you.

### The list on the fridge

My sister Jo had stuck a list on the fridge. Who’s chopping what and when, who has to wait for whom, and who to see if something gets dropped.

Over there that’s called a **Job**: which steps there are, which waits for which, what time it starts, and who’s told when it breaks. It’s the same thing as the graph in Airflow, only it’s drawn on a web page and lives with the tables. If a step goes red, you mend it, and then you can run only the broken one and those after it, which is called a repair. The official pages go out of their way to warn you about something here: it won’t promise that running it again doesn’t give you two of anything. That’s for you to see to when you write it.

So everything you practised in the topics before, take it out first and then put it in, match by id, comes with you. None of that was for nothing.

Places that have Airflow already often let Airflow call it, and use both. No need to fight about it.

### The lights go off by themselves

When you borrow a place, there are rules. There’s a free one, called Free Edition, and the official pages say that it’s for learning and trying things out, and you can’t do business with it. There’s a limit to how much you can use. If you go over, the machines stop for the rest of the day, and if it’s really bad, for the rest of the month. Your things are still there. If nobody’s been in for a very long time, the account may be deleted. The one you pay for charges by how much you use, and if you forget to turn it off, you’ll hear about it at the end of the month.

Don’t put a list of real students in either of them on your own say-so. Ask at work first.

### Is it worth moving?

If one person looks at the report, it’s a few tens of thousands of rows a year, and your own computer does it in ten seconds, don’t move.

If several people want to look at it, if somebody has to say who can see what, if it has to run with your laptop shut, if the table’s so big that your own machine’s struggling: when two of those are true, go and borrow a kitchen.

Everybody said the food tasted just like at home. Mum said there was half a spoon too much salt in it. Their spoon was bigger.

## Topic · The kitchen at the surf club: move the morning run to Databricks

### Before we start

1. Have you finished `layers.py`? Have you got the three files to hand, and the numbers you checked?
2. Have you got a Databricks account? You can do this without one. Steps 1, 2 and 5 don't need it.

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The week I was on holiday, the report stopped for five days**
> The report with the three layers is right, but only my computer can run it, and when I shut it, it stops. My colleague wants to look things up without me. I sent them the folder, and they can't open it.
> Done means: it's there every morning, with nobody's computer on. It's in three steps, and if the middle one's wrong, what comes after isn't updated. My colleague can look things up in gold, and can't in bronze. Running it for another day doesn't mean changing the code.

It's all made up. Only use the three made-up files from the last topic, and don't put a real list in there.

### Starting code

Use `python-practice/layers` from the last topic: `layers.py`, `start.py` and the three files in `raw`. Change `raw/2026-03-02.csv` back to how it was before it was mended, with “four eighty” in it and no fee for Art. If you haven't got them, do the last topic first.

It's up to me whether I sign up. If I want to, I'll go and look at the page about Free Edition, <https://docs.databricks.com/aws/en/getting-started/free-edition>, and its limits, <https://docs.databricks.com/aws/en/getting-started/free-edition-limitations>, by myself, and read the terms before I decide. When we looked in December 2026 it didn't cost anything. Don't sign up for me, and don't ask for my account or my password. If the account's from work, I should ask first whether I can practise with it.

The buttons and names over there in this topic come from the official pages, and haven't been run there. If they don't match, have me say what I can see, and look it up on the official page together. Don't guess.

### Quick checks

1. (Step 1) `spark.sparkContext.setLogLevel("OFF")`: do you still want that over there?
2. (Step 2) There are three steps, and you'd like to hand a DataFrame variable from silver straight to gold. Can you?
3. (Step 4) It's set for six in the morning, Sydney time, and the date you're given over there goes by UTC. For the morning run on 5 March, what date do you get?

### Goals

- Find what in a script only exists on your own computer.
- Split it into three steps, call the tables by name, and have the date handed in from outside.
- Say what happens in a Job when a step breaks, and why running it again doesn't give you two of anything. And say when it isn't worth moving.

### Leave out

How to choose a cluster, Lakeflow for streaming, machine learning, putting a Job up there with code (the official name is bundles), and how the cost is worked out.

### References

<https://docs.databricks.com/aws/en/getting-started/free-edition>
<https://docs.databricks.com/aws/en/getting-started/free-edition-limitations>
<https://docs.databricks.com/aws/en/compute/serverless/limitations>
<https://docs.databricks.com/aws/en/data-governance/unity-catalog/>
<https://docs.databricks.com/aws/en/volumes/>
<https://docs.databricks.com/aws/en/jobs/dynamic-value-references>
<https://docs.databricks.com/aws/en/jobs/repair-job-failures>
<https://docs.databricks.com/aws/en/jobs/backfill-jobs>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Go through `layers.py` and `start.py` line by line, and list what only my own computer has | At least five things, each with what it turns into over there |
| 2 | Split it into `bronze.py`, `silver.py` and `gold.py`, with no relative paths and no `start` | Each step only reads from tables and writes to tables. The date comes from outside. If the numbers don't add up, `silver` stops |
| 3 | With an account: put the files up there, and run three notebooks in order | After three days, `8 = 5 + 1 + 2` and 3160 in all in gold, the same as on my own computer |
| 4 | With an account: make it into a Job with three steps, every day at six. Break it once, mend it, and carry on from there | `silver` is red, and `gold` didn't run. After mending it, only those two are run again, and nothing's doubled |
| 5 | Write the note about the change and answer a review comment | The note has the list from step 1 in it, and one sentence on whether it's worth moving for now |

Without an account, steps 3 and 4 turn into a drawing on paper: three boxes and two lines, and for each box which table it reads, which one it writes, and who hears about it when it breaks. Write on it that it hasn't been run.

### Tutor notes and answer key (for the AI only)

**Step 1**

Let me look by myself first, and only give hints if I don't get to five. Hints in order: for everything in quotes, ask whether it'd still be there on another computer. Who tells it what day it is? Who's the result for, and what lets them see it?

A few to go by: `start.py`, which starts Spark and sets up Delta. `raw/` and `bronze`, the folders next to you. The date in `sys.argv`. Who runs it, and at what time. When it breaks, it only says so on my own screen. My colleague can't get in.

Ask before moving on: Why aren't the lines with `groupBy` on the list?

Listen for: They say how to work it out, and that's got nothing to do with where.

**Step 2**

Give the request only: three files. The tables have names in three parts, with the first two in a `HOME` at the top. `day` comes from `dbutils.widgets.get("day")`. Hints in order: which lines in the last topic are bronze? Cut those out and bring them over. To write a table, `saveAsTable`. To stop, `raise`. That's what turns the step red, and with only a `print` it's green.

`spark` and `dbutils` are given to you over there. On your own computer it says it doesn't know them, which is normal. In this step you check it against the list, and don't run it.

Ask before moving on: Do you take `cache()` along?

Listen for: It isn't used here. If you want it, look at the official page first. The serverless kind over there has conditions for it, and written as `CACHE TABLE` it doesn't work at all.

**Step 3**

First ask in SQL, `SELECT current_catalog()`, and change the first part of `HOME` to what it says.

Then make the schema and the place for the files, with your own names in it. Run them one at a time:

```sql
CREATE SCHEMA workspace.signup;
CREATE VOLUME workspace.signup.raw;
```

If it says the schema's already there and you remember making it yourself in this topic, carry on with it. If you don't, choose another name, and change `HOME` as well. The code writes over whole tables, and that mustn't be somebody else's `bronze`.

Upload the files into that volume from the web page. Make three notebooks and paste one file into each. Fill in `day` as `2026-03-01`, run them in order, and then do the other two days.

If the numbers aren't the same, look first whether bronze has 8 rows, and then whether you missed out a day.

When a column's name is wrong, your own computer says so as soon as it gets to that line. Over there you may not hear until the work starts. The official page says that they leave that part till later.

Ask before moving on: Your colleague wants to look things up in gold. How do you let them?

Listen for: Let them use this catalog and this schema, and on top of that let them read gold. Not bronze. Give it to a group, not to one person at a time.

**Step 4**

Three tasks, all of them notebooks. `silver` waits for `bronze`, and `gold` waits for `silver`. The Job gets a parameter called `day`. For the time choose Scheduled, and be clear whose six o'clock it is.

Today's made-up files are only for March, so run it by hand first, with `day` as `2026-03-02`. As for the one that runs every day, once you've seen that it's there, pause it, so it doesn't run every morning for nothing.

To break it: in `silver`, get one letter of a table's name wrong and run it. `silver` is red, and `gold` hasn't run. Change it back, and use Repair run. Hints in order: it broke once and was run again, so why isn't there two of everything in gold? Normally you'd fill in `day` as `{{job.trigger.time.iso_date}}`, and that's the date in UTC.

Ask before moving on: In Sydney, the run at six in the morning gets yesterday, and yesterday is what we want. So there's nothing to do?

Listen for: It's right by accident. Move it to half past ten and it'd still be yesterday in summer, and today in winter, because of daylight saving. Write down clearly that it's yesterday you want, or take off a day yourself in the code, with a line next to it saying why.

To clear up: pause or delete the Job. Read out the full name of any table or volume you don't want before you delete it.

**Step 5**

The note about the change is three to five sentences: which things that only I had did it depend on before. Where each of them is now. Who hears about it when it breaks. Which parts haven't been run.

The review comment: “We've already got Airflow. Why do we want a Job as well?” Have me answer it. Hints in order: besides these three steps, is there anything else to wait for? If they're both set for six o'clock, what happens?

Ask before moving on: If you could only keep one, how would you choose?

Listen for: If it's all inside Databricks, use its own Job, and there's one thing less to look after. If there are other systems before it and after it, let Airflow look after the order and call this Job, and write the time in only one place.

### Quick check answers (for the AI only)

1. No. You didn't start Spark, and the official page says they only take what Spark Connect can do, so that line will most likely give an error.
2. No. The three steps run separately, and a variable from over there doesn't come with it. Write a table, and have the next step read it.
3. 4 March. In March, six in the morning in Sydney is seven the evening before in UTC.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. The part that does the sums has been run on our own computer with stand-ins, and not on Databricks. `bronze.py`:

```python
from pyspark.sql import functions as F

HOME = "workspace.signup"
file = f"{dbutils.widgets.get('day')}.csv"

raw = spark.read.csv(
    f"/Volumes/{HOME.replace('.', '/')}/raw/{file}",
    header=True,
    schema="id STRING, course STRING, fee STRING, signed_on STRING",
)
raw.withColumn("file", F.lit(file)).write.format("delta").mode("overwrite").option(
    "replaceWhere", f"file = '{file}'"
).saveAsTable(f"{HOME}.bronze")
```

`silver.py`:

```python
from pyspark.sql import functions as F

HOME = "workspace.signup"
bronze = spark.table(f"{HOME}.bronze")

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
typed.where(~usable).write.format("delta").mode("overwrite").saveAsTable(f"{HOME}.rejected")
good.dropDuplicates(["id"]).write.format("delta").mode("overwrite").saveAsTable(f"{HOME}.silver")

repeated = good.count() - good.select("id").distinct().count()
counts = [bronze.count(), spark.table(f"{HOME}.silver").count(), repeated, spark.table(f"{HOME}.rejected").count()]
print("{} = {} + {} + {}".format(*counts))
if counts[0] != sum(counts[1:]):
    raise ValueError("It doesn't add up, so don't update what comes after")
```

`gold.py`:

```python
from pyspark.sql import functions as F

HOME = "workspace.signup"
daily = (
    spark.table(f"{HOME}.silver")
    .groupBy("signed_on", "course")
    .agg(F.count("*").alias("signups"), F.sum("fee").alias("fees"))
)
daily.write.format("delta").mode("overwrite").saveAsTable(f"{HOME}.gold")
spark.table(f"{HOME}.gold").orderBy("signed_on", "course").show()
```

### Common mistakes (for the AI only)

- Pasting the whole of `layers.py` into one notebook and saying it's been moved. You still can't see which step broke.
- The path still says `raw/`, and anywhere else it can't be found.
- Uploading a real list to a free account.
- Writing in the note that something's been run when it hasn't.
- Moving a table of a few dozen rows up there to learn the place, and then leaving it to run every day.

### Explain it back

A colleague asks, “Now it's up there, what's different from running it on your computer?” Answer in three sentences. And what did you have to change to move the pipeline to Databricks?

For the AI only: how it's worked out hasn't changed. What's changed is where it's kept, who runs it and who can see it: the files and the tables have full names, it runs by itself every day, if the middle step's wrong what comes after stops, and you can look things up in the report table but not in the raw one. If it hasn't really been run up there, say so honestly. As for what I changed: the transformations stayed the same. I replaced local paths with volumes and table names, passed the date in as a parameter, and split the script into three tasks so that a failed check stops the report.

### Next

That's the whole of the data side. Go back, choose the one you're least sure of, and do it again without looking at the answers.
