---
name: Document or relational: how to choose
line: The teacher has a new phone number. That’s three hundred signups to change.
need: Use JOIN, and know what a foreign key is for
time: 50 min
out: The same data kept two ways, and a choice you can give reasons for
where: signup-db
checked: 2026-12-30
---
## Explanation

There are two kinds of people when it comes to moving house.

One kind packs by room. This box is the bedroom. It’s got the sheets, the lamp and the book you haven’t finished, all in together. At the new place you open one box and you can sleep there tonight.

The other kind packs by sort. All the lamps in one box, all the books in another. They’ll find you a book in no time. But on the first night they have to open six boxes to put one bed together.

There are two ways to keep data as well, and that’s them.

### One box, one room: documents

In a document database, one record is one document, and it looks just like JSON.

```json
{
  "title": "Weekend book club",
  "when": "2027-03-06",
  "place": { "name": "Riverside Library", "address": "1 River St" },
  "guests": ["May", "Bruce"]
}
```

To show this event, this one document is all you need. The place is in there and so is who’s coming, and you don’t have to go round collecting. MongoDB’s the one most people use.

The documents don’t have to look alike either. A book club has a book and a bushwalk has a track. Each writes down its own, and nobody has to change a table first.

### Lamps with lamps, books with books: relational

In a relational database, events are one table, places are another, and the people coming are a third. IDs join them up. To show an event, you `JOIN`.

It’s a bit more trouble. What you get for it is that **each fact is written in one place only**.

The library moves. You change one row with the address, and every event is right. If it’s in the documents, there are three hundred events with a copy of the old address in each, and you change them one by one. Miss a few and nobody’s going to mention it.

It keeps an eye on you as well. A negative number of people, not allowed. A signup for an event that doesn’t exist, not allowed. A box left empty, not allowed.

### No need to design it first, and who pays for that

You often hear that document databases are flexible, because you don’t have to design any tables.

When you’re putting things in, that’s true. But the code that reads them has to know what the box with the people is called. One day somebody’s finger slips and `guests` goes in as `geusts`. It’s saved, and nobody stopped it. At the end of the month you’re one event short. You spend ages looking for it, and where you look is the code that does the counting.

The format hasn’t gone anywhere. It’s moved out of the database and into every piece of code that reads from it.

So teams that take MongoDB seriously write rules to check what goes in, and decide beforehand what each document should look like. MongoDB comes with that. It’s called schema validation.

And some differences you’ll hear about aren’t differences any more. MongoDB has transactions too, and can change several documents in one go, although it has to be running as a replica set. Relational databases can hold JSON. Each of them has grown the other’s arm.

### Ask how you read it and how you change it

Don’t start from which one’s newer. Start from your data.

| Ask | Leans to documents | Leans to relational |
|---|---|---|
| When you read it | You always take the whole thing | You look from all sides and do totals as well |
| Does anything else use the piece inside? | It only belongs here | Lots of rows share it, and it changes |
| What each one looks like | Very different, and it keeps changing | Much the same |
| If it’s wrong | It doesn’t matter much, sort it out when you read it | It’s money, or places, and it can’t be wrong |

An article with all kinds of pictures, quotes and paragraphs in it is like the left. Signups, orders and stock are like the right.

There’s one more thing to watch. Will a document keep growing? Put all the comments inside the article and today there are three. Then it takes off and there are thirty thousand, and you’re carrying them every time you read the article. The biggest a MongoDB document can be is 16 MB. It’ll be slow long before it hits that wall.

### Sometimes a copy is right

Copying isn’t always a mistake.

The price when somebody ordered should be copied into the order. It may go up later, and this old order still has to say what it was. It’s not that somebody forgot to change it. It’s a record.

So there are two kinds. **What it was then**, you copy. **What it is now**, you point at.

### You don’t have to pick a side

Postgres has a type of column called `jsonb`. One box holds a whole piece of JSON, and you can still search what’s inside. So a common way to do it is this. What matters, what’s shared and what you do sums with go in proper columns. The odds and ends that are different for every row go in one `jsonb`.

Most back ends start with one Postgres, and that takes them a long way. If you really do end up with some data that’s all shapes, and a great deal of it, add a document database for that. One more database is one more thing to back up, one more thing to watch and one more thing that may wake you in the middle of the night.

If you join a company that uses MongoDB, you needn’t think they chose wrong. Ask why they chose it. Often there’s a good reason. Now and then it’s just that everybody was using it that year.

## Topic · Document or relational: how to choose

### Before we start

1. Name something you've made or often use. What are the pieces inside one of its records?
2. Which of those pieces do other records use too?

### Starting code

The folder for the SQL and Postgres list is `signup-db`. Open Postgres, go into that folder in a terminal, run `source ./pg.sh` and then `psql -Atc 'SELECT current_database()'`. It tells you which database you're on. If it says `signup`, or the other name you chose back then, you're through. If it's any other name, stop. This topic drops tables and builds them again, and it mustn't do that in somebody else's database. No folder, or it won't connect? Do “Install Postgres and connect” first, then come back.

If you took the Docker way, wherever it says `psql -f file.sql` below, type `psql < file.sql`.

Today's tables go in a drawer of their own, so they don't mix with the others in the database. Postgres calls the drawer a schema. Make it first.

```bash
psql -c 'CREATE SCHEMA practice_shape'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_shape` in the files below to match. Everything you make or drop from here on is inside this drawer.

We aren't installing MongoDB today. We'll try the document way with a `jsonb` column in Postgres. What's good about it and what's annoying are the same. Only the queries are written differently.

Make `shape.sql`:

```sql
SET search_path TO practice_shape; -- everything below stays in this drawer
DROP TABLE IF EXISTS shape_docs;

-- Each signup is one document, with everything you need inside.
CREATE TABLE shape_docs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  doc jsonb NOT NULL
);

INSERT INTO shape_docs (doc) VALUES
  ('{"student": "Lin", "people": 2, "course": {"name": "English", "price": 80, "teacher": {"name": "Zara", "phone": "0400 000 001"}}, "extra": {"level": "B1"}}'),
  ('{"student": "Priya", "people": 1, "course": {"name": "English", "price": 80, "teacher": {"name": "Zara", "phone": "0400 000 001"}}, "extra": {"level": "A2"}}'),
  ('{"student": "Omar", "people": 1, "course": {"name": "Coding", "price": 120, "teacher": {"name": "Hugh", "phone": "0400 000 002"}}, "extra": {"laptop": true, "system": "Windows"}}'),
  ('{"student": "May", "people": 3, "course": {"name": "Maths", "price": 95.5, "teacher": {"name": "Zara", "phone": "0400 000 001"}}, "extra": {}}'),
  ('{"student": "Joe", "poeple": 2, "course": {"name": "English", "price": 80, "teacher": {"name": "Zara", "phone": "0400 000 001"}}, "extra": {"level": "B1"}}');
```

`doc->'course'` goes one level in and gives you JSON again. `doc->>'student'` gives you the text. Make an `ask.sql` as well. Its first line is `SET search_path TO practice_shape;` too, and the queries and new tables below all go in it.

### Quick checks

1. (Step 1) The teacher's phone number is copied into every signup. What's good about that when you read one?
2. (Step 2) The teacher changes phones. What goes wrong when it's kept like this?
3. (Step 3) Should the price at the time of signing up be copied, or pointed at? Why?

### Goals

- Say what each way saves you, and where it puts the trouble instead.
- Tell what should be copied from what should be pointed at.
- Choose by how it's read and how it's changed, and know the two can be used together.

### Leave out

MongoDB's commands (that's the next topic), sharding and replicas, graph databases and other kinds, and tuning indexes on `jsonb`.

### References

<https://www.mongodb.com/docs/manual/data-modeling/>
<https://www.mongodb.com/docs/manual/reference/limits/>
<https://www.mongodb.com/docs/manual/core/schema-validation/>
<https://www.mongodb.com/docs/manual/core/transactions/>
<https://www.postgresql.org/docs/current/datatype-json.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `shape.sql`. Get everything about signup 1 in one query, then find the people whose English level is B1 | The first has everything without a `JOIN`. The second gives Lin and Joe |
| 2 | Count how many people each course has. Then change Zara's phone number, only in the English ones at first, and see how many numbers there are for Zara | English says 3 and it should be 5. I've found who was missed and why nobody stopped it. Zara has two phone numbers |
| 3 | Change it to the relational way, with three tables for teachers, courses and signups. Keep one `jsonb` box in the signups for odds and ends, and the price at the time as well. Move the five over | Moving them straight over, the database refuses and mentions `people`. Once that's dealt with all five are there, and English is 5 |
| 4 | Do the same three things with the new tables: see everything about one signup, change Zara's phone number and look for level B1 | The phone number was one row. B1 is still the same two. I can say which of the three is more trouble than before |
| 5 | Choose a way to keep each of these, with two or three sentences of reasons: a clinic's appointments, a site full of little tools where each kind has different settings, and chat messages | Each one answers how it's read and how it's changed. At least one says what would make me change my mind |

### Tutor notes and answer key (for the AI only)

The tables are all in the `practice_shape` drawer, so we can throw them out and start again whenever we like.

**Step 1**

Hints in order: `SELECT jsonb_pretty(doc) FROM shape_docs WHERE id = 1;`. The level is in `extra`, so `doc->'extra'->>'level' = 'B1'`. One document is enough, and that's what's really good about this way. Don't start by running it down.

Ask before moving on: The Coding one has no `level`. Why isn't there an error?

Listen for: When it isn't there you get null, and that doesn't equal `'B1'`, so it's left out.

**Step 2**

Don't tell me beforehand that one's written wrong. Let me see the 3 and feel that something's off. Hints in order: `sum((doc->>'people')::int)`, grouped by `doc->'course'->>'name'`. Look at Joe's, where the field is spelled `poeple`. To change the phone number, `jsonb_set(doc, '{course,teacher,phone}', '"0400 000 009"')`. The new value has single quotes outside and double quotes inside. Changing only English is 3 rows, and the Maths one still has the old number. Nobody wrote a wrong line of code. The same fact was in four places.

Ask before moving on: Could we add a `CHECK` that every document must have `people`?

Listen for: Yes, and MongoDB has something similar. But then you've fixed the format again, which tells you that box should have been a column all along.

**Step 3**

Three tables for reference: `shape_teachers (id, name UNIQUE, phone)`, `shape_courses (id, name UNIQUE, price, teacher_id REFERENCES …)` and `shape_signups (id, course_id REFERENCES …, student, people integer NOT NULL CHECK (people > 0), price, extra jsonb NOT NULL DEFAULT '{}')`. I can move them with `INSERT … SELECT`. If I can't write that, five rows by hand is fine, because it isn't the point here. Moved straight over, it says `null value in column "people"`. For Joe's, use `coalesce(doc->>'people', doc->>'poeple')::int`. On a real project you can't fix it because it looks like that's what they meant. Go back and ask how many people it was. What the course costs now is in the courses table. What this person paid then is in the signup. They're both called price, and they aren't the same thing.

Ask before moving on: Something in `extra` could be misspelled too. What then?

Listen for: Nobody will stop that either, so only put things there that it wouldn't hurt to lose. If you ever need one for money or numbers of people, move it out into a column.

**Step 4**

Hints in order: `UPDATE shape_teachers SET phone = … WHERE name = 'Zara'` says `UPDATE 1`. Seeing everything takes two `JOIN`s.

Ask before moving on: Two `JOIN`s to look at one signup. Isn't that slow?

Listen for: It joins by ID, and there's an index on the primary key, so it's quick. The extra trouble is for the person who types it, not for the machine.

**Step 5**

There's no single right answer, so go by the reasons. For reference, appointments are relational. They mustn't clash, and you look them up by doctor, by day and by patient. Tool settings are different for each kind and always read whole, so `jsonb` or documents both work. For chat, one row for each message. Don't push a whole conversation into one document, because it keeps on growing. If I say “because there's a lot of data”, ask how much, and whether it's mostly reading or writing.

Ask before moving on: Nobody on the team has used MongoDB. Does that count as a reason?

Listen for: Yes. Backups, monitoring and who can fix it when something goes wrong are all part of the choice.

### Quick check answers (for the AI only)

1. You take one and you've got everything, with nothing to collect from anywhere else.
2. Every copy has to change. Miss one and there are two numbers, and nobody tells you.
3. Copied. It's the price they paid then, and it shouldn't change if the price goes up.

### Common mistakes (for the AI only)

- Choosing a document database because you don't have to design tables. Three months later, every piece of code is guessing whether a field's there.
- Splitting things into ten collections in MongoDB as if it were relational, then joining them up yourself in the code.
- Pushing something that keeps getting longer into one document.
- Putting every column into one `jsonb`, which is as good as not using the database at all.

### Explain it back

A colleague says “Let's use MongoDB. The requirements keep changing, and we won't have to change tables.” How do you talk about it? And when would you choose a document database over a relational one?

For the AI only: Ask which part keeps changing. If it's only the odds and ends, one `jsonb` box in a relational table will do. When the format changes, the old data's still there, and the code that reads it has to understand both. That work hasn't got any smaller. I'd choose documents when I almost always read and write one whole document, the shape varies a lot, and the parts inside aren't shared. If the data has many relationships, or I need reports and strict rules, I'd start with a relational database.

### Next

MongoDB: insert, find, update and delete. Really go in, save a few and change a few.
