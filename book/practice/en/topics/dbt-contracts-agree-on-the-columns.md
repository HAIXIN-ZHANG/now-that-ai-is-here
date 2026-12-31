---
name: The columns we agreed on: a data contract
line: Mum got Nan a better box. Nan didn’t say a word for three days.
need: Have done “your first dbt model” and “Look it over before you take it”; it helps to have done “What is this, and who’s using it?”
time: 60 min
out: A table with a contract on it, and a column renamed without anybody noticing
where: signup-db
checked: 2026-12-31
---
## Explanation

Nan keeps her sewing things in a biscuit tin. It’s blue and it’s round.

One year Mum was tidying up and got her a new one. It was clear plastic, and square, with compartments, and labels on them: black cotton, white cotton, buttons. Everybody who saw it said how good it was.

Three days later Mum noticed that Nan’s cuff was done up with a safety pin. Nan doesn’t see very well. She finds things by feel, and what she feels for is round. She’d been feeling for it for three days, and hadn’t mentioned it.

### You tidied it, and somebody leans on it

A table you hand over is just like that tin.

Somebody thinks `pick_up` isn’t a good name and changes it to `pick_up_date`, which is clearer. They’ve changed everything on their own side to match, dbt runs from one end to the other, and it’s all green. But what comes for that table every morning is a little program in the van that delivers the bread. It isn’t in dbt, and all it knows is `pick_up`. The next morning the van’s parked outside the bakery and doesn’t know where to go.

dbt can only look after what’s under its own roof. Who comes from outside, and which columns they take, somebody has to agree on and write down, and then something has to keep an eye on it. That’s called a **data contract**.

### What goes in the contract

Three things: which columns there are, what type each of them is, and who’s using them. The first two go in the `.yml`, with one more line, `enforced: true`:

```yaml
models:
  - name: bread_orders
    config:
      contract:
        enforced: true
    columns:
      - name: shop
        data_type: text
      - name: pick_up
        data_type: date
      - name: loaves
        data_type: integer
```

With that line in, every time before it builds the table, dbt holds the query you’ve written up against the contract. The names, the types and how many there are all have to match before it does anything. If you write any, you have to write them all. You can’t leave one out.

Somebody wanted the dates to look nicer, and turned `pick_up` into text like “8 March”. It stopped right here:

```text
| column_name | definition_type | contract_type | mismatch_reason    |
| ----------- | --------------- | ------------- | ------------------ |
| pick_up     | TEXT            | DATE          | data type mismatch |
```

Of the two in the middle, the one on the left is what you’re making now, and the one on the right is what was agreed.

It matters that it stops before the table’s built. Yesterday’s hasn’t been touched, and it’s still there. The van gets the old one, and somebody has to hurry up and mend it, but it won’t get one it can’t read.

The third thing, who’s using it, the contract doesn’t look after. You write that in an exposure, in the same file, so that anybody who’s changing it looks up and sees both.

### It doesn’t look inside

Suppose the round blue tin were still there, and you opened it, and it was full of biscuits. Nan still couldn’t sew a button on.

A contract looks at the tin, and not at what’s in it. If every shop has ordered minus five loaves, it nods that through as well, because minus five is an integer. Whether what’s inside is right is a job for tests: not empty, not twice, not less than zero. **The contract looks after the shape, before the table’s built. Tests look after the numbers, once it’s there.** Neither can stand in for the other.

There are people who only have a contract and no tests. The shape of the table hasn’t changed for a year, and the numbers have been wrong for six months. And there are people the other way round, with forty tests, and not one that looks at the names.

### What if it has to change?

Agreeing on it doesn’t mean it can never change. It means that when it does, you speak up first.

With Nan, the right way would have been to put the new box next to the old tin, with cotton in both. Tell her, this is the new one, have a feel, it’s square. Next month I’ll take the old one away.

It’s the same with a table, and there are three steps:

1. Add a column with the new name and leave the old one, with the same numbers in both. Add it to the contract, too.
2. Tell whoever’s using it to move over to the new one, and name a day.
3. When the day comes, ask. If nobody’s taking the old one any more, only then take it out, and cross it off the contract.

In between there are two columns with the same numbers in them, and it looks untidy. That’s for the other people to move house in.

Adding a column doesn’t usually get in anybody’s way. Changing a name, changing a type or taking a column out all mean taking something out of somebody’s hand, and those need the three steps.

### Which tables need one?

Not every one. The layers you tidy at home, one after the other, change every day, and with a contract on those you’re only making trouble for yourself. The ones that need it are the few you hand over, that a report or another team or another program comes to collect.

Before you write it, go and find whoever collects it and ask which columns they use. You often find out they only use two. Then the other six never needed handing over in the first place.

Later we bought Nan another tin of biscuits, blue and round. She opened it and had a look. Where’s my cotton? she said.

## Topic · The columns we agreed on: a data contract

### Before we start

1. Can you name two of the four tests from “Look it over before you take it”?
2. Of the things you make, is there one that other people come and collect every day? Which parts of it do they take?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **On Wednesday morning, the screens by the classroom doors were all blank**
> The day before, somebody had changed `starts_at` to `start_time`, because it's clearer. dbt was all green, and it went in. We didn't write the screens, and they've always read `starts_at`. Parents were in the corridor looking for the right room for twenty minutes.
> Done means: from now on, if somebody changes a name or a type or drops a column, it stops that same night, and the screens still have something to show. The name should still change to `start_time`, and on the day it does, nobody's to notice.

It's all made up.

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

Today's file drops tables before it makes them, so look at what's in `lesson_raw` as well: `psql -c '\dt lesson_raw.*'`. Go on if there's no `door_classes` or `door_kids`. If there is, and you remember making it yourself in this topic, carry on with it. If you don't, stop and choose another name, and change it below too.

This has a place of its own. See whether any names are taken first: `ls models/door by_hand`.

`by_hand/door.sql`:

```sql
CREATE SCHEMA IF NOT EXISTS lesson_raw;
DROP TABLE IF EXISTS lesson_raw.door_classes, lesson_raw.door_kids CASCADE;
CREATE TABLE lesson_raw.door_classes (id text, subject text, room text, starts_at time);
CREATE TABLE lesson_raw.door_kids (class_id text, student text);
INSERT INTO lesson_raw.door_classes VALUES ('D1', 'Maths', '201', '09:00'), ('D2', 'English', '202', '09:30'), ('D3', 'Art', '105', '10:00');
INSERT INTO lesson_raw.door_kids VALUES ('D1', 'Lin'), ('D1', 'Nadia'), ('D2', 'Joe'), ('D3', 'Priya'), ('D3', 'Theo'), ('D3', 'Mina');
```

`by_hand/screen.sql`. This is the query the screens run. Somebody else wrote it, and **I'm not allowed to change it for them**:

```sql
SELECT room, subject, starts_at, kids FROM lesson_dbt.door_board ORDER BY room;
```

`models/door/door_raw.yml`:

```yaml
sources:
  - name: raw
    schema: lesson_raw
    tables:
      - name: door_classes
      - name: door_kids
```

`models/door/door_board.sql`, the one that gets handed over:

```sql
{{ config(materialized='table') }}
SELECT c.id, c.room, c.subject, c.starts_at, count(k.student) AS kids
FROM {{ source('raw', 'door_classes') }} c
LEFT JOIN {{ source('raw', 'door_kids') }} k ON k.class_id = c.id
GROUP BY c.id, c.room, c.subject, c.starts_at
```

Type `psql -f by_hand/door.sql`, then `uv run dbt build --select door`, then `psql -f by_hand/screen.sql`, and you see three rows.

### Quick checks

1. (Step 1) Somebody's added a column and hasn't touched any of the ones that were there. Do the screens break?
2. (Step 4) The room's empty. Does the contract go red?
3. (Step 5) The new column and the old one are both there, and you've named a day. When the day comes, is taking out the old one the first thing you do?

### Goals

- Put a contract on a table you hand over: which columns, what types, and who's using it.
- Read the small table you get when a contract goes red, and say whether it's a name, a type or a missing column.
- Say what a contract looks after and what tests do. And change a name in three steps, without the people using it noticing.

### Leave out

Versions of models in dbt, constraints that let the database do the stopping, how several teams meet and decide, and other tools for contracts.

### References

<https://docs.getdbt.com/docs/mesh/govern/model-contracts>
<https://docs.getdbt.com/reference/resource-configs/contract>
<https://docs.getdbt.com/docs/build/exposures>
<https://www.postgresql.org/docs/current/functions-aggregate.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Do what the colleague did on Tuesday: change `starts_at` to `start_time`, run dbt, then run the screens' query. Change it back when I've seen it | dbt's green, and the screens' query says there's no column `starts_at` |
| 2 | Write `door.yml`: a contract with five columns, and who's using it. It'll be red the first time. Read it, and change the model | It's red at `kids`, LONGINTEGER against INTEGER. After the change it's green |
| 3 | Break it three times: change a name, turn `kids` into “2 kids”, and take out `room`. Run the screens' query each time | It's red all three times, and I can explain the `mismatch_reason`. All three times there are still three rows on the screens |
| 4 | Make the room for Art empty and run it. Then add a test and run it again | The contract's green, and the test has 1 red row. I can say when each of the two does its looking |
| 5 | Change the name properly: both columns, the screens move over, the old one comes out. Write the note about the change and answer a review comment | After each small step the screens have three rows. At the end there's only `start_time` |

### Tutor notes and answer key (for the AI only)

**Step 1**

Change it to `c.starts_at AS start_time`. The `GROUP BY` can stay as it is. Hints in order: go through what dbt printed. Is there one word about the screens? What if the screens were a model in dbt as well?

When it's changed back, run dbt again, see that the screens are working, and only then go on.

Ask before moving on: What did the colleague do wrong?

Listen for: It isn't a bad name, and they did run it, and it was green. There wasn't one place that told them somebody outside was reading that column. What was missing was that one sentence, not more care.

**Step 2**

Give the request only: `id`, `room` and `subject` are `text`, `starts_at` is `time` and `kids` is `integer`. Then an exposure called `door_screen`, of type `application`, and the owner is “Stan, who looks after the building”. Hints in order: what `count()` gives you is the next size up of whole number. Postgres calls it `bigint`, and dbt prints LONGINTEGER. You could change the contract or you could change the query, so which one do the screens want? Put `::integer` after it. The `NO-OP=1` that turns up once it's green is the exposure. It's only there to be remembered, and there's nothing to build.

Ask before moving on: Why not put `bigint`, as it is now, and save yourself the change?

Listen for: You could, as long as both sides agree. A few kids don't need a number that big, and the instructions for the screens say `integer`, so go by what was agreed. What matters is that this is the one that's written down, and both sides go by it.

**Step 3**

Break one thing at a time, look, and change it back. For the type, write `count(k.student) || ' kids'`. When you take out `room`, it can stay in the `GROUP BY`. Hints in order: why does changing a name print two rows? Why do the screens still have something on them?

For the name: `start_time` is `missing in contract`, and `starts_at` is `missing in definition`. One too many and one too few, and together that's a change of name.

Ask before moving on: There's still something on the screens. Does that mean it's all right?

Listen for: It's all right for one night. That's yesterday's, and whoever joined today isn't in it. So when it goes red, somebody has to look.

**Step 4**

`psql -c "UPDATE lesson_raw.door_classes SET room = NULL WHERE id = 'D3'"`. Run it. It's green, and there's a row on the screens with no room.

Then add `data_tests:` and `- not_null` under `room`, run it, and 1 row is red. Hints in order: if you look at the screens now, is the room empty, or is it the old one? Then who does the test get there in time to stop?

It's empty. A test only looks once the table's built. The bad one's out there already, and what it can stop is the models after it. A contract looks before anything's built, and the bad one never gets made.

When you've seen it, run `by_hand/door.sql` again, and then dbt, to put things back.

Ask before moving on: If you could only keep one of them, which?

Listen for: Keep both. If the shape changes, whoever's using it breaks straight away. If the numbers are wrong, they don't know. The second kind's harder to find, and the first is more urgent.

**Step 5**

Three small steps. After each one, run dbt and then the screens' query.

One: add `c.starts_at AS start_time` to the model, and the column to the contract. Put a description on the old one: “Old name. Goes on 31 March 2026, please use start_time”.

Two: pretend Stan's changed it over. Make `by_hand/screen_new.sql`, which reads `start_time`. Now both queries work, the old one and the new one.

Three: when the day comes, first ask Stan whether they've moved over. Then take `starts_at` out of the model and the contract together, and put the new name in the exposure's description. The old query's broken now, and the new one has three rows.

The note about the change is three to five sentences: what happened on Wednesday. Which table has a contract now, and who's using it. Which day `starts_at` goes. And who to go to when it's red.

The review comment: “The contract's in the file right next to it. Whoever changes the name changes the contract while they're there, and it's green. So what good is it?” Have me answer it. Hints in order: in the change on that Tuesday, could you see the screens anywhere? And now? What does the person reviewing it see that they didn't before?

Ask before moving on: Are they right?

Listen for: Yes, it won't stop somebody who's set on changing it. What it does is take a thing nobody knew about, and turn it into something written down in the change, that somebody has to say yes to. The contract's been touched, and Stan's name is right beside it. Then agree on one more thing: if you touch the contract, whoever's using it has to answer first.

### Quick check answers (for the AI only)

1. Not usually. They only take the columns they want, and those are all still there.
2. No. An empty one is still `text`, and the shape hasn't changed. That takes a test.
3. Ask first. Only when nobody's taking the old one any more, take it out, and cross it off the contract.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `models/door/door.yml` at the end of step 4:

```yaml
models:
  - name: door_board
    description: One row is one of today's classes. It goes to the screens by the classroom doors
    config:
      contract:
        enforced: true
    columns:
      - name: id
        data_type: text
      - name: room
        data_type: text
        data_tests:
          - not_null
      - name: subject
        data_type: text
      - name: starts_at
        data_type: time
      - name: kids
        data_type: integer
exposures:
  - name: door_screen
    type: application
    description: The screens by the classroom doors. They read room, subject, starts_at and kids
    owner:
      name: Stan, who looks after the building
    depends_on:
      - ref('door_board')
```

For the few weeks with both columns, `models/door/door_board.sql`:

```sql
{{ config(materialized='table') }}
SELECT c.id, c.room, c.subject, c.starts_at, c.starts_at AS start_time, count(k.student)::integer AS kids
FROM {{ source('raw', 'door_classes') }} c
LEFT JOIN {{ source('raw', 'door_kids') }} k ON k.class_id = c.id
GROUP BY c.id, c.room, c.subject, c.starts_at
```

And in the contract, by `starts_at`:

```yaml
      - name: starts_at
        data_type: time
        description: Old name. Goes on 31 March 2026, please use start_time
      - name: start_time
        data_type: time
```

### Common mistakes (for the AI only)

- Writing the columns and the types, forgetting `enforced: true`, and nothing gets stopped.
- Thinking the numbers are right because there's a contract.
- Seeing red, changing the contract to how it is now, getting green, and not telling whoever's using it.
- Putting one on every table in the house. Every change has to be made twice, and in the end everybody deletes them all.
- Adding the new one and not saying when the old one goes. Three years later both are still there.

### Explain it back

A colleague asks, “We've already got tests. Why do we need a contract too?” What do you say? And how would you rename a column that another team reads?

For the AI only: tests look at the numbers inside, whether they're empty, whether they're there twice, once the table's built. A contract looks at the shape, how many columns, what they're called and what type they are, before it's built. When the screens went blank, not one number was wrong. A name had gone. With a contract, that table would've stopped before it was built, and the old one would still be out there. To rename a column, I add the new one next to the old one and keep both for a while. I tell the team that reads it, agree on a date, and remove the old column only after they have switched. The contract lists both columns, so nobody can drop the old one by accident.

### Next

All of it together: change how one number's worked out, so that what should change does, and what shouldn't doesn't move by a cent.
