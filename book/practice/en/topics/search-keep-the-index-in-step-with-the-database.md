---
name: The copy you search, and keeping it the same as the database
line: The database has the new price. The search still has yesterday’s.
need: Having done “Where to cut the words, and who comes first”
time: about 60 min
out: A sync that catches up after a break and can be rebuilt when it’s in a mess, and a way to check the two against each other
checked: 2026-12-31
---
## Explanation

The local theatre company had a prompter called Joan. When an actor forgot a line, she’d say the first half of it softly from behind the curtain, and off they’d go again.

She had a copy of the script, exactly the same as the director’s. At least, it was on the first day.

The director liked changing things. In the middle of a rehearsal there’d be a shout: “Scene three! ‘Goodbye’ is now ‘See you tomorrow’!”

The actors heard it, and so did Joan, and she got her pencil out and changed it.

### A shout can be missed

One day she went out to take a phone call. By the time she came back, three things had been changed. Nobody thought of telling her.

That night an actor got stuck in scene three. Joan said, “Goodbye.”

Nobody in the audience knew it was wrong. The two on the stage stood there for a good two seconds.

A database and a search engine are those two scripts. The program changes the database first, then gives the search a shout, and most of the time that works. But what if the second one never gets there? The other side was just restarting, or the network dropped out for a moment, or the program itself fell over. The database has been changed, the search doesn’t know, and nobody knows that it doesn’t know.

It’s no good the other way round either. Change the search first, and if the database change then fails, the search has a book in it that doesn’t exist.

### The bulldog clip

After that there was a big bulldog clip next to the director. The rule was that changing the script and putting a note in the clip had to be done together. If there wasn’t a note, it hadn’t been changed.

When Joan had finished on the phone, she took the notes out of the clip and went through them one at a time. When one was done, she tore it up.

This is called an outbox. It’s one more table in the database that works as a queue. Changing a book and writing the note go in the same transaction, so there’s either both or neither. It doesn’t matter if the search is down all night. The notes are still there, and when it’s back you carry on.

### Delivered twice, or too late

She’d made one of the changes, and before she could tear up the note, somebody called her again. When she came back the note was still there, so she made the change once more.

Change “Goodbye” to “See you tomorrow” twice, and it’s still “See you tomorrow”. That’s why a note should say how the line ends up, and not “add a sentence here”. Do that twice, and you’ve really got one sentence too many.

There’s another kind that’s harder to spot. Note 41 fell on the floor, and note 42 got to her first. A while later somebody picked up 41 and handed it to her. If she does what it says, she’s changed it back.

So every note has a number on it. In the margin she writes that this line is up to number 42. When somebody brings her a 41, she looks at it and doesn’t take it.

### Sooner or later they won’t match

However good the notes are, sooner or later somebody doesn’t follow the rules and scribbles straight into her copy. So every now and then you put the two next to each other and check them from beginning to end.

If there’s too much that doesn’t match, you don’t patch it. You copy the whole thing out again. While that’s being done the show still goes on, so she uses the old one. When the new one’s finished, the two get swapped, and she goes through the notes that piled up in the clip in the meantime.

The swap only takes a moment. Nobody in the audience saw a thing.

On opening night Joan didn’t say one word. Everybody remembered their lines. At the curtain call the director pulled her out onto the stage.

She was still holding the clip. It was empty.

## Topic · The copy you search, and keeping it the same as the database

### Before we start

1. Have you got something that's written down in two places? The last time you found out they were different, who noticed?
2. If the search engine is down for a night, what can your customers still do?

### Starting code

Start both of them first, and check you're connected to the right ones before you go on:

```bash
docker start "$(cat container.id)" "$(cat es.id)" && source ./db.sh && source ./es.sh
```

Wait twenty seconds or so:

```bash
es GET '?filter_path=cluster_name,version.number' && echo 'SELECT current_database(), count(*) FROM books;' | db
```

When you see `docker-cluster` and 18, we're connected. If your database is Postgres.app, only start the second one. If you haven't got these, do the earlier topics in this list first.

This time the index isn't called `books`. It's called `books_1`, and there's a sign hanging on it that says `shop`. Programs only go by the sign. `all.sql` copies out everything there is now:

```sql
\set QUIET on
\pset tuples_only on
\pset format unaligned
SELECT json_build_object('index', json_build_object('_id', id, 'version', 0, 'version_type', 'external_gte'))
  || E'\n' || json_build_object('title', title, 'note', note, 'sold', sold)
FROM books ORDER BY id;
```

`first.json` hangs up the sign:

```json
{"actions":[{"add":{"index":"books_1","alias":"shop"}}]}
```

`books.json` is the one from the last topic. Run these in order:

```bash
es PUT books_1 --data-binary @books.json
```

```bash
db < all.sql > all.ndjson && es POST 'books_1/_bulk?refresh=true&filter_path=errors' --data-binary @all.ndjson
```

```bash
es POST _aliases --data-binary @first.json
```

Checking the two against each other takes three files. `left.sql`:

```sql
COPY (SELECT id, sold, title FROM books ORDER BY id::text COLLATE "C") TO STDOUT WITH CSV;
```

`right.json`:

```json
{ "query": "FROM shop METADATA _id | SORT _id | KEEP _id, sold, title | LIMIT 10000" }
```

`compare.sh` says so if they're the same, and if they aren't it prints both sides:

```bash
source ./db.sh; source ./es.sh
db < left.sql > left.csv
es POST '_query?format=csv' --data-binary @right.json | tr -d '\r' | tail -n +2 > right.csv
diff left.csv right.csv && echo 'Both sides are the same'
```

Run `source ./compare.sh`. It should say “Both sides are the same”.

### Quick checks

1. (Step 1) You tell the courier first, and then save the order in the database. When does that send out a parcel that nobody ordered?
2. (Step 2) The note says “take one off the stock”, and it's delivered twice. What happens? What should it say?
3. (Step 4) A note arrives with a smaller number, and we don't take it. Does anything get lost?
4. (Step 5) It took an hour to copy everything into the new index. Where do you find what was changed during that hour?

### Goals

- Say why, when you change things in two places, they'll be different one day, and which change the note has to be written with.
- Make a sync that carries on after a break, doesn't mind being sent twice, and doesn't let a late one change things back.
- Check the two sides against each other, and rebuild the whole thing without closing the shop.

### Leave out

Using tools like Debezium to read the database's log, sending from several machines at once, and how to copy tens of millions of rows quickly.

### References

- [Elasticsearch: _bulk, version numbers and external_gte](https://www.elastic.co/docs/api/doc/elasticsearch/operation/operation-bulk)
- [Elasticsearch: aliases](https://www.elastic.co/docs/manage-data/data-store/aliases)
- [Postgres: triggers](https://www.postgresql.org/docs/current/plpgsql-trigger.html)
- [Microsoft: what an outbox is](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-out-box-cosmos)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Pretend the program fell over just after changing the database: change how many of one book were sold, or its title, only in the database, and then check the two sides | The check shows that line. You can say what the customer sees, and who's going to notice first |
| 2 | Add the queue table and the trigger, change two books, add one and delete one, and see how many lines there are in the table | A change in a transaction that's rolled back adds nothing. Only a real change does |
| 3 | Deliver them with `sync.sh` and check. Stop Elasticsearch, change another book and try to deliver. Start it and deliver again | While it's stopped, it says “Not delivered, keeping it for next time”. Once it's back, both sides are the same |
| 4 | Keep a batch of old notes, deliver it last of all, and see whether it's taken. Then deliver one batch twice | The old batch gets a 409, and the book hasn't been changed back. Delivered twice, it's still the same |
| 5 | Make `books_2`. While it's being copied, somebody goes on changing things. Move the sign, deliver what piled up, and check | `shop` could be searched all the way through. At the end both sides are the same, and you can say when to delete the old one |

### Clean-up

- If the trigger stays, every change to a book adds a line from now on. If you're stopping, take it out: `DROP TRIGGER books_changed ON books; DROP FUNCTION note_change; DROP TABLE changes;`.
- `es DELETE books_1` and `es DELETE books_2`. Write the names out one at a time, and don't use a star.
- If you're stopping for today: `docker stop "$(cat es.id)" "$(cat container.id)"`.

### Tutor notes and answer key (for the AI only)

**Step 1**

If I'm stuck: only run `UPDATE books SET sold = 0 WHERE id = 1;` and nothing else. That's the program falling over. Then run `source ./compare.sh`. The lines with `<` are the database's, and the ones with `>` are the search's. Was there an error anywhere?

Listen for: There's no error anywhere. The customer sees the old one in the search and the new one when they open it. It'll probably be a customer who notices first.

Ask before moving on: “After changing the database, if it fails, try again a few times.” Is that enough?

Listen for: No. If the program itself falls over, there's nobody left to try again. Something has to stay in the database that remembers there's still a job to do.

Leave this difference as it is for now. It gets put right in step 3.

**Step 2**

Give me `queue.sql`:

```sql
-- A table that works as a queue: which books have changed. When a book changes, a line is always added here. It's both or neither.
CREATE TABLE changes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id integer NOT NULL
);

CREATE FUNCTION note_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO changes (book_id) VALUES (coalesce(NEW.id, OLD.id));
  RETURN NULL;
END $$;

CREATE TRIGGER books_changed AFTER INSERT OR UPDATE OR DELETE ON books
FOR EACH ROW EXECUTE FUNCTION note_change();
```

If I'm stuck: first try `BEGIN; UPDATE …; ROLLBACK;` and then look at `SELECT * FROM changes;`. Then do it for real: change `sold` for number 1, change the title of number 18, add a number 19, and delete number 15. One line for each thing. Count them.

Be sure to cover: with a trigger, a note gets written whoever makes the change, even if somebody does it by hand. The price is that it's hidden at the back. Somebody reading the program doesn't know it's there, so it has to be in the notes for the project. Plenty of projects write that line themselves, in the program, and that's right as well, as long as it's in the same transaction.

Be sure to cover: the change in step 1 was made before there was a trigger, so there's no note for it. That's why number 1 has to be changed again, or else we wait for step 5, when everything's copied.

The numbers in the table may have gaps. The one that was rolled back used up a number too.

If deleting number 15 says another table is still using it, then `meanings` or `tries` from an earlier topic is still there. Do the clean-up from that topic, and then delete it.

Ask before moving on: Why does the note only have the book's number on it, and not what it was changed to?

Listen for: When we deliver, we look at how the book is now. If it's been changed five times, it's only sent once. And with nothing but the number, there's no old version left lying about on a note.

**Step 3**

Give me `take.sql`, which turns what's in the queue into the shape that `_bulk` wants:

```sql
\set QUIET on
\pset tuples_only on
\pset format unaligned
-- If a book changed several times, only send how it looks in the end. The number is used as the version.
WITH waiting AS (
  SELECT book_id, max(id) AS version
  FROM (SELECT * FROM changes ORDER BY id LIMIT 500) AS c GROUP BY book_id
)
SELECT CASE WHEN b.id IS NULL
  THEN json_build_object('delete', json_build_object('_id', book_id, 'version', version, 'version_type', 'external_gte'))::text
  ELSE json_build_object('index', json_build_object('_id', book_id, 'version', version, 'version_type', 'external_gte'))
       || E'\n' || json_build_object('title', b.title, 'note', b.note, 'sold', b.sold) END
FROM waiting LEFT JOIN books AS b ON b.id = book_id ORDER BY version;
```

Give me `sync.sh`:

```bash
source ./db.sh; source ./es.sh
db < take.sql > batch.ndjson || return 1
if [ ! -s batch.ndjson ]; then echo 'Nothing to send'; return 0; fi
es POST 'shop/_bulk?refresh=true&filter_path=errors,items.*._id,items.*.status,items.*.error.type' --data-binary @batch.ndjson > answer.json || { echo 'Not delivered, keeping it for next time'; return 1; }
if grep -q '"errors":false' answer.json; then
  # Only cross off once it's been delivered, and only what was sent in this batch.
  sed -nE 's/.*"_id" : ([0-9]+), "version" : ([0-9]+),.*/DELETE FROM changes WHERE book_id = \1 AND id <= \2;/p' batch.ndjson > done.sql
  db < done.sql > /dev/null && echo 'Delivered and crossed off'
else
  cat answer.json; echo; echo 'Some were not accepted, keeping them all'; return 1
fi
```

Have me read it first and answer this: which line delivers, and which line crosses off? What if they were the other way round?

Listen for: Cross off first, and if it falls over while delivering, it's really lost. Deliver first and then cross off, and the worst that happens is that it's sent twice.

If I'm stuck: `source ./sync.sh`, and then `source ./compare.sh`. To stop it, `docker stop "$(cat es.id)"`, then change a book and deliver. To start it, `docker start "$(cat es.id)"`, wait twenty seconds or so, and deliver again.

Be sure to cover: here we run it by hand. For real there has to be a program that's always running and has a look every second or two. And somebody has to know how many are in the queue, and how long the oldest has been waiting.

Ask before moving on: When crossing off, why does it say `id <=` the version, and not just empty the whole table?

Listen for: Somebody made another change while we were delivering. If we empty it, the note they've only just written goes as well.

**Step 4**

Have me do it in this order. Change `sold` for number 1 to 100, and run `db < take.sql > old.ndjson`, but don't deliver it yet. Change it to 200 and run `source ./sync.sh`. Last of all, deliver the old batch: `es POST 'shop/_bulk?refresh=true&filter_path=errors,items.*.status,items.*.error.type' --data-binary @old.ndjson`.

The answer: the old one gets a 409, `version_conflict_engine_exception`, and number 1 is still 200.

Be sure to cover: the numbers come from the database and only ever go up, and Elasticsearch only takes one that's the same or bigger. A 409 is good news here. But when `sync.sh` sees `errors`, it doesn't cross anything off. Normally there's only one of them running, so it never comes up. If there were two, a 409 would have to count as “somebody's already delivered a newer one”.

Delivering twice: change a book, run `db < take.sql > batch.ndjson`, deliver it once yourself, and then run `source ./sync.sh`.

If I'm stuck: `external_gte` means greater than or equal. Equal is taken as well, and that's why the same batch can go again. Look at `es GET 'shop/_doc/1?filter_path=_version,_source.sold'`.

Ask before moving on: Does a book that's been deleted need a number as well?

Listen for: Yes. Without one, an old note that turns up late puts the deleted book back. By default Elasticsearch only remembers the number of something that's been deleted for about a minute. So one that's much too late still gets through, and for that we need the check.

**Step 5**

Give me `switch.json`:

```json
{"actions":[{"remove":{"index":"books_1","alias":"shop"}},{"add":{"index":"books_2","alias":"shop"}}]}
```

The order: don't run `sync.sh` yet. First `es PUT books_2 --data-binary @books.json`, and then `db < all.sql > all.ndjson`. Now change a book and delete a book, and only then send `all.ndjson` into `books_2`. Then `es POST _aliases --data-binary @switch.json`, and check. What doesn't match is exactly those two books. Run `source ./sync.sh` and check again, and now they're the same.

Be sure to cover: everything in the copy has the number 0, so whatever's delivered later has a bigger one and gets taken.

Be sure to cover: the sync stood still during the copying, so for a while customers saw things that were a bit old. If that's not allowed, deliver to both, and stop the old one after the swap.

If I'm stuck: taking the sign off the old one and hanging it on the new one goes in the same request, so there's never a moment without one. Don't delete the old one yet. If there's something wrong with the new one, hang the sign back where it was, and deliver what's happened in between.

Ask before moving on: When do we delete the old one?

Listen for: When the check matches and it's been in use for a few days with no trouble. Before you delete anything, look with `es GET '_cat/aliases?h=alias,index'` to see which one has the sign on it.

### Quick check answers (for the AI only)

1. When the courier's been told, and saving to the database then fails. The courier turns up, and nobody can find the order.
2. It takes off two. Write “the stock is now 7”, or put a number on it, and don't take one you've already had.
3. No. One with a bigger number has already been, and that's how it looks more recently.
4. In the queue table. When the copying and the swap are done, deliver from there.

### Common mistakes (for the AI only)

- Changing the database and sending the request in the same place, and thinking it's fine because there's a transaction round it. A transaction can't look after another system.
- Only seeing that `_bulk` answered 200, not looking at `errors`, and crossing the notes off.
- Using the time as the number. The clocks on two machines aren't the same.
- Keeping track by “I've delivered up to number so-and-so”. A smaller number can be committed after a bigger one, and then it's skipped.
- Saying “now they can never be different”. If somebody changes the search side directly, this doesn't know. That's what the check is for.

### Explain it back

1. Somebody at work says, “After changing the database you just update the search as well, and that's it, isn't it?” What do you ask them?
2. In your own words: how do you keep a search index in sync with the database?

For the AI only:

1. If the program falls over between those two, who remembers that the second one hasn't been done? There has to be a note, and it has to be saved together with the first.
2. I write a row to an outbox table in the same transaction as the change. A worker sends it to the index and removes the row only after it is accepted. Versions stop old updates from winning, and I compare both sides regularly and can rebuild behind an alias.

### Next

Filters, counts and paging.
