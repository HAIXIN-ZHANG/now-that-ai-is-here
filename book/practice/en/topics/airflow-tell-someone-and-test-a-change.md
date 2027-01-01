---
name: The bell on the fishing rod: get told, and try a change first
line: A fish had been. The bait was gone, and the bell hadn’t rung.
need: Have done the last two topics, and know a little about Python functions
time: 60 min
out: An alert that makes sense, and a check to run before you change a DAG
where: docker-signup
checked: 2026-12-31
---
## Explanation

Uncle Ray took me fishing at the dam. You set up the rod, and you clip a little bell to the tip. When a fish bites, the rod shakes and the bell rings. You can go and lie down under a tree.

We lay there until four, and it hadn’t rung. Uncle Ray wound in the line. There was no bait on the hook. It had been picked clean.

He took the bell and shook it. Nothing. The little ball inside had fallen out long ago.

### No bell doesn’t mean no fish

When the morning run goes red, you can see it on the page. But who’s sitting there at three minutes past six, looking at that page?

So you need a bell. When a step goes red, it sends something out. In Airflow you give it a function, and when something’s red it calls that for you. It’s known as a callback:

```python
def ring(context):
    ti = context["ti"]
    print(f"Something's up: {ti.task_id}, {context['ds']}, {context['exception']}")

with DAG("fishing", schedule="0 9 * * *", start_date=datetime(2026, 2, 1), catchup=False,
         default_args={"on_failure_callback": ring}):
    cast = BashOperator(task_id="cast", bash_command="exit 3")
```

Run it for one day, and there’s a line in the log:

```text
Something's up: cast, 2026-02-16, Bash command failed. The command returned a non-zero exit code 3.
```

`context` has everything about this run in it: which DAG, which step, which day, and why. When you use it for real, the `print` turns into a message to whoever’s on duty today.

Put it in `default_args`, and every step has one. It only calls when something’s really red, and the retries on the way there don’t count. If you want to hear about those as well, there’s an `on_retry_callback`. Mostly you don’t. It’s too noisy.

### What to say, and who to

If it only says “task failed”, whoever sees that in the middle of the night doesn’t know whether to get up. There isn’t much to write: which step, which day, what the error said, who it’ll hold up, and where to click.

Errors can be very long, and a piece of one’s enough. If there are students’ names and phone numbers in it, don’t send the whole thing to a group.

And don’t ring for everything. A run has three steps. If the first one’s red, the other two are only caught up in it, and they don’t each need a bell. Airflow’s sensible about that. The ones that get caught up in it never really ran, so it doesn’t call.

### And if Airflow falls over itself?

The bell’s clipped to the rod. If somebody walks off with the rod, the bell doesn’t ring either. If Airflow’s stopped, its callbacks have stopped too, of course. It’s perfectly quiet, just as it is when everything’s fine.

So you need one more that isn’t inside it, and that looks every morning whether today’s row has turned up. That’s what we did in “No news”. You want both: one for when it breaks, and one for when it never ran.

### Clip it on, then flick it

If a bell’s never rung, you don’t know whether it rings. Once it’s set up, break something on purpose and see whether it gets to your phone. And whenever you change how it’s written, flick it again.

Changing a DAG’s the same sort of thing. It’s code, but when it runs it touches real tables. If you only find out once it’s in that there’s a bracket missing, there’s no report at six tomorrow morning. Before it goes in there are three checks, from the cheapest to the dearest:

1. **It can be read.** Read every file through once. Are there any syntax errors, and do any names clash? It takes seconds.
2. **It keeps the rules.** Does every step have a bell, and are the files there? Write that as a little check, and run it with every change.
3. **It really runs for a day.** Against a pretend database, pick one day and run it from start to finish. That’s what `airflow dags test` is for, and you don’t have to wait until six.

For the third one, be sure which database it’s connected to. It isn’t acting, it really runs. If it’s connected to the real one, what it writes is really there.

Later Uncle Ray got a new bell, and every time he clips it on, he flicks the tip of the rod with his finger first. It rang seven times that day. Six of them were the wind.

## Topic · The bell on the fishing rod: get told, and try a change first

### Before we start

1. Have you done the last two topics? What's the difference between `failed` and `upstream_failed`?
2. Of the things you look after, when did an alarm last go off?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **There was no report on Monday morning, and nobody noticed until ten**
> On Friday afternoon somebody changed `morning.py`, left out a bracket, and put it straight in. Airflow couldn't read it, so nothing new ran. It went red the week before last as well, and was red on the page for two days.
> Done means: when a step goes red, there's a message straight away that makes sense. Before you change a DAG, you can type one line to know whether it can be read. And it only goes in once it's run for a day in a pretend database.

It's all made up. We won't really send any messages today. Writing them to a file will do.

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

For `dags/morning.py` and `sql/report.sql`, use the ones from “What it looks like when it's done” in the last topic, and leave the retries in. If you didn't do that one, copy those two changes over. Switch it on:

```bash
docker compose exec airflow airflow dags unpause morning
```

Then make a folder `tests` next to `dags`.

### Quick checks

1. (Step 1) “load” has two retries, 20 seconds apart, and none of the three goes work. From the first time it breaks until the bell rings, how long is it at least?
2. (Step 2) One day not a single signup gets moved over, and all three steps are green. Does the bell ring?
3. (Step 3) The database is stopped. Can you still run `check_dags.py`?

### Goals

- Put a bell on every step, write a message that makes sense to somebody else in the middle of the night, and see it ring with your own eyes.
- Write a little check to run after every change to a DAG, which stops anything that can't be read or has no bell.
- Run one day in a pretend database, and be sure the real one wasn't touched.

### Leave out

Sending it to a particular chat app, who's on duty when, warnings about things that time out or run too slowly, putting DAGs on a server automatically, and unit tests for tasks written in Python.

### References

<https://airflow.apache.org/docs/apache-airflow/stable/administration-and-deployment/logging-monitoring/callbacks.html>
<https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html>
<https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/debug.html>
<https://www.postgresql.org/docs/current/manage-ag-templatedbs.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write `tell_someone`, put it on every step, and have it write to `/tmp/alerts.txt`. Do the run for the fifth and make it ring | There's exactly one message in the file, and it says which step, which day and why. “report” didn't ring |
| 2 | Change the message until somebody else could follow it. Say which kind of trouble it can't hear | All five things are in it. I can say who you count on when Airflow's stopped |
| 3 | Write `tests/check_dags.py`, and break it twice: leave out a bracket, and take away the bell | It's red both times, and I can say which file and which step |
| 4 | Make a pretend database and run one day against it. See whether the real one's been touched | The pretend one has one more row, `2026-03-02`. The real one hasn't got a single new row |
| 5 | Write the note about the change and answer a review comment | It says which lines to type before you change a DAG, and who looks when it rings |

### Tutor notes and answer key (for the AI only)

**Step 1**

Give the request only: the function takes a `context`. It writes a line to `/tmp/alerts.txt`. It goes in `default_args`.

After the change, wait for Airflow to read it again. When the version number on the page has changed, run it:

```bash
docker compose exec airflow airflow dags trigger morning -l 2026-03-05T06:00:00+00:00
docker compose exec airflow cat /tmp/alerts.txt
```

Git Bash on Windows changes `/tmp` into something else, so put `MSYS_NO_PATHCONV=1` in front. Hints in order: `context["ti"]` has `dag_id`, `task_id` and `try_number`. The why is in `context["exception"]`. There are three steps, so why is there only one message?

Ask before moving on: What happens if there's a mistake in the callback itself?

Listen for: The step's red all the same. It just doesn't ring, and the mistake's in the log. That's why you want to see it ring once with your own eyes.

**Step 2**

The five things: which step, which day, what the error said (cut to the first 200 characters), who it'll hold up, and where to click. Hints in order: for “which day”, do you write the day it ran, or the day the data's for? Which of those would the people with the report recognise? Who it'll hold up can go in the task's `doc_md`, or you can just write it in for now.

Ask before moving on: On the day the container's stopped, who shouts?

Listen for: A check that isn't in this container. It wants to see yesterday's row by a certain time. If it isn't there, it shouts.

**Step 3**

Give the request only: read everything in `dags`, and stop if there's something it can't read. Every task has to have a bell. Hints in order: `DagBag` reads a whole folder. What it couldn't read is in `import_errors`. Use `assert`, with a sentence after it that a person can understand.

Run it like this, and `tests` doesn't have to go in the container:

```bash
docker compose exec -T airflow python - < tests/check_dags.py
```

To take away the bell, remove the line with `default_args`. Put both of them back once you've seen it.

The page also says when there's something it can't read, but that has to wait until the next time it reads the file, and that might be minutes later. Type this line yourself, and you know straight away.

Ask before moving on: Apart from typing it yourself, where else could this line go?

Listen for: In the checks that run automatically when you push. If it's red it can't be merged, and that goes for Friday afternoons too.

**Step 4**

Make a pretend one just like the real one, and empty the report so that it's easy to tell:

```bash
docker compose exec db psql -U postgres -c 'CREATE DATABASE school_test TEMPLATE school'
docker compose exec db psql -U postgres -d school_test -c 'DELETE FROM report'
```

If it says somebody's connected to `school`, wait a few seconds and type it again.

Do the run for the third of March against the pretend one. Which database it connects to gets swapped in this line:

```bash
docker compose exec -e AIRFLOW_CONN_SCHOOL=postgresql://postgres@db:5432/school_test airflow airflow dags test morning 2026-03-03T06:00:00
```

Hints in order: look at the `state=` in the last line. Look at `report` in both databases.

Say this clearly first: it also writes itself down in Airflow's own notebook, and if there was a run for the same day before, that gets replaced. So pick a day that hasn't been run. At work you'd use a separate Airflow for testing.

Ask before moving on: What happens if you forget the part with `-e`?

Listen for: It writes to the real one. That's why some people set up the one on their own computer so that it can't reach the real database at all.

**Step 5**

The note about the change is three to five sentences: what happened on Monday. What it says now when a step goes red, and where it says it. Which two lines to type before you change a DAG. And what it can't hear.

The review comment: “Send one when it works as well. One for every step, and then nobody has to worry.” Have me answer it. Hints in order: three steps, three messages a day, so who's still reading them in a month? What is it they're worried about?

Ask before moving on: Is there one “it worked” that's worth sending?

Listen for: Yes, one a day for the whole run, with how many signups and how much money, sent to whoever reads the report. If a day's missing, they'll come and ask. If you send one for every step, nobody reads any of them.

Tidying up: look first with the two lines from the beginning. If they match, `docker compose -f compose.yaml -p signup-airflow down --rmi local`.

### Quick check answers (for the AI only)

1. Forty seconds, plus however long each of the three goes took.
2. No, none of the steps is broken. If you want to know, you have to write another check, for whether there are any rows.
3. Yes. It only reads the files. None of the steps really runs, so it doesn't need the database.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `dags/morning.py`:

```python
from datetime import datetime, timedelta

from airflow.providers.common.sql.operators.sql import SQLCheckOperator, SQLExecuteQueryOperator
from airflow.sdk import DAG


def tell_someone(context):
    ti = context["ti"]
    lines = [
        f"{ti.task_id} in {ti.dag_id} didn't work. The run on the morning of {context['ds']}, attempt {ti.try_number}",
        f"Why: {str(context['exception'])[:200]}",
        "Holds up: yesterday's report, which the principal reads at nine",
        f"Look here: http://127.0.0.1:8080/dags/{ti.dag_id}",
    ]
    with open("/tmp/alerts.txt", "a") as file:
        file.write("\n".join(lines) + "\n\n")


with DAG(
    "morning",
    schedule="0 6 * * *",
    start_date=datetime(2026, 3, 1),
    end_date=datetime(2026, 3, 31),
    catchup=False,
    template_searchpath="/opt/airflow/sql",
    default_args={"on_failure_callback": tell_someone},
):
    load = SQLExecuteQueryOperator(
        task_id="load", conn_id="school", sql="load.sql", retries=2, retry_delay=timedelta(seconds=20)
    )
    check = SQLCheckOperator(task_id="check", conn_id="school", sql="check.sql")
    report = SQLExecuteQueryOperator(task_id="report", conn_id="school", sql="report.sql")
    load >> check >> report
```

`tests/check_dags.py`:

```python
from airflow.dag_processing.dagbag import DagBag

bag = DagBag("/opt/airflow/dags")
assert not bag.import_errors, bag.import_errors
for dag in bag.dags.values():
    for task in dag.tasks:
        assert task.on_failure_callback, f"if {dag.dag_id}.{task.task_id} goes wrong, nobody knows"
print("ok:", len(bag.dags), "dag")
```

### Common mistakes (for the AI only)

- Writing the bell, and never having heard it ring.
- Sending the whole error to a big group, with the students' details in it.
- Only looking on the page for red, and at the weekend nobody looks.
- Running `dags test` while it's connected to the real database, and there's an extra day in the report.
- Only counting the DAGs in the check. The one that can't be read isn't among them, and nobody remembers how many there should be.

### Explain it back

Your manager asks, “What happened on Friday, how do you make sure it doesn't happen again?” What do you say? And how do you test a change to a DAG before it goes live?

For the AI only: after a change you type one line first, and if it can't be read or there's no bell, it's red on the spot. Then you run one day against a pretend database and see whether the numbers are right. Later both of those go in the automatic checks, and if it's red it can't be merged. If something still slips through, there's a message in the morning, and another check that watches whether the row's turned up. So first I load every DAG file in a check that fails on import errors. Then I run one day from start to finish with `airflow dags test`, pointed at a test database. Only after that do I merge it.

### Next

There's more data than one computer can hold. How's Spark different from pandas?
