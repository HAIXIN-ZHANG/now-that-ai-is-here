---
name: Keep the vectors in Postgres
line: Close the program, and every vector you just worked out is gone.
need: Have done similarity search, can read a simple SQL query
time: 55 min
out: A table you can search by meaning and filter by branch
paid: ai
checked: 2026-12-30
---
## Explanation

In most homes there’s one person who knows where everything is. The week she’s away for work, you ring her three times. The scissors? The Medicare card? The cat food? The third time she’s in a meeting and doesn’t pick up, and the cat stares at you all afternoon.

Vectors kept in a program’s variables are like that. While it’s running, it knows the answer to everything. Close it, and all of it goes off on a work trip. Next time you start, it’s all worked out again, and if those are real embeddings, you pay again too. And if another program wants to know something, there’s nobody to ask.

For a handful of entries and a bit of practice, a variable’s enough. If a website’s going to use it every day, it needs a place to live. And you’ve already got a place where the bookings and the names live. It’s called Postgres.

### Teach the database a new kind of column

Postgres can store text, numbers and dates from birth, but not vectors. There’s an extension called pgvector, and once that’s in, it can. An extension’s like putting another pot in the kitchen. It’s the same kitchen, and the old stove still works.

Turn it on once in every database that needs it, and then make a table:

```sql
CREATE EXTENSION vector;

CREATE TABLE lost_items (
  name text,
  room text,
  embedding vector(3)
);

INSERT INTO lost_items VALUES
  ('blue thermos', '201', '[0.9, 0.1, 0]'),
  ('bottle with a straw', '305', '[0.85, 0, 0.2]'),
  ('red scarf', '305', '[0.05, 0, 0.9]'),
  ('black fountain pen', '201', '[0, 0.95, 0.1]');
```

It’s the lost property cupboard. The three numbers were written by hand again, and they say how much each thing has to do with drinking, writing and wearing.

The 3 in `vector(3)` means that every vector has exactly three numbers, no more and no fewer. Whatever number a real embedding model gives you goes here. Try to put in one with two numbers and it’s turned away on the spot. That’s a good temper to have. If you change models and forget about the table, the very first entry gets stopped, and nothing slips in quietly.

### Ask who’s nearest

Someone comes in and says they’ve lost their water bottle. Let’s say the vector for that is `[0.95, 0.05, 0.05]`.

```sql
SELECT name, room, embedding <=> '[0.95, 0.05, 0.05]' AS distance
FROM lost_items
ORDER BY distance
LIMIT 2;
```

`<=>` comes with pgvector and works out the cosine distance. When you did it with arrays, you worked out how alike two things were, and bigger meant more alike. Distance is the other way round. It’s 1 minus that, so smaller’s nearer. That’s why it’s sorted from small to large here, without `DESC`. Put `DESC` in and there’s no error. It’ll just very kindly hand you the two things that are least like it, a fountain pen, say.

Run it, and first place goes to the blue thermos, at a distance of about 0.003. Second is the bottle with a straw, at about 0.017. The red scarf’s at 0.89, a long way down the queue.

`LIMIT 2` means the first two, and there’ll always be a first two. Even if there’s only a scarf and a pen left in the cupboard, it’ll bring them out with a perfectly honest face. A database stores for you and sorts for you. It doesn’t judge for you.

### Search by meaning, then filter by the facts

Then the person adds, “I left it in 305.”

The thermos is in 201. It’s the most alike, and it’s the wrong one. Room numbers aren’t something to guess from meaning. They’re written down in black and white, so use an ordinary column to filter:

```sql
SELECT name, room, embedding <=> '[0.95, 0.05, 0.05]' AS distance
FROM lost_items
WHERE room = '305'
ORDER BY distance
LIMIT 2;
```

This time the bottle with a straw comes first.

When people move their vectors into Postgres, it’s mostly for that one line with `WHERE`. Which branch, which date, who’s allowed to see it, all of that’s in the table already, and one statement does the lot. If the vectors live in one place and the names in another, you have to write code to match them up, and change both every time. One day somebody will change only one.

That goes for “who’s allowed to see it” most of all. Don’t count on the model to see it and keep it to itself. Don’t take it out in the first place.

### With an index, the answer may change

At the moment it compares every single row. That’s exact, and with a lot of rows it’s slow.

An ordinary index only makes things faster. The answer’s the same with it and without it. An index on vectors isn’t like that. A common one’s called HNSW. It lays paths between the vectors beforehand, and when it searches it follows the paths and doesn’t look at everything. It’s much faster, and now and then it misses one that should have been near the top. The official documentation says it straight out: once you’ve added one, you’ll see different results.

So there’s no hurry to add it. With a few hundred or a few thousand rows, comparing them all is often fast enough. Add it when it really is slow, and keep a set of questions, so you can compare before and after and see who’s gone missing.

The index also has to match the operator. If you search with `<=>`, write `vector_cosine_ops` when you make it. Write something else and it gets made all right, only nobody uses it when you search.

| What you see | What it probably is |
|---|---|
| `type "vector" does not exist` | The extension isn’t on in this database. Each one needs it turned on once. |
| `expected 3 dimensions, not 2` | The number of numbers doesn’t match the table, often because somebody changed models. |
| The least related comes first | It’s sorted the wrong way round, with a `DESC` too many. |
| There’s an index and it still reads every row | The table’s so small that it isn’t worth it, or the index doesn’t match the operator. |

### Plug it into the answers

In the kind of answering that gives its sources, the first step is to find the passages. You used to look in an array. Put this table there, and the rest stays exactly as it is: the prompt, the answer, the source.

## Topic · Keep the vectors in Postgres

### Before we start

1. Have you done “Embeddings and similarity search”? When cosine similarity is bigger, are two things more alike or less?
2. Do you have Docker or Postgres.app on your computer? Are you allowed to install software yourself?

### Cost first

Once I've answered “Before we start”, tell me the points below and then begin step 1. Before the real call in the last step, say how many calls it could take at most and roughly what they'd cost. Wait until I tell you myself that I understand and that I'm paying for it.

- **Everything before the last step uses vectors written by hand and costs nothing.** Only the last step really calls an AI, and I can skip it.
- A real call goes through the API. That's charged by use, separately from a monthly Claude or ChatGPT plan, and I pay whatever it costs.
- The account, the limit and auto top-up were set up in “Your first call, with the key on the back end”. If I haven't done that one and want to do the last step, send me there first.
- If that was Claude, take note: Anthropic has no embedding model of its own, so the last step needs another provider. That means another account and another key, with its own costs, limit and clean-up. If I don't want that, only talk the last step through.
- Use the cheapest current model, which is plenty for practice. Look up its name and price on the official pricing page when we get there. Don't quote them from memory.
- If I don't want to spend anything, stop at the hand-written vectors and only talk the last step through. That still counts as finishing.

While we're working:

- Before any loop, retry or batch of calls, estimate how many calls it will make. The official packages try again by themselves after a failure, so count those too.
- Never ask for my card number or my key. If I paste a key by accident, have me revoke it on the website at once and make a new one.

### Starting code

Have me go to where I keep my exercises and make a folder:

```bash
mkdir ai-vectors &&
cd ai-vectors
```

There are two ways to get a database, and I need only one. If I already have Postgres.app, it comes with pgvector, so take the second way and don't install Docker.

**The first way, Docker.** Docker Desktop has to be open. If I don't have it, it's at <https://docs.docker.com/get-started/get-docker/>, and on a work computer I ask first whether I may install it. What follows downloads an image of about 170 MB, which takes up about 700 MB once it's unpacked (sizes seen on 29 December 2026).

First run `docker ps -a --filter name=vector-pg`. If there is one already and it isn't mine from last time, change the name after `--name` below and nothing else. The container's id gets stored in container.id, and everything after that finds it by the id and not by the name. I make up a password on the spot, only for this exercise, and it's taken out of the terminal when we're done with it:

```bash
printf 'Choose a new password (it will not show while you type): '
read -rs POSTGRES_PASSWORD
export POSTGRES_PASSWORD
docker run --name vector-pg --cidfile container.id -e POSTGRES_PASSWORD -d pgvector/pgvector:pg18
unset POSTGRES_PASSWORD
```

Only when a long id is printed is it really running. If it says the name `is already in use`, stop here, go no further and don't open the old one either. If it says `container ID file found`, this folder already has an id written down. Run `docker ps -a --filter id="$(cat container.id)"` and look at its name and when it was made. If both match what I did last time, run `docker start "$(cat container.id)"` and carry on with it. If they don't, or there isn't a line at all, leave it alone, go up a level, choose another folder name and start again. No port is opened, so it won't get in the way of another Postgres on the computer. Then create db.sh:

```bash
db() { docker exec -i "$(cat container.id)" psql -U postgres -v ON_ERROR_STOP=1; }
```

**The second way, Postgres.app on a Mac.** Open it, then create db.sh:

```bash
PG=/Applications/Postgres.app/Contents/Versions/latest/bin
VEC_HOST=localhost
VEC_PORT=5432
VEC_DB=vectors
db() { "$PG/psql" -h "$VEC_HOST" -p "$VEC_PORT" -d "$VEC_DB" -v ON_ERROR_STOP=1; }
```

If Postgres.app uses another port, change VEC_PORT. Then create which.sql, which asks “which database am I connected to?” The oid at the end is the number Postgres gives each database. If one's deleted and made again, the number changes too:

```sql
SELECT inet_server_port() AS port, current_database() AS db, oid
FROM pg_database WHERE datname = current_database();
```

Make a database of its own, and only once that has worked write down what it looks like in made.txt:

```bash
source ./db.sh
"$PG/createdb" -h "$VEC_HOST" -p "$VEC_PORT" "$VEC_DB" && db < which.sql | tee made.txt
```

A line with the port, the name and the number means it's there. If it says `already exists` and it isn't mine from last time, stop, change only the VEC_DB line in db.sh, save it and run this part again. If it is mine from last time, run `db < which.sql | diff made.txt -` and carry on only if that prints nothing. If it's different, or there's no made.txt, treat it as someone else's and use another name.

Keep container.id and made.txt, and don't edit them. The clean-up goes by them.

From here on both ways are the same. Run `source ./db.sh` once in this terminal, and after that `db < file.sql`. If I can't install either, stop here and put it on the progress card.

Create setup.sql:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE notes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  body text NOT NULL,
  campus text NOT NULL,
  embedding vector(3) NOT NULL
);

INSERT INTO notes (body, campus, embedding) VALUES
  ('Cancel within 6 hours of the start and half is refunded', 'east', '[0.3, 0.9, 0]'),
  ('Two parking spaces at the front door', 'east', '[0, 0.1, 0.95]'),
  ('Extra session on Sunday afternoon', 'east', '[0.95, 0.1, 0]'),
  ('Pick up marked worksheets a week later', 'east', '[0.6, 0, 0.1]'),
  ('Cancel a day ahead and 80% is refunded', 'west', '[0.1, 0.95, 0]'),
  ('No parking at the door, use the shopping centre', 'west', '[0.05, 0.2, 0.9]');

SELECT id, body, campus FROM notes ORDER BY id;
```

The three numbers were written by hand again and say, in order, how much each has to do with sessions, money and cars. The four from the east branch are the same as in “Embeddings and similarity search”. So are the vectors for the three questions: Can I get my money back? is `[0.2, 0.95, 0]`, Is it easy to come by car? is `[0.1, 0, 0.9]` and How old is the owner? is `[0.3, 0.3, 0.3]`.

### Quick checks

1. (Step 2) `<=>` gives two entries a distance of 0.12 and 0.7. Which is more alike, and which end do you sort from?
2. (Step 3) You only want one branch. Is that a job for the vector or for `WHERE`?
3. (Step 4) What's the difference for the results between an index on an ordinary column and an HNSW index on vectors?

### Goals

- Make a table with vectors in pgvector and find the nearest few with SQL.
- Put searching by meaning and filtering by ordinary columns in one statement.
- Say what a vector index gives me, what it takes away and when to add one.

### Leave out

How HNSW lays its paths, other vector databases, combining search by word and by meaning, and connecting from Node.js.

### References

<https://github.com/pgvector/pgvector>
<https://hub.docker.com/r/pgvector/pgvector>
<https://www.postgresql.org/docs/current/using-explain.html>
<https://postgresapp.com/>
<https://developers.openai.com/api/docs/guides/embeddings>
<https://platform.claude.com/docs/en/build-with-claude/embeddings>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the database and run `setup.sql`. Then write `wrong.sql`, which puts in a vector with only two numbers | I see six rows. The second is turned away with a 3 and a 2 in the error, and I can say why |
| 2 | Write `search.sql` for the two nearest to the first question, printing the distance too. Then try the other two questions | Both for the first question are about refunds, at a distance below 0.01. The third question gets a result too, and I can say why not to believe it |
| 3 | The person asking is at the east branch. Add one line with a condition and search again | First place is now the half refund, at about 0.0065, and second place has jumped away to 0.69 |
| 4 | Make a table `many` with twenty thousand rows and search it once. Add an HNSW index and search again | The first time it's a `Seq Scan`, the second an `Index Scan`. Both times and the first five `id`s are written down |
| 5 | Optional, costs a little. Change to real embeddings and put them in a new table | I can say what number goes into `vector(...)` and which entry the question found |

### Clean-up

This is the first thing to do when we finish, before the chat gets closed. Have me confirm each item in turn and paste what I see.

- A deleted database can't be brought back, so ask me first whether I want to keep it. If it's to go, do it inside ai-vectors and delete only the one written down at the start. If container.id or made.txt can't be found, write “to be checked” and don't delete anything.
- With Docker, look first at whether the name and the time it was made are right, and only then delete. This removes the data inside the container as well:

  ```bash
  docker ps -a --filter id="$(cat container.id)"
  ```

  ```bash
  docker rm -f -v "$(cat container.id)" && rm container.id
  ```

- If the image was downloaded for this and I won't need it again, `docker image rm pgvector/pgvector:pg18`.
- With Postgres.app, run the part below. It compares the database I'm connected to with made.txt first. Only if port, name and number all match does it ask whether to delete it. I read the name and then type y:

  ```bash
  source ./db.sh
  [ -s made.txt ] && db < which.sql | diff made.txt - && "$PG/dropdb" -i -h "$VEC_HOST" -p "$VEC_PORT" "$VEC_DB"
  ```

- If it didn't ask, something doesn't match, whatever else it printed or didn't. Skip it, don't delete, and don't force it with a dropdb typed by hand. If it was deleted, delete made.txt too.
- If I left out the last step, that's all. Nothing was spent.
- If I did the last step and I'm carrying on with these topics, I keep the key and note what it's called and whether I made it for this topic. If I'm stopping, I go to the keys page, match the name and delete only the one I made this time. The key from “Your first call” was only borrowed. Other exercises and programs may still use it, so it isn't deleted here.
- Look at the usage page and compare it with what we worked out. Check that auto top-up is still off.
- If I opened an account with another provider for the last step, go through its key, usage and payment settings in the same way.

### Tutor notes and answer key (for the AI only)

**Step 1**

pgvector is an extension to Postgres. With it there's one more kind of column, called vector. `vector(3)` means that each vector has exactly three numbers. These vectors used to be in a program's variables and were gone when it closed. Now they're still there after closing and opening again. For the first few seconds after starting, the database isn't ready and says it can't connect. Wait a moment and try again. Hints: Write a line like `INSERT INTO notes (body, campus, embedding) VALUES (…)`. The vector is written as text: `'[0.1, 0.2]'`. In the error `expected 3 dimensions, not 2`, whose are the two numbers?

Ask before moving on: What happens if you run setup.sql again?

Listen for: It stops at making the table and says notes already exists. It doesn't put everything in a second time. To start again, first make sure this is the database I made, then `DROP TABLE notes;`, which deletes the table and everything in it.

**Step 2**

I wrote similarity before, and there bigger meant more alike. `<=>` works out a distance, which is 1 minus that. Leave sorting and taking the first few to SQL. `AS distance` gives the worked-out column a name. Tell me only what's wanted and let me write it. If I'm stuck, hints: `SELECT body, campus, embedding <=> '[0.2, 0.95, 0]' AS distance FROM notes`. Smaller is nearer, `ORDER BY distance`. Only two of them, `LIMIT 2`.

The answers, with small differences in the last decimals:

- Can I get my money back? First, cancel a day ahead and 80% is refunded, about 0.0053. Second, cancel within 6 hours and half is refunded, about 0.0065.
- Is it easy to come by car? First, two parking spaces at the front door, about 0.012. Second, no parking at the door, about 0.025.
- How old is the owner? First, cancel within 6 hours and half is refunded, about 0.27. Second, no parking at the door, about 0.28.

Ask before moving on: If you add DESC to the sorting, do you get an error?

Listen for: No, only the least alike. You notice a mistake like that only by looking at the results.

**Step 3**

In the last step, first place was a rule from the west branch. Someone at the east branch who cancels by it gets it wrong. Conditions that are written down in black and white get filtered with an ordinary column, not guessed by a vector. Who's allowed to see which row is filtered the same way, and stopped before it's taken out. Hints: The condition goes after FROM and before ORDER BY. `WHERE campus = 'east'`. Second place is now the extra session on Sunday. Look at its distance.

Ask before moving on: Second place is at 0.69. Do you give that to the model as well?

Listen for: No, it has nothing to do with refunds. I can draw a line and drop what's too far away. I find that line with my own questions. One copied from somewhere else doesn't count.

**Step 4**

Give me many.sql, I needn't write it. The numbers in it are random and only there to show the speed:

```sql
CREATE TABLE many (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  embedding vector(3) NOT NULL
);
INSERT INTO many (embedding)
SELECT ARRAY[random(), random(), random()]::vector(3) FROM generate_series(1, 20000);
ANALYZE many;
```

Then have me write look.sql with two statements: one for the first five ids, and the same one with `EXPLAIN ANALYZE` in front, so the database says how it searched. A Seq Scan reads every row, an Index Scan goes by the index. HNSW lays paths between the vectors and looks at only some of them when it searches. Reading everything is the most exact. This index is fast and may miss something. An ordinary index doesn't change the answer, and that's the difference. Hints: The operator is `<=>`, so the index needs `vector_cosine_ops`. `CREATE INDEX ON many USING hnsw (embedding vector_cosine_ops);` Run look.sql again without changing the query.

For the time, look at Execution Time. It differs every time and on every computer. In the trial run for this prompt it went from about 2 ms to about 0.06 ms, and the first five ids stayed the same. The same ids both times count too. With this little data and only three numbers each, there isn't much chance of missing one. A Parallel Seq Scan also reads everything. If it still reads everything with the index there, write `SET enable_seqscan = off;` first in the same file and search again. Say that this is only to see it clearly and isn't how you'd write it normally.

Ask before moving on: Does your own notes table with six rows need one?

Listen for: No. Reading six rows is faster, and the database would probably ignore the index. Add it when things get slow, and before that keep a set of questions to compare the answers.

**Step 5**

Estimate the number of calls first. Six entries and one question can all go in one call. Entries and question have to be done by the same model. The number in `vector(...)` is however many it gives. When this prompt was written, HNSW on a vector column went up to 2,000 numbers, and beyond that you need another way of storing them, so check pgvector's page. The way to do it: write real.mjs, which gets the vectors with the official package and puts together a real.sql, then `db < real.sql`.

The key doesn't go into the code and needn't be copied. Use the .env in the folder from “Your first call”. If the two folders sit side by side, run `node --env-file=../ai-first-call/.env real.mjs`. If it's somewhere else or has another name, run pwd in that folder first, then `node --env-file="the/path/it/printed/.env" real.mjs`. The official package has to be installed in this folder as well. If I deleted the key last time, I go back to step 2 of that topic and make a new one.

Hints: At first print only `vector.length` and not the whole row. Call the new table real_notes and leave notes alone. If there's a single quote in a text, it has to become two before it goes into SQL: `text.replaceAll("'", "''")`. Putting SQL together like this is only for text I wrote myself. What other people type in goes to the database as a parameter, such as `$1`, and is never stuck into the statement.

Ask before moving on: You change to another embedding model later. What about this table?

Listen for: Everything has to be worked out again, and if the number of numbers changes, the column too. Usually you add another column or a new table, work it out, compare with the questions and then switch over.

Quick checks: 1. 0.12. Smaller is nearer, so sort from small to large, without `DESC`. 2. `WHERE`. The vector only looks after meaning, and the branch is written down in black and white. 3. An ordinary index doesn't change the results. HNSW may miss a few and trades a little accuracy for speed.

Watch for `db: command not found` in a new terminal, which needs `source ./db.sh` again. Watch for `type "vector" does not exist`, when the extension isn't on in this database or the image is one without pgvector. If docker run says the name vector-pg is taken, find out whose it is first. If there's a container.id in this folder, look up the name and the time by that id. Only if both match my last exercise do I open it with `docker start "$(cat container.id)"`. If not, or if I can't be sure, make a new one under another name, and neither open nor delete the old one. And watch for an index made with vector_l2_ops when the search uses `<=>`, because then it's no use.

### Explain it back

A colleague says, “If we want to search by meaning, we have to buy a special vector database first.” What do you say? And what do you give up when you add an HNSW index?

For the AI only: If you use Postgres already, pgvector lets it store and search them, and filter together with columns such as branch and permission. That's one thing fewer to look after. When it really gets slow or big, compare it with others. With HNSW you give up some accuracy. The search becomes approximate, so it's faster but may miss a row that an exact search would find.

### Next

Search by word and by meaning, then sort again
