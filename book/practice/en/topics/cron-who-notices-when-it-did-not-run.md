---
name: No news: it didn’t run, and who would know?
line: Text me when you get there. No text. Not there yet, or forgot?
need: Have done “your first cron”, and can write SELECT and CASE
time: 55 min
out: A notebook that each nightly job keeps by itself, and a check that calls somebody on its behalf
where: signup-db
checked: 2026-12-31
---
## Explanation

I was getting the overnight bus. Text me when you get there, said Mum.

At eight the next morning she hadn’t had a text. First she thought, the phone’s flat. Then she thought, forgot. At nine she rang me and I didn’t pick up. At a quarter past nine she rang my uncle. My uncle lives in another city and knew nothing about any of this, and now he was worried as well.

I was asleep in my room. I was sleeping very well.

### If it breaks it shouts. If it never ran, it doesn’t

When a job breaks at night there’s an error. It’s in the log, and a well-written one sends a message too. But there’s one case where it doesn’t make a sound, and that’s when it never ran at all.

The machine was off. Somebody deleted the line from the timer. The server was replaced, and nobody remembered to bring that line across. It didn’t run, so there’s no error, and no log either. The log stops nine days ago, and what it says there is “Finished”.

You can’t find out that it didn’t run by having it send a message when it breaks. The one who was supposed to send the message is the one who never got up.

### Saying “success” every day doesn’t work either

All right, then it can send a “success” every night when it’s done. The first week, everybody reads them. The second week, they see one and swipe it away. In the third month, one day it doesn’t come, and nobody notices. People remember what turned up. They don’t remember what didn’t.

So turn it round. When things are fine, say nothing. **When something should have come and hasn’t, somebody shouts.** And the one who shouts can’t be the job itself. It has to be somebody else, who does nothing all day but look at the clock.

### What does it look at?

Each nightly job keeps its own notebook: what time it started, what time it finished, how much it did. The one watching the clock only looks at the notebook, and holds it against the times that were agreed.

The little post office downstairs gets four vans a day. It’s nine in the morning, and the agreement is that they’re all in by eight:

```sql
WITH vans (van, left_at, arrived_at, parcels) AS (
  VALUES ('East', '06:00'::time, '07:10'::time, 42), ('West', '06:00', NULL, NULL),
         ('South', '06:30', '07:40', 0), ('North', NULL, NULL, NULL)
)
SELECT van, CASE
  WHEN left_at IS NULL THEN 'never left'
  WHEN arrived_at IS NULL THEN 'left, not here yet'
  WHEN parcels = 0 THEN 'here, and empty'
  ELSE 'fine' END AS how_is_it
FROM vans;
```

It prints:

```text
  van  |     how_is_it      
-------+--------------------
 East  | fine
 West  | left, not here yet
 South | here, and empty
 North | never left
(4 rows)
```

That’s four kinds, and each needs something different. If it never left, look at the timer and the machine. If it left and hasn’t arrived, look in the log for where it broke. If it’s here and empty, look at whoever comes before it, because most likely they didn’t send anything. Call all of them “failed”, and the person who gets the message has to start from the beginning.

One more thing while we’re here. We can only see that North didn’t come because four vans were agreed, and it’s down on the list. If you only leafed through the notebook, there wouldn’t be a word about it. **The list has to be written down separately. You can’t get it from the notebook.**

### When you shout, what do you say?

“Job failed”, in the middle of the night. Nobody knows whether to get up. Write four things: which one, since when, who it’ll hold up, and where to look first. If it can wait until morning, send it in the morning.

“Since when” is much more use than “not there now”. Off for one night and off for nine nights aren’t the same job of work. When people see a nine, they sit up.

Think about who it goes to as well. Send it to a group of fifty, and everybody thinks somebody else is on it. Name one person, or whoever’s turn it is today.

### What if the one watching the clock stops too?

It can stop as well. So don’t put it on the same machine, or when that machine goes off, the two of them go together. There are services that do just this. The nightly job checks in with them when it’s done, and if it doesn’t, they come looking for you. It’s the same idea.

If you don’t want another machine for it, at least put it in somebody’s hands. Whoever’s in first in the morning looks at the notebook. It’s low tech, and it works.

Above that, you could have another one that watches the watcher. By the third floor that’s about enough. In the end there’s always a person who comes in in the morning and is in the habit of having a look.

At nine forty I woke up and saw eleven missed calls. Mum picked up, and the first thing she said was, have you eaten?

## Topic · No news: it didn’t run, and who would know?

### Before we start

1. Have you done “your first cron”?
2. Is there anything you look after where “nobody's said anything” means it's fine?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The backup was off for nine days and nobody knew**
> There are four jobs every night. When we changed machines, the backup got left behind. It was off for nine days, and we only found out yesterday when we needed it. It does send a message when it breaks, but there wasn't one.
> Done means: from now on, if any of them isn't done that night, somebody knows by eight in the morning. We can tell whether it never started, broke in the middle, or did nothing. And when they're all fine, no message gets sent.

It's all made up. We won't really send any messages today. Writing them on the screen will do.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_watch'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_watch` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_watch CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `watch`. If there's one already, choose another name. `watch/seed.sql`:

```sql
SET search_path TO lesson_watch;
DROP TABLE IF EXISTS job_runs, jobs;
CREATE TABLE job_runs (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job text NOT NULL, started_at timestamp NOT NULL, finished_at timestamp, rows integer
);
INSERT INTO job_runs (job, started_at, finished_at, rows) VALUES
  ('Backup', '2026-03-01 03:00', '2026-03-01 03:20', 5120),
  ('Fee totals', '2026-03-09 02:00', '2026-03-09 02:01', 31), ('Fee totals', '2026-03-10 02:00', '2026-03-10 02:01', 29),
  ('Import signups', '2026-03-09 01:00', '2026-03-09 01:02', 12), ('Import signups', '2026-03-10 01:00', '2026-03-10 01:01', 0),
  ('Send reminders', '2026-03-09 06:00', '2026-03-09 06:05', 8), ('Send reminders', '2026-03-10 06:00', NULL, NULL);
```

`watch/look.sql`, which is how everybody looks at it now:

```sql
SELECT job, started_at, finished_at, rows FROM lesson_watch.job_runs
WHERE started_at >= '2026-03-10' ORDER BY started_at;
```

Today we're pretending it's eight in the morning on March 10. Run `psql -f watch/seed.sql`, then `psql -f watch/look.sql`.

### Quick checks

1. (Step 1) There's a new machine, and the whole folder of scripts was moved across. That night, nothing. Where do you look first?
2. (Step 2) There are five jobs on the list, and six in last night's notebook. Does the extra one matter?
3. (Step 4) The one watching the clock is on another machine, but its messages go out through the machine that does the work. That machine stops. Do you get the message?

### Goals

- Tell apart broke, didn't run and did nothing, and say where to look first for each.
- Write a list and a check, so that whatever should have come and didn't shows up by itself.
- Write a message that somebody can understand in the middle of the night.

### Leave out

How to really send the messages, who's on call when, setting up a ready-made monitoring service, and Airflow's own alerts.

### References

<https://www.postgresql.org/docs/current/functions-conditional.html>
<https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-LATERAL>
<https://sre.google/sre-book/monitoring-distributed-systems/>
<https://man7.org/linux/man-pages/man1/bash.1.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at the three rows from `look.sql` and say how many jobs aren't right this morning. Then say how you knew about the backup | I can say that the backup isn't in there, and I only knew because the ticket said so |
| 2 | Write a list, `jobs`: which ones there are, what time each is due by, and whether empty is all right. Write `check.sql`, with one row for each job | Four rows: the backup never started, the reminders didn't finish, the import was empty, and the fee totals are fine |
| 3 | Print only the ones that aren't right, and write `check.sh`. If there are any, it prints messages and leaves with 1. If not, it says nothing and leaves with 0 | Three messages, with four things in each. When I've mended all three and run it again, there's nothing on the screen |
| 4 | Have a job keep its own notebook: a note when it starts, filled in when it finishes. Break it halfway on purpose. Think about where the watcher should live | For the one that broke, there's a start in the notebook and no finish. I can say why it can't live with the ones that do the work |
| 5 | Write the note about the change, and answer a review comment | It says who gets the message, by what time, and where to look first when it comes |

### Tutor notes and answer key (for the AI only)

**Step 1**

Three rows: the import with 0, the fee totals with 29, and the reminders with no finishing time. First ask which ones I think aren't right. I'll most likely say the reminders, and perhaps the 0. If I don't mention the backup, ask: how many jobs should there be altogether?

Ask before moving on: The backup had “send a message if it breaks” written into it. Why was that no use?

Listen for: The lines that send the message are in its own script. It didn't get up, so they didn't either.

**Step 2**

Give the request only: the list has the name, `due_by` for the time it's due, `empty_ok` for whether empty is all right, who it holds up, and where to look first. For the import it isn't, as there's something from the rooms every day. For the reminders it is. Some days there really is nobody to remind.

Hints in order: start from the list and left join the notebook, and that's how the missing ones come to light. Look only at the run that started today, and have `:'now'` handed in from outside. Don't write `now()`, or there's no way to try it. The order inside `CASE`: ask first whether it's there, then whether it finished, then whether it was empty.

Ask before moving on: A job's due to run at six. You look at five in the morning. Did it fail to start?

Listen for: It isn't time yet, so no. That's why it compares with `due_by`, and says nothing about the ones that aren't due.

**Step 3**

Give the request only: `check.sh` is given a time, `./watch/check.sh '2026-03-10 08:00'`. Four things in each message: which one, what's wrong, who it'll hold up, and where to look first. Hints in order: if what `psql -At` prints is empty, all's well. `exit 1` is how other programs know that something's up.

To see it stay quiet: give all three a finished run for today and run it again. Not a word, and `echo $?` is 0. Have me put those statements in `watch/all_good.sql`.

Ask before moving on: It never says anything. How do you know whether all's well or the check itself is broken?

Listen for: From the screen alone, you can't. So every so often, break one on purpose and see whether it shouts. And something else has to keep an eye on it, which is the next step.

**Step 4**

Have me write a `watch/job.sh` that pretends to be the fee totals: at the start, `INSERT` a row and get its `id`. Do the work, with `sleep 2` standing in for it. When it's done, `UPDATE` that row and put in how many rows. Hints in order: `INSERT … RETURNING id`, and what `psql -qAt` gives you is the number. To break it halfway, change `sleep 2` to `false`. With `set -e`, it stops there.

The note at the start and the work can't be in the same transaction, or when it breaks, the start's gone as well.

Where to put it: have me think of three ways to go wrong, the machine's off, the database has stopped, and somebody's deleted the line from the timer. Where does the watcher have to be to see all three?

Ask before moving on: The database has stopped. What does `check.sh` do?

Listen for: It can't connect, it gives an error of its own, and it doesn't leave with 0. As long as somebody looks at the number it leaves behind, that counts as shouting. What you want least is a check that finds nothing and takes that to mean nothing's wrong. Have me try it once: change the database name in `pg.sh` to `nope` for the moment, run it, see whether it goes by without a sound, and change it back afterwards.

**Step 5**

The note about the change is three to five sentences: why nobody knew for nine days, where the list is and what to do when there's a new job, who gets the message and by what time, which machine the watcher's on, and what it still can't see.

The review comment: “Let's keep sending a success every night. It's reassuring. What if your check breaks?” Have me answer it. Hints in order: for the nine days the backup was off, the other three sent their success every night. Did anybody notice one was missing? And the half they're worried about, what do we do about that?

Ask before moving on: Is there any kind of “success” that's worth sending every day?

Listen for: Yes, one a day that says how many of the four are done and how much each one did, at a fixed time, for one person who reads it. Then on the day it doesn't come, that person feels something's off. If the four each send their own, nobody's counting.

### Quick check answers (for the AI only)

1. See whether that line's on the new machine's timer. It doesn't live in the folder with the scripts, and has to be moved separately.
2. Yes. Find out who added it and put it on the list. If it isn't on the list, nobody will know on the day it stops.
3. No, the road the message takes is cut too. It has to be able to send it by itself.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `watch/jobs.sql`:

```sql
SET search_path TO lesson_watch;
DROP TABLE IF EXISTS jobs;
CREATE TABLE jobs (job text PRIMARY KEY, due_by time NOT NULL, empty_ok boolean NOT NULL, hurts text NOT NULL, look_at text NOT NULL);
INSERT INTO jobs VALUES
  ('Backup', '04:00', false, 'if anything happens today, we can only go back to the last backup', 'is it in the crontab on that machine'),
  ('Fee totals', '03:00', false, 'accounts need them at nine', 'the last entry in fees.log'),
  ('Import signups', '02:00', false, 'the front desk can''t see yesterday''s new signups', 'did the rooms send them last night'),
  ('Send reminders', '07:00', true, 'people with a class today haven''t been reminded', 'who remind.log stopped at');
```

`watch/check.sql`:

```sql
SELECT j.job || ': ' || state || '. Holds up: ' || j.hurts || '. Look first: ' || j.look_at
FROM lesson_watch.jobs j
LEFT JOIN LATERAL (
  SELECT * FROM lesson_watch.job_runs r
  WHERE r.job = j.job AND r.started_at >= (:'now')::timestamp::date AND r.started_at < (:'now')::timestamp
  ORDER BY r.started_at DESC LIMIT 1
) AS last ON true
CROSS JOIN LATERAL (SELECT CASE
  WHEN last.id IS NULL THEN 'never started today, last finished ' || coalesce(
    (SELECT max(finished_at)::text FROM lesson_watch.job_runs r WHERE r.job = j.job), 'never')
  WHEN last.finished_at IS NULL THEN 'started, and didn''t finish'
  WHEN last.rows = 0 AND NOT j.empty_ok THEN 'finished, and it was empty'
END AS state) AS s
WHERE state IS NOT NULL AND (:'now')::timestamp::time >= j.due_by
ORDER BY j.due_by;
```

`watch/check.sh`:

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
source ./pg.sh
now=${1:-$(date '+%F %T')}
bad=$(psql -At -v ON_ERROR_STOP=1 -v now="$now" < watch/check.sql)
if [ -n "$bad" ]; then
  echo "$bad"
  exit 1
fi
```

`watch/job.sh`:

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
source ./pg.sh
id=$(echo "INSERT INTO lesson_watch.job_runs (job, started_at) VALUES ('Fee totals', now()) RETURNING id" | psql -qAt -v ON_ERROR_STOP=1)
sleep 2
rows=29
echo "UPDATE lesson_watch.job_runs SET finished_at = now(), rows = $rows WHERE id = $id" | psql -q -v ON_ERROR_STOP=1
```

The version of `check.sql` with “one row for each job” only differs in the last `WHERE`.

### Common mistakes (for the AI only)

- Starting from the notebook. The one that never started is never in there.
- The query itself goes wrong, and that gets taken for “nothing's the matter”, and it goes by without a sound.
- Calling all of them “failed”, so whoever gets it doesn't know where to look first.
- Sending it to everybody, whatever it is, at two in the morning.
- Adding a new job to the list and forgetting to say who it holds up. It shouts, and nobody takes any notice.

### Explain it back

The principal asks, “How can a backup be off for nine days without anybody knowing?” What do you say? And how do you make sure you notice next time?

For the AI only: when we changed machines, that job wasn't moved across, so it never started, not once. It only sent a message if it broke, and a job that never starts can't report its own failure. Now each job notes when it starts and finishes, and a separate check holds that against a list of what should have run, before eight every morning. It stays quiet when all's well, and tells one person when something's missing. Today we'll do a backup first, then try restoring from it, and let you know when that's done.

### Next

One job waits for another, a dozen of them in a row, and it breaks in the middle. Where do you pick it up? Leave the order and the reruns to Airflow.
