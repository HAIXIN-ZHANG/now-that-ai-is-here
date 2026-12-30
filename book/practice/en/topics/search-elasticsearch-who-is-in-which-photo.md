---
name: Elasticsearch: write down who’s in which photo
line: Eight hundred photos and one child, without going through them eight hundred at a time.
need: Docker installed, and having done “When LIKE isn’t enough”
time: about 55 min
out: A search engine running on your own computer, and its score on the eleven searches
checked: 2026-12-31
---
## Explanation

The school had its sports day and hired a photographer. He took eight hundred photos, numbered them, and put them on his computer.

That evening the first mother rang. “Have you got any of our Ruby?”

He went through all eight hundred and found three.

The second one rang about Omar. He went through all eight hundred again.

By the time the third one rang, he’d stopped doing that. He’d got out a notebook.

### The other way round

What he had was a line for each photo, and you had to look at it to know who was in it. He turned that round. Now there was a line for each name, and after it, which photos they were in:

```js
const photos = { 12: 'Ruby Omar', 87: 'Ruby', 203: 'Omar Ruby teacher' };
const book = {};

for (const [number, names] of Object.entries(photos)) {
  for (const name of names.split(' ')) (book[name] ??= []).push(number);
}

console.log(book['Ruby'].join(' '));
console.log(book['Ruby'].filter((n) => book['Omar'].includes(n)).join(' '));
```

It prints:

```text
12 87 203
12 203
```

The first line is Ruby’s three photos, at a glance. The second is the ones with both children in. Hold the two lines next to each other, and there they are. He hadn’t opened a single one of the eight hundred again.

A notebook like that is called an inverted index. The last few pages of a book are one too: this word, see pages 12 and 87. When you come down to it, that’s what Elasticsearch does. It keeps the notebook for you, very quickly, and a very big one.

### You can only find what was written down

The fourth mother rang. “Is there one with a child in a red hat?”

There was. He remembered it perfectly, over by the track, an enormous red hat. But there was no line in the notebook for “red hat”. He’d only written down names.

So with a search engine, the step that matters most isn’t when you’re looking. It’s when you’re writing down: which words do you split a piece of text into, and which lines do they go on? The part that does this is called an analyzer. When you search, what you typed gets split up in the same way, and then the two are compared.

The one it comes with splits English at the spaces and the punctuation, and makes everything small letters. With Chinese, which has no spaces, it puts every single character on a line of its own.

So Rainy Day Crafts goes on three lines: “rainy”, “day” and “crafts”.

### One word in common will do

What you ask gets split into three words as well. And the rule it starts out with is very generous. If one of the three matches, that counts. The ones with more matches go first.

So you search for “Rainy Day Crafts”, and the first book is Rainy Day Crafts. Good. The second is A Daily Sketchbook.

It hasn’t broken. The note on that one says “One drawing every day”, and a day’s a day.

If you want it stricter, tell it that all three have to be there.

### What’s just been written takes a moment

When the photographer had new photos, he jotted them on a scrap of paper and copied them into the notebook a bit later. Elasticsearch does that as well. By default, it’s about a second before you can find what’s just been put in. So it’s good for finding things in, and it’s no good as the only copy you have. The photos are still on the computer. If the notebook gets lost, he can write another one.

By ten o’clock everybody had stopped ringing. The photographer leafed through his notebook and saw that one line was much longer than the rest. Whoever it was, they were in more than seven hundred of the eight hundred.

It was the principal.

## Topic · Elasticsearch: write down who's in which photo

### Before we start

1. You've got a thick book and want to know which pages a word is on. How do you find out?
2. How much memory and disk space has your computer got left?

### Starting code

All the topics in this list share one folder, `books-search`, and the database in it. Open a terminal, go into that folder and run this. It says which database I'm connected to and how many books are in it:

```bash
source ./db.sh && echo 'SELECT current_database(), count(*) FROM books;' | db
```

If it says 18, we're connected. With Docker, if it says the container `is not running`, run `docker start "$(cat container.id)"` first. With Postgres.app, also run `db < which.sql | diff made.txt -`, and carry on only if that prints nothing. If the folder isn't there, or it isn't 18, do the first topic in this list, “When LIKE isn't enough”, and come back. What follows changes tables and adds functions, so don't use it on somebody else's database.

Now start an Elasticsearch as well. The image takes up about 1.7 GB on the disk, and it uses about 1 GB of memory when it's running. If you haven't got that much free, close something else first:

```bash
docker run -d --name books-es -p 127.0.0.1:9200:9200 -m 1g -e discovery.type=single-node -e xpack.security.enabled=false -e ES_JAVA_OPTS="-Xms512m -Xmx512m" elasticsearch:9.6.0 > es.id
```

`xpack.security.enabled=false` means no password. That's only all right in an exercise, and only because `127.0.0.1` in front of the port means that nobody but this computer can reach it. Never turn it off for a real one.

`es.sh` saves some typing:

```bash
es() { curl -sS -X "$1" "http://127.0.0.1:9200/$2" -H 'Content-Type: application/json' "${@:3}"; }
```

Wait twenty seconds or so, then ask it who it is and whether there's anything in it:

```bash
source ./es.sh && es GET '?filter_path=cluster_name,version.number' && es GET '_cat/indices?h=index'
```

Carry on only if you see `docker-cluster` and `9.6.0`, and nothing at all after that. If it says the port is in use, find out who's using it first, and don't stop somebody else's.

### Quick checks

1. (Step 3) A company puts its staff list into Elasticsearch, only the names and departments. Somebody searches for “plays the guitar”. Will they find anyone?
2. (Step 4) With the rule it starts out with, why does a search for “red umbrella” bring up a red chair?
3. (Step 5) A program puts something in and searches for it straight away, and it isn't there. Has it been lost?

### Goals

- Say what an inverted index writes down, and why that's quick.
- Send things in with `_bulk`, find them with `match`, and understand where the extra results come from.
- With the same eleven searches, say what it does better than the database on its own, and what more there is to look after.

### Leave out

Running several of them together, passwords and permissions, the best way to split up words that are written together, and how to keep it the same as the database. The next two topics have the last two.

### References

- [Elasticsearch: how full-text search works](https://www.elastic.co/docs/solutions/search/full-text/how-full-text-works)
- [Elasticsearch: the match query](https://www.elastic.co/docs/reference/query-languages/query-dsl/query-dsl-match-query)
- [Elasticsearch: ranking evaluation](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/search-rank-eval)
- [Elasticsearch: how soon you can find what you put in](https://www.elastic.co/docs/manage-data/data-store/near-real-time-search)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Start it, make sure it's the one you started, and make an index called `books` | You can say what `127.0.0.1` and `-m 1g` each protect you from. `es GET '_cat/indices?h=index'` shows `books` |
| 2 | Get the eighteen books out of Postgres and send them in with `_bulk` | It says `"errors":false`, and `es GET 'books/_count?filter_path=count'` is 18 |
| 3 | Guess which lines “Rainy Day Crafts” goes on, then look with `_analyze` | You can say which three books are on the “day” line |
| 4 | Search for “Rainy Day Crafts”, say where the other two books come from, and then make it give you only one | Three to begin with, and one after the change. You can say what you changed |
| 5 | Measure with the eleven searches. Then have it put up with typos, and measure again | 7, and then 9. You've written down which two are left, and whether it's worth looking after a search engine for this |

### Clean-up

- If you're carrying on with this list, let it rest: `docker stop "$(cat es.id)"`. Next time, `docker start "$(cat es.id)"`. The books will still be in it.
- If you're stopping, delete it together with what's in it: `docker rm -f -v "$(cat es.id)"`. If `es.id` is empty, it says it can't find anything. Don't turn that into deleting everything.

### Tutor notes and answer key (for the AI only)

**Step 1**

Say this first: in Elasticsearch, an index is more or less a table. `mappings` says what each column is.

Give me `books.json`, and have me send it myself: `es PUT books --data-binary @books.json`.

```json
{ "mappings": { "properties": {
  "title": { "type": "text" },
  "note":  { "type": "text" },
  "sold":  { "type": "integer" }
} } }
```

Be sure to cover: `text` gets split into words, for searching. Numbers and categories don't.

If I'm stuck: `docker logs --tail 5 "$(cat es.id)"` shows whether it's come up. If there isn't enough memory it stops by itself, and you can see that with `docker ps -a`. When there's a question mark in the address after `es`, it has to go in quotes.

Ask before moving on: What if we take out `127.0.0.1:`?

Listen for: Other people on the same network might be able to reach it. There's no password, so they could read it, and they could delete it.

**Step 2**

Give me `bulk.sql`:

```sql
\set QUIET on
\pset tuples_only on
\pset format unaligned
SELECT json_build_object('index', json_build_object('_id', id))
  || E'\n' || json_build_object('title', title, 'note', note, 'sold', sold)
FROM books ORDER BY id;
```

I run `source ./db.sh && db < bulk.sql > books.ndjson`, have a look with `head -2`, and then `es POST 'books/_bulk?refresh=true&filter_path=errors' --data-binary @books.ndjson`.

Be sure to cover: there are two lines for each book. The first says which number to put it under, and the second is what's in it. `_id` is the number from the database, so sending it again covers the old one and doesn't make another.

Be sure to cover: `_bulk` answers 200 even when a few books weren't accepted. You have to look at `errors`.

If I'm stuck: if the count's wrong, first see how many lines there are in `books.ndjson`. There should be 36. You can't use `-d` in place of `--data-binary`, because then the line breaks disappear.

Ask before moving on: What if there was no `_id`, and we sent it twice?

Listen for: It makes up numbers of its own, so we'd have 36 books, two of each.

**Step 3**

Give me `look.json`, which is `{ "analyzer": "standard", "text": "Rainy Day Crafts" }`, and have me run `es GET '_analyze?filter_path=tokens.token' --data-binary @look.json`.

The answer: rainy, day, crafts, so three lines. On the “day” line are books 7, 8 and 14.

If I'm stuck: when you guess, think of the photographer. There's a line for every name. Then try `Kinderrechenbuch`, which is only one line. Go through the list of books, notes as well, and see who else has the word “day”. “Daily” and “Days” are different words here.

Ask before moving on: Does `databases` match the line for `database`?

Listen for: No. The one it comes with doesn't care about singular and plural.

**Step 4**

Only give me the requirements, and I write the query. If I'm stuck: use `multi_match`, with `title` and `note` in `fields`. Look at the second book, title and note, and find the word that's the same. Add `"operator": "and"`.

The answer is `ask.json`. Run `es GET 'books/_search?filter_path=hits.hits._score,hits.hits._source.title&pretty' --data-binary @ask.json`:

```json
{
  "_source": ["title"],
  "query": { "multi_match": { "query": "Rainy Day Crafts", "fields": ["title", "note"], "operator": "and" } }
}
```

Be sure to cover: `_score` is only good for putting things in order within one search. You can't say that 8 is good.

Ask before moving on: Does it make any sense for it to be so generous to begin with?

Listen for: Yes. When somebody types a long string of words, they still find it if one doesn't match, and the ones with more matches are first anyway. People only look at the first few, so it doesn't have to matter if there are more at the bottom.

**Step 5**

Give me `rank.json`. It does the sums by itself: is the book they wanted in the first three?

```json
{
  "metric": { "recall": { "k": 3, "relevant_rating_threshold": 1 } },
  "templates": [{ "id": "find", "template": { "source": {
    "query": { "multi_match": { "query": "{{words}}", "fields": ["title", "note"] } }
  } } }],
  "requests": [
    { "id": "01 Calculus",             "template_id": "find", "params": { "words": "Calculus" },              "ratings": [{ "_index": "books", "_id": "2",  "rating": 1 }] },
    { "id": "02 python",               "template_id": "find", "params": { "words": "python" },                "ratings": [{ "_index": "books", "_id": "4",  "rating": 1 }] },
    { "id": "03  Restaurant English ", "template_id": "find", "params": { "words": " Restaurant English " },  "ratings": [{ "_index": "books", "_id": "13", "rating": 1 }] },
    { "id": "04 rechenbuch kinder",    "template_id": "find", "params": { "words": "rechenbuch kinder" },     "ratings": [{ "_index": "books", "_id": "1",  "rating": 1 }] },
    { "id": "05 IELTS",                "template_id": "find", "params": { "words": "IELTS" },                 "ratings": [{ "_index": "books", "_id": "9",  "rating": 1 }] },
    { "id": "06 100%",                 "template_id": "find", "params": { "words": "100%" },                  "ratings": [{ "_index": "books", "_id": "17", "rating": 1 }] },
    { "id": "07 English",              "template_id": "find", "params": { "words": "English" },               "ratings": [{ "_index": "books", "_id": "18", "rating": 1 }] },
    { "id": "08 AI",                   "template_id": "find", "params": { "words": "AI" },                    "ratings": [{ "_index": "books", "_id": "16", "rating": 1 }] },
    { "id": "09 databases",            "template_id": "find", "params": { "words": "databases" },             "ratings": [{ "_index": "books", "_id": "10", "rating": 1 }] },
    { "id": "10 pyhton",               "template_id": "find", "params": { "words": "pyhton" },                "ratings": [{ "_index": "books", "_id": "4",  "rating": 1 }] },
    { "id": "11 teach my kid to code", "template_id": "find", "params": { "words": "teach my kid to code" },  "ratings": [{ "_index": "books", "_id": "11", "rating": 1 }] }
  ]
}
```

Run `es GET 'books/_rank_eval?filter_path=metric_score,details.*.metric_score&pretty' --data-binary @rank.json`.

The answer: 0.636, which is 7 out of the eleven. It misses `rechenbuch kinder`, `databases`, `pyhton` and `teach my kid to code`.

Have me add one thing after `fields`, so that it puts up with a letter or two being different. If I'm stuck: it's called `fuzziness`, and you write `"AUTO"`. Measure again when it's in. 0.818 is 9 of them.

Be sure to cover: `AUTO` means that a word of one or two letters has to be exactly the same, three to five letters can have one difference, and longer ones can have two. `databases` is found now, but only because it's one letter away from `database`. It doesn't know that it's the plural.

Be sure to cover: when we compare, it has to be fair. `LIKE` got to 7. Words first and then letters, in the database, got to 9, and with “did you mean” it could deal with `pyhton` as well.

Ask before moving on: This shop has eighteen books. Do we want this?

Listen for: No. It's one more thing that has to be kept running, backed up, upgraded and kept up to date. When there are a lot of books, and we have to filter and count, and lots of people are searching at once, we'll talk about it.

### Quick check answers (for the AI only)

1. No. If it wasn't written down, there isn't a line for it.
2. “red” matched, and by default matching some of the words is enough.
3. Probably not. Wait a second and search again. If you put `refresh=wait_for` on when writing, it doesn't answer until the thing can be found.

### Common mistakes (for the AI only)

- Seeing 200 and thinking `_bulk` took everything.
- Keeping the only copy of something in it, with nowhere to build it again from.
- Wanting to change how a column is split once it's been made. What's already written down doesn't change. You have to make a new one and send everything again.
- Using `refresh=true` for every single book. With a lot of books that's very slow. It's in the exercise so that you can see the result straight away.

### Explain it back

1. Somebody asks, “The database can search too, so why would you want Elasticsearch?” How do you explain it with the photos from sports day?
2. In your own words: what is an inverted index, and why did my search for one book return another?

For the AI only:

1. It writes down in advance who's in which photo, and when you ask, it only looks in the notebook. The database has indexes like that as well, and with not many books they're enough. When there are a lot, and you have to filter and count, bring this one in. Then somebody has to look after it, too.
2. It lists each term with the documents that contain it, so a search only looks up terms. By default matching one term is enough, so a book that shares a single word can appear, usually lower down.

### Next

Where to cut the words, and who comes first.
