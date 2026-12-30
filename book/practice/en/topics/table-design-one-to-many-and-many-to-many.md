---
name: One-to-many and many-to-many
line: Three names in one box, with commas in between.
need: Write foreign keys and a JOIN
time: 45 min
out: A table that stands in the middle, so you can ask from either side
where: signup-db
checked: 2026-12-30
---
## Explanation

The school has five bands. There’s a list on the wall of the music room.

```text
Light Bulb: Mei, Arlo, Dev
```

One day the drum kit breaks, and somebody needs to find everyone who plays drums. The list only has names. It doesn’t say who plays what. So it gets a little addition, Dev (drums). The next day it turns out Dev plays bass in another band.

There was nothing wrong on that list. It just had two things squashed into one box, who’s in this band and what they do in it.

### The side with many holds the number

Start with the easy one. A band has lots of songs and a song belongs to one band. That’s one-to-many.

The song’s row holds the band’s number, and that’s all it needs.

```sql
CREATE TABLE bands (
  id integer PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE songs (
  id integer PRIMARY KEY,
  band_id integer NOT NULL REFERENCES bands (id),
  title text NOT NULL
);
```

Do it the other way round, with the band’s row remembering its songs, and you need `song1`, `song2` and `song3`. The fourth song has nowhere to go. That’s why the foreign key always goes on the side there are many of. Look across from there and you only see one, and one fits in one box.

You don’t have to memorise it. Ask once from each end. How many songs does a band have? How many bands does a song belong to? Whichever one gets the answer “one”, the number goes in its row.

### Many at both ends, and one box won’t do

What about bands and musicians? A band has several people, and a person can be in several bands. The answer’s “several” from both ends, so whichever side you put the number on, it doesn’t fit.

People usually make do in one of two ways. One is commas, with all the names in one box. Then you can only search for letters. Look for Dev and you get Devika as well. To take somebody out, you have to cut up the text, remove a piece and stick the rest back together. And if you write in someone who doesn’t exist, nobody stops you.

The other way is more boxes, `member1` to `member4`. The day a fifth person turns up, you either change the table or talk them out of music.

### Put another one in the middle

Don’t write it on either side. Make another table, where a row only says one thing. Who, in which band.

```sql
CREATE TABLE musicians (
  id integer PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE band_members (
  band_id integer NOT NULL REFERENCES bands (id),
  musician_id integer NOT NULL REFERENCES musicians (id),
  instrument text NOT NULL,
  PRIMARY KEY (band_id, musician_id)
);

INSERT INTO bands VALUES (1, 'Light Bulb'), (2, 'Detention');
INSERT INTO musicians VALUES (1, 'Mei'), (2, 'Arlo'), (3, 'Dev');
INSERT INTO band_members VALUES
  (1, 1, 'guitar'), (1, 2, 'vocals'), (1, 3, 'drums'), (2, 3, 'bass');
```

It’s called a join table. It turns one many-to-many into two one-to-manys. A band has many rows in it, and so does a person.

The primary key is the two columns together, so nobody can be put down twice in the same band.

### And there’s finally somewhere to say what they do

The instrument didn’t belong on either side. Put it on Dev, and is he the drummer or the bass player? Put it on the band, and who’s that about? It says something about Dev being in Light Bulb, so the table in the middle is just the place.

When they joined, whether they’re the leader, how the money gets split. All of that lives here too.

Sometimes the middle table collects so much that it earns a name of its own. Nobody calls the one between children and classes “child class”. They call it a signup. If you can think of a decent name for it, you’ve most likely found the right thing. And if somebody can leave and come back, and you want to keep both stretches, the two columns together aren’t unique any more. That’s when it gets an ID of its own.

### You can ask from either side

To see who’s in Light Bulb, start in the middle and join the musicians. To see which bands Dev’s in, start in the middle and join the bands.

```sql
SELECT bands.name, band_members.instrument
FROM band_members
JOIN bands ON bands.id = band_members.band_id
WHERE band_members.musician_id = 3
ORDER BY bands.id;
```

Light Bulb, drums. Detention, bass. Two rows, and no commas to cut.

The primary key `(band_id, musician_id)` brings an index that’s handy for looking up a band, and not much help for looking up a musician. If you’ll often ask from that side, add one on `musician_id`.

### And one-to-one?

There’s that too. One person has one health form. Most of the time you can keep it in the same row and not split it at all. If you do split it, it’s usually because only a few people may see that part, or it’s so big it gets in the way. Then put a `UNIQUE` on the foreign key over there, so there can only be one.

| Answers from both ends | Where it goes |
|---|---|
| One, several | The number goes in the table with several |
| Several, several | A table in the middle with two numbers |
| One, one | In the same table, until there’s a reason to split |

## Topic · One-to-many and many-to-many

### Before we start

1. Have you seen a spreadsheet with several names in one box, separated by commas? How did people find anything in it?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list carries on with the `signup-db` folder from the SQL list. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -l`. If it lists a few databases, you're set. No folder, or it won't connect? Do “Install Postgres and connect”, the first topic in SQL and Postgres, then come back.

These topics have a database of their own called `signup_design`. If it isn't among the names you just listed, run `createdb signup_design`. If it's there from an earlier topic in this list, carry on with it. If it isn't yours, or you're not sure, leave it alone. Choose another name and use it wherever you see `signup_design` below.

From now on, always say which database a file goes to, `psql -d signup_design -f file.sql`. If you took the Docker way, it's `psql -d signup_design < file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old thing you asked it to drop was never there.

The tables all go in a schema called `design`, which is like a drawer in the database. Every file starts with this, so when you change your design, you just run the whole file again.

```sql
SELECT current_database() = 'signup_design' AS ok \gset
\if :ok
\else
  \echo Stop: this is not signup_design. Nothing was changed.
  \quit
\endif

DROP SCHEMA IF EXISTS design CASCADE;
CREATE SCHEMA design;
SET search_path TO design;
```

The first half guards the door. Connect to the wrong database and it stops right there. The second half throws out the `design` drawer and everything in it, along with anything outside that leans on it, such as a view that reads from it. So keep nothing in this database but the practice for this list. Queries you want to try go at the end of the same file, and then you run all of it again. If you look from another window, type `SET search_path TO design;` first, or it'll say there's no such table.

Make `teachers.sql`. It starts with the block above, then this. The teachers' names are squashed into one box on purpose.

```sql
CREATE TABLE messy_courses (id integer PRIMARY KEY, name text, teachers text);

INSERT INTO messy_courses VALUES
  (1, 'English', 'Zara,Kim'),
  (2, 'Maths', 'Kim'),
  (3, 'Coding', 'Hugh,Kimberley'),
  (4, 'Physics', 'Zara; Hugh');
```

The fourth row has a semicolon where the others have a comma. That's on purpose too.

### Quick checks

1. (Step 1) You look for Kim's courses with `LIKE '%Kim%'`. What's wrong with that?
2. (Step 2) A course has several classes. Does the foreign key go on the course's side or the class's?
3. (Step 3) A teacher has several courses and a course has several teachers. How many tables do you need?
4. (Step 4) “Lead or assistant in this course.” Which table does that column go in?

### Goals

- Ask once from each end and tell one-to-many from many-to-many.
- Put the number on the right side for one-to-many, and add a table in the middle for many-to-many.
- Put what belongs only to a pair in the table in the middle.

### Leave out

Relationships that tie three things together, tree-shaped relationships, drawing software and storing relationships from code.

### References

<https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK>
<https://www.postgresql.org/docs/current/indexes-multicolumn.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Find the courses Kim teaches with `LIKE`. Then say what it would take to remove Kim from English | 3 courses come out and Coding is wrong. I can say which characters would have to change, and which two separators I'd run into |
| 2 | Do the one-to-many first. Each course has several classes. Make `courses` and `classes`, and give English one on Saturday and one on Sunday | The foreign key is in `classes`. I can say why a second class wouldn't fit if it were in `courses` |
| 3 | Then the many-to-many. Make `teachers` and a table in the middle called `course_teachers`, and split the four rows above into it | The middle table has 7 rows. Putting the same teacher down for the same course twice is turned away |
| 4 | Ask once from each side, which courses Kim teaches and who teaches Coding. Then add whether they're the lead or an assistant | Kim has English and Maths. Coding has Hugh and Kimberley. Kim is an assistant in English and the lead in Maths, both at the same time |

### Tutor notes and answer key (for the AI only)

**Step 1**

Let me run the search first, then ask who Kimberley is. With several things in one box, all the database sees is a piece of text. It can't count the people or tell that a name's wrong. Hints in order: `WHERE teachers LIKE '%Kim%'`. In the Coding row, which letters matched? If you cut the fourth row at the commas, does it come apart?

Ask before moving on: If you stored an array or some JSON, couldn't you look them up one by one?

Listen for: Postgres has both and you can search them. But nobody stops a misspelt name, changing a teacher's name means changing it in many places, and there's still nowhere for their phone number. Something you need to look after in its own right belongs in a table.

**Step 2**

Have me ask once from each end and write down the answers before I make anything. A class belongs to only one course, so that fits in one box and the number goes on the class's side. Hints in order: `courses` only needs an ID and a name. `course_id integer NOT NULL REFERENCES courses (id)`. A class also has a day and a number of places. Put all four courses into `courses` with the same IDs as before, because we need them later.

Ask before moving on: What happens if you put `class_id` in `courses`?

Listen for: A course only has room for one class. For a second you'd have to copy the course into another row, or add another column.

**Step 3**

Give the request only, and first have me say what one row of the middle table is. One row is “one teacher teaching one course”. The primary key is both columns together, `PRIMARY KEY (course_id, teacher_id)`. Hints in order: there are four teachers, Zara, Kim, Hugh and Kimberley, so number them 1 to 4. Split them row by row, two for English, one for Maths, two for Coding and two for Physics. Only the two numbers, no names. The seven rows are (1,1), (1,2), (2,2), (3,3), (3,4), (4,1) and (4,3).

Ask before moving on: Could you put a separate `UNIQUE` on each column?

Listen for: No. Then a course could only have one teacher and a teacher could only have one course. They have to be together inside one pair of brackets.

**Step 4**

Give the request and not the syntax. Both queries start from the middle table and join the other side. Lead or assistant is about this teacher in this course, so it goes in the middle table, `role text NOT NULL`, and only `'lead'` and `'assistant'` are allowed. Hints in order: join whichever side you need the names from. Change the `CREATE TABLE`, add the column and `CHECK (role IN ('lead', 'assistant'))`, fill it in for the seven rows and run the whole file again. What the two Coding teachers are is up to me. Last, have me remove Kim from English with a single `DELETE`, and see that the middle table has 6 rows left and Kim is still there.

Ask before moving on: What goes wrong if `role` is in `teachers`?

Listen for: Kim could only be one of them, but is an assistant in English and the lead in Maths.

### Quick check answers (for the AI only)

1. It finds Kimberley as well. It's only looking for letters.
2. The class's, the side there are many of.
3. Three, one for each side and one in the middle.
4. The one in the middle.

### Common mistakes (for the AI only)

- Storing the teacher's name again in the middle table. It lives in `teachers`. Join it when you need it.
- No primary key or unique constraint on the middle table, so a pair goes in twice and the count is too high.
- Calling it `course_teacher_mapping_table`. Think about what the thing itself is called, like a signup, a booking or a loan.
- Joining two one-to-manys at once and adding up, so the numbers double. First check what one row is.

### Explain it back

The request says “an order has one voucher”. Do you ask anything before you start? What? How do you model a many-to-many relationship?

For the AI only: Ask whether vouchers might be combined later. If there's only ever one, the order holds its number. If there may be several, it needs a table in the middle. Changing from one to the other is a lot of work and asking is cheap. For many-to-many, use a third table that has one row per pair. It holds a foreign key to each side, and anything that belongs to the pair itself, like a role.

### Next

Keep each fact in one place
