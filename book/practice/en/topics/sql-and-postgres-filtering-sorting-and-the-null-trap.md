---
name: Filtering, sorting and the NULL trap
line: Everyone except her got the message. So why are two people missing?
need: Have written SELECT and WHERE
time: 40 min
out: A few queries that filter properly, and a rule about asking after the empty ones
where: signup-db
checked: 2026-12-30
---
## Explanation

Six friends are coming to dinner. You text them all to ask if there’s anything they can’t eat. Anita and Bo say peanuts. Cleo says shellfish. Sam says nothing, all good. Walter and Dom don’t reply.

You’re doing noodles with peanut sauce. You go back through the messages, pick out everyone whose answer isn’t peanuts and dish up a bowl for each. You’re two short. Walter and Dom are standing there looking at you.

They never said they couldn’t have peanuts. They never said they could. Take your question at its word and they’re in neither pile.

### No answer is a third thing

```sql
CREATE TABLE guests (
  name text NOT NULL,
  allergy text,
  bowls integer NOT NULL
);

INSERT INTO guests VALUES
  ('Anita', 'peanuts', 1),
  ('Cleo', 'shellfish', 2),
  ('Sam', 'none', 2),
  ('Walter', NULL, 3),
  ('Dom', NULL, 1),
  ('Bo', 'peanuts', 2);
```

`NULL` means there’s no value here. That isn’t 0, and it isn’t the empty text `''` either. Somebody filled those in, just not with very much. As for Sam’s “none”, that’s as clear an answer as you’ll get.

The trouble starts when you compare. Is this thing I don’t know equal to peanuts? An honest person can only say they don’t know, and SQL is an honest person. Compare anything with `NULL`, using equals or the not-equals sign `<>`, and the answer is `NULL`. Not yes. Not no.

And `WHERE` only keeps the rows that say yes.

| What you write | Who stays |
|---|---|
| `WHERE allergy = 'peanuts'` | Anita, Bo |
| `WHERE allergy <> 'peanuts'` | Cleo, Sam |
| `WHERE allergy = NULL` | Nobody. Walter isn’t even equal to Walter |
| `WHERE allergy IS NULL` | Walter, Dom |

Put the first two rows together and you’ve got four people. It was dinner for six. Two of them have been swallowed and there wasn’t so much as a warning.

### Ask after the empty ones by name

To find out whether something’s empty, it’s `IS NULL` or `IS NOT NULL`.

If you want everyone apart from the peanut people, there are two ways to say so.

```sql
SELECT name FROM guests WHERE allergy <> 'peanuts' OR allergy IS NULL;
SELECT name FROM guests WHERE allergy IS DISTINCT FROM 'peanuts';
```

Read the second as “is not the same thing as peanuts”. It treats empty as something you can compare like anything else, so it only ever says yes or no.

Hang on a moment, though. Two people haven’t replied. Should they really be handed a bowl of peanut sauce? A correct query and the correct thing to do aren’t always the same. If they haven’t answered, ask again. That’s the best thing about `NULL`. It remembers who hasn’t got back to you.

When you’re showing it to people, `COALESCE(allergy, 'not heard yet')` helps. It goes from left to right and takes the first thing that isn’t empty, so the blank shows up as those words. What’s stored hasn’t changed.

### Who’s with whom

Say you want people who can’t have peanuts or can’t have shellfish, and who eat two bowls.

```sql
SELECT name FROM guests
WHERE allergy = 'peanuts' OR allergy = 'shellfish' AND bowls = 2;
```

Anita’s in there, and she only has one bowl. `AND` holds on tighter than `OR`. What you’ve said is anyone who can’t have peanuts, however many bowls, or anyone who can’t have shellfish and has two. Brackets fix it. `(allergy = 'peanuts' OR allergy = 'shellfish') AND bowls = 2` leaves you with Bo and Cleo.

When it’s a string of ors about one column, `allergy IN ('peanuts', 'shellfish')` is easier to read. For a range there’s `BETWEEN 1 AND 2`, which counts both ends.

Be careful going the other way with `NOT IN`. If a `NULL` has got into that list, you won’t get a single row. It has to prove you’re different from everything on the list. When it gets to the thing it doesn’t know, it can’t.

### Line them up, then take the first few

Rows in a table don’t come in any particular order. Today they look as if they’re in the order you added them. Change a few and tomorrow they may not be. If you care, say `ORDER BY`.

`ORDER BY bowls DESC` goes from most to fewest. Without `DESC` it’s smallest first. Cleo, Sam and Bo all have two bowls, and it makes no promises about who’s first of those three. Give it something to separate them, `ORDER BY bowls DESC, name`. If names might match too, finish with the ID.

`LIMIT 3` takes the first three rows. If ties aren’t settled, somebody from page one can turn up again on page two, and somebody else won’t be on either.

`NULL` has to stand somewhere as well. Postgres counts it as bigger than everything. Smallest first, it’s at the end. Biggest first, it’s at the front. If you don’t want it there, write `ORDER BY allergy DESC NULLS LAST`.

### Where you’ll run into it

Users who last signed in more than thirty days ago. The ones who never have aren’t in there. Orders whose status isn’t cancelled. The ones with no status aren’t in there either. The report’s a few rows short and nothing goes off.

So when you write not equal, check whether that column’s allowed to be empty. If it is, think about the empty ones as well.

Walter did get his noodles in the end. He eats anything, he said, he just hadn’t seen the message. Dom had seen it. He was thinking.

## Topic · Filtering, sorting and the NULL trap

### Before we start

1. There's an empty box in a spreadsheet. How can you tell whether it means “none” or “nobody asked”?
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

For this topic, note that 2 of the 6 signups have no phone number.

### Quick checks

1. (Step 1) In `a OR b AND c` with no brackets, which half is worked out first?
2. (Step 2) Does `WHERE phone = NULL` find the people who left no number?
3. (Step 2) Are people with no number included in `WHERE phone <> '0400 000 001'`?
4. (Step 3) Two courses cost the same. Does `ORDER BY price` promise which comes first?

### Goals

- Combine several conditions and know when they need brackets.
- Write not equal without losing the empty rows.
- Sort in an order that's the same every time, then take the first few.

### Leave out

The various ways to search for part of a text, deep pages getting slow, grouping and counting, and whether a column should allow empty values.

### References

<https://www.postgresql.org/docs/current/functions-comparison.html>
<https://www.postgresql.org/docs/current/functions-logical.html>
<https://www.postgresql.org/docs/current/queries-order.html>
<https://www.postgresql.org/docs/current/queries-limit.html>
<https://www.postgresql.org/docs/current/functions-comparisons.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `filter.sql`. Find signups for course 1 or 2 that are also for 2 people. Write it without brackets, then with them | 4 rows without brackets and 3 with them, Joe, Priya and Lin. I can say which row was extra and why |
| 2 | Make `phone.sql`. Lin has already been rung. List everybody else who still needs contacting. Use `<>` first, then put it right | `<>` gives only 2 rows. Once it's right there are 4, with Joe and May added, and I can say why those two need contacting some other way |
| 3 | Make `sort.sql`. Sort courses from dearest to cheapest, same price by ID, and take the first 2. Then sort signups by phone from high to low with the missing ones last | The first gives Coding and Maths. The second starts with Omar and the last two have no phone |
| 4 | List the signups for the front desk, showing “not given” where there's no phone. Then try `phone NOT IN ('0400 000 001', NULL)` | Two rows say “not given”, and in the table those two are still empty. The last one gives 0 rows and I can say why |

### Tutor notes and answer key (for the AI only)

**Step 1**

`AND` joins up before `OR`, the way multiplying comes before adding. If in doubt, use brackets and don't rely on memory. Several ors on one column can be `course_id IN (1, 2)`. Hints in order: without brackets it reads as “course 1, or, course 2 with 2 people”. Which two belong inside the brackets? Go down the six rows with your finger. The extra one is Lin in English, 1 person.

Ask before moving on: If you use `IN`, do you still need the brackets?

Listen for: No. There's one condition and one `AND` left.

**Step 2**

Let me write it. I'll probably write `phone <> '0400 000 001'`. Don't say what's wrong. Ask how many should be left if there are 6 and Lin has 2. Comparing with `NULL` gives “don't know”, and `WHERE` only keeps yes. Hints in order: which two are missing, and what are their phone numbers? `IS NULL` asks whether it's empty. Either works: `phone <> '…' OR phone IS NULL`, or `phone IS DISTINCT FROM '…'`.

Ask before moving on: The query's right now. Can you text all four of them?

Listen for: No. Two of them have no number. The query only finds them. What to do about them needs its own thinking.

**Step 3**

Without `ORDER BY` nobody promises an order, however tidy it looks today. Maths and Physics are both 90, so by price alone there's no telling which is second. Adding the ID settles it. Sorting high to low puts empty ones first by default. Hints in order: `ORDER BY price DESC, id`. `LIMIT 2` goes at the end. `NULLS LAST` follows `DESC`.

Ask before moving on: There are only four courses and it comes out the same every time. Why bother with the ID?

Listen for: It's luck. More rows, a few changes or a different way of fetching them could change it. With pages, some rows would repeat and some never show.

**Step 4**

What people see and what's stored are two things. `COALESCE(phone, 'not given') AS phone_shown` only changes what's shown. Don't store the words “not given”, or `IS NULL` won't find those people any more. For the `NOT IN` one, each row has to be proved different from everything in the list. It can't be proved against `NULL`, so nothing comes back. Hints in order: look at the original first. Take the `NULL` out and run it again. How many rows? It's 2, and the people with no phone are still not there.

Ask before moving on: Who'd ever type a `NULL` into a list by hand?

Listen for: Hardly anyone. The list usually comes from a query on another table, with an empty one in among it. We'll meet that again later in the list.

### Quick check answers (for the AI only)

1. `b AND c`.
2. No, it never finds anything. Use `IS NULL`.
3. No.
4. No. Add another column to settle it, such as the ID.

### Common mistakes (for the AI only)

- Storing empty text `''` and then looking for `IS NULL`. They're different. Decide which one means “none” in this column.
- Using a name from `AS` in the `WHERE`, which says there's no such column. `WHERE` comes before the naming, so write the original.
- `BETWEEN 5 AND 2`. The smaller one has to come first. Otherwise it finds nothing and doesn't complain.
- Seeing missing rows and changing the data. Take the conditions away one at a time and find the one that loses them.

### Explain it back

A colleague counts signups whose “status is not cancelled” and always gets a few fewer than the front desk does. What do you suspect first? Why doesn't `= NULL` find anything?

For the AI only: Some rows have no status. Compared with “cancelled” the answer is unknown, so they're dropped. Check for empty ones, then use `IS DISTINCT FROM`, or make the column `NOT NULL`. NULL means unknown, so comparing with it gives unknown, not true, and WHERE only keeps true. Use `IS NULL`.

### Next

JOIN: bring two tables together
