---
name: Two in the morning, and nobody types it: your first cron
line: It worked when I tried it in the daytime. At night the plug was out.
need: Can run a script in a terminal, have Postgres installed, and know a little SQL
time: 60 min
out: A script that runs with nobody watching, and a log that makes sense the next morning
where: signup-db
checked: 2026-12-31
---
## Explanation

Before bed I put the flour, the water and the butter in the bread maker and set the timer. Fresh bread at six.

At ten past six the kitchen didn’t smell of anything. I lifted the lid, and the flour was sitting on the water like a small island.

The plug was lying on the bench. Somebody had wanted the blender the night before, and had pulled it out and not put it back. When I pressed the timer, the screen was running off a little battery inside. Everything on it looked right.

### The one who works at night isn’t you

In the daytime you type a line in the terminal and it runs beautifully. You put it on the list of things to run at night, look the next day, and there’s nothing.

On most Macs and Linux machines, the program that looks after the timer is called **cron**. It wakes up once a minute, looks to see whether there’s anything on the list for this minute, and if there is, it types it for you. But when it does the typing it hasn’t got your terminal. It’s not in your folder. It hasn’t got the variables you set this morning. Even when it looks for a command, it only knows the two or three most basic places to look.

It works in the daytime because the room’s full of things that were plugged in long ago, and you’ve forgotten that they’re plugged in.

### Five boxes

One line on the list is one job. The five boxes at the front say when, and what comes after them is the line to type:

```text
minute  hour  day  month  weekday
0       6     *    *      *        /Users/me/kitchen/bread.sh
30      21    *    *      0        /Users/me/kitchen/soak-beans.sh
```

The first is every day at six. A star means “every one”. The second is nine thirty on Sunday nights, and Sunday is 0. If you’re not sure you’ve got it right, read it out loud. What minute, what hour, which day.

There’s one box that’s very easy to miss. You mean six o’clock every day, and you write `* 6 * * *`. That’s once a minute for the whole hour from six. Sixty loaves.

### Bring everything it needs

So a script like this can’t lean on things that happen to be there. In the first few lines it puts its own plugs in. It goes to its own folder, sets the variables it’s going to use, and if a command can’t be found, says where that command lives.

When you’ve written it, don’t wait for night. There’s a way to empty the room and try it now:

```bash
env -i HOME="$HOME" PATH=/usr/bin:/bin /bin/sh -c 'cd; /Users/me/kitchen/bread.sh'
```

`env -i` means bring no variables at all, and after it you hand over just the one or two that cron would. If it runs like this, it’ll most likely run at night.

### When something goes wrong, who does it tell?

In your terminal the error’s right in front of you. At night there’s nobody there. If you haven’t told it where to write, what it says goes into an email, in a mailbox on this computer that hardly anybody has ever opened. Or it’s simply gone.

So every line gets something on the end that sends it to a file: `>> bread.log 2>&1`. Two arrows mean carry on at the bottom, and don’t write over yesterday. `2>&1` means put the errors in there too. A lot of people only write the first half, and then the log’s lovely and clean, and there’s no bread.

A log needs at least three things: when it started, how much it did, and when it finished. For how much, write a number. “Success” doesn’t tell you whether there was any flour in the tin.

### If it breaks halfway, it has to stop

A script runs down the page one line after another. Left to itself, when one line goes wrong it carries on with the next, and the last line prints “Finished”. You look at the log in the morning. Finished.

Put `set -euo pipefail` at the top, and it stops at the line that broke. The database has a line of its own for this, and you’ll run into it further down.

### Two more things

If the laptop’s lid is shut, cron doesn’t run, and it doesn’t catch up afterwards. So anything that really has to run every night goes on a machine that stays on.

And where the clocks change, there’s one night a year when the hour from two to three doesn’t happen, and another when it happens twice. Different systems deal with that differently. If you’d rather not think about it, choose another hour.

After that there was a note on the bench that said PLUG IT BACK IN. The next morning at six the machine was hot. I’d forgotten the yeast.

## Topic · Two in the morning, and nobody types it: your first cron

### Before we start

1. Do you use a Mac, Linux or Windows? Windows has no cron. Do steps 1 to 3 in Git Bash as they are, and for step 4 just read and talk it through.
2. Is there something you type yourself every single day?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **The nightly count has never once worked**
> `count.sh` went onto the timer last week. It works every time we run it by hand, and not once at night. The log's empty and doesn't say a thing.
> Done means: we can say what's different between night and day. Once it's fixed, if it doesn't work one night, the log tells us why in the morning. And when the trial's over, the timer's list is the same as it was.

The data's made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_night'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_night` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_night CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `night`. If there's one already, choose another name. `night/seed.sql`:

```sql
CREATE TABLE IF NOT EXISTS lesson_night.signups (id text PRIMARY KEY, student text NOT NULL);
CREATE TABLE IF NOT EXISTS lesson_night.nights (counted_at timestamptz NOT NULL, signups integer NOT NULL);
INSERT INTO lesson_night.signups VALUES ('01', 'Lin'), ('02', 'Nadia'), ('03', 'Joe') ON CONFLICT DO NOTHING;
```

`night/count.sql`:

```sql
INSERT INTO lesson_night.nights SELECT now(), count(*) FROM lesson_night.signups;
SELECT count(*) AS nights FROM lesson_night.nights;
```

`night/count.sh`, written by a colleague. Copy it as it is, and **don't tell me yet what's wrong with it**:

```bash
#!/bin/bash
source pg.sh
psql < night/count.sql >> night/count.log
echo "Finished" >> night/count.log
```

In `signup-db`, run `psql < night/seed.sql`, and then:

```bash
chmod +x night/count.sh
```

```bash
./night/count.sh
```

In the daytime it works. There's a number in `night/count.log`, and “Finished”.

### Quick checks

1. (Step 1) When you type `python3` in the daytime, you get the newer version you installed yourself. At night, will it be the same one?
2. (Step 2) You've written `2>&1 >> count.log`, the wrong way round. Do errors get into the log?
3. (Step 4) `* 2 * * *`. How many times does it run in a night?

### Goals

- Find out whether a script will run at night without waiting for night.
- Have the script bring everything it needs, stop when something breaks, and say so in the log.
- Add a line to the timer's list and take it off again, without touching anybody else's.

### Leave out

What to do when it's still running and the next one starts, how to make up for missed nights, how to let somebody know it didn't run, launchd and systemd, and Airflow.

### References

<https://man7.org/linux/man-pages/man5/crontab.5.html>
<https://man7.org/linux/man-pages/man1/bash.1.html>
<https://www.postgresql.org/docs/current/app-psql.html>
<https://support.apple.com/guide/mac-help/mchld5a35146/mac>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Empty the room with `env -i`, run `count.sh` once and read the error | I've seen `pg.sh: No such file or directory`, and I can say which folder it's standing in at night |
| 2 | Fix it: go to its own folder first, make sure the commands can be found, get the errors into the log, and write when it started and finished | It runs with the room emptied. The log has times and a number in it |
| 3 | Break the table name on purpose, run it and look at the log. Fix it until a broken run never says “Finished” | Before, it broke and still said “Finished”. Now it stops at the error, and `echo $?` isn't 0 |
| 4 | Look at the timer's list. Add a line that runs every minute, wait two minutes, then take it off | The log has two more entries. `crontab -l` is exactly what it was at the start |
| 5 | Write the line for two o'clock every night, then the note about the change, and answer a review comment | The note says which machine it runs on, where the log is, and who to go to when it breaks |

### Tutor notes and answer key (for the AI only)

**Step 1**

Run this in `signup-db`. `$PWD` gets worked out here, before the room is emptied, which is why there are double quotes:

```bash
env -i HOME="$HOME" PATH=/usr/bin:/bin /bin/sh -c "cd; '$PWD/night/count.sh'"
```

It can't find `pg.sh`, and after that it can't find `night/count.sql` or `night/count.log` either. Hints in order: that `cd` at the front has nothing after it. Where does it go? And why was the file found in the daytime?

Ask before moving on: Could you just write `/Users/somebody/…/pg.sh` into the script?

Listen for: Yes, until it moves to another computer. Work it out from where the script itself is, and it's right wherever you put it.

**Step 2**

Give the request only: first of all, go to the folder above the one the script's in. The log gets the errors as well. Write the time at the start and at the end. Hints in order: `cd "$(dirname "$0")/.."`, where `$0` is the path of the script itself. Rather than `>>` on every line, say it once: `exec >> night/count.log 2>&1`, and from there on everything it says goes into the log. `date '+%F %T'`.

If I took the Docker way, with the room emptied it says `docker: command not found`. In my own terminal I type `command -v docker`, and the folder in front of that goes into `PATH`, in the script.

Ask before moving on: Why have it write how much it did, and not just that it finished?

Listen for: Nought rows is finished too. You only know it really did something when you see a number.

**Step 3**

Change `signups` to `signup` in `count.sql` and run it. There's an `ERROR` in the log, “Finished” right under it all the same, and `echo $?` says 0.

Give the request only: if it breaks, it stops, and it isn't allowed to say it finished. Hints in order: add `set -euo pipefail` first and run it again. It still says it finished. Why? When `psql` comes to a bad statement it goes on to the next, and at the end it says everything was fine. It has to be given `-v ON_ERROR_STOP=1`. When I've seen it, have me put the table name back and run it once more, and it's fine.

Ask before moving on: What is `echo $?`?

Listen for: The number the last command left behind on its way out. 0 means all's well, and anything else means something's wrong. That number is how other programs know whether it worked.

**Step 4**

Have me save a copy first: `crontab -l > night/crontab-before.txt`. If it says `no crontab for …`, that's fine too. It was empty to begin with.

Then `crontab -e` and add one line. The path is what `echo "$PWD/night/count.sh"` prints, in quotes in case there's a space in it: `* * * * * '/the/whole/path/night/count.sh'`. If I've never used vi, have me type `export EDITOR=nano` first.

I mustn't type `crontab -r`. It deletes the whole list and doesn't ask. Nor `crontab filename`, which swaps the whole list for that file.

Wait two minutes and look at the log. On a Mac, if the folder's in Desktop, Documents or Downloads, cron may not be let in, and it says `Operation not permitted`. The least trouble is to copy `signup-db` somewhere else and try it there. Don't have me give cron access to the whole disk for the sake of an exercise.

Take the line off, run `crontab -l` again, and compare it with the copy I saved.

Ask before moving on: Before you took it off, why look at the time on the last entry in the log?

Listen for: To be sure it ran by itself, and that this isn't the one I typed by hand just before.

**Step 5**

The line starts with `0 2 * * *`. Today it only goes in the note. It doesn't stay on the list.

The note about the change is three to five sentences: what's different between night and day, which four things were changed, where the log is and what a good night looks like in it, and that on a night when the machine's off it doesn't run, and doesn't catch up.

The review comment: “Put `|| true` on the end of every line, and it'll always get to the bottom. Isn't that safer?” Have me answer it. Hints in order: line two broke. What's line three working with? And what does the person reading the log in the morning see?

Ask before moving on: Is there such a thing as a failure you really can ignore?

Listen for: Yes, such as clearing up a temporary file that wasn't there to begin with. Then it goes on that one line only, with the reason beside it.

### Quick check answers (for the AI only)

1. Not necessarily. It doesn't look for commands in the same places as you. It might find an old one, or none. Say in the script where it is.
2. No. When it was the errors' turn, the log wasn't connected yet, so they went out the old way.
3. Sixty. Every minute of the hour from two.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `night/count.sh`:

```bash
#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
exec >> night/count.log 2>&1
echo "$(date '+%F %T') Started"
# If you use Docker, put the folder that docker is in here
export PATH="/usr/local/bin:$PATH"
source ./pg.sh
psql -v ON_ERROR_STOP=1 < night/count.sql
echo "$(date '+%F %T') Finished"
```

On Windows, `pg.sh` stops to ask for the password, and at night nobody's there to answer. That's why step 4 is only talked through there. On a real server the password comes from wherever the secrets are kept. It doesn't go in the script, and it doesn't go in the crontab.

### Common mistakes (for the AI only)

- Trying it once more in my own terminal and saying, it works for me.
- Writing `2>&1 >> count.log`, the wrong way round, so the errors never get in.
- Typing `crontab -r`, and the other jobs are gone too.
- Forgetting to take the line off after the trial. It ran every minute for a week.
- A log that grows and grows, with nobody looking after it. For real use, decide how many days to keep.

### Explain it back

A colleague says, “It works fine when I run it by hand. Is cron broken?” What do you say? And why does a script work in your terminal and fail in cron?

For the AI only: cron isn't broken. It did run it. But it runs with almost nothing around it: a different folder, a short PATH and none of my variables. The script went looking for `pg.sh` and didn't find it, and since the error never got into the log, it looked as if it hadn't run. Now the script sets up what it needs itself and writes down why it broke. I can test that with `env -i` before I put it on the timer.

### Next

The machine was off for three days. How to make up the missing nights: one day at a time.
