---
name: Postgres can search too: word forms, typos, and words with no spaces
line: Switch to full-text search, and it finds two you’d lost, and loses two you had.
need: Having done “When LIKE isn’t enough”
time: about 55 min
out: A search that looks for words first and letters second, and asks “did you mean” when somebody mistypes
checked: 2026-12-31
---
## Explanation

There’s a room behind the post office where Len sorts the letters. He’s been doing it for thirty years.

If the envelope says George Street, it goes in the George Street slot. If it says George St., same slot. If it says GEORGE STR, still the same slot. Nobody ever laid down how you have to write an address, but by the time it’s been through Len’s hands they all look the same.

That’s what he can do and `LIKE` can’t. He tidies the words up first, and then he compares.

### Tidy up, then compare

Postgres comes with a Len of its own. It’s called full-text search. `to_tsvector` splits a piece of text into words, and trims each one down to its shortest form:

```sql
SELECT to_tsvector('english', 'Walking shoes for long walks');
```

```text
 'long':4 'shoe':2 'walk':1,5
```

`Walking` and `walks` have both turned into `walk`, in places 1 and 5. `for` has gone. Little words that turn up everywhere, it doesn’t keep.

What you type gets tidied in the same way, with `websearch_to_tsquery`, and then `@@` compares the two. Type `walked shoe`, and it’ll find you this pair as well.

It compares words, not letters. If you’re after a `cat`, it won’t hand you Education any more.

What’s left after trimming isn’t always a real word. `databases` turns into `databas`. That doesn’t matter. Both sides get trimmed the same way, so they match.

### Tidy it once, and keep it

Tidying the whole shop each time somebody asks would be too slow. So you can add a column that keeps the tidied version, and when a title changes, the column changes by itself. Then you give that column a kind of index called GIN.

An ordinary index has a line for each book. GIN is the other way round. It has a line for each word, and after it, which books have that word in them.

### The one with no spaces

One day a postcard came from a small boy. He’d started with big letters and run out of card:

300GEORGESTREETREDLETTERBOX

Len looked at it for a while. Normally there are gaps between the words, and he can see where they are without trying. This ran on from one end to the other, so all he could do was take the whole line as one word:

```sql
SELECT to_tsvector('english', '300GEORGESTREETREDLETTERBOX');
```

```text
 '300georgestreetredletterbox':1
```

So if you ask for “George Street”, there isn’t one. You’d have to ask for all of it, without one letter different.

It’s funny on a postcard, but plenty of people write like that every day. German puts its nouns together, so a sums book for children is one long word. Chinese, Japanese and Thai have no gaps at all, and a whole sentence turns into one word.

Nothing’s broken. Cutting up words like that just isn’t among the things Postgres can do on its own. People have written extensions that add it, such as zhparser and pg_jieba for Chinese. They have to be installed, and a database in the cloud won’t always let you.

If you can’t, there’s an old-fashioned way. Ask for the words first. If nothing comes back, go through the letters with `LIKE`, the way Callum did in the video shop. Often that’s enough.

### The letter that’s in the wrong place

`Geroge Street`. Anybody can see that’s George. Somebody was in a hurry and two letters changed places.

Full-text search can’t see it. As far as it’s concerned, that’s another street. For this there’s an extension called `pg_trgm`, which cuts words into pieces of three letters and looks at how many pieces are the same on both sides:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm; -- once in each database
SELECT word_similarity('Geroge', 'George Street');
```

It says about 0.29, and full marks is 1. That looks low, but it’s a short word, and swapping two letters spoils several pieces at once. The line it draws by itself is at 0.6. Go by that, and this letter gets sent back.

Draw it lower, and things come in that have nothing to do with it. So Len has a rule: if he isn’t sure, it doesn’t go in a slot. He writes on the edge of the envelope, small, in pencil:

George St?

A search box should do the same. If it’s guessing, let it say so. It shouldn’t put the guess in with the ones it found and look sure of itself.

### Three letters make a piece

`pg_trgm` is good for one more thing. It can make an index for `LIKE '%…%'`, so that letters in the middle are quick to find too.

Only it needs three letters to make a piece. If you’re looking for `AI`, or `UK`, or `TV`, it can’t make even one, and it has to go through everything from first to last. In Chinese a great many words are two characters long, so there it happens all the time.

The boy’s postcard got there in the end. Len couldn’t read it, but the woman who’d just started at the next window could. She had two at home. She read it out loud in one breath, and he took his pencil and wrote George beside it.

## Topic · Postgres can search too: word forms, typos, and words with no spaces

### Before we start

1. Which four searches were left over at the end of the last topic, and what was the reason for each?
2. In what you build, do people only search in English, or in other languages as well?

### Starting code

All the topics in this list share one folder, `books-search`, and the database in it. Open a terminal, go into that folder and run this. It says which database I'm connected to and how many books are in it:

```bash
source ./db.sh && echo 'SELECT current_database(), count(*) FROM books;' | db
```

If it says 18, we're connected. With Docker, if it says the container `is not running`, run `docker start "$(cat container.id)"` first. With Postgres.app, also run `db < which.sql | diff made.txt -`, and carry on only if that prints nothing. If the folder isn't there, or it isn't 18, do the first topic in this list, “When LIKE isn't enough”, and come back. What follows changes tables and adds functions, so don't use it on somebody else's database.

At the end of the last topic, `find.sql` should look like this. If it's different, swap it for this one, run `db < find.sql`, and measure once. It should be 7:

```sql
CREATE OR REPLACE FUNCTION find_books(words text)
RETURNS TABLE (id integer, title text)
LANGUAGE sql STABLE AS $$
  WITH parts AS (
    SELECT array_agg('%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%') AS ps
    FROM regexp_split_to_table(words, '\s+') AS w
    WHERE w <> ''
  )
  SELECT b.id, b.title
  FROM books AS b, parts
  WHERE b.title || ' ' || b.note ILIKE ALL (ps)
  ORDER BY (b.title ILIKE ALL (ps)) DESC, b.sold DESC, b.id
$$;
```

### Quick checks

1. (Step 1) A German book is called “Gartenbuch”, which is garden and book in one word. Full-text search is using `english`. Will a search for `garten` find it?
2. (Step 2) After a new way of searching, it's still 45 out of 60. Can we say “nothing changed”?
3. (Step 4) Somebody searches for “ukulele” and the shop hasn't got one. What's wrong with serving up the three nearest books as the results?
4. (Step 5) There's a `pg_trgm` index for `LIKE '%…%'`, and a search for `TV` is still slow. Why?

### Goals

- Use full-text search in Postgres so that singular and plural and other forms of a word are all found.
- Say why it can't split words that are written together, and what you can do about it.
- When somebody mistypes, ask “did you mean”, and don't pass off a guess as something you found.

### Leave out

Installing extensions that split up Chinese or other languages, how to score words by how close together they are, and finding by meaning.

### References

- [Postgres: how to use full-text search](https://www.postgresql.org/docs/current/textsearch-controls.html)
- [Postgres: tables and indexes for full-text search](https://www.postgresql.org/docs/current/textsearch-tables.html)
- [Postgres: pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Use `to_tsvector('english', …)` to look at four pieces of text: `Database Basics`, `databases`, `Kinderrechenbuch` and `For PTE/IELTS. One answer sheet short` | You can say where `databas` comes from, and why it says there's nothing when you ask for `IELTS` |
| 2 | Add a `tsv` column and its index, change `find_books` over to full-text search completely, and measure again | It's still 7. You've listed the two it saved and the two it lost |
| 3 | Ask for words first, and only if there's nothing at all go back to letters with `ILIKE`. Measure again | It's 9. The two that were lost are back, and the two that were saved are still there |
| 4 | Add `close_books`, which is only used when nothing was found, and asks “did you mean” | For `pyhton` it asks about the Python book. For `chemistry` it doesn't guess anything. You can say what it guessed for `physics`, and why that can only be called a guess |
| 5 | Pad it to two hundred thousand books, use `EXPLAIN` to see whether three queries use an index, delete the padding and answer the ticket | Two are quick and one is slow, and you can say why. You've written down how big the indexes are, and what it would take to get the one that's left |

### Clean-up

- If you're carrying on with this list, keep everything. If you're stopping, delete it the way “Clean-up” in the first topic says, and only the one you made.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: `to_tsvector` splits a piece of text into words and tidies them into one form. The number after each is which word it was.

If I'm stuck: make a `look.sql` with four lines of `SELECT to_tsvector('english', '…');`. Look at the last two. How many words did it make out of each, compared with how many you'd make? What's inside the quotes is a word as far as it's concerned, and it has to match exactly.

The answer: `'basic':2 'databas':1`. `'databas':1`. `'kinderrechenbuch':1`. `'answer':4 'one':3 'pte/ielts':2 'sheet':5 'short':6`. It takes something with a slash in it for the name of a file, and keeps it in one piece.

Ask before moving on: If the note said “For PTE and IELTS” instead, would `IELTS` be found?

Listen for: Yes. There'd be spaces round it. But that's luck. It depends on how somebody happened to type the note, so you can't rely on it.

**Step 2**

Give me `index.sql`. I don't have to write it. The `NOTICE` that says the extension's already there isn't an error:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
ALTER TABLE books ADD COLUMN tsv tsvector
  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || note)) STORED;
CREATE INDEX books_tsv ON books USING gin (tsv);
CREATE INDEX books_letters ON books USING gin ((title || ' ' || note) gin_trgm_ops);
```

Be sure to cover: `GENERATED ALWAYS AS … STORED` is a column that keeps itself up to date. When a title changes, nobody has to update it. `'english'` has to be written out here. Without it, it goes by the database's settings, and then this column can't be made.

Then only give me the requirements, and have me change `find_books`. If I'm stuck: the condition is `b.tsv @@ websearch_to_tsquery('english', words)`. Sort by `ts_rank(…)` first, and then by `sold`. When it's changed, measure the whole table.

The answer:

```sql
CREATE OR REPLACE FUNCTION find_books(words text)
RETURNS TABLE (id integer, title text)
LANGUAGE sql STABLE AS $$
  SELECT b.id, b.title
  FROM books AS b
  WHERE b.tsv @@ websearch_to_tsquery('english', words)
  ORDER BY ts_rank(b.tsv, websearch_to_tsquery('english', words)) DESC, b.sold DESC, b.id
$$;
```

It saves `AI` and `databases`, and loses `rechenbuch kinder` and `IELTS`. On the book, both of those are stuck to something else, and it takes the whole thing as one word.

Ask before moving on: The owner only looks at the total and says, “Still 7. That was for nothing.” What do you say?

Listen for: Two were swapped for two others. That isn't the same as nothing changing. Word forms got better, and words that are stuck together got worse, so we need both ways, one after the other.

**Step 3**

Only give me the requirements, and I write it. If I'm stuck: find out first whether the words turn up anything at all, with `SELECT EXISTS (…)`. Then `WHERE CASE WHEN … THEN … ELSE … END`. The `parts` that split the words in the last topic are needed again.

The answer:

```sql
CREATE OR REPLACE FUNCTION find_books(words text)
RETURNS TABLE (id integer, title text)
LANGUAGE sql STABLE AS $$
  WITH parts AS (
    SELECT array_agg('%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%') AS ps
    FROM regexp_split_to_table(words, '\s+') AS w
    WHERE w <> ''
  ), whole AS (
    SELECT EXISTS (
      SELECT 1 FROM books WHERE tsv @@ websearch_to_tsquery('english', words)
    ) AS any_found
  )
  SELECT b.id, b.title
  FROM books AS b, parts, whole
  WHERE CASE WHEN any_found
             THEN b.tsv @@ websearch_to_tsquery('english', words)
             ELSE b.title || ' ' || b.note ILIKE ALL (ps) END
  ORDER BY (b.title ILIKE ALL (ps)) DESC, b.sold DESC, b.id
$$;
```

Be sure to cover: it's a rough rule. As soon as the words find one book, nobody looks at the letters. If there was another book called “Mein Buch”, a search for `buch` would find that one, and `Kinderrechenbuch` would stay hidden. If most of the shop was in German or Chinese, this wouldn't do, and we'd need something that can really split the words.

Ask before moving on: Which two are left, and why can't full-text search help with either of them?

Listen for: `pyhton`, because it doesn't know about typos. And `teach my kid to code`, because none of those words are on the book.

**Step 4**

First have me run `SELECT word_similarity('pyhton', 'Python Programming from Scratch');`, look at the number, and compare it with 0.6.

Give me `close.sql`:

```sql
CREATE OR REPLACE FUNCTION close_books(words text)
RETURNS TABLE (id integer, title text, alike real)
LANGUAGE sql STABLE AS $$
  SELECT b.id, b.title, word_similarity(words, b.title) AS alike
  FROM books AS b
  WHERE word_similarity(words, b.title) >= 0.25
  ORDER BY alike DESC, b.sold DESC, b.id
  LIMIT 3
$$;
```

Have me try a few: `databse`, `marathn`, `skechbook`, `chemistry`, `physics` and `cooking`.

Be sure to cover: for `physics` it guesses Database Basics, with 0.38. That's higher than the right book gets for `pyhton`, which is 0.29. There isn't a line that separates all the right ones from all the wrong ones. So it's only good for asking “did you mean”, and mustn't be mixed in with the results. 0.25 came from trying it on these eighteen books. For another shop you'd have to try again.

If I'm stuck: see first whether `find_books` has anything. Only when there isn't one book, call `close_books`. On the page, write “Nothing found for pyhton. Did you mean Python?”, and let them tap it themselves.

Ask before moving on: Should `score.sql` count those as found too?

Listen for: Don't mix them up. Keep another column: how many times did it ask the right question? If they're counted together, you can get a better score just by lowering the line.

**Step 5**

Use `fill.sql` from the first topic to add two hundred thousand books. It's slower this time, because there are two indexes to write as well. Then give me `plan.sql`:

```sql
EXPLAIN ANALYZE SELECT id FROM books WHERE tsv @@ websearch_to_tsquery('english', 'databases');
EXPLAIN ANALYZE SELECT id FROM books WHERE title || ' ' || note ILIKE '%calculus%';
EXPLAIN ANALYZE SELECT id FROM books WHERE title || ' ' || note ILIKE '%AI%';
SELECT relname, pg_size_pretty(pg_relation_size(oid)) FROM pg_class WHERE relname LIKE 'books%';
```

The answer: the first uses `books_tsv`. The second uses `books_letters`. The third is a `Seq Scan`, because two letters can't make a piece of three. When this was written, the first two took about 1 millisecond and the third about 35. The table was 30 MB, and the two indexes were 21 MB and 44 MB.

Be sure to cover: with the kind of `ILIKE ALL (ps)` that's in `find_books`, it isn't known in advance what we're looking for, so it can't use this index. A search for `rechenbuch kinder` still took over 90 milliseconds. To make it quick, the program would have to put in a separate `ILIKE $1` for each word.

When the timing's done, delete them: `DELETE FROM books WHERE id > 100000;`. Measure again, and it's still 9.

Ask before moving on: The indexes are bigger than the table. Do we keep them?

Listen for: Is anybody finding it slow? With only a few thousand books we could do without both of them for now. Every time a book's added, the indexes have to change as well.

The ticket gets three lines again. The score, from 7 to 9. What isn't solved: typos only get a question, and `teach my kid to code` needs finding by meaning. And what we suggest.

### Quick check answers (for the AI only)

1. No. “Gartenbuch” is all in one piece, and it's taken as one word. Either use `LIKE`, or split the words with something else.
2. No. It might have saved five and lost five others. You have to compare them one by one.
3. The customer thinks that's all the shop has, or that the search is broken. If there isn't one, say so, and put the guesses somewhere else.
4. It takes three letters to make a piece, and `TV` only has two.

### Common mistakes (for the AI only)

- Seeing how handy `websearch_to_tsquery` is, giving it everything, and not measuring again.
- Handing what the customer typed straight to `to_tsquery`, which gives an error as soon as there's a space in it. `websearch_to_tsquery` doesn't.
- Using `english` when making the index and `simple` when searching. The two sides are tidied differently and don't match.
- Taking the built-in 0.6 as the right number, and then saying `pg_trgm` is useless.
- Hiding the guesses among the results, so nobody can tell which is which.

### Explain it back

1. Somebody says, “Postgres has full-text search, so searching in every language is sorted.” What do you add?
2. In your own words: what does Postgres full-text search add, and where does it stop?

For the AI only:

1. What comes with it splits words at spaces and punctuation. Where words are written together, as in Chinese or in long German nouns, the whole thing turns into one word. You either install something that splits them, or look for those by letters.
2. It matches word forms and ranks results, and a GIN index keeps it fast. It doesn't fix typos, it doesn't know synonyms, and out of the box it can't split text that's written without spaces.

### Next

Finding by meaning: compare with everything, or take a shortcut.
