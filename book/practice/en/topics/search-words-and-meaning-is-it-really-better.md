---
name: Words and meaning together: is it really better?
line: Everybody who complained is happy now, and two searches that used to be fine have broken.
need: Having done “Postgres can search too”
time: about 50 min
out: A before and after for a change to the search, and six questions you kept back until the very end
checked: 2026-12-31
---
## Explanation

When you’re being fitted for glasses, the optometrist puts a lens in front of your eye and says:

“Is it clearer with this one? Or this one?”

Click. The lens flips over.

“That one.”

“That one? Or this one?”

Click.

If you say they’re about the same, she doesn’t mind. She flips it again. What she never asks is, “How do you like these glasses?” Nobody could give a proper answer to that. She only asks which of the two.

### Two eyes

Search has two eyes as well. One goes by the words. If the title has `1000` in it, it sees it straight away. But ask it for “want to run a long race”, and it can’t see Training for Your First Marathon. The other one goes by meaning. A long race and a marathon are close together, so it sees that. But ask it for `1000`, and it has a think and brings you a book on calculus.

When both are used together, the usual way of combining them is called RRF. It doesn’t look at how many points each side gave. Those are two different rulers, and you can’t add them up. It only looks at places. Whatever place you come in on one side, you get `1 / (60 + place)`. Add the two sides together, and whoever has more goes first.

You can also have a favourite, and count one side several times over.

So now there’s a question. Should they weigh the same, or should meaning weigh five times as much?

### Only asking the ones who complained

The first thing you think of is to collect the searches people complained about, and try it on those.

Teach my kid to code. Write to overseas clients. Stuck inside with a toddler. They couldn’t be found by the words, and that’s why somebody complained. Measure with those, and meaning can’t weigh too much. Even at five times, you don’t see any harm in it.

But the person who searches for `1000` has never complained. They find it every time, and then they’re gone, and you don’t know they exist.

You make meaning weigh five times as much, and they can’t find it any more.

It’s like somebody who says they can’t see into the distance, so you give them really strong lenses. Now they can read every letter on the sign across the road. Then they sit down and open the menu.

So you need two piles of questions. One is what people complained about. The other’s drawn at random from the search log, and whatever comes out, comes out. The first pile shows you whether it’s cured. The second shows you whether you broke anything.

### Don’t only look at the total

Nineteen right out of twenty sounds very good. Which one was wrong?

With the same total, several of them can have changed places. Put before and after next to each other, pick out the ones that moved, and look at them one at a time. If something’s gone down to second, that may not matter. If something’s gone altogether, you want to know who searches for it.

### Learning the chart by heart

There was a small boy who didn’t want glasses, so he learnt the bottom line of the eye chart by heart.

We do that too when we tune a search, without meaning to. There are the same twenty questions, and you change a bit today and a bit tomorrow until all twenty are right. By then, what you’re measuring is how well it’s learnt those twenty.

So you need to keep another pile back. Write it before you start, put it away, and don’t tune with it. When everything’s decided, open it and look once. If you’ve looked and then go back to tuning, this pile’s been learnt by heart as well, and next time you need a new one.

The optometrist had several charts in her drawer. When she heard how smoothly the boy was reading, she didn’t say anything. She opened the drawer and put up another one.

The boy looked at it for a while.

“We haven’t done this one yet,” he said.

## Topic · Words and meaning together: is it really better?

### Before we start

1. The last time you changed something, how did you know it was better than before?
2. Who has trouble with what you make, and won't come and tell you?

### Starting code

All the topics in this list share one folder, `books-search`, and the database in it. Open a terminal, go into that folder and run this. It says which database I'm connected to and how many books are in it:

```bash
source ./db.sh && echo 'SELECT current_database(), count(*) FROM books;' | db
```

If it says 18, we're connected. With Docker, if it says the container `is not running`, run `docker start "$(cat container.id)"` first. With Postgres.app, also run `db < which.sql | diff made.txt -`, and carry on only if that prints nothing. If the folder isn't there, or it isn't 18, do the first topic in this list, “When LIKE isn't enough”, and come back. What follows changes tables and adds functions, so don't use it on somebody else's database.

Then run `db < score.sql`. It should be 9. If it isn't, first do step 3 of “Postgres can search too: word forms, typos, and words with no spaces”.

The scene: the owner has a pile of complaints, all about books that couldn't be found. Somebody at work says, add finding by meaning, make the meaning side weigh a bit more, and that's that. You're going to see whether it is.

No AI is called here, and it costs nothing. In a real project an embedding model works out these numbers, and there are hundreds or thousands for each thing. In this exercise there are only eight, written by hand, so you can read them. `meaning.sql`:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
DROP TABLE IF EXISTS tries, meanings;

-- The eight numbers were written by hand. In order, they say how much each has to do with:
-- English, programming, maths, running about, making things, children, work, stories
CREATE TABLE meanings (book_id integer PRIMARY KEY REFERENCES books (id), embedding vector(8) NOT NULL);
INSERT INTO meanings VALUES
  (1,  '[0, 0, 0.9, 0, 0, 0.5, 0, 0]'),
  (2,  '[0, 0.1, 0.9, 0, 0, 0, 0, 0]'),
  (3,  '[0.9, 0, 0, 0, 0, 0.3, 0, 0]'),
  (4,  '[0, 0.9, 0.1, 0, 0, 0, 0.1, 0]'),
  (5,  '[0.7, 0, 0, 0, 0, 0, 0.7, 0]'),
  (6,  '[0, 0, 0, 0.9, 0, 0, 0, 0.1]'),
  (7,  '[0, 0, 0, 0.1, 0.8, 0.6, 0, 0]'),
  (8,  '[0, 0, 0, 0, 0.9, 0.1, 0, 0.1]'),
  (9,  '[0.8, 0, 0.1, 0, 0, 0.2, 0.2, 0]'),
  (10, '[0, 0.8, 0.1, 0, 0, 0, 0.4, 0]'),
  (11, '[0, 0.7, 0, 0, 0.3, 0.7, 0, 0]'),
  (12, '[0.9, 0, 0, 0, 0, 0.5, 0, 0]'),
  (13, '[0.8, 0, 0, 0.2, 0, 0, 0, 0.2]'),
  (14, '[0.1, 0, 0.1, 0, 0, 0, 0, 0.9]'),
  (15, '[0, 0.1, 0.1, 0, 0, 0, 0, 0.9]'),
  (16, '[0, 0.8, 0.3, 0, 0, 0, 0.1, 0.2]'),
  (17, '[0.9, 0, 0, 0.1, 0, 0, 0.1, 0]'),
  (18, '[0.9, 0, 0, 0, 0, 0.4, 0, 0]');

-- Ten are ones customers complained about. Ten were drawn at random from the search log.
CREATE TABLE tries (
  n integer PRIMARY KEY,
  came_from text NOT NULL,
  words text NOT NULL,
  want integer NOT NULL REFERENCES books (id),
  embedding vector(8) NOT NULL
);
INSERT INTO tries VALUES
  (1,  'complaint', 'teach my kid to code', 11, '[0, 0.7, 0, 0, 0.1, 0.7, 0, 0]'),
  (2,  'complaint', 'write to overseas clients', 5,  '[0.6, 0, 0, 0, 0, 0, 0.7, 0]'),
  (3,  'complaint', 'stuck inside with a toddler', 7,  '[0, 0, 0, 0.3, 0.6, 0.7, 0, 0]'),
  (4,  'complaint', 'want to run a long race', 6,  '[0, 0, 0, 0.9, 0, 0, 0, 0]'),
  (5,  'complaint', 'what to say in a cafe', 13, '[0.7, 0, 0, 0.3, 0, 0, 0, 0.2]'),
  (6,  'complaint', 'how can a machine chat', 16, '[0.1, 0.7, 0.3, 0, 0, 0, 0, 0.3]'),
  (7,  'complaint', 'where to keep all our records', 10, '[0, 0.6, 0.1, 0, 0, 0, 0.5, 0]'),
  (8,  'complaint', 'pyhton', 4,  '[0.3, 0.1, 0, 0.2, 0, 0, 0.2, 0.3]'),
  (9,  'complaint', 'learn to draw', 8,  '[0, 0, 0, 0, 0.9, 0.2, 0, 0]'),
  (10, 'complaint', 'sums to do with Oma', 1,  '[0, 0, 0.8, 0, 0, 0.6, 0, 0]'),
  (11, 'random', 'Calculus', 2,  '[0, 0, 0.9, 0, 0, 0.1, 0, 0]'),
  (12, 'random', 'python', 4,  '[0, 0.9, 0, 0, 0, 0, 0.1, 0]'),
  (13, 'random', 'English', 18, '[0.9, 0, 0, 0, 0, 0.1, 0.1, 0]'),
  (14, 'random', 'AI', 16, '[0, 0.8, 0.1, 0, 0, 0, 0.3, 0]'),
  (15, 'random', 'rechenbuch kinder', 1,  '[0, 0, 0.9, 0, 0, 0.4, 0, 0]'),
  (16, 'random', 'IELTS', 9,  '[0.9, 0, 0, 0, 0, 0, 0.1, 0]'),
  (17, 'random', '100%', 17, '[0, 0.1, 0.7, 0, 0, 0, 0.3, 0]'),
  (18, 'random', '1000', 3,  '[0, 0.1, 0.8, 0, 0, 0, 0.1, 0]'),
  (19, 'random', 'junior english', 12, '[0.9, 0, 0, 0, 0, 0.5, 0, 0]'),
  (20, 'random', 'database', 10, '[0, 0.8, 0.1, 0, 0, 0, 0.4, 0]');
```

`blend.sql` takes the first five from each side and combines them by place:

```sql
CREATE OR REPLACE FUNCTION blend(words text, meaning vector, letter_weight real, meaning_weight real)
RETURNS TABLE (id integer, points real)
LANGUAGE sql STABLE AS $$
  WITH by_letter AS (
    SELECT f.id, f.place FROM find_books(words) WITH ORDINALITY AS f (id, title, place)
    WHERE f.place <= 5
  ), by_meaning AS (
    SELECT m.book_id AS id, row_number() OVER (ORDER BY m.embedding <=> meaning, m.book_id) AS place
    FROM meanings AS m
    ORDER BY place LIMIT 5
  )
  SELECT id, (coalesce(letter_weight / (60 + l.place), 0) + coalesce(meaning_weight / (60 + m.place), 0))::real AS points
  FROM by_letter AS l FULL JOIN by_meaning AS m USING (id)
  ORDER BY points DESC, id
$$;
```

`report.sql` puts four mixes next to each other:

```sql
-- Four mixes: words only, meaning only, both the same, meaning heavier.
WITH ways (way, l, m) AS (
  VALUES ('1 words only', 1, 0), ('2 meaning only', 0, 1), ('3 both the same', 1, 1), ('4 meaning times 5', 1, 5)
), places AS (
  SELECT w.way, t.came_from, t.n,
         (SELECT b.place FROM blend(t.words, t.embedding, w.l, w.m) WITH ORDINALITY AS b (id, points, place)
          WHERE b.id = t.want AND b.points > 0) AS place
  FROM ways AS w CROSS JOIN tries AS t
)
SELECT way AS mix,
       count(*) FILTER (WHERE came_from = 'complaint' AND place <= 3) AS ten_complaints,
       count(*) FILTER (WHERE came_from = 'random' AND place <= 3) AS ten_random
FROM places GROUP BY way ORDER BY way;
```

### Quick checks

1. (Step 1) One side gives 0.83 points and the other gives 12.4. Can you just add them up and sort by that?
2. (Step 2) After the change it's still 18 right out of 20. Can you say it made no difference?
3. (Step 3) All the test questions come from complaints to customer service. What sort of person is missing?
4. (Step 4) You've looked at the questions you kept back, you're not happy, so you tune a little and look again. Can you still trust the score?

### Goals

- Combine two kinds of search by place, and say why you don't just add up the points.
- Get two piles of questions ready before a change: one to see whether it's cured, one to see whether anything broke.
- Say as much as the evidence will hold, and no more.

### Leave out

How embeddings are worked out, models that sort the results again, and trying things out live with half the customers on each version.

### References

- [pgvector: Hybrid Search](https://github.com/pgvector/pgvector#hybrid-search)
- [Elasticsearch: Reciprocal rank fusion](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion)
- [Postgres: window functions](https://www.postgresql.org/docs/current/tutorial-window.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `meaning.sql` and `blend.sql`. Guess how many each of the four mixes gets right, and then run `report.sql` | A result with four rows and two columns. You can say why “words only” is 0 in the column for complaints |
| 2 | Put “words only” and “both the same” next to each other, and look only at the ones whose place has moved | You've found the two that went down, and can say why, and whether it matters |
| 3 | Somebody at work only looks at the column for complaints, and wants “meaning times 5”. Answer them | You can point to the two it broke, and say why they don't show up in the complaints |
| 4 | Write down which one you choose. Then open the six questions that were kept back, and look only once | There's a reason for your choice, and it was written before you looked. You can say whether the result is on your side |
| 5 | Write three lines for the owner: what changed, how many got better and how many got worse, and what we still don't know | There are numbers, and there's a “we don't know”. There's nothing like “better across the board” |

### Clean-up

- When we're done, delete what this topic added: `DROP FUNCTION blend; DROP TABLE tries, meanings;`. Look first at which database it is. Keep `books` and `asked`. The rest of this list still needs them.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: first place gets 1/61, second gets 1/62, and the two sides are added up. 60 is the number people usually take, so that first and second aren't too far apart.

The answer:

| Mix | Complaints | Random |
|---|---|---|
| Words only | 0 | 10 |
| Meaning only | 9 | 7 |
| Both the same | 9 | 10 |
| Meaning times 5 | 9 | 8 |

Be sure to cover: the pile of complaints is made of things that couldn't be found by words. That's why it's 0. It doesn't mean searching by words is no use.

Be sure to cover: these numbers were written for practice. Don't use them to say “combining is always better”. What we're learning is how to compare.

If I'm stuck: “right” means the book they wanted is in the first three. Read along a row, and then down a column. The one that's missing from the nine is `pyhton`.

Ask before moving on: Why did neither side find `pyhton`?

Listen for: By words, two letters have changed places, so it isn't the same word. By meaning, you can't rely on the numbers for a word that's mistyped. It takes the “did you mean” from two topics back.

**Step 2**

Have me write it myself. If I can't, give me `changed.sql`:

```sql
-- Compared with words only, which got better and which got worse.
WITH places AS (
  SELECT t.n, t.came_from, t.words,
         (SELECT b.place FROM blend(t.words, t.embedding, 1, 0) WITH ORDINALITY AS b (id, points, place)
          WHERE b.id = t.want AND b.points > 0) AS before,
         (SELECT b.place FROM blend(t.words, t.embedding, 1, 1) WITH ORDINALITY AS b (id, points, place)
          WHERE b.id = t.want AND b.points > 0) AS after
  FROM tries AS t
)
SELECT n, came_from, words, before AS was, after AS now
FROM places
WHERE before IS DISTINCT FROM after
ORDER BY coalesce(after, 99) - coalesce(before, 99) DESC, n;
```

If I'm stuck: each search needs two places, one before the change and one after. Compare them with `IS DISTINCT FROM`, which can compare empty ones too. Put the ones that went down first. The ones that weren't found are empty, and you can't subtract those, so count them as 99th for now.

The answer: nine went from nothing to first. `100%` and `1000` went down from first to second. By meaning, those two look like maths, and Calculus got a high place on that side.

Ask before moving on: Does going down to second count as worse?

Listen for: It depends who's looking. If people look at the first three, it doesn't matter. If they only look at the first, it does. Agree on the rule before you see the result.

**Step 3**

Have me look only at the column for complaints first, and put the case for “meaning times 5” as well as I can. Then look at the other column.

If I'm stuck: three of the mixes have 9 in that column. Look in the one for random searches. First by words gets 1/61, and first by meaning, times five, gets 5/61.

The answer: `100%` and `1000` have gone down to sixth, so they aren't in the first three any more. The people who search for those have always found them, and never complained, so they aren't in that column.

Ask before moving on: Should we try two, three and four times as well?

Listen for: We can. Each time we try, it gets closer to learning these twenty by heart. Write down how many we tried.

**Step 4**

First have me write “I choose …, because …”. Only when that's written, give me `exam.sql`:

```sql
DELETE FROM tries WHERE came_from = 'exam';
INSERT INTO tries VALUES
  (21, 'exam', 'pocket', 3, '[0.3, 0.4, 0.3, 0, 0, 0, 0.3, 0]'),
  (22, 'exam', 'past papers', 9, '[0.4, 0, 0.6, 0, 0, 0.4, 0.2, 0]'),
  (23, 'exam', 'glue and glitter', 7, '[0, 0, 0, 0, 0.8, 0.7, 0, 0]'),
  (24, 'exam', 'marathon', 6, '[0, 0, 0, 0.9, 0, 0, 0, 0.1]'),
  (25, 'exam', '2100', 15, '[0, 0.1, 0.8, 0, 0, 0, 0.1, 0]'),
  (26, 'exam', 'learn the language', 18, '[0.9, 0, 0, 0, 0, 0, 0.1, 0]');

WITH ways (way, l, m) AS (
  VALUES ('1 words only', 1, 0), ('2 meaning only', 0, 1), ('3 both the same', 1, 1), ('4 meaning times 5', 1, 5)
)
SELECT way AS mix, count(*) FILTER (WHERE b.place <= 3) AS six_kept_back
FROM ways CROSS JOIN tries AS t
LEFT JOIN LATERAL blend(t.words, t.embedding, l, m) WITH ORDINALITY AS b (id, points, place)
  ON b.id = t.want AND b.points > 0
WHERE t.came_from = 'exam'
GROUP BY way ORDER BY way;
```

The answer: words only 4, meaning only 3, both the same 5, meaning times 5 3. The one that “both the same” misses is `learn the language`. The book they wanted came fifth.

Be sure to cover: when you do this for real, the questions you keep back are written before you start, and it's best if somebody else writes them. They come this late here so that I wouldn't see them too soon.

If I'm stuck: now that you've looked, you can't go back and change the mix. Six isn't many. 5 against 4 is one search, and with another six it could be the other way round. To be surer you need more searches, not more decimal places.

Ask before moving on: `learn the language` was wrong. Do we tune for it now?

Listen for: We can write it down and put it in the next round. If we tune for it now, these six stop being the ones we kept back.

**Step 5**

If I'm stuck: the first line says what changed, in one sentence. The second has two numbers, how many were cured and how many got worse, and out of how many. The third says that we wrote and picked these twenty-six ourselves, and that they aren't all our customers.

What to compare with: we now search by words and by meaning together, and both weigh the same. Out of ten searches that people complained about, nine are found. Ten drawn at random are all still in the first three, though two of them went from first to second. Of the six we'd kept back and not looked at, five were right. What we haven't measured: what customers really type from now on, and whether it's quick enough with more books.

Ask before moving on: When it's live, how will you know whether it's any good?

Listen for: See whether there are more or fewer people who search and don't tap anything, or who search and straight away search for something else. Keep the old way, so that we can switch back.

### Quick check answers (for the AI only)

1. No. The two sides don't use the same ruler, and the one with the bigger numbers would always win. Turn them into places first.
2. No. It might have cured two and broken two. You have to compare them one by one.
3. The ones it's always worked for, who never said anything. If you break it for them, it's a while before you see it in the complaints.
4. Not as if the questions were new. They've already helped you decide something. You need a new pile.

### Common mistakes (for the AI only)

- Adding up the points from both sides.
- Only thinking of comparing once it's been changed, with no score from before.
- Writing the test questions from the titles. They all come out right, and they're nothing like what real customers type.
- A difference of one search, announced as “a 5% improvement”.
- Only writing down the total, so when something goes wrong nobody knows which one broke first.

### Explain it back

1. Somebody at work says, “Everything customers complained about is fixed, so it can go live, right?” What do you ask first?
2. In your own words: how would you show that a search change is really an improvement?

For the AI only:

1. Can people still find what they used to find? Draw another pile that nobody complained about, and look at those.
2. I'd compare the old and new results on the same set of real queries, both the ones people complained about and a random sample. I'd look at each query that moved, then check once on queries I had kept aside.

### Next

Elasticsearch: how the last few pages of a book turn into a search.
