---
name: JOIN: bring two tables together
line: You put them together and nine extra seats turned up.
need: Write SELECT, WHERE and IS NULL
time: 45 min
out: Two kinds of join tried out, and a sense of when rows go missing and when they multiply
where: signup-db
checked: 2026-12-30
---
## Explanation

A little guesthouse by the beach keeps two notebooks on the front desk. One’s for the rooms. Number 1 is called Hill, 2 is Sea, 3 is Cloud, and it says how many beds are in each. The other’s for the guests. Who, which room number, how many nights.

The phone rings. “Which room is Gus in, please?” The second notebook says number 2. The first says number 2 is Sea. “He’s in Sea.” There’s a pause at the other end.

Going through two notebooks to match up a number is called a JOIN.

### Why there are two

You could keep it all in one, with the room’s name and beds copied out beside every guest. By the fiftieth guest somebody decides Sea should be Ocean. Now there are dozens of places to change, and you’ll miss one. So the facts about rooms live in the rooms book, and the guest book just has a number.

The price is that you have to put them together when you want to read them. Luckily that’s the database’s job.

```sql
CREATE TABLE rooms (id integer PRIMARY KEY, name text, beds integer);
CREATE TABLE stays (id integer PRIMARY KEY, room_id integer, guest text, nights integer);

INSERT INTO rooms VALUES (1, 'Hill', 2), (2, 'Sea', 4), (3, 'Cloud', 1);
INSERT INTO stays VALUES (1, 1, 'Wanda', 2), (2, 2, 'Theo', 1), (3, 2, 'Gus', 3);
```

### If they match, they make a row

```sql
SELECT stays.guest, rooms.name, stays.nights
FROM stays
JOIN rooms ON rooms.id = stays.room_id
ORDER BY stays.id;
```

`JOIN` says which table to bring in and `ON` says what counts as a match. It takes each row from the guests and goes looking for its match among the rooms. When it finds one, the two become one row. You get three. Wanda’s in Hill, Theo and Gus are both in Sea.

Both tables have an `id`. Write just `id` and you’ll get `column reference "id" is ambiguous`, as in, which one? Put the table’s name in front and that’s settled. If that’s a lot to type, give them nicknames. After `FROM stays AS s JOIN rooms AS r` you can write `s.guest` and `r.name`.

### Where did the empty room go?

Cloud isn’t in there. It never comes up in the guest book, so it has no match and doesn’t get a row. A plain `JOIN` keeps only what’s in both. Its full name is `INNER JOIN`.

The owner wants to see every room, and the empty ones most of all. That’s a `LEFT JOIN`. Every row of the table on the left stays, and if there’s nothing to match it on the right, you get `NULL` there.

```sql
SELECT rooms.name, stays.guest
FROM rooms
LEFT JOIN stays ON stays.room_id = rooms.id
ORDER BY rooms.id, stays.id;
```

| name | guest |
|---|---|
| Hill | Wanda |
| Sea | Theo |
| Sea | Gus |
| Cloud | (empty) |

The left one is whichever comes before `LEFT JOIN`. If nobody’s allowed to go missing from a table, put it first.

From there you can ask which room has nobody in it. Add `WHERE stays.id IS NULL` and only Cloud’s left. Ask about a column that could never be empty by itself, like an ID.

### Put the condition in the wrong place and it’s gone again

Next the owner wants every room, along with any guests staying two nights or more. Rooms without any should still be listed. The natural thing is to add `WHERE stays.nights >= 2` at the end.

Cloud has gone again. Once they’re joined, `nights` is empty in Cloud’s row. Is empty at least 2? Don’t know. So `WHERE` drops it. `LEFT JOIN` had only just held the door for it, and the next line showed it out.

Put the condition in `ON` instead. `ON stays.room_id = rooms.id AND stays.nights >= 2`. Now it’s part of what counts as a match, and a room with no match still stays.

If you remember one thing, make it this. `ON` decides what makes a pair. `WHERE` decides who stays once they’re paired up.

### Now there are more beds

Three rooms, seven beds in all. Bring in the guests and add them up again.

```sql
SELECT sum(rooms.beds) FROM rooms JOIN stays ON stays.room_id = rooms.id;
```

It says 10. Sea has two lots of guests, so its row comes out twice and four beds were counted two times over. Cloud has nobody, so its bed wasn’t counted at all. The worst of it is that 10 looks like a perfectly good number of beds.

So after a join, stop and ask what one row stands for now. It used to be a room. With the guests in, it’s a stay. If you’re counting the beds in rooms, don’t do it up at the level of stays.

| What you see | Most likely |
|---|---|
| Fewer rows | The ones with no match were dropped. Should it be a `LEFT JOIN`? |
| More rows | One matched several. That’s how it works. Take care when adding up |
| Three rows joined to three gives nine | Your `ON` is always true, or you listed two tables with a comma and forgot the condition |

## Topic · JOIN: bring two tables together

### Before we start

1. Have you used VLOOKUP in a spreadsheet? If not, never mind. How would you match up two lists by hand?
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

`course_id` in `signups` holds the `id` from `courses`. Nobody has signed up for Physics yet.

### Quick checks

1. (Step 1) Nobody's in Physics. Do you see it after a `JOIN`?
2. (Step 2) In `FROM a LEFT JOIN b`, which table keeps every one of its rows?
3. (Step 3) `courses` is on the left of a `LEFT JOIN`, and after it comes `WHERE courses.price > 100`. Does that line drop a course because nobody's in it?
4. (Step 4) A course has two signups. After joining, how many rows does it take up?

### Goals

- Join two tables with `JOIN` and `LEFT JOIN`, and say how many rows to expect before running it.
- Find the ones that have nothing at all.
- Say what one row stands for after a join, so nothing gets counted twice.

### Leave out

`RIGHT JOIN` and `FULL JOIN`, joining three or more tables quickly, grouping, and deciding how two tables should be related.

### References

<https://www.postgresql.org/docs/current/tutorial-join.html>
<https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make `join.sql`. One row for each signup, with the student, the course name and the number of people. Guess the number of rows, then run it | 6 rows and no Physics. I also changed it to a bare `id`, saw the `ambiguous` error and changed it back |
| 2 | Make `left.sql`. Every course has to be there, with its name and students. Then change it to show only courses nobody has signed up for | The first gives 7 rows with no student beside Physics. The second gives only Physics |
| 3 | Keep every course, but list only students who signed up 2 people or more. Put the condition in `WHERE` first, then in `ON` | 4 rows and no Physics with `WHERE`. 5 rows with Physics using `ON`. I can say at which point it was lost |
| 4 | Work out the seats in all four courses with `sum(seats)`. Join the signups and do it again | 21 the first time and 30 the second. I can say which were counted too often and which weren't counted |

### Tutor notes and answer key (for the AI only)

**Step 1**

The other table goes after `JOIN`, and what makes a pair goes after `ON`. If I've never written one, show another example: `SELECT books.title, loans.reader FROM loans JOIN books ON books.id = loans.book_id;`. After joining, one row is one signup, so there are 6. Both tables have an `id`, so it needs a table name. Hints in order: which column in signups holds the course? `ON courses.id = signups.course_id`. For nicknames, `FROM signups AS s JOIN courses AS c`, and use them everywhere after that.

Ask before moving on: A course changes its name. How many places do you change?

Listen for: One, its row in `courses`. The signups only hold its number.

**Step 2**

Give the request and not the syntax. Have me say first which table goes before `LEFT JOIN`. Every row on the left stays, and gets `NULL` where there's no match. To find courses nobody's in, ask for `signups.id IS NULL`. Hints in order: it's courses that mustn't go missing, so they go first. In the Physics row, every column on the right is empty. Use `signups.id`, not `signups.phone`.

Ask before moving on: Why not use `phone IS NULL` to find courses with no signups?

Listen for: A phone can be empty anyway. Joe and May left none, so English and Coding would look as if nobody was in them. An ID is never empty, so if it is, there was no match.

**Step 3**

Let me add the condition. I'll probably write `WHERE signups.people >= 2`. `ON` decides what makes a pair and `WHERE` decides who stays afterwards. The number in the Physics row is empty. Compared with 2 the answer is unknown, so it's dropped. Hints in order: count them. Which course is missing? What's `people` in that row? `LEFT JOIN signups ON signups.course_id = courses.id AND signups.people >= 2`. The 5 rows with `ON` are English with Joe, Maths with Priya and Lin, Coding with May, and Physics empty.

Ask before moving on: What if the condition were `courses.day = 'sat'`? Where does that go?

Listen for: `WHERE`. You only want Saturday's courses, so the others should go. In `ON`, Sunday's courses would still be there with no students beside them.

**Step 4**

`sum(…)` adds up a column and gives one number. Start with the right one, `SELECT sum(seats) FROM courses;`. With signups joined, one row is one signup. English, Maths and Coding have two each, so their seats go in twice and make 30. Nobody's in Physics, so its seats don't go in at all. Hints in order: take out the `sum` and print `courses.name` and `seats`. How often does English appear? 6 + 6 + 4 + 4 + 5 + 5. Don't rescue it with `sum(DISTINCT seats)`. Two courses with the same number of seats would be counted once.

Ask before moving on: Somebody hands the manager 30. Can they tell it's wrong?

Listen for: No. There's no error and it isn't a silly number. So look at the number of rows after every join, before adding up.

### Quick check answers (for the AI only)

1. No. Only what's in both stays.
2. `a`, the one in front.
3. No. It looks at the course's own price, and that isn't empty. Anything over 100 stays, with or without signups.
4. Two.

### Common mistakes (for the AI only)

- `ON signups.id = courses.id`. Those are two unrelated numbers, but a few happen to match and it looks right.
- Using `DISTINCT` to squash extra rows. Find out why they're there first, or real duplicates get hidden too.
- Counting people per course with `count(*)` straight after the join. Physics comes out as 1. That's the next topic.
- Writing `FROM a, b` and forgetting the condition. Thousands times thousands, and the database goes quiet. Stop it with Ctrl+C.

### Explain it back

A report shows more seats in total than the school really has. Where do you look first? When would you use a LEFT JOIN instead of a JOIN?

For the AI only: See whether it joined another table before adding up. A course's seats go in once for each signup. Print the rows without the total and see what one row stands for. Use a LEFT JOIN when you need every row from the first table, even if nothing matches, like courses with no signups yet.

### Next

Grouping and counting
