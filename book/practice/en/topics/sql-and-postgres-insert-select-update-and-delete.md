---
name: Insert, select, update and delete
line: You meant to change one row. It said UPDATE 6.
need: Run a .sql file with psql, and know what tables, rows and columns are
time: 40 min
out: The four statements you’ll use most, and a habit of looking before you change anything
where: signup-db
checked: 2026-12-30
---
## Explanation

There’s a list on the fridge in the share house. It says what’s in there, whose it is and when it goes off. Nadia has finished one of her yoghurts and wants to cross out the line. She’s a bit heavy-handed with the marker. It goes in at the top line and comes out at the bottom.

That night three people stand in front of the fridge with a sheet of paper that’s all crossings-out. Nobody’s game to drink the milk.

Databases have a marker like that. It’s quicker than Nadia’s, and when it’s finished all you get is a number.

### Four jobs, four words

However big the system, there are only four things you do to a table. You add some rows, look at some, change some or take some away. First, the list on the fridge.

```sql
CREATE TABLE fridge (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item text NOT NULL,
  owner text NOT NULL,
  boxes integer NOT NULL,
  best_before date NOT NULL
);

INSERT INTO fridge (item, owner, boxes, best_before) VALUES
  ('yoghurt', 'Nadia', 2, '2027-01-09'),
  ('milk', 'Ravi', 1, '2027-01-05'),
  ('tofu', 'Nadia', 3, '2027-01-04');
```

After `INSERT INTO` comes the table, then the columns you’re filling in. After `VALUES`, each pair of brackets is a row. You’re allowed to leave out the column names, but then you have to fill in every box in the order the table was made. The day someone adds a column in the middle, every place that skipped them goes out of step at once. Write them in.

### Looking: say what you want

```sql
SELECT item, boxes FROM fridge WHERE owner = 'Nadia';
```

It’s nearly a sentence. From `fridge`, take the rows that belong to Nadia and show me two columns, `item` and `boxes`. You get the yoghurt and the tofu.

`WHERE` is the condition. It asks every row the same question and keeps the ones that say yes. There’s only one equals sign. SQL doesn’t have `==`.

`SELECT *` means every column. It’s fine for a quick look. Don’t put it in a program. Somebody adds a column of mobile numbers one day and out they come with the rest.

You can look as many times as you like without breaking anything. We’ll be making use of that.

### Changing: forget the condition and it won’t ask

Nadia eats a yoghurt.

```sql
UPDATE fridge SET boxes = boxes - 1 WHERE item = 'yoghurt' AND owner = 'Nadia';
```

What it should become goes after `SET`. `boxes - 1` uses whatever the row holds right now. You don’t have to look it up, take one off and write it back.

When it’s done it says `UPDATE 1`. The number is how many rows changed, and it’s the most useful thing on your screen.

Forget the `WHERE` and it does as it’s told just the same. It says `UPDATE 3`, and the milk and tofu are down one too. It hasn’t made a mistake. What you said was take one off everything in the fridge. `DELETE FROM fridge;` is the same. Nothing after it means all of it.

There’s a quieter kind. The condition’s wrong, no row matches and it says `UPDATE 0`. No red text. The program carries on. There are still two yoghurts.

### Have a look before you touch it

It’s a simple habit. Write it as a `SELECT` first and see which rows you get. Then swap the beginning and don’t touch a letter of the condition.

```sql
SELECT id, item, owner FROM fridge WHERE owner = 'Nadia' AND best_before < '2027-01-05';
```

Only the tofu. That’s the one, then.

```sql
DELETE FROM fridge WHERE owner = 'Nadia' AND best_before < '2027-01-05'
RETURNING id, item;
```

`RETURNING` has it read out the rows it removed. It works after adding, changing and deleting. When you’ve added a row, `RETURNING id` gives you the number it was just handed. No need to go and look for the biggest number, by which time somebody may have added another.

If you know the number, use it. `WHERE id = 3`. The number is there to pick out this row and the name isn’t. Sooner or later there’ll be two people’s tofu in the fridge. There’ll be two people called Lin on the list.

### You got it wrong. Can you undo it?

Not if you typed it straight in. It counted the moment you pressed Enter. To leave yourself a way back, type `BEGIN;` first. Make the change and look. If it’s right, `COMMIT;`. If it isn’t, `ROLLBACK;`, and it never happened.

There’s more to it than changing your mind, and it gets a topic of its own. For now, remember what it looks like. On a real database, on a day when your fingers are ahead of you, it’s worth a good dinner. Just don’t type `BEGIN` and then go and eat it. You’re still holding those rows, and anyone else who wants to change them has to wait till you’re back.

### What it says when it’s done

| It says | It means |
|---|---|
| `INSERT 0 3` | Three rows added. The 0 in front is left over from the old days. Ignore it |
| `UPDATE 0`, `DELETE 0` | No error, and no rows touched either. Go and look at the condition |
| A bigger number than you expected | The condition’s too loose, or you forgot it |
| `column "Nadia" does not exist` | You put text in double quotes. Text takes single ones |

You can get at that number from code too. If somebody cancels a booking and it comes back 0, there was no such booking. Tell them you couldn’t find it. Don’t tell them it’s been cancelled.

## Topic · Insert, select, update and delete

### Before we start

1. Have you ever used “replace all” and changed a few more than you meant to?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

The topics in this list use the same two tables. If the folder has no `seed.sql` yet, make one and save this in it. If it has one, compare them and switch to this version if they differ.

```sql
DROP TABLE IF EXISTS signups, courses;

CREATE TABLE courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  day text NOT NULL,
  seats integer NOT NULL CHECK (seats > 0),
  price numeric(8, 2) NOT NULL
);

CREATE TABLE signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES courses (id),
  student text NOT NULL,
  people integer NOT NULL DEFAULT 1 CHECK (people > 0),
  phone text
);

INSERT INTO courses (name, day, seats, price) VALUES
  ('English', 'sat', 6, 80),
  ('Maths', 'sun', 4, 90),
  ('Coding', 'sat', 5, 120),
  ('Physics', 'sun', 6, 90);

INSERT INTO signups (course_id, student, people, phone) VALUES
  (1, 'Lin', 1, '0400 000 001'),
  (1, 'Joe', 2, NULL),
  (2, 'Priya', 2, '0400 000 003'),
  (2, 'Lin', 2, '0400 000 001'),
  (3, 'May', 3, NULL),
  (3, 'Omar', 1, '0400 000 006');
```

Run `psql -f seed.sql`. It throws away the old `signups` and `courses` first and builds them fresh, so whenever you've made a mess, run it again. If you keep anything of your own under those two names, stop and say so before you run it.

`UNIQUE`, `CHECK` and `REFERENCES` are rules on the table. They have their own topic, so never mind them today.

### Quick checks

1. (Step 1) One `INSERT` adds three rows and ends with `RETURNING id`. How many numbers come back?
2. (Step 3) How many rows does `UPDATE signups SET people = 1;` change?
3. (Step 3) The number of people is already 1 and you set it to 1. Is the answer `UPDATE 0` or `UPDATE 1`?
4. (Step 4) A family of three all left the same phone number. You use it to delete one person's signup. How many go?

### Goals

- Write one statement each to add, look, change and delete, and read the number that comes back.
- Look with the same condition before changing or deleting.
- Say why a row should be picked out by its number.

### Leave out

Complicated filtering and sorting, joining two tables, running SQL from a program, and whether to really delete or only mark as deleted.

### References

<https://www.postgresql.org/docs/current/dml-insert.html>
<https://www.postgresql.org/docs/current/dml-update.html>
<https://www.postgresql.org/docs/current/dml-delete.html>
<https://www.postgresql.org/docs/current/dml-returning.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `add.sql`. Sign Hannah up for Physics, 2 people, no phone, and have it read out the new number | The number is 7 and the last line is `INSERT 0 1`. I can say why I didn't look up the biggest number |
| 2 | Make `look.sql` with two statements. One shows Saturday's courses, name and price only. The other shows every signup for 2 people | The first gives English 80.00 and Coding 120.00. The second gives four rows, Joe, Priya, Lin and Hannah |
| 3 | Make `change.sql`. Joe's 2 people become 1. Look first, then change. After that, try one with no condition between `BEGIN` and `ROLLBACK`, as in the tutor notes | The proper change says `UPDATE 1`. The one with no condition says `UPDATE 7`, and after rolling back the numbers of people are untouched by it |
| 4 | Lin rings to cancel Maths and keep English. Find the right one, delete it and run the same statement again | The first time it says `DELETE 1` and reads out number 4. The second time it says `DELETE 0`. English is still there |

### Tutor notes and answer key (for the AI only)

**Step 1**

The table comes first, then the columns, then the values, one pair of brackets to a row. Columns I don't mention get the next number, or stay empty like the phone. `RETURNING id` hands back the number just issued. If I've never written one, show another example: `INSERT INTO books (title, pages) VALUES ('A Hundred Soups', 210) RETURNING id;`. Hints in order: what number is Physics? Look in `courses`. Text needs single quotes and numbers don't. `RETURNING` goes last, before the semicolon. Run it twice and there'll be an 8. Run `seed.sql` to start fresh.

Ask before moving on: What's wrong with getting the number from `SELECT max(id)`?

Listen for: If someone else adds a row between your two statements, you get theirs.

**Step 2**

Give the request and not the syntax. There's one equals sign. Columns go after `SELECT`, the condition after `WHERE` and the table between them. Hints in order: the day is stored as `'sat'` or `'sun'`. The second one uses `signups`. Try `SELECT * FROM signups;` to see it all, then add the condition. Without a sort the rows may come in another order, which is fine if the people are right. If I skipped step 1, there's no Hannah.

Ask before moving on: Why avoid `SELECT *` in a program?

Listen for: Columns added later come out too, maybe phone numbers that shouldn't, and it carries more than you need.

**Step 3**

Write `SELECT id, student, people FROM signups WHERE …` and look. Keep the condition and swap the beginning for `UPDATE`. Joe's row is number 2, so use `id = 2`. Then have me put this in a file called `undo.sql` and guess the number after `UPDATE` before I run it.

```sql
BEGIN;
UPDATE signups SET people = 1;
SELECT id, people FROM signups ORDER BY id;
ROLLBACK;
SELECT id, people FROM signups ORDER BY id;
```

After `BEGIN`, changes only count at `COMMIT`. `ROLLBACK` means they never happened. The first look shows all 1s. In the second everything is back, and Joe is 1 because of the earlier, proper change. Hints in order: no `WHERE` means every row. How many signups are there now? Compare the two small tables side by side.

Ask before moving on: `UPDATE 0` isn't an error. Does your program need to do anything about it?

Listen for: Yes. No row matched, most likely because the number's wrong, so tell the person there's no such booking.

**Step 4**

Give the request and not the syntax. Have me say which condition I plan to use before I run anything. Lin has two rows, so going by name would delete English too. Look with `WHERE student = 'Lin'`, check the course number, then delete by that row's own number. Hints in order: Maths is course 2. Which of the two rows is Maths? `DELETE FROM signups WHERE id = 4 RETURNING id, student;`.

Ask before moving on: Does running the same delete twice do any harm?

Listen for: No. The second time the row's gone and it deletes 0. That's another good thing about using the number. It can't catch somebody who signed up later.

### Quick check answers (for the AI only)

1. Three, one for each row it adds.
2. All of them.
3. `UPDATE 1`. It counts the rows that matched the condition, whether or not the value changed.
4. All three. The phone number can't tell them apart. Look first, then use that one's number.

### Common mistakes (for the AI only)

- Writing `UPDATE … SET …`, meaning to add the condition in a moment, and pressing Enter. Write the `WHERE` first, or start with a `SELECT`.
- Text in double quotes, which gives `column "Lin" does not exist`.
- Writing `people = '2 people'`, which gives `invalid input syntax for type integer`.
- Closing the window after `BEGIN` without finishing. Nothing that wasn't committed counts, so it's undone.

### Explain it back

You have to change one row by hand in a real database. How do you do it and still sleep that night? How do you avoid updating the wrong rows?

For the AI only: Run a `SELECT` with the same condition and see that it's only that row. Use the ID if you know it. Make the change inside `BEGIN`, check the row count, then `COMMIT` if it's right and `ROLLBACK` if it isn't.

### Next

Filtering, sorting and the NULL trap
