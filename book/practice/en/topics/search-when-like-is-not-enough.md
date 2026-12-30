---
name: When LIKE isn’t enough
line: The book’s right there on the shelf, and the search box says there isn’t one.
need: Being able to write SELECT and WHERE
time: about 50 min
out: A ruler for measuring search, and a score that went from 2 out of 11 to 7
checked: 2026-12-31
---
## Explanation

There used to be a video shop on our street. In the school holidays the owner’s nephew helped out. Callum took it seriously. That was the trouble.

Somebody would ask, have you got The Piano Player at Sea? He’d start at the first tape and look at every one until the last, find it, and hand it over with both hands.

The next one said, the piano player, the one at sea. He started at the first tape and looked at every one until the last. He came back and said no.

### He goes by the letters

On a lot of websites, the first version of the search box is Callum. In SQL he’s called `LIKE`. `%` means “anything at all can go here”, so with one at each end you’re asking for everything that has these letters somewhere in the middle:

```sql
CREATE TEMP TABLE tapes (title text, back text, rented integer);
INSERT INTO tapes VALUES
  ('Piano for Beginners, Tape 1', 'Keep your wrists loose', 2),
  ('The Piano Player at Sea', 'He never once got off the ship', 41),
  ('Titanic', 'A very big boat', 88),
  ('Cats', 'A musical', 12),
  ('Education', 'Growing up', 9),
  ('50% Luck', 'Casino comedy', 7);

SELECT title FROM tapes WHERE title LIKE '%Piano%';
SELECT title FROM tapes WHERE title LIKE '%Piano Player, Sea%';
```

The first one gives you two tapes. The second gives you none, because there isn’t a box in the shop with “Piano Player”, a comma, a space and “Sea” on it, all in a row like that.

He hasn’t done anything wrong. Neither has the customer.

### How people talk

People put in an extra space. They say two words the other way round, or type `titanic` without a capital. They say “the one with the boat”, and “boat” isn’t in the title. It’s on the back of the box.

So don’t let him go just yet. Teach him three things. Split what they said at the spaces, look for each word by itself, and only count a tape if it has them all. Don’t worry about capitals, so `LIKE` becomes `ILIKE`. And read the title and the back together. Then ask again in the same window:

```sql
SELECT title FROM tapes
WHERE title || ' ' || back ILIKE ALL (ARRAY['%piano%', '%sea%']);
```

`||` joins two pieces of text together, and `ALL` means that everything in the list has to match. This time The Piano Player at Sea turns up.

It costs something to teach him, too. Now that he’s stopped looking at capitals, somebody who’s after cats types `cat`, and he brings two tapes: Cats, and Education. Have a look. Edu, cat, ion. There really is a cat in there.

### He takes the percent sign seriously as well

Somebody wants 50% Luck, can’t be bothered typing it all, and only types `%`.

To him that means “anything at all”, so he carries out the whole shop. `_` is the same sort of thing. It means “any one letter”.

The customer’s `%` was only a percent sign, and he has to be told. Put a backslash in front, `\%`, and it’s an ordinary character. A backslash itself has to be doubled like that too, and you have to do that one first, or you’ll double the ones you’ve only just added.

This isn’t the same thing as SQL injection. If you hand the words over as a parameter, nothing the customer types can turn into a command. But once it gets to `LIKE`, a `%` inside that parameter still means “anything at all”.

Pressing Enter without typing anything has the same trouble. Two `%` with nothing in between means all of it.

### He’s found some. Which one first?

If you ask for “Piano” there are two, and Piano for Beginners is on top. Keep your wrists loose.

If there’s no `ORDER BY`, the order doesn’t mean anything. Whatever he came across first is first. But people only look at the top few, and if it’s number twenty it may as well not be there. So you have to settle the order for him. For example, tapes with the words in the title go before tapes that only have them on the back, and after that, whichever’s been rented most. It’s a guess, but there’s some sense in it, and anybody can see how it works.

### From the first tape to the last

He has to look at everything, every time. An ordinary index is no help. It’s sorted by how things begin, and all you know is a few letters from the middle.

In a small shop that’s fine. If it were ten thousand times as big, with dozens of people coming in every second, you’d have to think of something else. There’ll be time for that when it happens. Measure it first. Don’t guess.

### What’s left, he really can’t do

You’ve taught him everything, and there are still some he’ll never find. Somebody typed a letter wrong. The box says one of something and you asked for several. The word’s inside another word, like that cat. And then there was the woman who stood at the counter waving her hands about: you know the one. The ship goes down, and there’s this bit of wood, and she’s on it, and he’s in the water.

Callum went off to look for “wood”. He started at the first tape and went right to the last, and said no.

His uncle didn’t look up. “Third shelf,” he said. “On the left.”

## Topic · When LIKE isn't enough

### Before we start

1. Have you ever built a search box? How did it look things up behind the scenes?
2. Have you got Docker or Postgres.app on your computer? Are you allowed to install things yourself?

### Starting code

The scene: a second-hand bookshop in a town with a lot of German families. All the books are online, and customers say they can't find them. You've picked up the ticket. Don't change the search engine yet. First measure how bad it is now.

Go to where you keep your practice and make a new folder. The first few topics in this list all use it:

```bash
mkdir books-search &&
cd books-search
```

There are two ways to get a database, and you need only one. If you already have Postgres.app, take the second way and don't install Docker. The image has pgvector in it as well, which only a later topic needs.

**The first way, Docker.** Docker Desktop has to be open. If you don't have it, it's on the [Docker website](https://docs.docker.com/get-started/get-docker/), and on a work computer you ask first whether you may install it. What follows downloads an image of about 170 MB, which takes up about 700 MB once it's unpacked (sizes seen on 29 December 2026).

First run `docker ps -a --filter name=books-pg`. If there's one already and it isn't yours from last time, change the name after `--name` below and nothing else. The container's id gets stored in `container.id`, and everything after that finds it by the id and not by the name. You make up a password on the spot, only for this exercise, and it's taken out of the terminal when we're done with it:

```bash
printf 'Choose a new password (it will not show while you type): '
read -rs POSTGRES_PASSWORD
export POSTGRES_PASSWORD
docker run --name books-pg --cidfile container.id -e POSTGRES_PASSWORD -d pgvector/pgvector:pg18
unset POSTGRES_PASSWORD
```

Only when a long id is printed is it really running. If it says the name `is already in use`, stop here, go no further and don't open the old one either. If it says `container ID file found`, this folder already has an id written down. Run `docker ps -a --filter id="$(cat container.id)"` and look at its name and when it was made. If both match what you did last time, run `docker start "$(cat container.id)"` and carry on with it. If they don't, or there isn't a line at all, leave it alone, go up a level, choose another folder name and start again. No port is opened, so it won't get in the way of another Postgres on the computer. Then create `db.sh`:

```bash
db() { docker exec -i "$(cat container.id)" psql -U postgres -v ON_ERROR_STOP=1; }
```

**The second way, Postgres.app on a Mac.** Open it, then create `db.sh`:

```bash
PG=/Applications/Postgres.app/Contents/Versions/latest/bin
PG_HOST=localhost
PG_PORT=5432
PG_DB=books
db() { "$PG/psql" -h "$PG_HOST" -p "$PG_PORT" -d "$PG_DB" -v ON_ERROR_STOP=1; }
```

If Postgres.app uses another port, change `PG_PORT`. Then create `which.sql`, which asks “which database am I connected to?” The `oid` at the end is the number Postgres gives each database. If one's deleted and made again, the number changes too:

```sql
SELECT inet_server_port() AS port, current_database() AS db, oid
FROM pg_database WHERE datname = current_database();
```

Make a database of its own, and only once that has worked write down what it looks like in `made.txt`:

```bash
source ./db.sh
"$PG/createdb" -h "$PG_HOST" -p "$PG_PORT" "$PG_DB" && db < which.sql | tee made.txt
```

A line with the port, the name and the number means it's there. If it says `already exists` and it isn't yours from last time, stop, change only the `PG_DB` line in `db.sh`, save it and run this part again. If it is yours from last time, run `db < which.sql | diff made.txt -` and carry on only if that prints nothing. If it's different, or there's no `made.txt`, treat it as somebody else's and use another name.

Keep `container.id` and `made.txt`, and don't edit them. The clean-up goes by them.

From here on both ways are the same. Run `source ./db.sh` once in this terminal, and after that `db < file.sql`. If you can't install either, stop here and put it on the progress card.

Create `setup.sql`. It has eighteen books, and eleven things customers really typed last week. `want` is the book they were after, once somebody had asked them. `Kinderrechenbuch` is German for a children's sums book, and that's how German writes it, all in one word:

```sql
DROP TABLE IF EXISTS asked, books;

CREATE TABLE books (
  id integer PRIMARY KEY,
  title text NOT NULL,
  note text NOT NULL,
  sold integer NOT NULL
);

INSERT INTO books (id, title, note, sold) VALUES
  (1, 'Kinderrechenbuch', 'In German. With answers, three pages filled in', 14),
  (2, 'Calculus, Volume 1', 'First year of uni. Coffee ring on the cover', 9),
  (3, '1000 Common English Words', 'Fits in a pocket', 21),
  (4, 'Python Programming from Scratch', 'If you have never written a program, start here', 33),
  (5, 'Business English: Letters That Work', 'How to write a polite email', 25),
  (6, 'Training for Your First Marathon', 'A running plan, sixteen weeks', 18),
  (7, 'Rainy Day Crafts', 'Things to make when it is wet out', 20),
  (8, 'A Daily Sketchbook', 'One drawing every day', 22),
  (9, 'Past Papers, No. 18', 'For PTE/IELTS. One answer sheet short', 17),
  (10, 'Database Basics', 'Where to begin', 11),
  (11, 'Junior Programming with Blocks', 'Eight and up', 8),
  (12, 'Junior English Grammar', 'Old edition', 30),
  (13, 'Restaurant English', 'Ordering, paying, and no coriander please', 5),
  (14, '100 Days to Finish a Novel', 'Two pages a day', 16),
  (15, 'The City in 2100', 'Science fiction. The back cover fell off', 4),
  (16, 'AI for Beginners: How It Guesses', 'No formulas', 12),
  (17, '100% Conversation: Just Start Talking', 'Comes with recordings', 6),
  (18, 'English', 'The Year 7 textbook', 40);

CREATE TABLE asked (
  n integer PRIMARY KEY,
  words text NOT NULL,
  want integer NOT NULL REFERENCES books (id)
);

INSERT INTO asked (n, words, want) VALUES
  (1, 'Calculus', 2),
  (2, 'python', 4),
  (3, ' Restaurant English ', 13),
  (4, 'rechenbuch kinder', 1),
  (5, 'IELTS', 9),
  (6, '100%', 17),
  (7, 'English', 18),
  (8, 'AI', 16),
  (9, 'databases', 10),
  (10, 'pyhton', 4),
  (11, 'teach my kid to code', 11);
```

This is how the website looks things up now, `find.sql`:

```sql
CREATE OR REPLACE FUNCTION find_books(words text)
RETURNS TABLE (id integer, title text)
LANGUAGE sql STABLE AS $$
  SELECT b.id, b.title
  FROM books AS b
  WHERE b.title LIKE '%' || words || '%'
$$;
```

And this is the ruler, `score.sql`. A book only counts as found if it's in the first three:

```sql
SELECT a.n, a.words AS they_typed, b.title AS they_wanted, f.place,
       coalesce(f.place <= 3, false) AS found
FROM asked AS a
JOIN books AS b ON b.id = a.want
LEFT JOIN LATERAL find_books(a.words) WITH ORDINALITY AS f (id, title, place)
  ON f.id = a.want
ORDER BY a.n;

SELECT count(*) FILTER (WHERE f.place <= 3) AS found, count(*) AS asked
FROM asked AS a
LEFT JOIN LATERAL find_books(a.words) WITH ORDINALITY AS f (id, title, place)
  ON f.id = a.want;
```

### Quick checks

1. (Step 1) A book's called “Short Stories from Ireland”. A customer types “ireland stories”. Will `LIKE '%ireland stories%'` find it?
2. (Step 3) The query uses a parameter, so there's no injection to worry about. A customer types a single `_`. What happens?
3. (Step 4) There are sixty results for “novel”, and there's no `ORDER BY`. Is the order the same every time?
4. (Step 5) You put an ordinary index on the title. Does `ILIKE '%novel%'` get any faster?

### Goals

- Use things customers really typed to measure how many the search gets right now.
- Fix the usual troubles with `LIKE` without installing anything new.
- Say which kinds are left that it can't cure, and whether it's worth changing now.

### Leave out

Full-text search, finding things with typos, finding by meaning, and search engines of their own. The next few topics have those.

### References

- [Postgres: LIKE and ILIKE](https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE)
- [Postgres: ALL with an array](https://www.postgresql.org/docs/current/functions-comparisons.html)
- [Postgres: kinds of index](https://www.postgresql.org/docs/current/indexes-types.html)
- [Postgres: CREATE FUNCTION](https://www.postgresql.org/docs/current/sql-createfunction.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `setup.sql`, `find.sql` and `score.sql`, and write down a reason for each of the nine it didn't find | It finds 2 out of 11. Among the nine reasons you've spotted at least spaces, capitals, and the word not being in the title |
| 2 | Change `find.sql`: split at the spaces, ignore capitals, and look in the title and the note together. Measure again | It finds 5. You can say why `AI` used to be right and now isn't |
| 3 | Make the customer's `%` and `_` count as ordinary characters. Measure again | It finds 6. Searching for just `%` gives 1 book, not 18. Searching for a few spaces gives 0 |
| 4 | Put them in order: books with every word in the title first, then by how many were sold. Measure again | It finds 7, and the one for `English` has moved up to first |
| 5 | Pad the table with two hundred thousand books, time it, and delete them again. Then sort the four that are left into kinds, and answer the ticket in three lines | You've written down the time before and after. For each of the four you can say why `LIKE` can't cure it. The three lines have today's score, what isn't solved, and what you suggest |

### Clean-up

- If you're carrying on with this list, keep the folder and the database.
- If you're stopping, delete it from inside `books-search`, and only the one written down at the start. If `container.id` or `made.txt` can't be found, write “to be checked” and don't delete anything.
- With Docker, look first at whether the name and the time it was made are right, and only then delete. This removes the data inside the container as well:

  ```bash
  docker ps -a --filter id="$(cat container.id)"
  ```

  ```bash
  docker rm -f -v "$(cat container.id)" && rm container.id
  ```

- If the image was downloaded for this and you won't need it again, `docker image rm pgvector/pgvector:pg18`.
- With Postgres.app, run the part below. It compares the database you're connected to with `made.txt` first. Only if port, name and number all match does it ask whether to delete it. Read the name, and then type `y`:

  ```bash
  source ./db.sh
  [ -s made.txt ] && db < which.sql | diff made.txt - && "$PG/dropdb" -i -h "$PG_HOST" -p "$PG_PORT" "$PG_DB"
  ```

- If it didn't ask, something doesn't match, whatever else it printed or didn't. Skip it, don't delete, and don't force it with a `dropdb` typed by hand. If it was deleted, delete `made.txt` too.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: `LIKE` goes by the letters, and `%` means “anything at all can go here”. `find_books` is a function that's stored in the database. From here on we only change the query inside it, and the ruler stays as it is.

Be sure to cover: before you change a search, get a ruler. In a real project this table comes from the search log. Pick out the ones that found nothing, and the ones people tried several times, and then ask which book they were really after.

If I'm stuck: `db < setup.sql`, then `db < find.sql`, then `db < score.sql`. If `place` is empty, it wasn't found at all. If there's a number but `found` isn't `t`, it was found, too far down. Number 3 has a space at each end. Put a ring round it and look.

The `NOTICE` at the beginning says the old tables weren't there in the first place. It isn't an error.

The answer: it finds 1 and 8. 2 is capitals. 3 has extra spaces. In 4 the two halves are the other way round, with a space that isn't on the book. In 5, `IELTS` is only in the note. In 6, `%` was taken as “anything at all”, so it's fourth. 7 has no order, so it's fifth. 9 has an s too many. 10 is a typo. For 11, none of those words are on the book.

Ask before moving on: If we use the search log as a ruler, what do we have to be careful about?

Listen for: There may be names, phone numbers and illnesses in it. Keep only what was typed and how often, not who typed it, and delete it after a while.

**Step 2**

Only give me the requirements, and I write it. First explain two things I probably haven't seen: `regexp_split_to_table(words, '\s+')` splits a piece of text at the spaces into several rows, and with `ILIKE ALL (array)` everything in the array has to match.

If I'm stuck: start with `WITH parts AS (…)`, and gather the words into one array with `array_agg('%' || w || '%')`. Leave out the empty ones: `WHERE w <> ''`. Join the title and the note into one piece: `b.title || ' ' || b.note`.

The answer:

```sql
CREATE OR REPLACE FUNCTION find_books(words text)
RETURNS TABLE (id integer, title text)
LANGUAGE sql STABLE AS $$
  WITH parts AS (
    SELECT array_agg('%' || w || '%') AS ps
    FROM regexp_split_to_table(words, '\s+') AS w
    WHERE w <> ''
  )
  SELECT b.id, b.title
  FROM books AS b, parts
  WHERE b.title || ' ' || b.note ILIKE ALL (ps)
$$;
```

Be sure to cover: `AI` used to be first because capitals counted. Now `Training`, `Rainy`, `Daily` and `email` all have an ai in them, and they've pushed it down. That's the reason for measuring the whole table again after every change: so that you see this sort of thing.

Ask before moving on: What if we changed it so one of the words matching is enough?

Listen for: More would come out, and more of it would be rubbish. `Restaurant English` would bring every English book with it, and then the order would matter even more.

**Step 3**

Have me guess first, then run `SELECT count(*) FROM find_books('%');`, and after that the same with `'_'` and `'   '`.

Be sure to cover: a parameter keeps out injection, but it doesn't keep this out. `%` already means something to `LIKE`, so it needs a `\` in front. Change `\` first and then `%` and `_`. It can't be the other way round.

If I'm stuck: `replace(w, '%', '\%')`. Three `replace` go one inside the other, and the innermost one changes `\`. When there are only spaces, splitting leaves no words at all, `array_agg` gives `NULL`, and that doesn't match any book, so it's 0.

The answer. Only the `array_agg` line changes:

```sql
  SELECT array_agg('%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%') AS ps
```

Ask before moving on: Suppose somebody turns the empty case into `'{}'`, an empty array. What happens?

Listen for: There's nothing that has to match, so `ALL` counts as true, and out comes the whole shop.

**Step 4**

Say this first: without `ORDER BY` the order doesn't mean anything. Customers mostly look at the first few.

If I'm stuck: you can sort by true and false too. `true` is bigger than `false`, so to have it first, write `DESC`. The first test is `(b.title ILIKE ALL (ps)) DESC`. The second is `b.sold DESC`, and put `b.id` at the end, so that books that sold the same don't jump about.

The answer goes after the `WHERE`:

```sql
  ORDER BY (b.title ILIKE ALL (ps)) DESC, b.sold DESC, b.id
```

Ask before moving on: If we sort by how many were sold, who loses out?

Listen for: New books. They haven't sold any yet, so they're always at the bottom, and then they sell even less. The order is a decision, and not only a technical one.

**Step 5**

Before the padding, give me `time.sql`. I run it once and write down the third time:

```sql
\timing on
SELECT id, title FROM find_books('Calculus');
SELECT id, title FROM find_books('Calculus');
SELECT id, title FROM find_books('Calculus');
```

Then give me `fill.sql`. When it's done, I run `time.sql` again:

```sql
INSERT INTO books (id, title, note, sold)
SELECT 100000 + n, 'filler ' || md5(n::text), 'padding', 0
FROM generate_series(1, 200000) AS n;
ANALYZE books;
```

Be sure to cover: it looks at every book, so with more books it takes longer. An ordinary index is sorted by how things begin, and it can't be used with a `%` at both ends. When this was written, it took less than 1 millisecond with eighteen books and about 90 with two hundred thousand. Every computer's different.

When the timing's done, delete them: `DELETE FROM books WHERE id > 100000;`. It should say 200000 rows were deleted. The padding is numbered from 100001 up, so the eighteen real ones aren't touched. Run `score.sql` once more, and it's still 7.

The four that are left: `AI`, where the letters are inside other words. `databases`, which is another form of the word. `pyhton`, a typo. And `teach my kid to code`, which means the right thing without sharing a single word. The next topic deals with the first three. The last one has to be found by meaning.

If I'm stuck: begin the three lines with the score, 11 searches, from 2 to 7. Then the four that aren't solved. The suggestion needs a condition: at how many books, or how slow, do we take the next step?

Ask before moving on: The owner says, “So that's sixty-odd per cent. Why not go straight to a search engine?” What do you say?

Listen for: Anything that makes sense. For example: eleven searches aren't many. They show us what's going wrong, but they aren't a score for the whole shop. We've only got a few thousand books, and there are things Postgres can do that we haven't tried. Try those, measure, and add something new if it still isn't enough.

### Quick check answers (for the AI only)

1. No. “ireland stories” isn't in the title in one piece like that, and there's the capital as well. Split it into two words and look for each.
2. It means “any one letter”, so every book comes out. Change it to `\_` first.
3. Not necessarily. If you don't say, the database doesn't care. The same today doesn't mean the same tomorrow.
4. No. An ordinary index is sorted by how things begin, and here we only know the middle.

### Common mistakes (for the AI only)

- Looking at one search while making the change, stopping when that one's right, and never measuring the whole table, so not knowing which one got broken.
- Changing `%` first and `\` after it, which doubles the backslashes that were only just added.
- Changing the first three in `score.sql` to the first ten. All at once the score looks lovely. The ruler mustn't change to suit you.
- Taking 7 out of 11 and announcing that “search accuracy is 64%”.
- Changing `find.sql` and forgetting `db < find.sql`, so it's still the old one being measured.

### Explain it back

1. Somebody at work says, “`LIKE` is so primitive, let's get rid of it.” What do you say?
2. In your own words: when is a plain LIKE search no longer enough?

For the AI only:

1. Look at what we measured first. Splitting into words, capitals and order have to be done whatever we change to. It can't cure word forms, typos or meaning. When those are a big enough share, or when it gets slow, then we change.
2. It matches letters, not words. It has no idea about typos, word forms, meaning or ranking, and with a leading wildcard it reads every row. I measure real searches first, then decide.

### Next

Postgres can search by itself: word forms, typos, and words with no spaces in them.
