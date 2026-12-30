---
name: Put it together: the enrolment API
line: The server went off and came back on. Lin’s name was still there.
need: Write a JOIN and group rows, query Postgres from Node.js, and check a request body with Zod
time: 75 min
out: An API that keeps the list, can say how many places are left, and turns away what it shouldn’t take
where: signup-api
checked: 2026-12-30
---
## Explanation

There’s a little jetty behind the boatshed, with room for five boats and no more. The old fellow who minds it has a good memory. Ask him how many places are left and he tells you without looking up.

At noon he goes off for a pie and somebody else sits down in his chair.

You row up and ask if there’s any room. Yes, says the new one. Five.

There are two boats tied up right behind them.

### In your head, or in the book

When a server stops and starts again, it’s somebody else in the chair. Whatever was in a variable left with the last person, and the new one counts from the beginning.

Save this as `jetty.mjs` and run it with `node jetty.mjs`. Everyone who comes on shift has two ways to give you a number. They can go by memory, or they can open the book on the table and count.

```js
const book = [];

function startShift() {
  let inHead = 5;
  return {
    tieUp(boat) {
      book.push(boat);
      inHead -= 1;
    },
    say(when) {
      console.log(when + ': ' + inHead + ' left by memory, ' + (5 - book.length) + ' left by the book');
    },
  };
}

const morning = startShift();
morning.tieUp('the red one');
morning.tieUp('the one with the dog in it');
morning.say('Morning');

const noon = startShift();
noon.say('New shift');
noon.tieUp('the little yellow one');
noon.say('One more boat');
```

It prints:

```text
Morning: 3 left by memory, 3 left by the book
New shift: 5 left by memory, 3 left by the book
One more boat: 4 left by memory, 2 left by the book
```

In the morning the two numbers are the same, and you can’t tell which one to trust. It takes a change of shift to show you. That’s why, once your enrolments work, you’ll stop the server and start it again. Leave it running and memory will give you the right answer all day long.

The book in here is a fake, mind you. It’s only another variable, and when the whole program ends it goes too. The real book is over in Postgres. You can stop your server and Postgres stays up.

### Don’t write down what’s left. Count it

Some people like to put one more line on the cover of the book. Places left: 3. It looks like less work, and you change it whenever a boat comes in.

Then one day a boat goes home and nobody changes the cover. The cover says 0 and there are four boats inside. Who do you believe? The number on the cover only ever came from counting what’s inside. Don’t write it, and there’s no second answer to argue with.

### You can ask how many, not who

The book stays on their side of the table. All you can do is ask.

“Any room?” “Three places.” That’s plenty. Turn the book round to show somebody, and the whole queue behind them can read whose boat is whose and when it came in. Your list is the same. It has people’s names in it. Anyone can open a web page, so when it asks about the courses, all it should hear is how many places are left. The names stay behind. When you want to see the list yourself, look on your own computer, with `psql`.

The table still lets a little slip. Name a boat, get told it’s tied up here already, and now you know where it is today. Enrolling’s the same. Send in Lin’s name for English and back comes “Lin is already enrolled in English”. Anyone who can guess a name can find out what that person signed up for. This version leaves the gap open, so only made-up names go on the list. Before real people use it, there has to be a way to sign in, so that nobody hears that line about somebody else.

### If it’s a no, say why

When the jetty’s full and all you do is wave an arm, the boat thinks you’re waving it in.

You haven’t said which boat. That boat’s tied up here already. We’re full. Those are three different things, and what you do next is different too. One needs a few more words, one can stop queuing, and one has to go and find another jetty. An API’s no different. The status code is for the program and the sentence is for the person. You need both.

Talking is one thing, but the book needs a rule of its own. It gets busy, the same boat goes down twice, and the book has to be able to refuse that second line. You’ve seen how. It’s written on the table.

And if there’s one place left and two boats turn up in the same second, both of them can hear “one left” while somebody’s looking down to count. Leave that one for now. It belongs to version 4.

## Topic · Put it together: the enrolment API

### Before we start

1. You stop the server and start it again. Is a list kept in a variable still there? And one written into Postgres?
2. Which way did you go last time, Postgres installed on the computer or Docker?
3. For the places left, do you mean to store a number or count it each time?

### Starting code

This uses two folders. From `signup-db` you only borrow `pg.sh`, the file for connecting, and everything new goes in `signup-api`. Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. If you haven't installed Postgres yet, do “Install Postgres and connect” first and come back.

If you already have `signup-api`, go into it and run these two lines. If you've installed them before, running it again does no harm.

```bash
npm install express pg zod &&
npm install --save-dev typescript @types/node@24 @types/express @types/pg
```

If you don't, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express pg zod &&
npm install --save-dev typescript @types/node@24 @types/express @types/pg
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the later commands ran and nothing inside has changed. Look with `ls signup-api`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name and change it in both places above.

Now bring in the database. Run this in `signup-api`. If `signup-db` isn't next door, use the path to wherever you put it.

```bash
source ../signup-db/pg.sh
```

Then run `psql -Atc 'SELECT current_database()'`, and it tells you which database you're on. If it says `signup`, or the other name you chose back then, you're through. If it's any other name, stop. This topic drops tables and builds them again, and it mustn't do that in somebody else's database. There's no address in the code, and certainly no password. The `pg` package reads environment variables such as `PGHOST` and `PGDATABASE` by itself. They only work in this terminal, so a new one needs `source` again.

If you took the Docker way, `pg.sh` only looks after the `psql` inside the container. Node.js is outside and has to be told separately. Run `docker port signup-pg` first, and if the port on the right of the arrow isn't 5432, use that number for `PGPORT` below. Wherever you see `psql -f file.sql` later, type `psql < file.sql`.

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=signup PGUSER=postgres
printf 'Database password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
```

If you chose another database name, change `signup` above to that too. When you finish today, run `unset PGPASSWORD` or close the terminal.

Today's tables go in a drawer of their own, so they don't mix with the others in the database.

```bash
psql -c 'CREATE SCHEMA practice_desk'
```

Go on only when you see `CREATE SCHEMA`. If it says `already exists` and you remember making it for this topic, carry on with it. If you don't, stop and choose another name, and change `practice_desk` in the files below to match.

Open `signup-api` in VS Code and make three files. If you already have one by the same name, check whether you want to keep it. If you do, use another name.

`desk.sql`, with the same courses and names as the enrolment page:

```sql
SET search_path TO practice_desk; -- everything below stays in this drawer
DROP TABLE IF EXISTS desk_signups, desk_courses;

CREATE TABLE desk_courses (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  time text NOT NULL,
  seats integer NOT NULL CHECK (seats > 0)
);

CREATE TABLE desk_signups (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id integer NOT NULL REFERENCES desk_courses (id),
  name text NOT NULL
);

INSERT INTO desk_courses (name, time, seats) VALUES
  ('English', 'Sunday 10:00', 10),
  ('Maths', 'Saturday 14:00', 3),
  ('Coding', 'Saturday 10:00', 2);

INSERT INTO desk_signups (course_id, name) VALUES
  (2, 'Ming'), (3, 'Lin'), (3, 'Zhou');
```

`desk.json`, the enrolment you're going to hand in. To try something else later, change it here:

```json
{ "courseId": 1, "name": "Lin" }
```

`desk.ts`:

```ts
import express from 'express';
import pg from 'pg';

const db = new pg.Pool({ options: '-c search_path=practice_desk' });
db.on('error', (error) => console.log('The database hung up: ' + error.message));

const app = express();
app.use(express.json());

app.get('/api/courses', async (req, res) => {
  const { rows } = await db.query('SELECT id, name, time, seats FROM desk_courses ORDER BY id');
  res.json(rows);
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port + '/api/courses');
});
```

If there's no `tsconfig.json` yet, make one like this. If there is, change only its `include` line to the one here.

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["desk.ts"]
}
```

Run `psql -f desk.sql` first to make the tables, then `node --watch desk.ts` in the same terminal. Each time you save a change it starts again by itself. Don't go on until you see the line that begins with “Running”. If it says `EADDRINUSE`, another program already has that port. Don't close that program. Use another port with `PORT=3005 node --watch desk.ts`, and change the addresses below to match.

Open another terminal, go into the same folder and run the `source` line there too. To see the courses, use `curl http://127.0.0.1:3000/api/courses`. To enrol, use this line:

`curl -i -H 'Content-Type: application/json' -d @desk.json http://127.0.0.1:3000/api/signups`

You can run `psql -f desk.sql` again, and the list goes back to how it started. It does that by dropping the tables and building them again. So before every run, type `psql -Atc 'SELECT current_database()'` and make sure you're still on your practice database. It only drops these two tables in `practice_desk`. Use made-up names throughout, and don't try it with a real list.

If `new pg.Pool` is new to you, don't worry. For now treat it as the `pg.Client` you used before, except that you don't connect and hang up yourself. The server stays on all the time, and if a connection drops, the pool makes another.

### Quick checks

1. (Step 1) Say nobody has enrolled in Maths. If you count with `JOIN`, what goes missing?
2. (Step 2) How can you prove the list isn't in one of the server's variables?
3. (Step 3) The code already checks whether somebody has enrolled. Does the table still need a rule of its own?

### Goals

- Take one enrolment from the request into the table, and count the places left from the table.
- Give each of four enrolments you shouldn't take a status code and a plain sentence.
- Say where the list is kept, who can ask about it and what they can't find out.

### Leave out

Signing in, cancelling an enrolment, putting it online, and two people after the last place at the same moment.

### References

<https://node-postgres.com/features/queries>
<https://node-postgres.com/features/pooling>
<https://www.postgresql.org/docs/current/ddl-constraints.html>
<https://www.postgresql.org/docs/current/sql-insert.html>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Have `/api/courses` say how many places are left, counted from the list each time | English 10, Maths 2, Coding 0, all of them numbers and not text in quotes. There isn't one person's name in the answer |
| 2 | Add `POST /api/signups`. Check with Zod, write it into the table and answer with the places left. Then stop the server and start it again | Lin enrols in English and gets 201 with 9 left. After the restart it's still 9 |
| 3 | Turn away four kinds: something not filled in, no such course, already enrolled, and full. The table mustn't allow a second row for the same person in the same course either | The status codes are 400, 404, 409 and 409, with four different sentences. Not one place has gone |
| 4 | Run `npx tsc`, go through the whole list from the start, and write down what it still can't do | `npx tsc` says nothing at all. All seven have a result. You've written two things it still can't do |

### Tutor notes and answer key (for the AI only)

**Step 1**

There's nothing new to write here. I've used all of it before. Ask me first: the courses are in one table and the list is in another, so where does “places left” come from? Let me answer before I write anything.

Two essentials. A course nobody has enrolled in still has to be there, so the courses go before the `LEFT JOIN`. And count `s.id`, not `*`, or an empty course counts as 1.

If I'm stuck: get it working in `psql` first, then move it into `desk.ts`, and remember `SET search_path TO practice_desk;` before anything else. `c.seats - count(s.id)`, grouped by `c.id`. Did it come back as `"10"`, in quotes? `count` gives a very large kind of integer, and `pg` hands it over as text in case it doesn't fit. Write `count(s.id)::int`.

The list doesn't go out. `s.name` mustn't appear in the `SELECT`.

Ask before moving on: Why not add a `left` column to the courses table and take 1 off for each enrolment?

Listen for: Then two places say the same thing. Change one, forget the other, and they don't agree. Counted from the list, there's only one answer.

**Step 2**

Have me say the order before I write it: check what came in, find the course, write it down, answer.

Two essentials. Every value that goes into the database goes through `$1` and `$2`, never joined into the SQL. Use what `safeParse` has checked, not `req.body`.

If I'm stuck: `z.object({ courseId: z.int(), name: z.string().trim().min(1) })`. Put `HAVING c.id = $1` after the query from step 1 and it tells you the places left in one course. To pick after grouping, you use `HAVING`. Once it's written down, what's left is `left - 1`, and it goes back along with the 201.

For the restart, press Ctrl and C in the server's terminal and run it again. If I only save the file and let `--watch` restart it, that counts too. Leave Postgres running. It's the server we're testing in this step.

Ask before moving on: What if I ran `psql -f desk.sql` again now? Would Lin still be there?

Listen for: No. That's tearing up the book and writing a new one, not a change of shift. Once people really use it, you can't change a table by throwing it out and building it again.

**Step 3**

First write out the four cases, four status codes and four sentences, and only then the code. 400 means what was handed in isn't right. 404 means there's no such course. 409 means there's nothing wrong with it, but it clashes with the list as it is now.

The rule goes in two places. The code checks first so that it can say something a person understands. `UNIQUE (course_id, name)` on the table is there so that whoever writes to it, and however they do it, there's never a second row.

If I'm stuck: you can write the sentence straight into Zod, `z.string('Please fill in a name').trim().min(1, 'Please fill in a name')`, and take the first one with `checked.error.issues[0].message`. Add `UNIQUE` to `desk.sql` and run that file again. Put `ON CONFLICT (course_id, name) DO NOTHING RETURNING id` after the insert. If no row comes back, the table has stopped it for you, and the answer is “already enrolled” there too.

If it says `there is no unique or exclusion constraint matching`, the rule isn't on the table yet.

Check for already enrolled before you check for full. Lin has a place in Coding, and Coding is full. If Lin comes again, what Lin should hear is “already enrolled”.

Ask before moving on: Two people called Lin both want to enrol. What happens?

Listen for: The second is told they're already enrolled. A name isn't a good way to tell people apart. For real use it would have to be something like an email address, or signing in first. It stays like this in this version, and it goes on the list of things it can't do yet.

**Step 4**

Only write down results I've really seen. For anything I haven't tried, write “not tried”.

Have me check which database I'm on, run `psql -f desk.sql` to go back to the start, then try them one at a time:

1. Look at the courses. All three are there and there isn't a single name.
2. Hand in three spaces for the name.
3. Take `courseId` out altogether.
4. Enrol in course 9.
5. Enrol Lin in Coding again. Lin has a place already, and the course is full as well.
6. Enrol Priya in Coding.
7. Enrol Lin in English, stop the server, start it again and see how many places are left.

If I'm stuck: for the first, read everything that `curl` brings back, not only what the browser shows. The last one is 9. To see the list, use `psql -c 'SELECT * FROM practice_desk.desk_signups'`.

It only listens on `127.0.0.1`, so nothing but this computer can connect to it. For other people to use it, it has to go online. That's version 3, and it costs extra.

The essential: asking for the courses doesn't send any names, but enrolling gives a little away. The fifth one came back with “Lin is already enrolled in Coding”, and anybody who tries that name hears the same. Leave it as it is in this version, and have me put it on the list of things it can't do yet.

Ask before moving on: The person who runs the courses says, put the list on the web page too, so everyone can get to know each other. What do you say?

Listen for: The list is people's names, and anyone can open a web page. Once it's up you can't take it back. If they want to see it themselves, they can look on this computer for now. To see it on a page there has to be a way to sign in first, so that it knows who's looking.

### Quick check answers (for the AI only)

1. The whole course disappears. It takes `LEFT JOIN`.
2. Stop the server, start it again and ask again. It's still there.
3. Yes. There's a gap between checking and writing. Two quick clicks and both could be written down.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. `desk.sql` has one more line, the last one in the table for the list: `UNIQUE (course_id, name)`, with a comma added to the line before it. In `desk.ts` the lines that open the server haven't changed.

```ts
import express from 'express';
import pg from 'pg';
import * as z from 'zod';

const db = new pg.Pool({ options: '-c search_path=practice_desk' });
db.on('error', (error) => console.log('The database hung up: ' + error.message));

const Signup = z.object({
  courseId: z.int('Please choose a course'),
  name: z.string('Please fill in a name').trim().min(1, 'Please fill in a name').max(40, 'That name is too long'),
}, 'No enrolment arrived');

const coursesWithLeft = `
  SELECT c.id, c.name, c.time, c.seats - count(s.id)::int AS left
  FROM desk_courses AS c
  LEFT JOIN desk_signups AS s ON s.course_id = c.id
  GROUP BY c.id`;

const app = express();
app.use(express.json());

app.get('/api/courses', async (req, res) => {
  const { rows } = await db.query(coursesWithLeft + ' ORDER BY c.id');
  res.json(rows);
});

app.post('/api/signups', async (req, res) => {
  const checked = Signup.safeParse(req.body);
  if (!checked.success) {
    res.status(400).json({ error: checked.error.issues[0].message });
    return;
  }
  const { courseId, name } = checked.data;

  const found = await db.query(coursesWithLeft + ' HAVING c.id = $1', [courseId]);
  const course = found.rows[0];
  if (!course) {
    res.status(404).json({ error: 'There is no such course' });
    return;
  }

  const twice = name + ' is already enrolled in ' + course.name;
  const same = await db.query('SELECT id FROM desk_signups WHERE course_id = $1 AND name = $2', [courseId, name]);
  if (same.rows.length > 0) {
    res.status(409).json({ error: twice });
    return;
  }
  if (course.left <= 0) {
    res.status(409).json({ error: course.name + ' is full. Have a look at the other courses' });
    return;
  }

  const added = await db.query(
    'INSERT INTO desk_signups (course_id, name) VALUES ($1, $2) ON CONFLICT (course_id, name) DO NOTHING RETURNING id',
    [courseId, name],
  );
  if (added.rows.length === 0) {
    res.status(409).json({ error: twice });
    return;
  }
  res.status(201).json({ course: course.name, left: course.left - 1 });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port + '/api/courses');
});
```

### Common mistakes (for the AI only)

- `ECONNREFUSED`, or it can't find the database. This terminal hasn't run the `source` line, or Postgres isn't running.
- `relation "desk_courses" does not exist`. `desk.sql` hasn't been run, or the drawer has another name and the code still has the old one.
- `npx tsc` can't find the type descriptions for `pg`. `@types/pg` isn't installed.
- Thinking that with TypeScript, somebody's checking what's in `rows`. The rows `pg` gives you are `any`. Misspell a column and it doesn't say a word. You have to run it and look.
- Seeing a 500, wrapping everything in a `try` and swallowing the error. Read what it says in the server's terminal first.

### Explain it back

Take a minute. Lin clicks “Enrol”. How does the name get into the book, and who can stop it on the way? And how do you know the list survives a restart?

For the AI only: The request goes through Zod, then finds the course, then checks for already enrolled and for full, and last it's written into the table, where the unique constraint guards it once more. I can say which of those are words for people and which is the guarantee. The API keeps nothing in memory. Every enrolment is a row in Postgres, so I stopped the server, started it again and got the same number of places.

### Next

Somebody's minding the list now, and the page still looks the way it did. Next, build the page again another way.
