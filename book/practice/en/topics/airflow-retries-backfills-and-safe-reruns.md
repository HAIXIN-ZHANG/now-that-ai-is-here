---
name: Has anyone watered it? Retries, backfills and safe reruns
line: Three people were worried it would get thirsty.
need: Have done the last topic, can start Airflow, and can write DELETE and INSERT
time: 60 min
out: A run that tries again by itself when it breaks, and never counts a day twice when you make it up
where: docker-signup
checked: 2026-12-31
---
## Explanation

I was going away for ten days, and I asked the woman next door to look after my fern.

On the third day I started to worry, and rang the man across the hall as well. He was afraid he’d forget, so he told his son.

When I got back there was a puddle under the pot, and half the leaves had gone yellow. They were very responsible people, all three of them. They’d all watered it.

### Nobody knows whether it’s been watered

When the night’s work breaks in the middle, it’s often just like that. You don’t know whether it’s been watered. The step that writes the report was halfway through when the network dropped. Did it get written or not? If you run it again and it had been, there are two. If you don’t and it hadn’t, there’s none.

You could go and check, over and over, and at the end of it you still don’t dare touch it. It’s better to find a way where watering it once more does no harm.

### Fill it to the line

Put a stick with marks on it in the pot, draw a line, and say: fill it up to here. If three people come, each of them fills it to the line, and however often they come it’s the same. Change that to “pour in two hundred mils”, and it’s two hundred for every time somebody comes.

Do it both ways, run each of them twice, and you can see it:

```sql
CREATE TEMP TABLE pots (pot text, by_cup integer, to_line integer);
INSERT INTO pots VALUES ('fern', 0, 0);
UPDATE pots SET by_cup = by_cup + 200, to_line = 200;
UPDATE pots SET by_cup = by_cup + 200, to_line = 200;
SELECT * FROM pots;
```

It prints:

```text
 pot  | by_cup | to_line 
------+--------+---------
 fern |    400 |     200
(1 row)
```

If running it once and running it ten times come to the same thing, it’s called **idempotent**. For a whole day in a table, filling it to the line means this: take that day out first, then put a fresh one in, and either both of those happen or neither does.

Retries and making up old days, which come next, both rest on that. Without it, every one of them is somebody else pouring in another cup.

### Try again by itself

Some troubles are over if you wait a bit. The network dropped for a moment, or the other end’s restarting. If you ran into it yourself, you’d give it five minutes and click again. You can leave that to Airflow:

```python
fetch = BashOperator(task_id="fetch", bash_command="…", retries=3, retry_delay=timedelta(minutes=5))
```

If the first go doesn’t work, it waits five minutes and tries again, up to three more times. All that while it isn’t red. It says `up_for_retry`. Only when none of them have worked does it go red.

Some troubles won’t be any better by next year: a column’s spelt wrong, or there’s a signup with no fee. Try three more times, and it’s still wrong, only somebody hears about it fifteen minutes later. So give retries to the kind that gets better by itself, where you’re fetching something from outside or connecting to somebody else. The step that checks the money doesn’t get any.

### Making up old days

The machine was off for three days, or you’ve found out today that last month was worked out wrongly from start to finish. You have to run those old days again, and that’s called a **backfill**.

Airflow knows which days have been run and which haven’t. Tell it from which date to which, and it starts one run for each day, each carrying its own date. Days that have been run already get skipped, unless you say otherwise. If you want them done again, you have to say so. That’s a good way round. It leaves the green ones alone.

When you really do run it, have it read out first which days it’s going to do, without doing them. That’s called a dry run. For two years, one slip of the hand and it’s more than seven hundred runs. And don’t start them all together. Do one or two at a time, because people are using that database during the day.

### Only make up what can be made up

All of this counts on one thing: when you ask with that day’s date, you can still get that day’s answer. Signups say which day they came in, so you can. “How many books are on the shelves at the moment” can’t tell you about last month. What you’d get is today’s number with last month’s date on it, and that’s worse than a gap.

And when it’s done, tell people. Old numbers in the report have moved, and whoever reads it will come and ask.

## Topic · Has anyone watered it? Retries, backfills and safe reruns

### Before we start

1. Have you done “Move the morning run into Airflow”? What's `{{ ds }}`?
2. Is there a script you look after that you wouldn't dare run a second time?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The fees for the third of March have doubled, and there's nothing for the first and the second**
> Somebody clicked the run for the fourth once more, and now there are two rows in the report for the third of March, and together they're double. The machine was off a few days before that, and the first and second have been empty ever since. On top of that, the signup system restarts every morning for a minute or two. If we run into that it's red, and somebody has to come and click.
> Done means: however many times you click any run, it's one row. The first to the fourth are all there. When the signup system restarts, nobody has to do anything. And if the money isn't right, it still goes red straight away.

It's all made up.

### Starting code

Carry on with `docker-signup/airflow`, which you made in the first topic. If you haven't done that one, do it first. Today needs its `compose.yaml`, its `Dockerfile`, and `db` and `sql`.

Go into `docker-signup/airflow` in a terminal, clear away the last one, and start a clean one:

```bash
docker compose ls -a --filter name=signup-airflow
docker compose --dry-run -f compose.yaml -p signup-airflow down
```

The second line only says what it would do. In the first, the path should be this folder. In the second, everything should start with `signup-airflow`. If anything's different, stop. If it all matches:

```bash
docker compose -f compose.yaml -p signup-airflow down
docker compose -f compose.yaml -p signup-airflow up -d
```

We didn't give the database anywhere to keep things, so once it's gone it's back to the few made-up rows from the beginning, which is just what we want. Open `http://127.0.0.1:8080`, and go on only when you can see `morning`.

For `dags/morning.py`, use the one from “What it looks like when it's done” in the last topic, or your own. Fill in the fee for 06 as well, because we don't want to stop for it today:

```bash
docker compose exec db psql -U postgres -d school -c "UPDATE online SET fee = 1200 WHERE id = '06'"
docker compose exec airflow airflow dags unpause morning
```

Make the trouble happen first, the way the ticket says. Run the one for the fourth:

```bash
docker compose exec airflow airflow dags trigger morning -l 2026-03-04T06:00:00+00:00
```

Wait until it's green, then click it once more. This line means “do the whole run again”:

```bash
docker compose exec airflow airflow tasks clear morning -s 2026-03-04T06:00:00 -e 2026-03-04T06:00:00 -y
```

Look at the report. If there are two rows for `2026-03-03`, it's right:

```bash
docker compose exec db psql -U postgres -d school -c 'SELECT * FROM report ORDER BY day'
```

### Quick checks

1. (Step 1) `UPDATE … SET status = 'paid'`. Run it twice. Is that the same as once? And an `INSERT`?
2. (Step 2) The password's wrong, and it can't connect to the database. Should it try again?
3. (Step 3) You're making up the third to the fifth, and the fourth is green already. How many runs does it do if you don't say anything else?

### Goals

- Change a step so that it comes out the same however often it runs, and say why it does.
- Give retries to troubles that get better by themselves, and none to the ones that don't.
- Make up a few old days: look at which runs it's going to do, run them, then check the numbers.

### Leave out

DAGs that wait for each other, how to split up a backfill of hundreds of days, where to keep two sets of numbers when the sums have changed, and telling people when it goes wrong (that's the next topic).

### References

<https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html>
<https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html>
<https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html>
<https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Find out why it doubled, and change `report.sql`. Then do the run for the fourth twice more | `2026-03-03` has one row, 1 signup, 1200. I can say why `load` never doubled |
| 2 | Give “load” some retries. Have the signup system stop for half a minute, and watch it get better by itself | First it's `up_for_retry`, then it's all green, and nobody's clicked anything |
| 3 | Make up the first to the fourth. Look at which runs it's going to do first, then run it | It's going to do three, and the fourth isn't one of them. The report has four rows and not one too many |
| 4 | Pretend the sums have changed, and do all four days again | Still four rows, with the same numbers. I can say which part of the line made it do the green ones as well |
| 5 | Write the note about the change and answer a review comment | It says which days have changed, what they were before, and what they are now |

### Tutor notes and answer key (for the AI only)

**Step 1**

Hints in order: which of the three steps only ever adds something? What's the first line of `load.sql`? The two bad rows, do you have to delete them by hand?

The change: put `DELETE FROM report WHERE day = …` at the top of `report.sql`, with the date written the same way as in the line after it. There's nothing to delete by hand. Do the run again, and it swaps them itself.

With both lines in one file and one task, that task either does both or does neither, unless you've told it otherwise. Split them into two tasks and that's gone. If it breaks in between, the day's empty.

Ask before moving on: If you told the table that `day` can't be there twice, wouldn't that do it?

Listen for: Yes, you should, and that's your second line of defence. But with only that, running it again goes red, and red isn't right either. You still have to take the old one out first and then put one in.

**Step 2**

Give the request only: only `load` gets retries, two of them, 20 seconds apart. Hints in order: `retries=2` and `retry_delay=timedelta(seconds=20)`. Why doesn't `check` get any?

When you've changed the file, it only counts once Airflow has read it again. That's usually within a minute, and the version number on the page changes. If it hasn't, wait a bit longer.

To have the signup system “stop” for a while, give the table another name, then do the run for the sixth:

```bash
docker compose exec db psql -U postgres -d school -c 'ALTER TABLE online RENAME TO online_closed'
docker compose exec airflow airflow dags trigger morning -l 2026-03-06T06:00:00+00:00
```

When you see `up_for_retry` on `load`, give it back its name: `ALTER TABLE online_closed RENAME TO online`. If you're too slow and all three goes are used up, it's red, and you clear it yourself once.

Ask before moving on: At work, would 20 seconds be right?

Listen for: See how long the other end takes to get better. The ticket says a minute or two, so leave a minute or two between them, and enough goes to cover it. You can also wait longer each time.

**Step 3**

The numbers for the first to the fourth, which runs do they come from? The mornings of the second to the fifth. The six o'clock run deals with yesterday.

See what it's going to do:

```bash
docker compose exec airflow airflow backfill create --dag-id morning --from-date 2026-03-02 --to-date 2026-03-06 --dry-run
```

Hints in order: the ticket wants the first to the fourth, so why does it say 03-06? How many does it list, and which one isn't there?

`--to-date` with just a date goes up to midnight at the start of that day. The run at six on the fifth comes after midnight, so you write the sixth. It lists three, the second, the third and the fifth. The fourth's green already and gets skipped.

Take away `--dry-run`, and it really runs.

Ask before moving on: Why not write `catchup=True`, and let it make them up when you switch it on?

Listen for: That works as well. But the day somebody switches it off and on again, it makes up everything in between without asking. It's clearer to say from when to when yourself.

**Step 4**

Add two things: `--reprocess-behavior completed`, to do the green ones again too, and `--max-active-runs 1`, for one run at a time.

If it says `There can be only one running backfill`, the last one hasn't finished tidying up. That takes a while even when everything's green. Wait a minute and type it again. Hints in order: save a copy of the report before you do it again, and compare when it's finished.

Ask before moving on: Suppose the sums really had changed, and all four days came out different. What do you do next?

Listen for: Tell people first, and then show them. Write down which days, from how much to how much, and why.

**Step 5**

The note about the change is three to five sentences: why it doubled. That it's the same now however often you click. Which step tries again by itself, and which doesn't. And on which day the first and the second were made up.

The review comment: “Give `check` three retries as well. It might just be a one-off, and it'd save somebody being woken up.” Have me answer it. Hints in order: the signup with no fee, will it have one in twenty seconds? With the retries, how much later do the people with the report hear about it?

Ask before moving on: Is there a kind of check that's worth trying again?

Listen for: “Has last night's file arrived yet?” It might come a bit later, so it's worth waiting, and you should write down how late you'll wait. Checking whether a number's right isn't.

### Quick check answers (for the AI only)

1. The first one is. An `INSERT` isn't, there's one more row.
2. No. However long you wait, it's wrong. The sooner it's red, the sooner somebody changes it.
3. Two. The green one's skipped.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `sql/report.sql`:

```sql
DELETE FROM report WHERE day = '{{ macros.ds_add(ds, -1) }}';
INSERT INTO report SELECT '{{ macros.ds_add(ds, -1) }}', count(*), coalesce(sum(fee), 0)
FROM signups WHERE signed_on = '{{ macros.ds_add(ds, -1) }}';
```

Two things change in `dags/morning.py`. At the top, `from datetime import datetime, timedelta`, and then:

```python
    load = SQLExecuteQueryOperator(
        task_id="load", conn_id="school", sql="load.sql", retries=2, retry_delay=timedelta(seconds=20)
    )
```

The report with all four days: `2026-03-01` 1 signup 480, `2026-03-02` 2 signups 1000, `2026-03-03` 1 signup 1200, `2026-03-04` 2 signups 1680. If you did the run for the sixth in step 2, there's one more row, `2026-03-05` 3 signups 1520.

### Common mistakes (for the AI only)

- Adding retries first, and only then thinking about the doubling. When it breaks halfway through the writing, the retry adds another one for you.
- Writing `retries=5` on every task, and waiting half an hour for a misspelt column to go red.
- A `DELETE` with no date in it. You make up one day, and all the others are gone.
- Forgetting that the six o'clock run deals with yesterday, and making up the wrong days by one.
- Making up a whole year at once with everything running together, and people can't open the website during the day.

### Explain it back

A colleague asks, “This run broke in the middle. Can I just run it again?” What do you say? And how do you make a daily job safe to rerun?

For the AI only: yes. Every step takes that day out first and then puts a fresh one in, so however often it runs, it's one row. Just carry on from the step that broke. You don't have to touch the green ones before it. To make a daily job safe to rerun, each run gets a date and only touches that date's rows. It deletes them and writes them again in one transaction, so running it twice gives the same result as running it once.

### Next

When it really does go red, who gets to know? And when you change the picture, how do you try it out before it goes in?
