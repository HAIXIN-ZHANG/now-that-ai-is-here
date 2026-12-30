---
name: Primary keys, foreign keys and unique constraints
line: Someone has signed up for course 9. There are only four.
need: Create tables, and write JOIN and GROUP BY
time: 45 min
out: Two tables that check things for themselves and won’t let rubbish in
where: signup-db
checked: 2026-12-30
---
## Explanation

Two people are standing in front of locker 17 in the changing room at the pool. They’ve each got a key to locker 17.

The front desk swears she checked when she signed it out, and 17 was free. She did check. So did her colleague at the next window. There were two seconds in it.

You can write the rule in the staff handbook and hope everyone remembers it every time. Or you can build it into the lock, and then nobody can cut a second key. A constraint in a database is the second kind.

### Which one is this? The primary key

```sql
CREATE TABLE lockers (
  no integer PRIMARY KEY,
  floor integer NOT NULL
);

CREATE TABLE rentals (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  locker_no integer NOT NULL REFERENCES lockers (no),
  day date NOT NULL,
  swimmer text NOT NULL,
  UNIQUE (locker_no, day)
);

INSERT INTO lockers VALUES (17, 1), (18, 1), (201, 2);
INSERT INTO rentals (locker_no, day, swimmer) VALUES (17, '2027-01-09', 'Ruby');
```

The primary key is how a table tells its rows apart. It can’t repeat and it can’t be empty, and a table only has one.

A locker already has a number on its door, so that does nicely. A rental has no number of its own, so let the database give it one. A person’s name won’t do, because plenty of people share one. A phone number’s risky too. People change them, and then every row that has the old one written down no longer knows who they are. For a primary key, pick something that’ll never change.

### It has to point at something: the foreign key

`REFERENCES lockers (no)` is a foreign key. The number in this box has to be a real one in `lockers`. Sign out locker 99 and it says `violates foreign key constraint`, and goes on to say that 99 isn’t in that table.

It guards both ends. You can’t add a row that points at something that isn’t there. You also can’t delete something while a row still points at it. If you want to rip out locker 17, you have to deal with its rentals first. Otherwise Ruby’s record is pointing at a wall.

You can say what should happen on deletion when you make the table. It goes after the foreign key.

| What you write | The locker goes. What about its rentals? | Good for |
|---|---|---|
| Nothing | You can’t remove the locker | Most of the time |
| `ON DELETE CASCADE` | They’re deleted too | Things that mean nothing without it, like the likes on a post |
| `ON DELETE SET NULL` | They stay, with no locker number | Only if that column can be empty |

`CASCADE` is the most convenient, so it’s the one to go slowest with. Delete one course, and a few hundred signups and payments go along with it without a word.

### Only one with this combination: the unique constraint

Ruby has 17 today. Someone else can have it tomorrow, and someone else can have 18 today. What’s not allowed is the same locker on the same day, twice. So the unique constraint goes on the two columns together. `UNIQUE (locker_no, day)`.

If the next window tries to sign out 17 for that day again, the database answers `duplicate key value violates unique constraint`. If both windows press the button together, only one of them gets it.

You could have the program look first to see whether anybody’s got it, and then sign it out. That sounds just as safe. It’s exactly what happened in those two seconds. Both looked and it was free. Then both signed it out. Keep the check, so you can tell people early. The line on the table is what does the guarding.

If you’d rather not have the error, say what to do when there’s a clash.

```sql
INSERT INTO rentals (locker_no, day, swimmer) VALUES (17, '2027-01-09', 'Alfie')
ON CONFLICT (locker_no, day) DO NOTHING;
```

It says `INSERT 0 0`. No rows added. When you see that 0, go and tell Alfie he needs a different locker. Don’t let it slide by, or he’ll think he’s got one.

### Empty ones don’t count as duplicates

There’s a small gap in a unique constraint. `NULL` and `NULL` don’t count as equal. So if a column can be empty, any number of rows can be, and it lets them all in.

Most of the time that’s what you want. No two people may have the same mobile, but the ones who left none shouldn’t be duplicates of each other. If it isn’t what you want, make the column `NOT NULL`, or use `UNIQUE NULLS NOT DISTINCT`, which treats empty ones as the same.

It has a little partner called `CHECK`, which looks at whether a row makes sense in itself. `CHECK (floor > 0)`, say. It only sees its own row. It can’t do “no more than twenty on this floor”.

### The table’s already a mess. Is it too late?

No, but you’ll have to clean up first. When you add a rule with `ALTER TABLE … ADD`, it goes through every row that’s already there. If one breaks the rule, the whole statement fails and there’s no rule either. The error tells you which value it was, so you can go and find it.

Don’t be too quick to delete the duplicate, though. Two rows for a Sam Lee may well be two Sam Lees.

## Topic · Primary keys, foreign keys and unique constraints

### Before we start

1. Have you ever seen the same order or the same comment show up twice? How do you think that happened?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

Make `loose.sql`. These two tables have no rules at all and they're already in a mess, on purpose.

```sql
DROP TABLE IF EXISTS loose_signups, loose_courses;

CREATE TABLE loose_courses (id bigint, name text, seats integer);
CREATE TABLE loose_signups (id bigint, course_id bigint, student text, email text);

INSERT INTO loose_courses VALUES
  (1, 'English', 6), (2, 'Maths', 4), (3, 'Coding', 5), (2, 'Physics', 6);

INSERT INTO loose_signups VALUES
  (1, 1, 'Lin', 'lin@example.com'),
  (2, 1, 'Joe', 'joe@example.com'),
  (3, 2, 'Priya', 'priya@example.com'),
  (4, 9, 'Omar', 'omar@example.com'),
  (5, 1, 'Lin', 'lin@example.com'),
  (6, 3, 'May', NULL);
```

Run `psql -f loose.sql`. It only drops the two tables whose names start with `loose_`, so if you get in a tangle, run it again.

### Quick checks

1. (Step 2) The primary key is two columns, `PRIMARY KEY (course_id, student)`. One person signs up for two courses. Is that refused?
2. (Step 3) Signups still point at a course. What happens by default if you delete it?
3. (Step 4) Two servers sign the same person up for English at the same moment. Both use `ON CONFLICT DO NOTHING`, but the table has no unique constraint. How many rows go in?
4. (Step 4) The phone column has a unique constraint and can be empty. Two people left no number, and the program stored both as empty text, `''`. Does the second one get in?

### Goals

- Choose a primary key for a table and say why it isn't the name.
- Keep out things that don't exist and things that repeat, with foreign keys and unique constraints.
- Read `violates … constraint` and say which rule and which value.

### Leave out

Whether a foreign key column needs an index, deferred checks, adding constraints to a very large table, and designing a many-to-many table.

### References

<https://www.postgresql.org/docs/current/ddl-constraints.html>
<https://www.postgresql.org/docs/current/ddl-alter.html>
<https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `find.sql` with three queries that find the three things wrong | Course number 2 is used twice. Signup 4 points at a 9 that isn't there. Lin signed up for English twice, in rows 1 and 5 |
| 2 | Add a primary key to `loose_courses` and see it refused. Change Physics to 4 and try again. Give the signups table one too | The first error has `(id)=(2)` in it. The second attempt works. Another course with number 2 is refused |
| 3 | Add a foreign key and see it refused. Omar says he meant Coding, so fix that and add it again. Then try to delete English | The first error has `(9)` in it. Once it's on, a new signup for course 9 can't get in. English can't be deleted either, and I can say why |
| 4 | Allow one signup per email in each course. Deal with row 5 first, then add a unique constraint. Sign Lin up again using `ON CONFLICT`. Last, add two signups for Coding with no email | The repeat says `INSERT 0 0`. The two with no email both get in, and I can say why and whether they should |

### Tutor notes and answer key (for the AI only)

**Step 1**

Say what to find and let me use what I've learned. For repeats, group and use `HAVING count(*) > 1`. For things pointing nowhere, use `LEFT JOIN` or `NOT EXISTS`. Hints in order: `SELECT id, count(*) FROM loose_courses GROUP BY id HAVING count(*) > 1;`. For the second, join courses onto signups and see who has no match. The third needs grouping by two columns, `course_id, email`. With a `LEFT JOIN` in the second, Priya comes out twice because there are two courses numbered 2. That shows nicely what's wrong with repeated numbers.

Ask before moving on: Both are called Lin and the email's the same. Can you be sure it's one person?

Listen for: Very likely, but ask. A family might share an email and sign up two children. Know the rule before deleting anything.

**Step 2**

The primary key is the column that identifies the row, so it can't repeat or be empty. `ALTER TABLE loose_courses ADD PRIMARY KEY (id);` only works if every row already there passes. One bad row and the whole statement fails. Hints in order: Maths and Physics are both 2, so `id = 2` won't do as the condition. `UPDATE loose_courses SET id = 4 WHERE name = 'Physics';`. Now that's fixed, which one did Priya, who's down for course 2, mean? While it was a mess there was no telling whether she meant Maths or Physics. For the exercise, say Maths. Have me say that in real life the only thing to do is ask her.

Ask before moving on: Why not use the course name as the primary key?

Listen for: Names change, and then everywhere that wrote down the old one has to change too. A number means nothing, so it never needs to.

**Step 3**

A foreign key means the number in this box has to exist in the other table. `ALTER TABLE loose_signups ADD FOREIGN KEY (course_id) REFERENCES loose_courses (id);`. It guards both ends. Nothing gets in that points nowhere, and nothing can be deleted while it's pointed at. Hints in order: the column it points to needs a primary key or a unique constraint, which is what step 2 was for. Omar is row 4 and Coding is 3. The error on deleting English ends with the table that still points at it.

Ask before moving on: Should we add `ON DELETE CASCADE` so that deleting a course is easier?

Listen for: No. One course goes and its signups quietly go too, and then there's nothing left for refunds or the books. If a course has stopped, mark it as closed.

**Step 4**

What's not allowed is the same email in the same course. Lin can sign up for other courses, so the two columns go together. `ALTER TABLE loose_signups ADD UNIQUE (course_id, email);`. Once it's on, two people can press at once and only one gets in. Checking first and then inserting leaves a gap. Hints in order: delete row 5, then add the constraint. Put `ON CONFLICT (course_id, email) DO NOTHING` after the insert. Insert the two without an email one after the other and read the numbers that come back. I write the IDs myself in this table, so use 7, 8 and 9 for the next ones, or I'll hit the primary key first. Empty and empty don't count as equal, so they get in. Whether they should is up to the school. If an email is required, fill them in and add `NOT NULL`. If it's optional, find something else to spot repeats by.

Ask before moving on: It came back `INSERT 0 0`. What should the page say?

Listen for: That they're already signed up, and show them that signup. Don't say it worked, and don't just say something went wrong.

### Quick check answers (for the AI only)

1. No. It's only a duplicate if both columns are the same together.
2. It isn't allowed. You get a foreign key violation.
3. Two. With no constraint there's nothing to conflict with, so those words do nothing.
4. No. `''` counts as filled in, and two of them are the same. Store `NULL` when there's no number.

### Common mistakes (for the AI only)

- Seeing the rule refused and deleting every row that's in the way. Find out which they are and ask first.
- Writing `UNIQUE` on each column separately, so only one person can sign up for a course. Put both in one pair of brackets.
- A foreign key between different types, a number on one side and text on the other. It can't be added.
- Showing the raw error to the user. Catch it and say it in plain words.

### Explain it back

A colleague says “I already check for duplicate signups in the code, so we don't need a constraint.” How do you convince them? What does a foreign key protect you from?

For the AI only: There's a gap between the check and the insert. If the user clicks twice, or two servers handle it at the same time, both find nothing and two get in. Keep the check for a friendly message and let the constraint be the guarantee. A foreign key protects you from rows that point at nothing. You can't add a signup for a course that doesn't exist, and you can't delete a course that still has signups.

### Next

Transactions: all of it or none of it
