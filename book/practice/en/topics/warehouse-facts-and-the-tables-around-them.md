---
name: What happened, and who it was
line: Eight reports, and the same rule typed out eight times. It isn’t the same rule any more.
need: Have done “What does one row mean?”, and can use JOIN and GROUP BY
time: 60 min
out: One table of things that happened, three tables that explain it, and three queries that look alike
where: signup-db
checked: 2026-12-31
---
## Explanation

You get on the bus and tap your card. Beep.

What the machine writes down is very short. Which card, which stop, what time, two dollars. It doesn’t say that this is a concession card. It doesn’t say that the stop used to be called Woolstore, or that it was raining, or that it was a Monday.

Somebody else keeps track of all that. The machine only does the beep.

### Two kinds of table

When you’re going to ask questions of your data, it nearly always splits into two kinds.

One kind writes down what happened. A tap, a signup, a payment. It grows every day and gets very long, but each row’s thin: a few numbers that point somewhere, and a few you can add up. This is called a fact table.

The other kind says who they are. Whose card each one is, which district each stop’s in, what weekday each day is and whether it’s a holiday. It doesn’t get very long, but it’s wide, and everything’s written on it. This is called a dimension table.

The facts are in the middle and the dimensions stand around them. Draw it and it looks like a star, and so it’s called a star schema. You don’t have to remember the name. Remember what gets written where: **what you’re going to add up goes in the facts. What you sort into piles by, or pick by, goes in the dimensions.**

### Why not put it all in one?

You can put everything in one row. It works, and looking things up is even easier. The trouble comes later.

The day Woolstore’s renamed Wharf Gardens, there are three million rows to change. Miss half of them, and there’s one more stop in the report. After a while, everybody who makes a report writes their own version. One puts “concession” and one puts “conc.”, and every report starts with a piece of `CASE WHEN` that’s the same as the others and not quite the same.

Once they’re apart, the name of the stop is written in one place. Change one row and every report changes with it.

Take four taps and ask how much each district took:

```sql
WITH taps (stop_id, fare) AS (
  VALUES (17, 2.00), (17, 1.00), (40, 2.50), (99, 2.00)
), stops (stop_id, name, district) AS (
  VALUES (17, 'Wharf Gardens', 'East'), (40, 'South Gate', 'West'), (0, 'unknown', 'unknown')
)
SELECT coalesce(s.district, 'no match') AS district, sum(t.fare) AS fares
FROM taps t LEFT JOIN stops s USING (stop_id)
GROUP BY 1 ORDER BY 2 DESC;
```

It prints:

```text
 district | fares 
----------+-------
 East     |  3.00
 West     |  2.50
 no match |  2.00
(3 rows)
```

`coalesce` puts something in for the empty ones. If the first one isn’t there, use the next.

To ask it another way, how much each stop took, just change `district` to `name` and leave everything else alone. For how many trips were on concession cards, join on the table of cards as well. Every question has the same shape. Start from the facts, join on the dimensions you need, sort into piles, add up.

### The ones that don’t match get a row too

Stop 99 isn’t in the table that explains the stops. It might be new, and nobody’s registered it yet. With a plain `JOIN` those two dollars disappear, and the total gets a bit smaller without a word.

An old way round this is to put a row in the dimension beforehand, with the number 0 and the name “unknown”. When you put the facts in, whatever doesn’t match points to that row. Then the report’s honest, and has one more line in it: unknown, two dollars. Somebody has to see it before anybody will ask.

### The calendar is a table as well

You wouldn’t think dates needed a table. There are functions that will tell you the weekday and the month. But which days are holidays, and when the semester starts, a function doesn’t know.

So it’s usual to make the calendar a table too, a row for every day. A few decades are only ten thousand rows or so. Whether it’s a holiday, and which semester it’s in, gets written once. You also get something for free. A day when nobody took the bus isn’t in the facts, but it is in the calendar. Start from there when you join, and the empty day shows up.

### There’s no hurry to split them

It costs something to keep them apart. There are a few more tables to look after, and somebody new has to look at the drawing before they know where to find things. If the table’s small and there’s one report with one person reading it, all in one row is fine. When a second report needs the same `CASE WHEN`, and a third person asks why your East isn’t the same as theirs, it’s time.

The bus pulls in at Wharf Gardens, and it’s still the old recording. Next stop, Woolstore. Nobody’s ever missed it.

## Topic · What happened, and who it was

### Before we start

1. Have you done “What does one row mean?”
2. Have you ever seen two reports use the same word and sort things into different piles?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

> **“Semester 1” is different in every report**
> The signups are in one wide table, `signups_wide`, and the teachers fill in the room and the building themselves. We've got eight reports now, and each of them starts with its own `CASE WHEN`. Some count February as Semester 1 and some don't.
> Done means: the building, the semester and the subject are each said in one place only. Three questions, how much we took for each building, each semester and each subject, have queries that look alike. And the total's the same as in the wide table, to the dollar.

The names and the money are made up.

### Starting code

This uses `signup-db`, the folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. You mustn't make tables in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first:

```bash
psql -c 'CREATE SCHEMA lesson_star'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `lesson_star` in the files below to match. Everything you make or drop from here on is inside this drawer. If you don't want to keep it afterwards, `psql -c 'DROP SCHEMA lesson_star CASCADE'` clears out this drawer and touches nothing else.

In `signup-db`, make a little folder `star`. If there's one already, choose another name. All of today's files go in it. `star/seed.sql`:

```sql
SET search_path TO lesson_star;
DROP TABLE IF EXISTS signups_wide CASCADE;
CREATE TABLE signups_wide (id text PRIMARY KEY, signed_on date NOT NULL, student text, subject text, room text, building text, fee integer);
INSERT INTO signups_wide VALUES
  ('01', '2026-01-10', 'Lin', 'English', 'NA', 'North', 480),
  ('02', '2026-02-20', 'Nadia', 'Maths', 'SB', 'South', 520),
  ('03', '2026-03-05', 'Joe', 'Coding', 'SB', 'South ', 1200),
  ('04', '2026-03-21', 'Priya', 'English', 'NA', 'Nor th', 480),
  ('05', '2026-05-02', 'Theo', 'Maths', 'SA', 'South', 520),
  ('06', '2026-08-30', 'Mina', 'Coding', 'NA', 'North A', 1200),
  ('07', '2026-09-01', 'Colin', 'English', 'SA', 'South', 480),
  ('08', '2026-09-15', 'Asha', 'Maths', 'SC', 'New', 560),
  ('09', '2026-10-11', 'Finn', 'Coding', 'SB', 'South', 1200),
  ('10', '2026-11-02', 'Rosa', 'English', 'NA', 'North', 480);
```

`star/building.sql` is one of the reports. Don't change it yet:

```sql
SET search_path TO lesson_star;
SELECT building, sum(fee) AS fees FROM signups_wide GROUP BY building ORDER BY building;
```

Run `psql -f star/seed.sql`, then `psql -f star/building.sql`.

What the school has decided is on the noticeboard. NA is in the North building, and SA and SB are in the South building. February to July is Semester 1, and August to the following January is Semester 2. SC is new since September, and the notice doesn't say which building it's in.

### Quick checks

1. (Step 1) How much was paid, and which building it was in. Which goes in the facts, and which in a dimension?
2. (Step 3) SC isn't in the dimension table, and you join with `JOIN`. What happens to that signup?
3. (Step 3) There wasn't a single signup on March 7, and the report has to say 0. Do you start the join from the table of signups or from the calendar?

### Goals

- Take a wide table apart into facts and dimensions, and say which box goes where.
- Point whatever doesn't match at the “unknown” row, and don't let it disappear.
- Answer several questions with queries of the same shape.

### Leave out

What happens to old numbers when a dimension changes, several fact tables sharing dimensions, how surrogate keys get made, and snowflake schemas.

### References

<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/facts-for-measurement/>
<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/dimensions-for-context/>
<https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/calendar-date-dimension/>
<https://www.postgresql.org/docs/current/functions-srf.html>
<https://www.postgresql.org/docs/current/functions-conditional.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `building.sql` and count how many buildings it comes up with. Sort the seven columns of the wide table into two sides, and draw it on paper | Six buildings. One fact table in the middle and three beside it: calendar, rooms and subjects. I can say why students don't get a table of their own yet |
| 2 | Make `dims.sql` with the three dimensions, each with an “unknown” row | 4 rows for rooms, and SC isn't one of them. 366 rows for the calendar, with January in Semester 2 and February in Semester 1 |
| 3 | Make `fact.sql`, put the signups in, and point SC at “unknown”. Ask each of the three questions once | North 2640, South 3920, unknown 560. The total's 7120 all three times |
| 4 | Write the note about the change, and answer a review comment. Then add SC without touching the money in the facts | Afterwards the “unknown” line has gone, and the total's still 7120 |

### Tutor notes and answer key (for the AI only)

**Step 1**

It prints six rows: `New`, `Nor th`, `North`, `North A`, `South` and `South `. They may come in a different order on another computer. `South` and `South ` look the same, and the second one has a space after it.

Have me go through the columns one by one. Which will be added up, and which are for sorting into piles? Hints in order: only one of the columns gets added up. Are the room and the building one thing or two? If you know the room, you know the building.

The student's name stays in the facts for now. Nobody's asking about students today, and a table for them would need a number you can rely on first.

Ask before moving on: If you took the space off with `trim`, would this report be all right?

Listen for: One line of it. `North A` wouldn't go, and the other seven reports would be just as they were. The building shouldn't be up to whoever fills in the form. The room decides it.

**Step 2**

Give the request only: `dim_room`, `dim_subject` and `dim_date`. The first two have a number of their own, and 0 is “unknown”. The semester and whether it's a weekend go in the calendar. Hints in order: for the days, `generate_series('2026-01-01'::date, '2026-12-31', '1 day')`. For the semester, do what the notice says: `CASE WHEN extract(month FROM day) BETWEEN 2 AND 7 THEN 'Semester 1' ELSE 'Semester 2' END`. This is the only place in the world where that's written. With `extract(isodow FROM day)`, Monday is 1 and Sunday is 7.

2026 has 365 days, and one row for “unknown” makes 366. In the “unknown” row the date stays empty.

Ask before moving on: January in Semester 2 looks odd. Should we change it?

Listen for: That's what the notice says, and it isn't for the person writing the code to change. If it does get changed, you change this one line, and all eight reports change with it.

**Step 3**

Give the request only: `fact_signup`, where a row is one signup, with three numbers that point somewhere and one amount of money, and the original signup number and the student's name kept as well. Find the room by `room`, and don't look at `building`. If it isn't there, put 0. Hints in order: `LEFT JOIN dim_room r ON r.code = w.room`, then `coalesce(r.room_id, 0)`. All three numbers say `REFERENCES`, so that if one's wrong the database won't let it in. For the three questions only two words change, which table to join and which column to group by.

Semesters: Semester 1 is 2720, and Semester 2 is 4400. Subjects: English 1920, Maths 1600, Coding 3600.

Ask before moving on: That 560 under “unknown”. Won't the teachers think it looks bad?

Listen for: They'll come and ask, and that's just what we want. “New” is what the person filling in the form said, not the notice. Hide it, and the total's 560 short.

**Step 4**

Pretend I've asked, and SC is in the South building. Have me add a row to `dim_room` and point that signup at it. South becomes 4480. Hints in order: `INSERT` first, then `UPDATE fact_signup`, finding the ones with `room = 'SC'` in the wide table. Put the two in one transaction.

The note about the change is three to five sentences: where the building, the semester and the subject are each said now, how many buildings the six have become, where SC was at first and how it was filled in later, and that the total hasn't changed.

The review comment: “That's three more tables, and you have to join three times to look anything up. Won't it be slow? One table was so much simpler.” Have me answer it. Hints in order: do you have to join three at a time? To change the semesters once, how many places did you have to change before?

Ask before moving on: When would they be right?

Listen for: When there's only one report and it's not going to change. Here there are eight, and already two kinds of Semester 1. Most questions only join one or two, and the dimensions are all small. If it does get slow, measure it first, then talk.

### Quick check answers (for the AI only)

1. The money goes in the facts, because you add it up. The building goes in a dimension, because you sort by it.
2. It's gone, and the total gets smaller without a word. Point it at the “unknown” row.
3. From the calendar. There's no row for that day in the facts, so if you start there, the day doesn't show up.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `dims.sql`:

```sql
SET search_path TO lesson_star;
DROP TABLE IF EXISTS fact_signup, dim_room, dim_subject, dim_date;

CREATE TABLE dim_room (room_id integer PRIMARY KEY, code text UNIQUE, building text NOT NULL);
INSERT INTO dim_room VALUES (0, NULL, 'unknown'), (1, 'NA', 'North'), (2, 'SA', 'South'), (3, 'SB', 'South');

CREATE TABLE dim_subject (subject_id integer PRIMARY KEY, name text NOT NULL UNIQUE);
INSERT INTO dim_subject VALUES (0, 'unknown'), (1, 'English'), (2, 'Maths'), (3, 'Coding');

CREATE TABLE dim_date (date_id integer PRIMARY KEY, day date UNIQUE, semester text NOT NULL, weekend boolean);
INSERT INTO dim_date VALUES (0, NULL, 'unknown', NULL);
INSERT INTO dim_date
SELECT to_char(day, 'YYYYMMDD')::integer, day,
  CASE WHEN extract(month FROM day) BETWEEN 2 AND 7 THEN 'Semester 1' ELSE 'Semester 2' END,
  extract(isodow FROM day) IN (6, 7)
FROM (SELECT generate_series('2026-01-01'::date, '2026-12-31', '1 day')::date AS day) AS days;
```

`fact.sql`:

```sql
SET search_path TO lesson_star;
DROP TABLE IF EXISTS fact_signup;
CREATE TABLE fact_signup (
  id text PRIMARY KEY, student text NOT NULL,
  date_id integer NOT NULL REFERENCES dim_date, room_id integer NOT NULL REFERENCES dim_room,
  subject_id integer NOT NULL REFERENCES dim_subject, fee integer NOT NULL
);
COMMENT ON TABLE fact_signup IS 'One row: one signup';
INSERT INTO fact_signup
SELECT w.id, w.student, coalesce(d.date_id, 0), coalesce(r.room_id, 0), coalesce(s.subject_id, 0), w.fee
FROM signups_wide w
LEFT JOIN dim_date d ON d.day = w.signed_on
LEFT JOIN dim_room r ON r.code = w.room
LEFT JOIN dim_subject s ON s.name = w.subject;

SELECT r.building, sum(f.fee) FROM fact_signup f JOIN dim_room r USING (room_id) GROUP BY 1 ORDER BY 2;
SELECT d.semester, sum(f.fee) FROM fact_signup f JOIN dim_date d USING (date_id) GROUP BY 1 ORDER BY 2;
SELECT s.name, sum(f.fee) FROM fact_signup f JOIN dim_subject s USING (subject_id) GROUP BY 1 ORDER BY 2;
SELECT (SELECT sum(fee) FROM fact_signup) AS facts, (SELECT sum(fee) FROM signups_wide) AS wide;
```

Step 4, `add_sc.sql`, which fills in SC:

```sql
SET search_path TO lesson_star;
BEGIN;
INSERT INTO dim_room VALUES (4, 'SC', 'South');
UPDATE fact_signup f SET room_id = 4 FROM signups_wide w WHERE w.id = f.id AND w.room = 'SC';
COMMIT;
SELECT r.building, sum(f.fee) FROM fact_signup f JOIN dim_room r USING (room_id) GROUP BY 1 ORDER BY 2;
```

### Common mistakes (for the AI only)

- Putting money in a dimension, such as “paid so far” in the table of students. It has to be changed every day.
- The same room twice in one dimension. Join it and the money's counted twice. In every dimension the number and the code both have to be unique.
- Dropping the ones that don't match with a `JOIN`, and saying it's dirty data and we don't want it.
- Copying the name of the building into the facts again, because it's handy for looking things up. Sooner or later the two won't agree.

### Explain it back

The principal asks, “If we go to three terms a year, how many places do you have to change?” What do you say? And what goes in a fact table, and what goes in a dimension table?

For the AI only: one place, the semester column in the calendar, and all eight reports change with it. Before changing it, ask whether the old numbers should be sorted the new way as well, or only from this year on. The fact table records what happened, with numbers that point to things and numbers I can add up. Dimension tables describe who, where and when, and those are the columns I group and filter by.

### Next

A teacher moves from the North building to the South, and last year's numbers move with them. How do you remember what it used to be?
