---
name: Find the tables and relationships in a request
line: They talked for three minutes. Which bits turn into tables?
need: Create tables, and know primary and foreign keys
time: 50 min
out: Six tables grown from one paragraph, which can answer the two questions the boss asks every month
where: signup-db
checked: 2026-12-30
---
## Explanation

There’s a tool library in the shed behind the community hall. Bruce looks after the key, and he’d like a system for keeping track. This is how he puts it.

“People come and borrow a ladder, a drill, whatever. We’ve got three ladders. You need to write down who’s got it. That aluminium one, I still don’t know whose place it’s at. When it’s back, tick it off. If it’s broken it can’t go out. Oh, and the door sticks when it rains.”

If you go straight off and build it, you’ll probably end up with one table called tools and everything in it. By the second week it’s getting awkward. There are three ladders and two of them are out. Does that row say “out” or “in”?

### Circle the nouns, then ask what they’re made of

Write down what he said and circle the nouns. People, ladder, drill, who, door, rain.

Not everything with a circle gets a table. Put three questions to each.

- **Do you need to tell one from another?** People, yes. Tools, yes.
- **Is there anything else to write down about it?** A person has an address and a phone number. A tool has a name, what it’s made of and whether it’s broken.
- **Will anybody ever ask the system about it?** The door does stick when it rains. That has nothing to do with lending. Bruce should get the door fixed.

If a word is only ever one value and belongs to something else, like “aluminium”, it’s a column and not a table.

### One word, often two things

“We’ve got three ladders.” When Bruce says ladder, he sometimes means ladders as a kind of thing, and sometimes the one leaning on that wall.

The one that’s been borrowed and the one that’s broken are both particular ladders. “Kids can’t take a ladder without an adult” is about the kind. So you need two tables. In `tool_kinds` a row is a kind, and in `tools` a row is one you can pick up.

A request hardly ever spells this out, because the person talking has never been confused by it. To find it, finish this sentence for every table. **One row is one …** When you can finish it, you’ve got a table. If it comes out as “one row is one kind of ladder, except when it’s been borrowed, then it’s that ladder”, it’s time to split it.

### The most important one is hiding in a verb

That’s the nouns done. Now listen for verbs. Borrow, bring back, break.

Borrowing sounds like something you do. But everything Bruce wants written down is about that. Who, which one, what day, and is it back yet. Something that happened once, at a certain time, needs a table of its own. One row is one loan.

Miss it and somebody will want to put “whose place it’s at” in the tool’s row. That’ll do for today. The next loan writes over it, and nobody will ever know who had it last month when it got broken.

Bringing it back doesn’t need another table. It’s the end of the same loan, so you fill in the time on that row.

### Two tables, and ask from both ends

Take two tables. Ask from this end, then ask again from the other.

| Ask | Answer | So |
|---|---|---|
| How many tools of one kind? How many kinds is one tool? | Several. One | `tools` holds the number of a kind |
| How many loans can a person have? How many people is one loan for? | Lots. One | `loans` holds the number of a person |
| How many times can a tool go out? How many tools in one loan? | Lots. One | `loans` holds the number of a tool |

The number always goes on the side there are many of. Now, for that last one, Bruce might say, “Sometimes they take two or three things at once.” Nothing has to change. It’s two or three rows. That’s the sort of thing to ask him and not guess. One word different in the answer and you’d have different tables.

### Test the drawing with what he’ll ask

When you’ve drawn it, don’t rush to type it in. Give it a test first. Bruce is going to ask these.

- Whose place is the aluminium ladder at? Find it in `loans`, the row where the return time’s empty.
- Who never brings things back? Count them by person.
- How many are broken? There’s a column in `tools`.

For each one, run your finger over the drawing. If you can get there every time, you’ve drawn enough. If there’s one where you can’t, it’ll tell you which table or column is missing.

There are also columns that no question ever gets to. Somebody thought it “might come in handy” and gave everyone a birthday, a job and whether they own a dog. If no question uses them, leave them out for now. It’s easy to add a column later. It’s a lot harder to give people their birthdays back.

On the day it goes live, the first thing Bruce puts in is the aluminium ladder. Out, don’t know who, don’t know when. The person can’t be left empty, so it doesn’t let him save it.

## Topic · Find the tables and relationships in a request

### Before we start

1. When somebody hands you a request, what do you do first? Draw, write code or ask questions?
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

This time the request is something the principal said. Copy it into `request.txt` without changing a word.

```text
We do English, Maths and Coding. Each course runs as a few classes a term, one on
Saturday, one on Sunday, and each class has its own teacher, room and number of places.
Parents sign up with an email address. A parent might have two or three children, and
it's the child who gets signed up. You can cancel. At the end of the month I want to
know how many came to each class, and how many classes each teacher has. Oh, and the
air con in the Sunday room keeps breaking down.
```

### Quick checks

1. (Step 1) Are “English” and “the Saturday English class” the same thing?
2. (Step 2) A parent has several children. Does the number go on the parent's side or the child's?
3. (Step 2) How do you check whether a table should exist?

### Goals

- Tell which parts of a paragraph are tables, which are columns and which have nothing to do with the system.
- Finish “one row is one …” for every table, and ask about each relationship from both ends.
- Test the tables with questions that will really be asked.

### Leave out

The details of many-to-many, which is the next topic, drawing software and changing tables that already hold data.

### References

<https://www.postgresql.org/docs/current/ddl-basics.html>
<https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK>
<https://www.postgresql.org/docs/current/ddl-schemas.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Circle every noun in the paragraph and sort them into three piles, a table, a column and not our problem. Then circle the verbs and see which one needs a table of its own | “Course” and “class” are separate. Signing up is in the table pile and the air con is in the last one. Anything I'm unsure of is written as a question for the principal |
| 2 | Write “one row is one …” for every table. Ask about them two at a time from both ends, and make a drawing that shows which side holds the number | Six tables, and I can finish the sentence for each. Five lines on the drawing, with the number always on the side there are many of |
| 3 | Write `school.sql` from the drawing, with primary keys, foreign keys and what can't be empty. Run it until there are no errors | All six tables exist. A signup for a class that isn't there is turned away |
| 4 | Put in the sample data the AI gives me and write two queries for the principal's monthly questions | The four classes have 2, 0, 1 and 1, and the one with nobody is still listed. The teachers have 1, 2 and 1 classes |

### Tutor notes and answer key (for the AI only)

**Step 1**

Have me sort them myself, without giving the answer, and ask why for each pile. It's a table if you need to tell one from another, it has things of its own to record and somebody will ask about it. Something that happened once and has a time, like a signup, needs one as well. One good way to sort them: the tables are courses, classes, teachers, parents, children and signups. The columns are the email address, the number of places and the day. The room only has a name for now, so a column will do. It becomes a table if you need to record its size or who's using it. The air con needs a repairer. Hints in order: “each course runs as a few classes”, so do the places belong to the course or the class? Who is a signup for? Is “cancel” a new thing, or the end of a signup? If I make rooms a table as well and can say why, that's fine. It's one more table and one more line.

Ask before moving on: What would you go and ask the principal?

Listen for: For example, “Can a class have two teachers?” or “Can a child be in two classes?” If the answer could change the tables, it's worth asking. For this practice, a class has one teacher and a child can be in several classes.

**Step 2**

If I can't finish the sentence, or there's a “sometimes” in it, the table needs splitting. Ask about each relationship from both ends and put the number on the side there are many of. The five lines are course and class, teacher and class, parent and child, class and signup, child and signup. Hints in order: how many classes does a course have? How many courses does a class belong to? Is there a line straight from child to class? What's standing between them is the signup.

Ask before moving on: Could you do without the children table and write the child's name in the signup?

Listen for: It would run. But a child in three classes has their name written three times, and one wrong letter makes two people. If the principal asks how many children there are, you can't count them properly either.

**Step 3**

Have me write it from my own drawing. This is for reference, and every table also has `id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY`. Have me use these names so the data in step 4 fits.

| Table | What it has besides `id` |
|---|---|
| `courses` | `name` |
| `teachers` | `name` |
| `classes` | `course_id`, `teacher_id`, `day`, `room`, `seats` |
| `parents` | `email` |
| `children` | `parent_id`, `name` |
| `signups` | `class_id`, `child_id`, `cancelled_at` |

A table has to exist before another can point at it. `cancelled_at timestamptz` can be empty, and empty means it hasn't been cancelled. Nothing else can be empty. The email gets `UNIQUE`. Hints in order: make the three with no foreign keys first. A foreign key looks like `course_id bigint NOT NULL REFERENCES courses (id)`. If it says `relation "…" does not exist`, check whether they're in the wrong order.

Ask before moving on: Why not write the teacher's name straight into `classes`?

Listen for: Teachers have things of their own to record, and you need to count classes by teacher. As plain text, “Zara” and “zara” become two people.

**Step 4**

Have me put this after everything in `school.sql` and run it.

```sql
INSERT INTO courses (name) VALUES ('English'), ('Maths'), ('Coding');
INSERT INTO teachers (name) VALUES ('Zara'), ('Kim'), ('Hugh');
INSERT INTO classes (course_id, teacher_id, day, room, seats) VALUES
  (1, 1, 'sat', 'A1', 6), (1, 2, 'sun', 'A1', 6),
  (2, 2, 'sun', 'B2', 4), (3, 3, 'sat', 'B2', 5);
INSERT INTO parents (email) VALUES ('wei@example.com'), ('anita@example.com');
INSERT INTO children (parent_id, name) VALUES (1, 'Lin'), (1, 'Sam'), (2, 'Priya');
INSERT INTO signups (class_id, child_id, cancelled_at) VALUES
  (1, 1, NULL), (1, 3, NULL), (3, 2, NULL),
  (4, 1, '2027-02-01 09:00Z'), (4, 3, NULL);
```

I write the two queries. If I haven't done grouping yet, write them for me and have me point out which tables each number comes from. A class with nobody in it has to show up too, so start from the classes with a `LEFT JOIN`, put “not cancelled” in the `ON` and count `signups.id`. Hints in order: which tables does the first question need? Lin cancelled Coding. Does that count? The second class is 0 and mustn't disappear.

Ask before moving on: Now the principal says, “I'd also like to know which parent has the most children with us.” Do the tables have to change?

Listen for: No. Parents, children and signups are already linked, so it's only a new query. With the right tables, a new question often needs no change to them.

### Quick check answers (for the AI only)

1. No. One is a course. The other is a particular class, and the teacher, room and places belong to that.
2. The child's. Each child holds the number of one parent.
3. You can finish “one row is one …”, and there's a question that will use it.

### Common mistakes (for the AI only)

- Making tables from the screens, one for each page. Pages change. What they're about changes much less.
- Adding every column that “might come in handy”. Leave out what no question uses, above all other people's personal details.
- Handing the request to an AI and asking for the `CREATE TABLE` statements. You'll get some, and they'll look good, but it won't tell you where it guessed. Ask it to list its questions first.
- Writing over the current state in the same row, and forgetting that somebody will ask about the past.

### Explain it back

An AI gives you a design with twelve tables. How do you tell whether that's too many or too few? How do you decide what becomes a table?

For the AI only: Say “one row is one …” for each table. If you can't finish it, something's wrong. Then walk through a few questions that will really be asked. Where you get stuck, something's missing, and a table you never pass through is probably one too many. Something becomes a table if I need to tell the items apart, they have facts of their own and someone will ask about them. An event like a signup gets its own table too.

### Next

One-to-many and many-to-many
