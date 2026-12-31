---
name: Transactions: all of it or none of it
line: They dropped the old one and never got the new one. Now they’re in nothing.
need: Write UPDATE and INSERT, and have met a CHECK constraint
time: 50 min
out: A course swap that can’t stop halfway, and a way to take a seat that holds up when two people grab at once
where: signup-db
checked: 2026-12-30
---
## Explanation

Zoe and Kit are swapping stickers. They’ve shaken on it, three stars for one whale that glows in the dark. Zoe hands over her stars. Kit’s reaching into his bag for the whale when the bell goes.

All through maths, Zoe is three stars down and hasn’t had so much as a glimpse of a whale. Kit has the stars. Kit also has the whale.

The dangerous part of a swap is the middle. You’ve given yours and haven’t got theirs. A bell, a power cut or an error message at that moment leaves you with something nobody ever agreed to.

### Tie several things into one

```sql
CREATE TABLE stickers (
  owner text NOT NULL,
  kind text NOT NULL,
  n integer NOT NULL CHECK (n >= 0),
  PRIMARY KEY (owner, kind)
);

INSERT INTO stickers VALUES
  ('Zoe', 'star', 8), ('Zoe', 'whale', 0),
  ('Kit', 'star', 0), ('Kit', 'whale', 1),
  ('newsagent', 'sticker pack', 1);

BEGIN;
UPDATE stickers SET n = n - 3 WHERE owner = 'Zoe' AND kind = 'star';
UPDATE stickers SET n = n + 3 WHERE owner = 'Kit' AND kind = 'star';
UPDATE stickers SET n = n - 1 WHERE owner = 'Kit' AND kind = 'whale';
UPDATE stickers SET n = n + 1 WHERE owner = 'Zoe' AND kind = 'whale';
COMMIT;
```

Everything from `BEGIN` to `COMMIT` is one transaction. The four statements are tied together, and they all count from the moment you say `COMMIT`. If the connection drops before that, or the power does, or you type `ROLLBACK`, none of the four ever happened. Zoe still has her stars.

When you don’t write `BEGIN`, each statement is a little transaction of its own. A single `UPDATE` that changes a hundred rows won’t stop at fifty. You only need to do the tying when it takes several statements to get one thing done.

### One of them goes wrong

They try another swap. Kit’s out of whales, so taking one away would make it minus one. `CHECK` won’t have it, and that statement gives an error.

The first two went through fine. Type the next one and you get `current transaction is aborted, commands ignored until end of transaction block`. The bundle’s broken. It isn’t listening to anything else until you finish it off. Even if you type `COMMIT` now, it answers `ROLLBACK`.

It seems a bit harsh, but it’s doing you a favour. It won’t let you go on building on something that’s only half done.

It’s the same in a program. After an error you `ROLLBACK`, and then you give the connection back. The usual libraries have this ready made. You put your statements in a block. If it gets to the end, it commits for you, and if something’s thrown, it rolls back. Use that. It’s more reliable than remembering.

### What do other people see before you commit?

Look from another window before you’ve typed `COMMIT` and everything’s as it was. Nobody can see the half you’re holding. That’s good. You don’t want anyone making plans around a number that hasn’t been agreed yet.

Look from inside and you see your own changes. So if two windows show two different numbers, don’t panic. Most likely one of them hasn’t committed.

But if somebody else wants to change that same row, they have to wait. You’ve changed it, so you’ve got the lock on it until you finish. That gives you an important rule. Keep a transaction to database work, get in and get out. Don’t call some outside service in the middle. Don’t wait for a user to click OK. And certainly don’t go to lunch.

### Two people see “one left”

The newsagent has one pack of stickers. Two kids ask two different people behind the counter, “Got any left?” Each has a look. “Yep, one.” Both kids pay.

Programs get written like that too. Look up how many are left. If that’s enough, take one off and write it back. Two requests come in one on the heels of the other. Both see 1, both think that’ll do, and both write 0. There’s no error. It’s just been sold twice.

Putting `BEGIN` and `COMMIT` around it won’t stop that. By default in Postgres, each statement sees whatever had been committed at that moment. When each of them looked, there really was a pack.

The way out is not to have two steps. Put “is there enough” and “take one off” in the same statement.

```sql
UPDATE stickers SET n = n - 1
WHERE owner = 'newsagent' AND kind = 'sticker pack' AND n >= 1;
```

If two people come at once, the second has to wait for the first to finish. Then it checks the condition again against the newest number. That’s 0 now, so there’s no match, and what comes back is `UPDATE 0`. See that 0 and you know you missed out.

Sometimes the condition won’t fit in one statement. Then use `SELECT … FOR UPDATE` to lock the row first, and take your time deciding. Anyone else who wants to change it has to queue. If one statement will do it, use one statement.

### What it can’t help you with

| It looks after | It doesn’t look after |
|---|---|
| Several statements all working or none of them | The email you’ve sent or the card you’ve charged. Those don’t come back |
| Still being there after a power cut, once you’ve committed | Whether what you committed was right |
| Nobody seeing it half done | You leaving it open and forgetting about it |

So a thing like sending an email goes after the `COMMIT`. Send it first, and if the commit then fails, somebody’s holding a letter congratulating them on their place, and they’re not on the list.

## Topic · Transactions: all of it or none of it

### Before we start

1. Have you ever paid and not received the thing, or picked a seat and never got the ticket?
2. Do you still have the `signup-db` folder? Which way did you install Postgres, with Postgres.app, the Windows installer or Docker?

### Starting code

This list shares one folder, `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`, which says which database you're in. If the answer is `signup`, or the other name you gave it back then, you're set. If it's anything else, stop. This list drops tables and builds them again, and that mustn't happen in somebody else's database. No folder, or it won't connect? Do the first topic in this list, “Install Postgres and connect”, then come back.

If you took the Docker way, type `psql < file.sql` wherever you see `psql -f file.sql`. Lines that start with `NOTICE` are reminders, not errors. On a first run, for instance, it mentions that the old table you asked it to drop was never there.

Make `tx.sql`. This time the number of places left is stored in a column, so it's easy to watch people race for them.

```sql
DROP TABLE IF EXISTS tx_signups, tx_courses;

CREATE TABLE tx_courses (
  id bigint PRIMARY KEY,
  name text NOT NULL,
  remaining integer NOT NULL CHECK (remaining >= 0)
);

CREATE TABLE tx_signups (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES tx_courses (id),
  student text NOT NULL
);

INSERT INTO tx_courses VALUES (1, 'English', 3), (2, 'Maths', 0), (3, 'Coding', 1);
INSERT INTO tx_signups (course_id, student) VALUES (1, 'Lin');
```

Then make `see.sql`, for looking at the result each time.

```sql
SELECT id, name, remaining FROM tx_courses ORDER BY id;
SELECT id, course_id, student FROM tx_signups ORDER BY id;
```

Last, make `swap.sql`. Lin wants to move from English to Maths, and Maths is full.

```sql
UPDATE tx_courses SET remaining = remaining + 1 WHERE id = 1;
UPDATE tx_courses SET remaining = remaining - 1 WHERE id = 2;
UPDATE tx_signups SET course_id = 2 WHERE id = 1;
```

`psql -f tx.sql` takes you back to the start. It only drops the two tables whose names start with `tx_`.

### Quick checks

1. (Step 1) Three statements run separately and the middle one fails. Is the first one's change still there?
2. (Step 2) Three statements are tied together, and the middle one answers `UPDATE 0`. You type `COMMIT`. Do the other two count?
3. (Step 3) You've changed the row for English and haven't committed. A colleague wants to change the row for Maths. Do they have to wait for you?
4. (Step 4) The statement only takes one off. It doesn't say “if there's a place left”, and the table has no `CHECK`. Two people go for the last place at once. What's left?

### Goals

- Tie several SQL statements into one thing and undo all of it if something fails.
- Say what I see and what others see before a commit, and who's waiting for whom.
- Take a seat with one statement that can't oversell, and tell from its row count whether I got it.

### Leave out

Other isolation levels, tracking down deadlocks, savepoints and opening a transaction from a program.

### References

<https://www.postgresql.org/docs/current/tutorial-transactions.html>
<https://www.postgresql.org/docs/current/transaction-iso.html>
<https://www.postgresql.org/docs/current/explicit-locking.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `tx.sql`, then `swap.sql`, and use `see.sql` to look at the mess | The middle one fails. English has gone up to 4, Maths is still 0 and Lin is down for Maths. I can say which three things don't match |
| 2 | Start again. Put `BEGIN` at the top of `swap.sql` and `COMMIT` at the bottom, then run it | I've seen `current transaction is aborted`. The last line is `ROLLBACK`. English is 3 and Lin is still in English |
| 3 | Open two terminals with `psql` in both. A types `BEGIN` and takes 1 off Coding without committing. B looks, then changes the same row | B still sees 1. B's change just sits there and only answers once A finishes. I can say what B is waiting for |
| 4 | Start again. First oversell a seat by following the tutor notes. Then make taking a seat one statement and race again from two terminals | The first time there are two more people on the list for one place. The second time the first gets `UPDATE 1`, the second gets `UPDATE 0` and there are 0 left |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me guess whether the third statement runs after the middle one fails. By default `psql -f` carries on after an error. Without `BEGIN`, each statement counts by itself, and an earlier one isn't undone because a later one failed. Hints in order: how many should English have left? Did Maths lose one? Which course is Lin in now?

Ask before moving on: Did the `CHECK` on Maths do its job?

Listen for: Yes, it kept the places from going below zero. But it only looks after that statement, not the whole swap.

**Step 2**

Run `tx.sql` first to go back to the start. If a statement fails after `BEGIN`, the bundle is broken. Nothing after it is listened to, and `COMMIT` answers `ROLLBACK`. Hints in order: `BEGIN;` on the first line and `COMMIT;` on the last. Read down the screen. What did each one say? Which word is on the last line? Then have me make the target Coding, number 3, and run it all from the start to see what success looks like. English 4, Coding 0, Lin in course 3 and `COMMIT` at the end.

Ask before moving on: In a program, you print the error to a log and go on using the same connection. What happens?

Listen for: The bundle isn't finished, so every statement after it is refused. It needs a `ROLLBACK` first.

**Step 3**

Run `tx.sql` first. Both terminals need `source ./pg.sh` and then `psql`. An extra `*` in the prompt, as in `signup=*#`, means a transaction is open. Go in this order, one statement at a time.

| Who | Types |
|---|---|
| A | `BEGIN;` then `UPDATE tx_courses SET remaining = remaining - 1 WHERE id = 3;` |
| B | `SELECT remaining FROM tx_courses WHERE id = 3;` |
| B | `UPDATE tx_courses SET remaining = remaining + 5 WHERE id = 3;` |
| A | `COMMIT;` |

Nobody else can see what isn't committed. If A has changed a row and hasn't finished, B has to wait to change it. After A commits, B carries on from the newest number, so it ends as 0 + 5 = 5. Hints in order: B hasn't frozen, it's waiting. Is there a `*` in A's prompt? As soon as A finishes, B answers.

Ask before moving on: A types `BEGIN` and the `UPDATE`, then goes to a meeting. What happens?

Listen for: Everyone who wants to change that row queues up behind them. So keep transactions short, and don't wait for people or call outside services inside one.

**Step 4**

Run `tx.sql` first. For the first race, both terminals look before either one writes, then each goes ahead because there seemed to be enough.

| Who | Types |
|---|---|
| A and B | `BEGIN;` then `SELECT remaining FROM tx_courses WHERE id = 3;`. Both see 1 |
| A | `UPDATE tx_courses SET remaining = 0 WHERE id = 3;`, `INSERT INTO tx_signups (course_id, student) VALUES (3, 'A');`, `COMMIT;` |
| B | The same three, with `'B'` as the name |

A program that sees 1, does the subtraction itself and writes 0 back is doing exactly this. Both sides had a transaction and it still oversold. For the second race run `tx.sql` again and take the seat with one statement, `UPDATE tx_courses SET remaining = remaining - 1 WHERE id = 3 AND remaining >= 1;`. Look at the row count first. If it's 1, `INSERT` and `COMMIT`. If it's 0, `ROLLBACK`. Hints in order: B's statement waits for A. When its turn comes it checks the condition again with the newest number. If it says 0, don't add anyone to the list.

Ask before moving on: Suppose you write `remaining = remaining - 1` without the condition after it. Can it oversell?

Listen for: This table has a `CHECK`, so going below zero is an error and it can't. The condition is still better. Missing out just gives a 0, which is easier for a program to handle. Keep both.

### Quick check answers (for the AI only)

1. Yes. It had already counted.
2. Yes. Touching no rows isn't an error, so nothing's undone for you. You have to notice it and `ROLLBACK` yourself.
3. No. The lock is only on the row you changed.
4. Minus one. The two queue up, one takes one off and then so does the other, and nobody asks whether there's enough.

### Common mistakes (for the AI only)

- B doesn't respond, so I close the terminal. See whether A has finished first.
- Typing on after an error in a transaction, having everything refused and thinking the database is broken. Type `ROLLBACK;` first.
- Not looking at how many rows `UPDATE` changed, and adding everyone to the list whether they got a seat or not.
- Sending the email inside the transaction. If the commit fails, the email can't be called back.

### Explain it back

Why should dropping one course and joining another be in one transaction? What about the confirmation email? How would you stop two people from taking the last seat?

For the AI only: The places on both sides and the list have to change together. Stop halfway and the person's in neither, or the numbers don't match. The email goes after the commit because it can't be unsent. For the last seat, do the check and the update in one statement. Subtract one only where at least one is left. If it changes zero rows, the seat is gone.

### Next

Why an index is faster
