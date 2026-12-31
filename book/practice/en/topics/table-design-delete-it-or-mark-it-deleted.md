---
name: Delete it, or mark it deleted
line: They cancelled, and now they’d like to come back. It says they’re already signed up.
need: Write unique constraints and foreign keys, and have inserted, selected, updated and deleted
time: 50 min
out: Signups you can cancel, come back to and really clear out when you have to
where: signup-db
checked: 2026-12-30
---
## Explanation

The community choir has a members’ book. When somebody stopped singing, the choir leader tore out their page.

At the end of the year they made a photo book, with the names from every concert. There are twenty-three people in the picture from the spring one. There are nineteen pages in the book. Second row, third from the left, has the happiest face in the whole choir. Nobody could think what they were called.

The next year another four left. The leader had learned from that and didn’t tear out a thing. A note went in the corner of the page, “no longer a member”. Then it was time to tell everyone about the next concert, and all nineteen heard about it. That includes the four who’d moved up the coast to be near the grandkids.

### Two ways to do it, and each costs you something

Tearing out the page is `DELETE`. The row’s gone, and if anyone asks later, you can’t tell them.

Writing in the corner is called a soft delete. The row’s still there, with a note that it doesn’t count any more. What you pay is different. From now on, every time you look, you have to remember to leave them out. Forget once, and the four up the coast get another invitation.

Neither one’s always right. First find out what people want when they say delete.

### A lot of deleting isn’t deleting

Leaving a choir, cancelling an order, taking something off sale, stopping a course. People say delete, and they mean something that really happened, at a certain time and sometimes for a reason. So write down what happened.

```sql
CREATE TABLE singers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text,
  joined_on date NOT NULL,
  left_on date
);
```

If `left_on` is empty, they’re still singing. If it’s filled in, that’s the day they left. It says one thing more than `is_deleted` would, which is when. And come the end of the year, somebody always asks.

The name matters too. `left_on`, `cancelled_at` and `closed_at` tell you straight away what happened. A column called `deleted` takes anything. In two years nobody will know whether they left, were typed in by mistake or were asked to go.

### Don’t count on everyone remembering

Every query needs a `WHERE left_on IS NULL`, and memory isn’t up to that. Give the people who are still singing a door of their own.

```sql
CREATE VIEW current_singers AS
SELECT id, name, phone, joined_on FROM singers WHERE left_on IS NULL;
```

Day to day you ask `current_singers`. You only go to `singers` when you want to dig through the past. The view doesn’t store anything. It just remembers that condition for you.

Somebody new won’t know the door’s there, and they’ll go straight to the big table. So it’s worth saying so in the table’s notes, and worth having just one place in the code that touches the big table.

### They’ve left, and they’re still in the way

No two people should have the same phone number. Fair enough, so there’s a unique constraint. Six months later one of the four comes back from the coast. They sign up again and get an error. That phone number’s already taken.

The old row’s still there, still holding on to the number. But if you drop the constraint, somebody who double-clicks gets two rows again.

The rule you really want is that **among the people singing now**, no two have the same number. In Postgres you can write just that, and put it in place of the old constraint.

```sql
CREATE UNIQUE INDEX one_active_phone ON singers (phone) WHERE left_on IS NULL;
```

It’s called a partial index, and it only looks after the rows where `left_on` is empty. You can leave as often as you like. Only one of you can be singing at a time.

Think about foreign keys as well. People who’ve left are still in the table, so a new concert list can point at them just as before. The foreign key won’t object, because the row really is there.

### Some people do want it gone

One of the members stopped singing a long time ago. Her daughter gets in touch. Please delete my mother’s name and phone number.

If you write “no longer a member” now, you’ve said yes and done nothing. She wants it to be gone. In many places the law gives people a right to ask for that. How exactly it works, and whether there’s anything you have to keep, is for somebody who knows to say. It isn’t for whoever writes the code to decide on the spot.

But you’d still like to know how many people sang. The way in between is to wipe only what tells you who it was. What stays is that there was a person, who joined on this day and left on that one.

```sql
UPDATE singers SET name = 'Deleted member', phone = NULL WHERE id = 3;
```

The phone can be empty, so clear it. The name was made so it can’t be. It won’t let you empty that, so put in something that would do for anybody.

Whether you can still tell who it was depends on the other columns too. In a choir with a dozen people, “born 1958, bass” is about as good as a name.

That’s the table. There are other places, like exported spreadsheets, logs and backups. You usually can’t go through a backup changing one row at a time. So be clear about how long it lasts, and if you restore it before then, remember to do the deleting again.

### Ask these before you do anything

| Ask | If the answer’s yes |
|---|---|
| Did this really happen? | Write it down with a time, and don’t call it deleting |
| Was it only a typing mistake that nobody’s used? | Really delete it |
| Do other rows point at it? | Don’t delete it. Mark it as stopped |
| Is somebody asking for their personal details to go? | Really delete them, or wipe them until nobody can tell |
| Are you just worried you’ll regret it? | Keep it a few days, then really delete it, and write down the date |

The last one’s the most common, and the one that’s most likely to get no further. “Let’s just mark it for now.” Six years on, nine rows in ten are marked.

## Topic · Delete it, or mark it deleted

### Before we start

1. Have you ever deleted something in an app and got it back from the bin? Or deleted something and found it was still there?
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

Make `cancel.sql`. It starts with the block above, then this.

```sql
CREATE TABLE students (
  id integer PRIMARY KEY,
  name text,
  email text
);

CREATE TABLE signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id integer NOT NULL REFERENCES students (id),
  course text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, course)
);

INSERT INTO students VALUES
  (1, 'Lin', 'lin@example.com'),
  (2, 'Joe', 'joe@example.com'),
  (3, 'Priya', 'priya@example.com');

INSERT INTO signups (student_id, course) VALUES
  (1, 'English'), (2, 'English'), (3, 'English'), (1, 'Coding'), (3, 'Maths');
```

### Quick checks

1. (Step 1) If you cancel a signup with `DELETE`, can you still work out the cancellation rate at the end of the month?
2. (Step 2) You've added `cancelled_at`. Do the old queries need to change?
3. (Step 3) `UNIQUE (student_id, course)` is still there. Can somebody who cancelled sign up again?
4. (Step 4) A parent asks you to delete their child's details. Is filling in `cancelled_at` enough?

### Goals

- When I hear “delete”, ask first whether it's a cancellation, a typing mistake or personal details that have to go.
- Record a cancellation with a time, so old rows don't get into the list or stop anyone coming back.
- When personal details really have to go, say which places need changing and what can stay.

### Leave out

What a recycle bin looks like, keeping a history of every change, how long the law wants things kept and how to do backups.

### References

<https://www.postgresql.org/docs/current/indexes-partial.html>
<https://www.postgresql.org/docs/current/tutorial-views.html>
<https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK>
<https://www.oaic.gov.au/privacy/australian-privacy-principles/australian-privacy-principles-guidelines/chapter-11-app-11-security-of-personal-information>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Lin cancels English, with `DELETE` for now. Then the principal asks how many people ever signed up for English, and how many cancelled | It can only find 2 who signed up and can't say who cancelled. I can say which fact is missing |
| 2 | Start again. Add a `cancelled_at` column and cancel again. Look at the English list, then make a view with only the signups that still count | The table gives 3 rows and the view gives 2. The principal's two numbers are 3 and 1 |
| 3 | Lin wants to do English again. First insert it as before and see what it says. Then change the constraint so Lin can come back, but can't end up with two | I've seen `duplicate key`. After the change it works and English has 3 that count. A second click is still turned away. Lin has two English signups on record altogether |
| 4 | Priya's parent asks for the child's personal details to be deleted. Write down every place that needs changing, then do it in the tables. Last, fill in a table of which case gets which treatment | Priya's name and email are nowhere in the tables. The number who signed up for English hasn't changed. All four cases have a treatment and a reason |

### Tutor notes and answer key (for the AI only)

**Step 1**

Let me delete it the most direct way, then ask the principal's question. Cancelling is something that happened, at a certain time. Remove the row and it never did. Hints in order: `DELETE FROM signups WHERE student_id = 1 AND course = 'English';`. Does anything in the tables say “cancelled” now? It may be in a log, but who's going to go through that?

Ask before moving on: So should nothing ever really be deleted?

Listen for: No. If it was a typing mistake and nobody has used it yet, deleting it is just right. First ask which it is.

**Step 2**

Run `cancel.sql` first to go back to the start. Add `cancelled_at timestamptz` to the `CREATE TABLE`. It can be empty and has no default. To cancel is `UPDATE signups SET cancelled_at = now() WHERE …`, and the empty ones still count. From now on every query has another condition, and forgetting it once is one mistake, so make a view to remember it. Hints in order: include `cancelled_at IS NULL` in the condition, so you don't write a new time over an earlier cancellation. `CREATE VIEW active_signups AS SELECT … WHERE cancelled_at IS NULL;`. One query with `count(*)` and `count(cancelled_at)` gives both of the principal's numbers.

Ask before moving on: Why not an `is_cancelled` column with true or false?

Listen for: The time already tells you whether it's cancelled, and also when. Keep both and one day they won't match.

**Step 3**

Have me just insert another one and read the error. The rule we want is “only one that counts for the same person and the same course”. Use a partial unique index, `CREATE UNIQUE INDEX one_active_signup ON signups (student_id, course) WHERE cancelled_at IS NULL;`, in place of the `UNIQUE` in the table. Hints in order: the old one still has the spot. Take `UNIQUE (student_id, course)` out of the `CREATE TABLE` and put the index after it. Run the file from the top, with the cancellation, the new signup and the second try all at the end. Another way is to clear `cancelled_at` on the old row, as if it had never been cancelled. That works too, but then the cancellation never happened. Have me say why I'd choose one or the other.

Ask before moving on: What day does the new signup count from? If there's a waiting list, where do they go?

Listen for: The new row has its own `created_at`, so go by that. It's a question about the rules, so ask the school.

**Step 4**

Have me list the places before typing anything: the students table, exported lists, logs, emails that were sent, backups and chats with an AI. Filling in a cancellation time removes none of the details. To make it impossible to tell who it was, `UPDATE students SET name = NULL, email = NULL WHERE id = 3;`. The row stays because others point at it, and the counts stay right. Hints in order: what happens if you just `DELETE` student 3? The foreign key won't allow it, as signups still point there. Is there anything in the columns that are left that gives away who it was? Look with `SELECT * FROM students;` afterwards. The screen has to cope with somebody who has no name, and could show “Deleted student”. Have me fill in the last table. This is for reference.

| Case | What to do |
|---|---|
| A student cancels a signup | Record when |
| The front desk makes a typing mistake and notices straight away | Really delete it |
| A course stops running and people have signed up for it before | Record when it stopped, don't delete it |
| A parent asks for personal details to be deleted | Wipe whatever identifies them, or really delete it |

In a real system, what may be kept and for how long is for whoever looks after privacy, and it depends on the local law. This is only practice in the technical side, so don't draw legal conclusions for me.

Ask before moving on: Priya is still in last night's backup. What do you do?

Listen for: Backups aren't usually changed row by row. Write down how long it lasts, and if it's restored before then, do the deleting again. For that you need a list of which IDs were deleted, with only the IDs.

### Quick check answers (for the AI only)

1. No. The rows that were cancelled are gone.
2. Yes, or the cancelled ones get counted too. A view can keep the condition in one place.
3. No. The old row still has the spot. Change it so it only applies to the ones that count.
4. No. The details are all still there. Really delete them, or wipe them until nobody can tell who it was.

### Common mistakes (for the AI only)

- Adding `deleted_at` to every table because it's the standard here. First ask what deleting means for each one.
- A column called `deleted` that holds cancelled, expired and typed in by mistake.
- Forgetting to leave out the cancelled ones when counting places, so there's room and nobody can get in.
- Wiping only the students table when the name is also in a note on the signup.

### Explain it back

An AI suggests “Use soft delete for every table, it's the safest.” Do you agree? What's the cost of soft delete?

For the AI only: Not entirely. It protects you from a slip of the hand. But every query has to filter out the deleted rows, unique rules need a condition, and personal data is still there when someone asks you to remove it. First tell whether it's a cancellation, a mistake or something that has to be wiped, then use what suits each.

### Next

Stop here for now. That's all of the table design list. Next time somebody tells you what they need, don't build anything yet. Ask one thing first. What is one row?
