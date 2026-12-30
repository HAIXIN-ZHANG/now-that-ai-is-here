---
name: Create tables and choose data types
line: You saved a phone number. Where did the 0 go?
need: Have Postgres installed and run a .sql file with psql
time: 40 min
out: A table whose types you picked yourself, and a list of what to store as what
where: signup-db
checked: 2026-12-30
---
## Explanation

The man at the bike shop types a customer’s number into a spreadsheet. He presses Enter and `0412000318` turns into `412000318`. Must have slipped, he thinks. He types it again and loses another 0.

The spreadsheet’s fine. It saw a row of digits and took them for a number, and nobody writes a 0 in front of a number.

You have to say what something is before you put it away. Databases are fussier about this than spreadsheets. When you make a table it wants to know whether each box holds words, a number or a day. It’s a nuisance when it asks. You’re glad later.

### Settle each column first

A table has columns and rows. You decide the columns when you create it, and each one gets a name and a type. Rows come later, one at a time. The bike shop’s jobs could go in one like this.

```sql
CREATE TABLE repairs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner text NOT NULL,
  phone text,
  frame_no text NOT NULL,
  wheels integer NOT NULL DEFAULT 2,
  fee numeric(8, 2) NOT NULL,
  received_on date NOT NULL,
  picked_up boolean NOT NULL DEFAULT false
);
```

Inside the brackets there’s a column to a line. The name comes first, then the type, then any rules. There’s a comma between columns and none after the last. That one extra comma is the most common error in making a table. The complaint is `syntax error at or near ")"`. It’s pointing at the bracket, and the trouble is just before it.

### It looks like a number

There’s a very low-tech way to pick a type. Ask yourself whether you’d ever add two of them together.

Add two phone numbers and nobody answers. Frame numbers, postcodes, membership numbers and house numbers are the same. They’re names that happen to be written in digits. They go in `text`, which keeps the 0 at the front, the space in the middle and the X on the end.

Numbers are for things you’ll do sums with.

| What it is | Use | Why |
|---|---|---|
| Names, phones, reference numbers, a paragraph | `text` | Any length. In Postgres it’s no slower than `varchar(50)` |
| How many | `integer` | Whole numbers up to a bit over two billion |
| Money | `numeric(8, 2)` | Eight digits at most, two of them after the point, and exact |
| Which day | `date` | A day, with no time on it |
| Which moment | `timestamptz` | That’s its own topic. For now, remember the `tz` |
| Yes or no | `boolean` | Only `true` or `false` |

You’ll see `varchar(255)` in a lot of tutorials. There’s usually no reason for the 255. People have been copying it off each other for years. If there’s a real rule, thirty characters at most, put the limit in. If there isn’t, `text` will do.

### Keep money out of floating point

There’s also `real` and `double precision`. They’ve got a decimal point and look just right for the job. What they store is an approximation. Ask Postgres.

```sql
SELECT 0.1::double precision + 0.2::double precision AS roughly,
       0.1::numeric + 0.2::numeric AS exactly;
```

`::` means treat this as that type. The first one comes to 0.30000000000000004 and the second to 0.3. If you’ve written JavaScript you’ve met that tail before. It’s the same kind of number.

On a $19.90 puncture nobody minds being out by a whisker. After a year of them, whoever does the books at the end of the month will mind, and they’ll come and find you. Use `numeric` for money, or store whole cents as an integer. Either’s fine. Don’t have both in one table.

### Let it hand out the numbers

The `id` line looks alarming, but it’s only three things. `bigint` is a very big whole number. `GENERATED ALWAYS AS IDENTITY` means the database hands out 1, 2, 3 and you don’t fill it in. `PRIMARY KEY` means this column is how you tell rows apart, so it never repeats and is never empty.

Older tutorials write `serial`, which does the same job. For new tables use the longer one. It’s the standard SQL way, and it won’t let anyone casually slip in a number of their own.

Once a number’s been given out it isn’t taken back. Delete row 3 and the next one is still 4. A gap does no harm. Two people having had the same number does.

### Can it be empty? Say so now

`NOT NULL` means this box can’t be left empty. If you don’t say, it can. So with every column, ask whether the row still makes sense without it.

If you don’t know whose bike it is, there’s no job to do, so `owner` can’t be empty. Somebody who’d rather not leave a number still gets their bike fixed. `phone` can.

`DEFAULT` is what to assume when nobody says. Nearly every bike has two wheels, so there’s no need to write it each time. When a unicycle comes in, put 1.

### You’ve made the table and forgotten a column

Run `CREATE TABLE` again and it says `relation "repairs" already exists`. A relation here is a table. It won’t compare the two versions for you, and it won’t quietly change the old one either, which is just as well.

`ALTER TABLE repairs ADD COLUMN colour text;` adds a column. Your rows are all still there, with an empty box at the end. Make it `NOT NULL` with no default while there are rows in the table, and it refuses. You’ve said it can’t be empty, so what’s it meant to put in those?

`DROP TABLE repairs;` throws the whole table out with everything in it, and doesn’t ask twice. Only in practice does that count as starting again.

To see what a table looks like now, type `\d repairs` in `psql`. Columns, types, what can be empty and what the defaults are, it’s all there. When you’re reading somebody else’s database one day, that’s the first thing to type too.

The man at the bike shop did change his phone column to “Text” in the end. A little green triangle appeared in the corner to let him know that the number in this cell was stored as text. Yes, he said.

## Topic · Create tables and choose data types

### Before we start

1. Have you used a spreadsheet? Did it ever decide it knew better and change what you typed?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

Open the folder in VS Code and make `types.sql`. Every column in this table is `text`, on purpose.

```sql
DROP TABLE IF EXISTS try_courses;

CREATE TABLE try_courses (
  id text,
  name text,
  start_day text,
  seats text,
  price text,
  is_open text
);

INSERT INTO try_courses VALUES
  ('1', 'English', '2027-02-06', '6', '80.00', 'yes'),
  ('2', 'Maths', '2027-02-30', '4', '90', 'sure'),
  ('3', 'Coding', 'next Saturday', '12', 'about 120', 'true');

SELECT name, seats FROM try_courses ORDER BY seats DESC;
```

The first line says throw it out if it's there, so you can run this file as often as you like. It only drops `try_courses`, which is a practice table.

### Quick checks

1. (Step 1) Seats are stored as text. Sorted from high to low, does 12 or 6 come first?
2. (Step 2) What's wrong with storing a price as `double precision`?
3. (Step 3) When you add a row, do you write the number for a `GENERATED ALWAYS AS IDENTITY` column yourself?
4. (Step 4) The table has three rows. What happens if you add a `NOT NULL` column with no default?

### Goals

- Pick a type for each column and say why it isn't one of the others.
- Create a table that turns nonsense away at the door.
- Read a table with `\d` and add a column to it.

### Leave out

Linking tables with primary and foreign keys, times and time zones, JSON, and changing columns safely on a table with a lot of data.

### References

<https://www.postgresql.org/docs/current/ddl-basics.html>
<https://www.postgresql.org/docs/current/datatype-numeric.html>
<https://www.postgresql.org/docs/current/datatype-character.html>
<https://www.postgresql.org/docs/current/ddl-identity-columns.html>
<https://www.postgresql.org/docs/current/ddl-alter.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `types.sql` and look at the order. Then find every value in the three rows that doesn't belong | The order is 6, 4, 12 and I can say why 12 is last. I found at least 30 February, “next Saturday”, “about 120” and the three ways of saying yes |
| 2 | On paper or in comments, choose a type for each of the six columns with a few words on why. Then change `CREATE TABLE` | Every column has a reason, and price isn't `real` or `double precision`. The database sends the whole lot back, and I can tell from the error which value it objected to first |
| 3 | Have the numbers handed out, mark what can't be empty and give `seats` a default of 6. Put the three rows right and run it again without writing any IDs | All three go in, numbered 1, 2, 3, and sorting now gives 12, 6, 4. I leave the name out on purpose and it's refused |
| 4 | Read the table with `\d try_courses`. Add a `room` column that can be empty, then try adding `teacher text NOT NULL` | I can point to the types, what can't be empty and the defaults. `room` is there and empty in the old rows. `teacher` is refused and I can say why |

### Tutor notes and answer key (for the AI only)

**Step 1**

At the moment it accepts anything, so start by seeing what that's like. Text is compared one character at a time from the left. `1` is less than `4`, so `12` comes below `4`. Hints in order: does the calendar have a 30 February? How many ways do the three rows say it's open? If you wanted a total, how would you add `about 120`?

Ask before moving on: Couldn't you avoid all this by being careful when you write the program?

Listen for: Being careful doesn't stop other people, or later programs. When the rule is on the table, everyone who writes to it has to follow it.

**Step 2**

Choose first, write after. Only things you'd do sums with are numbers. `numeric(8, 2)` is eight digits at most with two after the point. `date` is only a day. `boolean` is only true or false. A good answer is `id bigint`, `name text`, `start_day date`, `seats integer`, `price numeric(8, 2)`, `is_open boolean`. `integer` for the ID is fine too if I can say it's big enough. Leave the rows as they are, since the point is to see them refused. An `INSERT` goes in whole or not at all, so there are no rows in there. `'yes'` is accepted as a `boolean`, `'sure'` isn't. The database reads what's in quotes as the column's type, so `'6'` becomes 6 and `'about 120'` can't. I needn't predict which it complains about first. Follow what it says. Hints in order: the value it objects to is between the double quotes in the error. `date/time field value out of range` means there's no such day. Fix one, run it again and see what it says next.

Ask before moving on: A mobile number has ten digits. Why not `bigint`?

Listen for: You never do sums with it, the 0 at the front would go, and a number starting with `+61` wouldn't fit.

**Step 3**

If the database hands out the numbers, they don't clash. After the table name, list the columns you're filling. Any you leave out get their default or the next number: `INSERT INTO try_courses (name, start_day, seats, price, is_open) VALUES …`. Hints in order: `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`. A comma between columns and none after the last. Put the attempt with no name at the very end of the file and remove it once you've seen the error. The rows look like this: English `'2027-02-06', 6, 80, true`, Maths `'2027-02-07', 4, 90, true`, Coding `'2027-02-13', 12, 120, true`.

Ask before moving on: Delete the third course and add a new one. What number does it get?

Listen for: 4. If the attempt without a name also ran against this table it's 5, because it used up a number even though it didn't go in. Used numbers aren't reused, so nothing gets confused with an old record. Gaps are normal.

**Step 4**

Run `psql`, type `\d try_courses`, and leave with `\q`. `ALTER TABLE try_courses ADD COLUMN room text;` keeps the old rows. With `NOT NULL` and no default there's nothing to put in the old rows, so the whole statement fails. Hints in order: `not null` under `Nullable` means it can't be empty. The error has `contains null values` in it. To make it work you could allow empty first, fill in the old rows and add the rule after. Keep this step's changes in `alter.sql`. Running `types.sql` again rebuilds the table and `room` goes.

Ask before moving on: Could the first line of `types.sql` go in a real project?

Listen for: No. The table and its data would be gone with no second question. Real tables are changed one step at a time, which has its own topic.

### Quick check answers (for the AI only)

1. 6. Text is compared from the first character, and `6` is greater than `1`.
2. It stores an approximation, and enough of them add up to a visible difference. Use `numeric`, or whole cents as an integer.
3. No, the database does. It gives an error if you write one in.
4. The whole statement fails, saying the column contains null values. Give it a default, or allow empty first, fill it in and add the rule after.

### Common mistakes (for the AI only)

- A comma after the last column, which gives `syntax error at or near ")"`.
- Column names in double quotes with capitals. Every later mention needs the same quotes. Suggest lowercase with underscores.
- Text in double quotes, which gives `column "English" does not exist`. Text goes in single quotes.
- Seeing `already exists` and dodging it with a new table name. Find out whose table it is first.

### Explain it back

A colleague stores prices as `double precision` and says “We only show two decimals anyway.” What do you tell them? Why store a phone number as text instead of a number?

For the AI only: It stores approximations, and showing two decimals only hides the difference. Add up a few thousand and the books still won't balance. With `numeric` or whole cents the sums are exact. You never do maths with a phone number. As a number it loses the leading zero, and it can't hold a plus sign or spaces.

### Next

Insert, select, update and delete
