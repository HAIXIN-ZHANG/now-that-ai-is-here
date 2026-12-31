---
name: What is this, and who’s using it? Descriptions and lineage
line: There were seven chargers in the drawer. Nobody dared throw one out.
need: Have done “your first dbt model”, and have seen a .yml file; it helps if you can use grep
time: 50 min
out: Tables with every column described, a picture of who leans on whom, and one deletion you dared to make
where: signup-db
checked: 2026-12-31
---
## Explanation

There’s a drawer at our place for chargers. There are seven in it, and we know what three of them are.

The other four come out every year when we do the big clean, and we all have a look. Whose is this one? says Mum. I think it’s from the old camera, says Dad. Where’s the camera? The camera went years ago.

Shall we throw it out, then? Dad thinks about it. Leave it for now, he says.

### You don’t dare because you don’t know

Tables have columns like that. They’re called `flag`, or `type2`, or `amt`. Whoever made them might still be here, or might be at another company. There are numbers in them, and more every day, and it looks as if somebody’s using them.

Somebody new comes across one, and there are two things they can do. One is to guess. `amt` is probably money, and probably dollars, so they add it up, and the report’s a hundred times too big. The other is to go round it and make a column of their own. Give it a couple of years, and there are seven chargers in the drawer.

So for every column you should be able to answer two things: **what is this, and who’s using it?**

### What is this?

You write it in the `.yml` file, right by the table, so that whoever changes the table sees it:

```yaml
models:
  - name: drawer
    description: One row is one charger in the drawer
    columns:
      - name: plug
        description: What the end looks like. Written down from looking at it
      - name: watts
        description: The most it can give, printed on the plug. Empty if it's worn off
      - name: old_no
        description: Don't know. Dad was asked, and says the shop stuck it on when we bought the camera
```

A description isn’t the name said again in other words. “`watts`, the number of watts” is the same as nothing. Write what nobody could guess: what the unit is, where it comes from, when it’s empty, and what each of the values means.

Which ones first? You don’t have to get through three hundred columns in one go. Start with the ones that somebody’s asked about. They ask once, and you write it down once. After those, the ones to do with money, and the ones that look as if they mean something else.

The last column’s a good example, too. If you don’t know, write that you don’t, and who you asked. It’s better than making up something that sounds right. People will go on believing that for years.

### Get it to the people who are looking

If it’s in the code, the people who write the code can see it. The ones who look things up are mostly connected to the database, and they won’t go through your files. So dbt can write these into the database as well. Type `\d+`, and they’re next to the columns. It can also make a web page that you can click through.

It doesn’t matter that it’s in two places, as long as both come from the same one. If somebody copies it out by hand, it’s wrong by the second month.

### Who’s using it?

For models written with `ref`, dbt knows who leans on whom, and it can draw that from left to right. It’s called **lineage**. Type `dbt ls --select drawer+`, and it lists everything that comes after it.

There are two things it doesn’t tell you, and you have to fill those in yourself.

It goes as far as the table, not the column. It says these three models use this table. Whether they use `old_no`, you have to go into the three files and look.

And it can’t see anything outside dbt. The spreadsheet that the front desk opens every day, the chart on the principal’s phone, they’re both hanging off the end, and the picture shows nothing there at all. You can register things like that, and it’s called an **exposure**: what it is, whose it is, and which tables it leans on. Once it’s registered, you remember to go and ask before you touch anything.

### Throw it out, then

You’ve asked everybody, and nobody’s using it. Still don’t delete it there and then. Tell people first which day it’s going. Change its name, or just take it out of the table that people look at, and wait two weeks. If somebody shouts, put it straight back. If nobody does, delete it.

It sounds like a lot of bother. It’s less than getting it out and looking at it every year.

This year we threw out three. The next day Dad brought one home from work. This looks like it still goes, he said.

## Topic · What is this, and who’s using it? Descriptions and lineage

### Before we start

1. Have you done “your first dbt model”?
2. Of the tables you've used, is there a column you've never known the meaning of, and never asked about?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **There are columns in `hall_signups` nobody can explain, and we'd like to clear them up**
> A new colleague took `amt` for dollars and reported the fees a hundred times too big. Nobody likes to say what `flag` is, either. And there's `old_code`, which we'd like to delete, but we're afraid somebody's using it.
> Done means: every column has a description, and you can see it when you're connected to the database. We can say who's using `flag` and who's using `old_code`. And whatever can be deleted is deleted properly.

The names and the numbers are made up.

### Starting code

Carry on with the project you made in “your first dbt model”, in `signup-db/dbt`. If you haven't done that one, do it first. Today needs its `dbt_project.yml`, its `profiles.yml` and the packages.

Open Postgres, go into that folder in a terminal, and connect again:

```bash
source ../pg.sh
```

If you took the Docker way, set `PGHOST`, `PGPORT`, `PGDATABASE` and `PGUSER` in the terminal as you did in the first topic, and type the password yourself. Wherever it says `psql -f file.sql` later, type `psql < file.sql`.

```bash
uv run dbt debug
```

When you see `All checks passed!`, type `psql -Atc 'SELECT current_database()'`. Go on only if both of them name the same database.

Today's file drops tables before it makes them, so look at what's in `lesson_raw` as well: `psql -c '\dt lesson_raw.*'`. Go on if there's no `hall_signups`. If there is, and you remember making it yourself in this topic, carry on with it. If you don't, stop and choose another name, and change it below too.

See whether the name's taken first: `ls models/hall`. You want `No such file`.

`by_hand/hall.sql`:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.hall_signups CASCADE;
CREATE TABLE lesson_raw.hall_signups (id text PRIMARY KEY, student text, subject text, amt integer, flag text, old_code text);
INSERT INTO lesson_raw.hall_signups VALUES
  ('01', 'Lin', 'English', 48000, 'P', 'E-7'), ('02', 'Nadia', 'Maths', 52000, 'P', NULL),
  ('03', 'Joe', 'Coding', 120000, 'W', NULL), ('04', 'Priya', 'English', 48000, 'C', 'E-9'),
  ('05', 'Theo', 'Maths', 52000, 'W', NULL), ('06', 'Mina', 'English', 48000, 'P', NULL);
```

`models/hall/hall_raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: hall_signups
```

There are three models. `models/hall/hall_clean.sql`:

```sql
SELECT id, student, subject, amt, flag, old_code FROM {{ source('raw', 'hall_signups') }}
```

`models/hall/hall_fees.sql`:

```sql
SELECT subject, sum(amt) / 100 AS fees FROM {{ ref('hall_clean') }} WHERE flag = 'P' GROUP BY subject
```

`models/hall/hall_waiting.sql`:

```sql
SELECT id, student, subject FROM {{ ref('hall_clean') }} WHERE flag = 'W'
```

Type `psql -f by_hand/hall.sql`, then `uv run dbt run --select hall`.

You (the AI) play the person in the enrolments office. Only when I come and ask, tell me how it is: `amt` is in cents. In `flag`, P is paid, W is on the waiting list and C is cancelled. `old_code` is the number from before we moved systems, and there haven't been any new ones since last autumn. The front desk looks at the waiting list every morning. If I don't ask, don't tell me.

### Quick checks

1. (Step 2) Is “the amount” enough of a description for `amt`?
2. (Step 3) One of the models has the table name `hall_clean` written out, without a `ref`. Does `dbt ls --select hall_clean+` list it?
3. (Step 4) `old_code` has been gone for two days, and nobody's shouted. Can you delete the one in the raw table?

### Goals

- Write descriptions of tables and columns that are some use. Where you don't know, say so, and say who you asked.
- Have the descriptions show up in the database as well.
- Find out who comes after a table or a column, including the people outside dbt.

### Leave out

Putting the page of descriptions online, lineage column by column, tools just for data catalogues, and who's allowed to see which table.

### References

<https://docs.getdbt.com/reference/resource-properties/description>
<https://docs.getdbt.com/reference/resource-configs/persist_docs>
<https://docs.getdbt.com/docs/build/exposures>
<https://docs.getdbt.com/reference/commands/cmd-docs>
<https://docs.getdbt.com/reference/node-selection/syntax>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Only look at the data and guess what the six columns are. Sort them into “can tell” and “guessed”. Think of the questions, and go and ask the enrolments office | At least three say “guessed”. After asking, I can explain the unit of `amt` and the three values of `flag` |
| 2 | Write `models/hall/hall.yml`, with a description for all three tables and every column. Turn on `persist_docs`, run it, and look with `\d+` | I can see the descriptions next to the columns. The unit, the three values and when it's empty are all there |
| 3 | Find out who comes after `hall_clean`, and then who uses `flag` and who uses `old_code`. Register the front desk's list | Two models use `flag`, and none use `old_code`. `dbt ls` has `front_desk_waiting_list` in it now |
| 4 | Make the web page and find the picture. Take `old_code` out of `hall_clean` and run it, and don't touch the raw one yet | Not one number has changed in the two after it. I've written down when it'll really be deleted, and who's been told |
| 5 | Write the note about the change and answer a review comment | A new colleague can follow it and work out that English took in 960 dollars |

### Tutor notes and answer key (for the AI only)

**Step 1**

Don't give the answers. Have me say which columns I can tell from the name, which I'm guessing, and what I'm going by. Hints in order: 48000 for English, does that look like dollars? How many kinds of `flag` are there, and how many of each? `SELECT flag, count(*)`.

Practise the asking, too. Not “what's `flag`?” but “these two with a W, Joe and Theo, what's happening with them?” People give a better answer when there's a name in front of them.

Ask before moving on: The office says, “It's probably cents.” Can that go in the description?

Listen for: Check one first. Look at Lin's receipt and see whether it's 480 dollars. If that agrees, write it down.

**Step 2**

Give the request only: for a table, start with what one row is. For `flag`, write all three. For `old_code`, write since when there haven't been any new ones.

To write them into the database, add the few lines from “What it looks like when it's done” at the end of `dbt_project.yml`. They're only for the `hall` folder.

To look: `psql -c '\d+ lesson_dbt.hall_clean'`. The last column on the right is `Description`. Hints in order: if the indenting's off, the description never gets to its column. `fees` in `hall_fees` has been divided by a hundred already, so it's in dollars. The two tables are different, and both need to say so.

Ask before moving on: “`subject`, the subject.” Do you need to write that one?

Listen for: You can leave it out, or write something useful: are there only these three, and who adds a new one?

**Step 3**

`uv run dbt ls --select hall_clean+ --resource-type model` gives three, counting itself.

To look for the columns: `grep -rnw flag models/hall`, then `grep -rnw old_code models/hall`. It finds the descriptions too, and the ones to look at are the `.sql` files.

Register the front desk: the `exposures` go in `hall.yml`. The type is `dashboard`, it leans on `hall_waiting`, and the owner is “Front desk”. Don't write a real person's phone number or email.

Look again: `uv run dbt ls --select hall_clean+`, and there's an `exposure:signup.front_desk_waiting_list`.

Ask before moving on: Somebody connects to the database themselves and runs a query by hand once a month, and it uses `old_code`. Would you find that here?

Listen for: No. So you have to ask in the group chat as well, and wait a few days. You can't go by the picture alone.

**Step 4**

The web page: `uv run dbt docs generate --static`, then open `target/static_index.html` in a browser, find `hall_clean`, and click `View Lineage Graph` in the bottom right corner. You don't have to start a server.

Taking it out: remove `old_code` from `hall_clean.sql`, and its description from `hall.yml` as well. If you forget that one, dbt prints a line with `WARNING` and says there's a column that doesn't match. Write down the numbers in the two tables before the run, and look again after it. English 960, Maths 520, and two people waiting. Hints in order: taking it out of the tidied table, or deleting it from the raw one, which of those can you put back? If somebody shouts, how many lines do you have to change?

Ask before moving on: The `old_code` in the raw table, can we delete that?

Listen for: It isn't ours. It belongs to the enrolments office. Tell them nobody's using it any more, and whether to delete it is up to them.

**Step 5**

The note about the change is three to five sentences: who was asked about each column. Which day `old_code` was taken out of which table, and how to put it back if it's needed. That the front desk's list is registered now. And what hasn't been asked yet.

The review comment: “If the columns had good names you wouldn't need this. Call `amt` `amount_cents`, and what's the description for?” Have me answer it. Hints in order: if you change the name, how many places have to change with it? Is there room in a name for “C is cancelled”?

Ask before moving on: Which half of that is right?

Listen for: Putting the unit in the name is a good idea, and it works better than a description, because you can't help seeing it when you write the SQL. Only one place uses it at the moment, so it could be changed today. What the three values mean still has to go in a description.

### Quick check answers (for the AI only)

1. No. It has to say that it's cents, not dollars.
2. No. dbt goes by `ref` to know who leans on whom. You have to search the files for the table's name as well.
3. Wait a bit longer. Some reports only get opened once a month. Leave it until the day you said.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. At the end of `dbt_project.yml`, add:

```yaml
models:
  signup:
    hall:
      +persist_docs:
        relation: true
        columns: true
```

`models/hall/hall.yml`, with `old_code` as it is before step 4:

```yaml
models:
  - name: hall_clean
    description: One row is one signup. Paid, waiting and cancelled are all in here
    columns:
      - name: id
        description: Signup number, given out by the enrolment system. Never used twice
      - name: student
        description: The student's name. Two people can have the same one, so don't use it as a number
      - name: subject
        description: Subject. At the moment there are three, English, Maths and Coding
      - name: amt
        description: What's owed, in cents, so 48000 is 480 dollars. Cancelled ones have an amount too, so look at flag before adding up
      - name: flag
        description: P is paid, W is waiting, C is cancelled. The enrolments office says these are the only three
      - name: old_code
        description: The number from before we moved systems. Empty since last autumn. Nobody found who uses it
  - name: hall_fees
    description: One row is one subject. Only counts what's been paid
    columns:
      - name: subject
        description: Subject
      - name: fees
        description: Fees in dollars, already changed over from cents
  - name: hall_waiting
    description: One row is one person on the waiting list. The front desk looks at it every morning
    columns:
      - name: id
        description: Signup number
      - name: student
        description: The student's name
      - name: subject
        description: Which subject they're waiting for

exposures:
  - name: front_desk_waiting_list
    type: dashboard
    description: The waiting list the front desk rings people from every morning. Tell them before you rename a column or change who counts as waiting
    depends_on:
      - ref('hall_waiting')
    owner:
      name: Front desk
```

### Common mistakes (for the AI only)

- Writing out the column's name in full, and calling that a description.
- Writing a guess as if it were something you'd asked about.
- Keeping the descriptions in some other document, where nobody thinks of them when they change the table.
- Seeing nothing after it in the picture, deciding nobody uses it, and deleting it there and then.
- Naming one person as the owner. They leave, and nobody knows who to ask. Write a team, or a job.

### Explain it back

A new colleague asks, “How much did English really take in? I add it up and get a hundred and forty-four thousand.” What do you say? And before you remove a column, how do you find out who uses it?

For the AI only: `amt` is in cents, so you have to divide by a hundred. And one of them's cancelled and shouldn't be counted. Two have paid, so it's 960 dollars. The unit and the three values are written next to the columns now, so have a look there next time. To remove a column, I check which models depend on the table, then search their code for the column. That doesn't show people outside dbt, so I also ask, announce a date, and remove it from our clean table first, because that's easy to undo.

### Next

Now that you know who's using it, agree on it with them: which columns, of what type, and speak up before you change one. That's a contract.
