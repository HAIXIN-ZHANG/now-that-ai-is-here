---
name: Keep each fact in one place
line: The room’s changed. Three rows got fixed and the fourth got missed.
need: Write foreign keys, a JOIN and an INSERT
time: 45 min
out: One big table that argues with itself, split into small ones that all say the same thing
where: signup-db
checked: 2026-12-30
---
## Explanation

Fran organises the bulk-buy for the street. It’s all in one big spreadsheet, with a line for every order. Who, house number, phone, what they bought, the price, how many.

In March, Rosa moved from number 2 to number 7. Fran changed it on Rosa’s latest order and couldn’t be bothered with the ones above. In April, whoever was doing the eggs went by the spreadsheet. Half of them went to number 7 and half to number 2. The new people at number 2 didn’t say a word. They took them in.

There are two addresses in there, and a database can’t tell which is real. They’re both for Rosa, and they’re both perfectly clear.

### Copy it eight times, change it eight times

What’s at the bottom of this is that “where Rosa lives” is one fact, and it’s written down eight times.

A table like that goes wrong on three occasions.

- **When you change something**, you miss a row, and now there are two versions of one fact.
- **When you add something**, a new neighbour has joined and hasn’t ordered yet. There’s no row to put their address in.
- **When you delete something**, you cancel Mr Osman’s only order, and his phone number goes with it.

Nobody’s been careless. The table expects people to remember every place, every time.

### One question. What decides it?

Go through it column by column. If I know what, do I definitely know this?

Once you know which neighbour it is, you know the house and the phone number, whatever they’ve bought. Once you know what the thing is, you know what it’s called and what it costs now. The only things that depend on this order are who, what and how many.

Whatever decides it, that’s where it goes.

```sql
CREATE TABLE neighbours (
  id integer PRIMARY KEY,
  name text NOT NULL,
  house integer NOT NULL,
  phone text
);

CREATE TABLE goods (
  id integer PRIMARY KEY,
  name text NOT NULL UNIQUE,
  price numeric(6, 2) NOT NULL
);

CREATE TABLE orders (
  id integer PRIMARY KEY,
  neighbour_id integer NOT NULL REFERENCES neighbours (id),
  good_id integer NOT NULL REFERENCES goods (id),
  quantity integer NOT NULL,
  unit_price numeric(6, 2) NOT NULL
);
```

When Rosa moves, you change one row in `neighbours` and all her orders are right. A new neighbour can go in without ordering anything. Delete an order and the person’s still there.

The books call this normalisation, and there’s a first, second and third normal form. Leave the names for now. The question above is the part you’ll use.

### Hang on, the price is in there twice

If you’ve got sharp eyes, you’ll have seen a price in `goods` and another in `orders`. I’ve only just said one place, and here are two.

They look like the same fact and they’re two different ones. One is what eggs cost now, and that changes. The other is what Rosa paid for each carton in March. That was settled on the day, and it’ll be that number for ever.

Suppose the order didn’t keep it and you always looked up today’s price. Eggs go up in May, and the March accounts go up with them. Fran will find that everybody paid a good deal more in March than anyone remembers, and won’t be able to find out where.

So when you’re deciding whether to keep another copy, it’s not about whether they look the same. It’s **if one changes, should the other change too?** If it should, it’s one fact, and it goes in one place. If it shouldn’t, it’s a record of how things were, and you keep it. The address you posted something to, the name on a contract and the price it sold for are all that kind.

### If you can work it out, don’t store it yet

What an order comes to is the price times how many. Work it out when you need it. Make it a column, change how many and forget the total, and you’ve got two versions again.

Some numbers do get stored, like the likes on a post, because counting them every time is too slow. That’s a debt you’ve taken on deliberately. Before you do, settle three things. Which one’s right, who keeps the other up to date and how you rebuild it when they don’t match. People who do it from day one usually can’t tell you any of the three.

If you’d like to see the big table as it used to be, you don’t need to store one. Join them when you ask. Or give that query a name, which is called a view. It looks like a table and there isn’t a single row in it. Every time, it goes and gets them from where they live.

### Don’t get carried away

After a while somebody will want to make house numbers a table, and days of the week as well. Ask whether a house has anything of its own to record. If there’s a spot where parcels go at each one, then yes, split it. If it’s only a number, leave it where it is.

| The same thing in two places | When one changes, the other | So |
|---|---|---|
| Rosa’s house number on every order | Should change | Only keep it with the neighbour |
| The price of eggs on every order | Shouldn’t change | Keep it. That’s what it cost then |
| What an order comes to | Should change | Work it out when you need it |

## Topic · Keep each fact in one place

### Before we start

1. Is there anyone in your contacts who's in there twice, with two different numbers?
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

Make `flat.sql`. It starts with the block above, then this. It's like something exported from a spreadsheet, with everything in one table.

```sql
CREATE TABLE flat (
  id integer PRIMARY KEY,
  student text NOT NULL,
  email text NOT NULL,
  course text NOT NULL,
  room text NOT NULL,
  price numeric(8, 2) NOT NULL,
  people integer NOT NULL
);

INSERT INTO flat VALUES
  (1, 'Lin',      'lin@example.com',   'English', 'A1', 80, 1),
  (2, 'Joe',      'joe@example.com',   'English', 'A1', 80, 2),
  (3, 'Priya',    'priya@example.com', 'English', 'A2', 80, 1),
  (4, 'Lin',      'lin@example.com',   'Maths',   'B2', 90, 2),
  (5, 'Priya',    'priya@example.com', 'Maths',   'B2', 90, 1),
  (6, 'Lin Chen', 'lin@example.com',   'Coding',  'B2', 120, 1);
```

### Quick checks

1. (Step 1) The same course has two different rooms written down. Does the database complain?
2. (Step 2) How do you decide which table the room belongs in?
3. (Step 3) A signup keeps a copy of the price at the time. Is that a duplicate?
4. (Step 4) Should “places left” be stored in a column?

### Goals

- Find what's been written down several times in a big table, and where it already disagrees.
- Ask what decides each column, split them into a few tables and move the data without losing a row.
- Tell a duplicate from a record of the time, and say why the price paid needs a copy.

### Leave out

The formal definitions of normal forms, keeping extra copies for speed on purpose, and moving data in a system people are using.

### References

<https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK>
<https://www.postgresql.org/docs/current/dml-insert.html>
<https://www.postgresql.org/docs/current/tutorial-views.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Use two queries to find where it disagrees, which course has more than one room and which email has more than one name. Then try to add Physics, which nobody has signed up for | English has 2 rooms and `lin@example.com` has 2 names. I can say why Physics won't go into this table |
| 2 | Ask what decides each column and split it into three tables, students, courses and signups. Settle who's right about the disagreements first, then move the data | 3 rows of students, 3 of courses and 6 of signups. Physics goes in now |
| 3 | Move English to C1 by changing one row, and all three signups are right. Then put English up to 95 and see what the three earlier ones paid | All three English signups come out with C1, and what they paid is still 80 |
| 4 | Make a view called `signup_list` that looks like the big table did. Then say whether “places left” should be stored | The view returns 6 rows. When I change a student's name, it changes in the view. I can say how many rows are stored in the view |

### Tutor notes and answer key (for the AI only)

**Step 1**

Don't split anything yet. First see how bad it's got. `count(DISTINCT room)` counts how many different rooms there are. The database doesn't know that “one room for each course” is a rule, so it doesn't complain. Hints in order: group by course with `HAVING count(DISTINCT room) > 1`. Do it again by email and count the names. When you add Physics, what goes in `student`?

Ask before moving on: Can you tell from the table whether English is really in A1 or A2?

Listen for: No. Both sound equally sure. You have to go and ask somebody. Two rows saying A1 doesn't make it right either.

**Step 2**

Have me sort them first. What decides the student and the email? The room and the price? The number of people? For this practice the two disagreements are settled like this. English is in A1, and `lin@example.com` is Lin. Have me say that we asked and didn't guess. The three tables are `students (id, name, email)`, `courses (id, name, room, price)` and `signups (id, student_id, course_id, people, unit_price)`. The email and the course name get `UNIQUE`, and there are two foreign keys. Use `GENERATED ALWAYS AS IDENTITY` for the IDs. Students can be moved like this: `INSERT INTO students (name, email) SELECT DISTINCT ON (email) student, email FROM flat ORDER BY email, id;`. `DISTINCT ON (email)` keeps only the first row for each email, which is number 1, “Lin”. Hints in order: fix the disagreements in `flat`, then move. For courses use `SELECT DISTINCT course, room, price`. For signups start from `flat`, join students by email and courses by name, and fill in the IDs. The price at the time goes in `unit_price`. Count as soon as it's moved. There should still be 6 signups and 8 people in all. If not, the join has lost some or made extra ones. For Physics: `INSERT INTO courses (name, room, price) VALUES ('Physics', 'B1', 90);`.

Ask before moving on: Does the room need a table of its own?

Listen for: It's only a name for now, so a column will do. Split it later if you need to record how many it seats or who's using it.

**Step 3**

Have me guess whether changing the price in `courses` changes what the three earlier signups paid. The room is one fact and should change everywhere, so it's only kept with the course. The price paid is a record of that day and shouldn't change, so the signup keeps a copy. Hints in order: two `UPDATE`s that change 1 row each. When you look, take the room from `courses` and what they paid from `signups`. Show both prices, one 95 and one 80.

Ask before moving on: What about the room in the confirmation email? Should you keep what it was at the time?

Listen for: It depends what for. The student needs to go to the room it's in now, so look that up. If somebody says “your email said A1”, you need the email that was sent.

**Step 4**

A view gives a query a name. It stores no data and fetches it every time. `CREATE VIEW signup_list AS SELECT …`, with two `JOIN`s to bring back the name, email, course and room. Hints in order: write it as an ordinary `SELECT` and get that right, then put `CREATE VIEW … AS` in front. Change a name with `UPDATE students …`. Look at the view again, with no need to rebuild it.

Ask before moving on: When is it worth storing a “places left” column?

Listen for: If counting it is accurate and fast enough, don't. If you do, settle whether the list or that column is right, who updates it and how to rebuild it. When it's there so people can race for places, taking one off has to be in the same transaction as the signup.

### Quick check answers (for the AI only)

1. No. It doesn't know a course should only have one room.
2. Ask what decides it. If you know the course you know the room, so it goes with the course.
3. No. It's a record of the time, and it shouldn't change when the course goes up later.
4. Not yet. Take the number signed up from the total. If you store it, you have to make sure both change together.

### Common mistakes (for the AI only)

- Moving with `DISTINCT` and not counting. There are 4 courses now, because English had two rooms. Settle the disagreements first.
- Matching people by name, so two with the same name become one.
- Removing the price paid as a duplicate. When the course goes up, all the old accounts change.
- Splitting it into a dozen tables and joining seven of them every time. If it has nothing of its own to record, leave it where it was.

### Explain it back

A colleague says, “The price is in the order and in the product table. That's a duplicate, let's remove one.” What do you say? When is it fine to store the same value twice?

For the AI only: Ask whether old orders should change when the product goes up. They shouldn't. One is the list price now and the other is the price on the day it sold. They're two facts and both stay. It's fine to store a value twice when it's really a different fact, like the price on the day of the sale, or when I copy it for speed and I know which copy is right and how to rebuild the other.

### Next

Delete it, or mark it deleted
