---
name: Finding by meaning: compare with everything, or take a shortcut
line: They added an index. It’s quick now, and the page you wanted has gone.
need: Having done “Keep the vectors in Postgres”, and being able to read EXPLAIN
time: 55 min
out: A table that shows how much the shortcut misses, how much it saves, and whether it’s worth it
checked: 2026-12-31
---
## Explanation

Your Nonno left you his accordion. Three of the notes don’t sound any more, and you’d like to find somebody in town who can mend it.

The surest way is to knock on every door in the city. You’d know everybody who can do it and who does it best, and you wouldn’t miss a single one. By the last house, your children would have finished uni.

Nobody looks for things like that. You start with the music shop downstairs. They can’t do it, but they know a piano tuner. The piano tuner says there’s a woman in a folk band who plays the accordion. The woman in the folk band says, oh, you want Mr Petrov, behind the flea market.

Three people, one afternoon, and you’ve found him.

### Compare with every one

Finding by meaning is looking through tens of thousands of strings of numbers for the few that are nearest to yours. When there’s no index, Postgres does it the first way and compares with all of them. It’s slow, but when it gives you a top ten, that really is the top ten.

This is called exact search.

### Asking the way

The second way has a name too. It’s approximate search. One index that’s often used for it is HNSW. Each string gets to know a few neighbours nearby. When you search, you go in somewhere and ask: of your neighbours, who’s nearer? You walk over there and ask again. When nobody knows anyone nearer, you stop.

It’s only asked a few hundred of them, not tens of thousands, and that’s why it’s quick.

That’s where it goes wrong, as well. Everybody knows Mr Petrov behind the flea market. There’s somebody else, who lives across the landing from you. He’s been mending them for forty years, and he’s better than Mr Petrov. He doesn’t say much, and nobody mentioned him.

You’ve no idea he exists. Nobody told you that you’d missed someone.

### You have to count the misses yourself

With an ordinary index you get the same answer whether it’s there or not. With this kind, the answer changes. There’s no error and no warning, and the ten it gives you all look perfectly reasonable.

So you have to count. Take a few dozen real questions. Before there’s an index, compare with everything, and copy down each top ten. Those are the right answers. Add the index, ask again, and see how many of each ten are right. If it’s nine out of ten, the recall is 90%.

Recall says how far you are from comparing with everything. It doesn’t say whether you found the right thing. If comparing with everything gets it wrong too, that’s down to the embeddings, and you won’t see it here.

### How widely to ask

If you’re not happy, you can have it ask a few more people. `hnsw.ef_search` is how many candidates it keeps in hand along the way, and when this was written the default was 40. Turn it up, and it misses less and takes longer.

You don’t get anything for nothing here. By the time it doesn’t miss a single one, it may well be slower than comparing with everything. So why go the long way round?

So ask first how many there are. With a few thousand, or a few tens of thousands, comparing with everything is often quick enough. It’s exact, and it doesn’t take up any room. When it’s hundreds of thousands, or millions, that’s when the shortcut’s turn comes.

### Near, and speaks Italian

Now add a condition. He’s got to be able to mend an accordion, and he’s got to speak Italian, because Nonno left notes inside the case.

Asking the way, you find somebody near. No Italian. Never mind, next one. No Italian either. If only one person in a hundred speaks it, you walk a very long way and end up with hardly anybody.

Older versions of pgvector went round once and stopped. You’d asked for ten, and you might get one, with no explanation. Version 1.0, from December 2026, carries on by default until it’s got enough. It does get enough, but it’s walked a long way, and whatever it was going to miss, it still misses.

Really, you only have to do it in the other order. Get the members’ list from the Italian club first. That’s a few hundred people. Ask every one of them. It doesn’t take long, and you don’t miss anybody.

Filter first, then compare. If there aren’t many left after the filter, forget the shortcut.

Mr Petrov mended the accordion, and all three notes sounded. You played a bit of something on the stairs, and the door across the landing opened.

“That one,” said the old man, “is still a bit flat.”

## Topic · Finding by meaning: compare with everything, or take a shortcut

### Before we start

1. When you add an ordinary index, do the results of a query change?
2. Of the things you'd like to find by meaning, roughly how many are there?

### Starting code

All the topics in this list share one folder, `books-search`, and the database in it. Open a terminal, go into that folder and run this. It says which database I'm connected to and how many books are in it:

```bash
source ./db.sh && echo 'SELECT current_database(), count(*) FROM books;' | db
```

If it says 18, we're connected. With Docker, if it says the container `is not running`, run `docker start "$(cat container.id)"` first. With Postgres.app, also run `db < which.sql | diff made.txt -`, and carry on only if that prints nothing. If the folder isn't there, or it isn't 18, do the first topic in this list, “When LIKE isn't enough”, and come back. What follows changes tables and adds functions, so don't use it on somebody else's database.

The scene: the bookshop has scanned fifty thousand pages of old books, and every page has its vector. Somebody at work added an HNSW index, and it got quick. But some customers say there's a page that they know is there, and now the search can't find it. You're going to find out why.

The numbers are made up at random, so no AI is called and it costs nothing. There are sixty-four numbers for each page, and they're only for seeing how quick it is and how much it misses. Create `make.sql`. It takes ten seconds or so to run:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
DROP TABLE IF EXISTS probes, pages;

-- Sixty-four numbers for each page. First make three hundred subjects. Each page wobbles about near its own subject.
SELECT setseed(0.42);
CREATE TEMP TABLE themes AS
SELECT t, array_agg(random() - 0.5 ORDER BY d) AS center
FROM generate_series(1, 300) AS t, generate_series(1, 64) AS d GROUP BY t;

CREATE TABLE pages (
  id integer PRIMARY KEY,
  shelf text NOT NULL,
  embedding vector(64) NOT NULL
);
INSERT INTO pages
SELECT n, CASE WHEN n % 100 = 0 THEN 'rare' ELSE 'open' END,
       (SELECT array_agg(c + (random() - 0.5) * 2 ORDER BY d)
        FROM unnest(center) WITH ORDINALITY AS u (c, d))::vector(64)
FROM generate_series(1, 50000) AS n JOIN themes ON t = 1 + n % 300;

-- Fifty questions, near a subject as well.
CREATE TABLE probes AS
SELECT n, (SELECT array_agg(c + (random() - 0.5) * 2 ORDER BY d)
           FROM unnest(center) WITH ORDINALITY AS u (c, d))::vector(64) AS embedding
FROM generate_series(1, 50) AS n JOIN themes ON t = n * 6;
ANALYZE pages;
SELECT count(*), (SELECT count(*) FROM probes) AS probes FROM pages;
```

`rare` is for books that are out of print. One page in a hundred is.

Don't make an index yet. `truth.sql` compares with everything and copies down the right answers:

```sql
-- Run this while there's no vector index. It compares with everything, so what comes out is the right answer.
DROP TABLE IF EXISTS truth;
CREATE TABLE truth AS
SELECT p.n, f.id
FROM probes AS p
CROSS JOIN LATERAL (SELECT id FROM pages ORDER BY embedding <=> p.embedding LIMIT 10) AS f;
SELECT count(*) FROM truth;
```

`truth-rare.sql` has the right answers when looking only among the rare books:

```sql
DROP TABLE IF EXISTS truth_rare;
CREATE TABLE truth_rare AS
SELECT p.n, f.id FROM probes AS p
CROSS JOIN LATERAL (SELECT id FROM pages WHERE shelf = 'rare' ORDER BY embedding <=> p.embedding LIMIT 10) AS f;
```

`recall.sql` takes whatever way we're searching now and compares it with the right answers:

```sql
SELECT current_setting('hnsw.ef_search', true) AS people_in_hand,
       round(100.0 * count(t.id) / 500, 1) AS found_percent,
       count(DISTINCT p.n) FILTER (WHERE t.id IS NULL) AS questions_with_a_miss
FROM probes AS p
CROSS JOIN LATERAL (SELECT id FROM pages ORDER BY embedding <=> p.embedding LIMIT 10) AS f
LEFT JOIN truth AS t ON t.n = p.n AND t.id = f.id;
```

### Quick checks

1. (Step 2) After adding HNSW you still get ten results each time, and no errors. Can you say nothing's missed?
2. (Step 3) Recall is 100%, and customers still say the results are wrong. Where do you look?
3. (Step 4) You want to find by meaning inside one customer's own three hundred rows. Do you need HNSW?

### Goals

- Measure how much a vector index misses, and how much quicker it is.
- Change `ef_search`, and say what you got for it and what you paid.
- When there's a filter before the search, know when not to use this index.

### Leave out

How HNSW is wired up inside, how to tune `m` and `ef_construction`, databases that only do vectors, and making vectors smaller.

### References

- [pgvector](https://github.com/pgvector/pgvector), the parts on HNSW, Filtering, Monitoring and Upgrading
- [pgvector: list of changes](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md)
- [Postgres: EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `make.sql`, then both sets of right answers. Put a line `\timing on` at the very top of `recall.sql` and run it once | Fifty thousand pages and fifty questions. It finds 100%. You've written down the time |
| 2 | Make the HNSW index and run `recall.sql` twice | You've written down what you got on this computer: what percentage it finds, how many questions had a miss, and how long it took. And `EXPLAIN` shows it really used `pages_near` |
| 3 | Set `hnsw.ef_search` to 10, 100, 200 and 400, measure each one twice, and put them in a table | You can see that wider finds more and takes longer. You've ringed the one you'd choose, and can say how much time it saves compared with step 1 |
| 4 | Look only among the rare books. Measure once with HNSW. Then take it away, put an ordinary index on `shelf`, and measure again | The second way finds 100% and is quicker, and you can say why |
| 5 | Write back to the person who added it: for these fifty thousand pages, does the index stay? When do we look at it again? | There are two numbers, one suggestion and one condition for looking again. The four practice tables are deleted |

### Clean-up

- When we're done, delete only these four tables: `DROP TABLE pages, probes, truth, truth_rare;`. Look first at which database it is. Leave `books` and `asked` alone. The next topic needs them.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: without an index, what comes out is the right answer. So copy it down now. If you wait until the index is there, you're comparing it with itself.

Be sure to cover: in a real project, these fifty questions should be ones that customers really asked. These are made up.

If I'm stuck: the order is `make.sql`, `truth.sql`, `truth-rare.sql`, `recall.sql`. The `people_in_hand` column says 40. There's no index yet, so take no notice of it for now. The time is for all fifty questions together. Divide by fifty for one.

Ask before moving on: It's already 100%. What do we want an index for?

Listen for: See whether it's quick enough. When this was written, all fifty took about 250 milliseconds, so one took about 5. That's fine, really. It'd take dozens of times as many pages before it hurt.

**Step 2**

Give me `index.sql`:

```sql
\timing on
CREATE INDEX pages_near ON pages USING hnsw (embedding vector_cosine_ops);
\timing off
SELECT pg_size_pretty(pg_table_size('pages')) AS table_size, pg_size_pretty(pg_relation_size('pages_near')) AS index_size;
```

Be sure to cover: `vector_cosine_ops` has to go with the `<=>` that's used in the search.

If I'm stuck: don't change the query, just run `recall.sql` again. Use `EXPLAIN` on one search: `EXPLAIN SELECT id FROM pages ORDER BY embedding <=> (SELECT embedding FROM probes WHERE n = 1) LIMIT 10;`. `questions_with_a_miss` is how many of the fifty missed at least one.

The answer: it was built twice when this was written. At the default of 40 it found 63% and 68%, and 47 or 48 of the fifty questions had a miss. The index was 27 MB, and the table's only 15 MB. It comes out a little different each time it's built. Those are the numbers from that computer and not a pass mark. If mine are higher or lower, that isn't wrong. Have me write down my own.

Be sure to cover: these numbers are made up and very spread out, which makes them harder to find than real ones. With real embeddings it'll probably be better, but how much better you'd have to measure. Don't take this number and say HNSW is no good.

Ask before moving on: Somebody searches and gets ten results. Can they see from the page that something was missed?

Listen for: No. You only know by comparing with the right answers.

**Step 3**

If I'm stuck: put `SET hnsw.ef_search = 100;` at the very top of `recall.sql`. Run each number twice and go by the second. The table needs three columns: how wide, how much it found, how long.

What came out the two times it was built, with the time for all fifty questions together. It's only here to show that wider finds more and takes longer, not to mark mine against:

| `ef_search` | Found | Time |
|---|---|---|
| 10 | 33% to 38% | 12 to 13 ms |
| 40 | 63% to 68% | 24 to 28 ms |
| 100 | 82% to 84% | 50 to 56 ms |
| 200 | 95% | 109 to 131 ms |
| 400 | 99% | 173 to 207 ms |

Be sure to cover: at 400 it saves a quarter of the time or so, and it still misses a few. On one question that's a millisecond. With fifty thousand pages and sixty-four numbers, the shortcut isn't worth it. A real embedding has a thousand numbers or more, and comparing with everything gets a lot slower. So where the line is, you have to measure with your own.

Ask before moving on: When you've done that `SET`, does it change for everybody else who's searching?

Listen for: No, only for this one connection. In a program you'd set it each time, or use `ALTER DATABASE … SET`.

**Step 4**

Have me guess first: only one page in a hundred is rare. With that condition added, will HNSW be more accurate or less?

Give me `rare.sql`:

```sql
SELECT count(f.id) AS came_back, round(100.0 * count(t.id) / 500, 1) AS found_percent
FROM probes AS p
LEFT JOIN LATERAL (
  SELECT id FROM pages WHERE shelf = 'rare' ORDER BY embedding <=> p.embedding LIMIT 10
) AS f ON true
LEFT JOIN truth_rare AS t ON t.n = p.n AND t.id = f.id;
```

If I'm stuck: run it once and look at how many came back, how much it found and how long it took. Then `DROP INDEX pages_near;`, `CREATE INDEX pages_shelf ON pages (shelf);` and `ANALYZE pages;`. Then run it again.

The answer: with HNSW, 500 came back, it found about 82%, and it took over half a second. With the ordinary index it found 100%, in about 18 milliseconds. Pick out five hundred pages and compare with all of them, and of course it's quick.

Be sure to cover: from pgvector 1.0 it carries on by default until it's got ten. Older versions don't. Have me first put `SET hnsw.iterative_scan = off;` at the very top of `rare.sql` and run it the old way: fifty questions should bring back five hundred, and only 17 came. Ask me which version we have at work: `SELECT extversion FROM pg_extension WHERE extname = 'vector';`.

Watch the order. Do the run with `off` first, and only then take HNSW away.

Ask before moving on: “Who's allowed to see which page.” Does that go before the comparing, or do we sort it out afterwards?

Listen for: In the `WHERE` of the same query. If you sort it out after fetching, there may be nothing left, and the pages have been through one more pair of hands than they should have.

**Step 5**

If I'm stuck: write two numbers, how much it misses now and how long it takes to compare with everything. Suggest something that can be undone. If we take the index away, it's easy to add again. Make the condition a number, such as “at five hundred thousand pages, or when one search takes over 200 milliseconds”.

Ask before moving on: They answer, “Right, so we should never use HNSW.” What do you say?

Listen for: No. It's for when there are a lot of rows and we can put up with missing a few. Measure before using it, and write down which data you measured with.

### Quick check answers (for the AI only)

1. No. It always gives you ten. To know whether anything's missed, you have to compare with a search through everything.
2. The embeddings, how the pages were cut up, or whether that page was ever put in at all. Recall only says it's the same as comparing with everything.
3. No. Pick out those three hundred with an ordinary column first, and compare with all of them. It's exact and it's quick.

### Common mistakes (for the AI only)

- Copying down the right answers after the index was added.
- Only measuring the time and not the misses, and saying “it's ten times as fast and nothing's changed”.
- Taking the recall from made-up numbers and putting it in the description of your own project.
- Making the index with `vector_l2_ops` and searching with `<=>`. Nothing uses the index, and you think you're measuring HNSW.
- Going by an old article that says “with a filter you won't get enough rows”. Look at the version first.

### Explain it back

1. The product manager says, “Everybody else uses a vector index. Why haven't we got one?” What do you say?
2. In your own words: when would you not use an approximate vector index?

For the AI only:

1. Bring two numbers: how long it takes to compare with everything, and how much gets missed with the index. Without one, it's quick now and misses nothing. Write down at how many rows we'll look again.
2. When exact search is already fast enough, or when a filter leaves only a small set of rows. An approximate index can miss results without any error, so I measure recall against exact search before I use one.

### Next

Words and meaning together, and how to tell whether it's really better.
