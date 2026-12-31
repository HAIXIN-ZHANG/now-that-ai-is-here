---
name: Put it together: ten times the people
line: Everybody’s queuing for a connection. So open a few more?
need: Have the finished enrolment API from version 2, know what a connection pool is, and have looked at an EXPLAIN
time: 75 min
out: A set of numbers from before and after that you can compare, and a page that says what you chose and what you gave up
where: signup-api
checked: 2026-12-30
---
## Explanation

There’s a shower block at the caravan park with four showers in it. At six every evening the queue goes out of the door and round past the barbecues. Some people bring a book.

Somebody stuck a note on the door. Please put in more showers.

The park was very good about it, and put in eight. That evening the queue really was shorter. And whoever got under one stood there looking up, waiting for it to get properly going.

### Where the queue is isn’t always where it’s slow

Behind the showers there’s a hot water system, and it can only heat twelve litres a minute. Save this as `showers.mjs` and run it with `node showers.mjs`. There are sixty people, and each of them wants twenty litres of hot water:

```js
const people = 60;
const each = 20; // litres of hot water for one person
const head = 3; // the most hot water one shower lets out, in litres a minute
const heater = 12; // litres of hot water it heats in a minute

for (const showers of [2, 4, 8]) {
  const flow = Math.min(showers * head, heater);
  const standing = (each / (flow / showers)).toFixed(1);
  console.log(showers + ' showers: ' + standing + ' minutes each, everybody done in ' + (people * each) / flow + ' minutes');
}
```

It prints:

```text
2 showers: 6.7 minutes each, everybody done in 200 minutes
4 showers: 6.7 minutes each, everybody done in 100 minutes
8 showers: 13.3 minutes each, everybody done in 100 minutes
```

From two to four, it really was twice as quick. From four to eight, the queue moved from outside the door to under the showers, and nobody saved a minute.

On an enrolment site, the showers are the connection pool, and the hot water system’s the database. Look at it when there are a lot of people, and all you can see is “waiting for a connection”. That’s true. Only it tells you where the queue is, and not why there is one.

### Ten times the people, a hundred times the work

On your site, every time somebody comes to look, it counts the whole list from beginning to end to see how many places are left.

When there are twenty thousand on the list, that’s quick. Then there are ten times as many people. Ten times as many come to look, and the list’s ten times as long too. So each of them gets ten times the counting, and that’s ten times ten.

That’s why “it’s always been fine” doesn’t tell you much. It was always only using a very small part of what it had.

### They come when they come

If you want to know what ten times is like, you first have to pretend to be ten times the people. You write a small program that lets in a few hundred people a second, and there are two things that are easy to get wrong.

One is waiting until somebody’s gone before letting in the next. Real people don’t do that. Come six o’clock they’re all there, and they don’t mind whether you’re busy inside. You have to let them in by the clock.

The other’s looking only at the average. Ninety-five people waited ten milliseconds and five waited ten seconds. That’s half a second on average, which sounds all right, and not one of them waited half a second. Look at two numbers: how long half the people waited, and how long the slowest twentieth did. They’re called p50 and p95.

What you measure is your computer, today. For comparing before the change with after it, that’s perfectly fair. For promising somebody “we can handle four hundred people a second”, it’s no good.

### Write it down first, then measure

Before you change anything, write down on paper where you think it is. Then change one thing at a time and measure, and if it didn’t help, change it back.

You write it down to keep an eye on yourself. Somebody changes three things, it gets quicker, and they’ll quite often remember having thought so all along.

### The water in the drum isn’t quite as hot

Later on the park put a big insulated drum by the door, and every so often somebody fills it from the system. If you only want to rinse the sand off your feet you use the drum, and there’s no queue. For a proper shower you still go inside.

“How many places are left” on the page can work like that too. Count once, remember it for two seconds, and everybody who comes in those two seconds gets the same answer. If four people come, that’s counted once. If eight hundred come, it’s counted once.

What you give up is having it fresh. The page says there’s 1 left, and somebody may have taken it a second ago. So at the moment they press “Enrol”, it has to be counted again there and then. For looking, two seconds ago will do. For enrolling, it won’t.

A drum brings its own trouble. The moment it’s just run out, there may be eighty people standing round it, and if all eighty run off to fill it, they’re crowding round the hot water system again. So agree on it. The first one goes, and everybody else waits for them to come back.

### Every way costs something

| Way | What you get | What it costs |
|---|---|---|
| Count another way | Each count takes a bit less work | An afternoon of yours |
| Remember it for two seconds | However many look, it’s only counted once | The page is a bit out of date |
| Keep a finished number next to each course | No counting | Every enrolment has to change it, and you have to keep it from disagreeing with the list |
| A bigger machine | Nothing has to change | Money, every month |

Not one of the rows is free. The first one looks most like it, but when it’s saved all it can, that’s all there is.

The queue at the shower block’s gone. One of the people who used to bring a book is a bit put out. They’d got to page two hundred, they say, and they’ve been on it ever since.

## Topic · Put it together: ten times the people

### Before we start

1. Is the API I've got now the one finished in version 2, or changed since in version 4? Both work, only a few lines go in different places.
2. If ten times as many people suddenly came to enrol, where do I guess it'd give first? Have me write it down, and not tell you why yet.
3. Is anything else important running on my computer? It's going to be very busy today, for a few minutes at a time.

### Starting code

We carry on in `signup-api`, and I need the finished `desk.ts` and `desk.sql`. If I haven't got them, have me do “Put it together: the enrolment API” first. If they've been changed in version 4, they still work, and it says further down which lines are different. Today I'll be changing `desk.ts` again and again, so **first keep a copy**. If there's a `desk.before.ts` already, use another name:

```bash
cp -n desk.ts desk.before.ts
```

Bring in the database as usual:

```bash
source ../signup-db/pg.sh
```

If I took the Docker way, set the variables that begin with `PG` the way we did in version 2. Wherever it says `-f file.sql` below, that's `< file.sql`.

Two hundred thousand rows go into the list today, so **we make a separate database, `desk_ten`, and leave the old one alone**. Make a file called `many.sql`. The first few lines are a lock. If it's connected to the wrong database, it won't go any further:

```sql
\set ON_ERROR_STOP on
DO $$
BEGIN
  IF current_database() <> 'desk_ten' THEN
    RAISE EXCEPTION 'This is %, not desk_ten. Nothing was touched', current_database();
  END IF;
END $$;

SET search_path TO practice_desk;
TRUNCATE desk_courses RESTART IDENTITY CASCADE;

INSERT INTO desk_courses (name, time, seats)
SELECT 'Course ' || n, 'Sunday 10:00', 100000 FROM generate_series(1, 40) AS n;

INSERT INTO desk_signups (course_id, name)
SELECT 1 + n % 40, 'Person ' || n FROM generate_series(1, :people) AS n;

ANALYZE desk_courses;
ANALYZE desk_signups;
```

Make the database, and put in the usual twenty thousand people first. Don't leave out the `&&`. If one line doesn't work, the ones after it don't run:

```bash
createdb desk_ten &&
psql -d desk_ten -c 'CREATE SCHEMA IF NOT EXISTS practice_desk' &&
psql -d desk_ten -f desk.sql &&
psql -d desk_ten -v people=20000 -f many.sql
```

If it says `already exists`, there was one with that name before. If it's left over from the last time I did this topic, just run the last line. If it isn't, stop and find out whose it is.

Then make `crowd.ts`, which pretends to be a lot of people:

```ts
// How to use it: node crowd.ts 40      40 people a second, for five seconds. Nine in ten look, and one enrols
const rate = Number(process.argv[2] ?? 40);
const total = rate * 5;
const api = `http://127.0.0.1:${process.env.PORT ?? 3000}/api`;
const run = Date.now().toString(36); // Different names every run, so that nobody is already enrolled
const answers: Record<string, number> = {};
const waits: Record<string, number[]> = { look: [], enrol: [] };

function sign(i: number) {
  const body = JSON.stringify({ courseId: 1 + (i % 40), name: 'Visitor ' + run + '-' + i });
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body };
}

async function visit(i: number) {
  const signing = i % 10 === 9;
  const signal = AbortSignal.timeout(10_000); // No answer in ten seconds, and we count them as gone
  const began = performance.now();
  let answer = '';
  try {
    const response = await fetch(api + (signing ? '/signups' : '/courses'), { ...(signing && sign(i)), signal });
    await response.arrayBuffer();
    answer = String(response.status);
  } catch (error) {
    answer = error instanceof Error && error.name === 'TimeoutError' ? 'gave up' : 'no connection';
  }
  answers[answer] = (answers[answer] ?? 0) + 1;
  waits[signing ? 'enrol' : 'look'].push(performance.now() - began);
}

function at(list: number[], share: number) {
  const sorted = list.toSorted((a, b) => a - b);
  return Math.round(sorted[Math.ceil(sorted.length * share) - 1]) + ' ms';
}

// They come when it is time, whether the ones before them got an answer or not.
const visits: Promise<void>[] = [];
const began = performance.now();
while (visits.length < total) {
  const due = Math.min(total, 1 + Math.floor(((performance.now() - began) / 1000) * rate));
  while (visits.length < due) visits.push(visit(visits.length));
  await new Promise((ok) => setTimeout(ok, 5));
}
await Promise.all(visits);

console.log(rate + ' people a second', answers);
for (const [what, list] of Object.entries(waits)) {
  console.log(what + ': half within ' + at(list, 0.5) + ', slowest twentieth over ' + at(list, 0.95));
}
```

Start the server with `PGDATABASE=desk_ten node desk.ts`. **Before every measurement, stop it and start it again.** Work left over from the last one slows down the next. When you see “Running”, go to another terminal and run `node crowd.ts 40`. If something else is on 3000, put `PORT=3005` in front of both.

`crowd.ts` is only for the server on my own computer. Don't point it at anything at work, anything online, or somebody else's site.

### Quick checks

1. (Step 1) Why not wait until somebody's gone before letting in the next?
2. (Step 2) You can see a lot of people waiting for a connection. Does that mean there are too few connections?
3. (Step 4) The page shows the places from two seconds ago. Can too many people get in?

### Goals

- Make ten times the people and ten times the list yourself, and measure whether it copes.
- Get from “they're queuing” to the place where the work really is, changing one thing at a time and going by the numbers before and after.
- Have the page remember for two seconds while enrolling still counts there and then, and say how out of date the page can be.
- Write down what you chose, what you gave up, and where to look first if it's ten times bigger again.

### Leave out

Running several servers, installing Redis, watching the numbers once it's online, proper load testing tools, and how two people race for the last place (we did that in version 4).

### References

<https://node-postgres.com/apis/pool>
<https://www.postgresql.org/docs/current/using-explain.html>
<https://www.postgresql.org/docs/current/indexes-index-only-scans.html>
<https://nodejs.org/api/perf_hooks.html#performancenow>
<https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Twenty thousand on the list and 40 people a second. Then two hundred thousand and 400 a second. If it still copes, double it until it doesn't | A table with the number of people, the status codes and the four times in milliseconds for each run. You've found where your own computer stops coping |
| 2 | Write down on paper where you guess it is. Have the server say once a second how many lines are busy and how many people are queuing. Open the pool up to 50 lines, and measure again | You've seen people queuing. The numbers with the bigger pool are in the table too, and you can say why it didn't cure it. It's been changed back |
| 3 | Look at the query for the courses with `EXPLAIN ANALYZE`. Count another way, and measure again | You can find the step that looked at more than two hundred thousand rows. One count takes less time than it did. You've measured at the same number of people, and it's in the table |
| 4 | Have the courses remembered for two seconds, and measure again. Run `last.ts` to see what happens when there's only one place left | It counts once every two seconds at most. Where it didn't cope before, everybody gets an answer. The page still says 1, and when a second person enrols, they're told it's full |
| 5 | Double it twice more and see how much room is left. Write a one-page `choice.md` | It has the numbers before and after, what you chose, what you gave up, who'll notice, and when it has to be chosen again |

### Clean-up

- Stop the server with Ctrl + C.
- `desk_ten` was made today. If I don't want to keep it, delete it. It asks first, so read the name before typing `y`:

  ```bash
  dropdb -i desk_ten
  ```

- Whether to keep the changed `desk.ts` or go back to `desk.before.ts` is up to me. The lines that were added work just as well with the old database.

### Tutor notes and answer key (for the AI only)

Write down where I guessed it is just as I said it, and don't say whether it's right. Bring it out again in step 3. The numbers are very different from one computer to the next, so always compare mine with mine. The table below's only for reference.

**Step 1**

After measuring with twenty thousand, stop the server, run `psql -d desk_ten -v people=200000 -f many.sql`, start it again, and measure 40 and then 400.

Have me guess first: ten times the people, and ten times the list. How many times as much work is that for the database?

What not coping looks like: the milliseconds jump from dozens to thousands, or there's “gave up” among the answers. If 400's still easy, try 800 and 1600. If 40's already too much, go down to 20. All the steps after this use the number where it doesn't cope.

Always do: look at the slowest twentieth. Half of them can be perfectly fine while somebody's waited ten seconds.

If there are 409s, some course really is full, so run `many.sql` again.

Ask before moving on: Somebody who's looking only asks the database once. Somebody who's enrolling has to ask several times. When it's crowded, who's worse off?

Listen for: Whoever's enrolling. Every time they ask, they have to queue again. And that's the one who's really come to get something done.

**Step 2**

In `desk.ts`, below the line that makes the pool, add these:

```ts
setInterval(() => {
  const busy = db.totalCount - db.idleCount;
  if (busy > 0) console.log('Lines open ' + db.totalCount + ', busy ' + busy + ', queuing ' + db.waitingCount);
}, 1000);
```

Watch this terminal while it's being measured. Most likely it'll say busy 10 and several hundred queuing. Have me say what anybody would change first when they see that.

The change: `new pg.Pool({ max: 50, options: … })`. Start it again, measure at the same number, and then at twice that.

If my computer has a lot of cores, then right at the edge, a bigger pool may really help a bit. In that case look at twice the number, and it'll give there just the same. Don't say it's no use at all. Go by my numbers.

Always do: with more lines, more work gets put on the database at once, and there's no less of it. Change it back when I've seen it, or later we won't know what helped.

Ask before moving on: When is making the pool bigger the right thing?

Listen for: When each query's waiting for something else and the database itself isn't busy. Only when the hot water system has some to spare is it time for more showers.

**Step 3**

Make `look.sql`, and run `psql -d desk_ten -f look.sql`, or with `<` if I'm on Docker:

```sql
EXPLAIN ANALYZE
SELECT c.id, c.name, c.time, c.seats - count(s.id)::int AS left
FROM practice_desk.desk_courses AS c
LEFT JOIN practice_desk.desk_signups AS s ON s.course_id = c.id
GROUP BY c.id
ORDER BY c.id;
```

Hints in order: read from the innermost part. Which step has two hundred thousand and more under `rows`? Those rows first get matched up with their courses one by one, and only then sorted into piles and counted. Could they be piled up and counted first, so that there are only forty rows to match? Start by writing `SELECT course_id, count(*) … GROUP BY course_id` in brackets, and then `JOIN` to that.

Only change the route that gets the courses, and leave the query that enrolling uses alone. Compare with “what it looks like when it's done”.

After the change, check them against each other first. Both ways of counting have to give the same number for all forty courses. For a course where nobody's enrolled yet, the new way needs `coalesce`, or it's empty.

Always do: this change doesn't give up anything, so it's the one to do first. But it still counts two hundred thousand rows every time somebody comes, only with less effort. Where it didn't cope before, it may be fine now, or it may only give more slowly. Write down whichever it is.

Now bring out where I guessed it was, and compare it with what we saw. Being wrong is quite normal. Keep both the guess and the real one in the table.

Ask before moving on: If we put an index on `course_id`, would that fix it?

Listen for: It wouldn't help much. An index is for looking at fewer rows, and here every row has to be counted. Besides, the rule that no name can be in the same course twice has already brought an index that starts with `course_id`. If you don't believe it, add one, measure once, and delete it again.

**Step 4**

Have me write it myself first: remember the last result and when it was, and if that's less than two seconds ago, hand it straight over. When it's written, print “counted once” on the line where it really goes and counts.

Most likely I'll write it so that it's only remembered once the count is finished. Have me start it again, run the number that didn't cope, and see whether “counted once” comes one at a time or in a whole string. A string means the drum ran out and everybody went to fill it together.

Hints in order: what you remember isn't the answer but the fact that it's being counted, which is the Promise. Remember it as soon as the first person starts counting, and everybody after that waits for the same one. If the count didn't work, it mustn't be remembered, or everybody in those two seconds sees an error.

Don't change one word in the query for enrolling. Then give me `last.ts` below. First have only one place left in Course 1. Put this in `one-left.sql` and run it:

```sql
UPDATE practice_desk.desk_courses
SET seats = 1 + (SELECT count(*) FROM practice_desk.desk_signups WHERE course_id = 1)
WHERE id = 1;
```

```ts
// One place left: look, enrol two people, look in between, and look again two seconds later
const api = `http://127.0.0.1:${process.env.PORT ?? 3000}/api`;

async function look() {
  const courses: { left: number }[] = await (await fetch(api + '/courses')).json();
  console.log('The page says Course 1 has ' + courses[0].left + ' left');
}

async function sign(name: string) {
  const response = await fetch(api + '/signups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseId: 1, name }),
  });
  console.log(name + ': ' + response.status + ' ' + (await response.text()));
}

await look();
await sign('Lin');
await look();
await sign('Priya');
await new Promise((ok) => setTimeout(ok, 2100));
await look();
```

What we see: 1 left. Lin gets 201, and the answer says 0 left. The page still says 1. Priya gets 409. Two seconds later it's 0. To run it again, run `one-left.sql` first, and change the two names as well.

Then give me one more choice. When Lin's enrolled, the page fetches the places again by itself, and it still says 1, which makes you wonder whether it went through. You can add `board = undefined` after somebody's enrolled, so that every enrolment makes it forget. The price is that it counts more often, once more for each person who enrols. Have me measure it and then decide. Both are right, and I have to be able to say why.

Ask before moving on: If there are two servers one day, does forgetting when somebody enrols still work?

Listen for: Only for its own server. The other one doesn't know, and stays out of date until its two seconds are up. For both to forget together, there has to be a place they can both see, Redis for example.

**Step 5**

Double it twice more. On the Mac we used for reference, 3200 a second didn't bring it down either. If mine gives first, open the activity monitor and see who's using the most: the database, the `node` that runs the server, or `crowd.ts` itself, letting people in.

Have me write `choice.md` myself, one page at most: how many people it is usually, and how many at ten times. Where I first guessed it was, and where it really was. Which two things I changed, with the numbers before and after each. What I gave up, and who'll notice. What would have to happen for me to choose again.

Always do: don't write “copes with so many hundred people a second”. Write “on my computer, at the same number of people, from this to this”. On another machine it has to be measured again.

Ask before moving on: The boss says, never mind remembering things for two seconds, let's rent a machine twice the size. Is that all right?

Listen for: Yes, that's a choice too. There's just as much work, and we pay more every month. If the people double again, we're back where we started. What we get for it is a page that's always fresh, and code nobody has to touch.

### Quick check answers (for the AI only)

1. Real people don't wait. If you only let in the next when one's gone, then the slower the server is, the fewer people come, and the numbers look far too good.
2. No. It only means that's where the queue is. If the database itself can't keep up, every line's held for a long time, and it looks just like this too.
3. Not because of those two seconds. Enrolling counts there and then. Only, somebody may see 1, and not find out that it's full until they press the button. Two people after the last place in the same instant is another matter, and the last-place topic in version 4 looks after that.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me. In `desk.ts`, these take the place of the old `app.get('/api/courses', …)`. Nothing else changes, and `coursesWithLeft` stays for enrolling to use:

```ts
const allCourses = `
  SELECT c.id, c.name, c.time, c.seats - coalesce(s.taken, 0)::int AS left
  FROM desk_courses AS c
  LEFT JOIN (
    SELECT course_id, count(*) AS taken FROM desk_signups GROUP BY course_id
  ) AS s ON s.course_id = c.id
  ORDER BY c.id`;

const FRESH_MS = 2000;
let board: { at: number; rows: Promise<unknown[]> } | undefined;

function readBoard() {
  if (board && performance.now() - board.at < FRESH_MS) return board.rows;
  console.log('counted once');
  const rows = db.query(allCourses).then((result) => result.rows);
  const mine = { at: performance.now(), rows };
  board = mine;
  rows.catch(() => {
    if (board === mine) board = undefined; // If the count failed, do not keep it. The next person tries again
  });
  return rows;
}

app.get('/api/courses', async (req, res) => {
  res.json(await readBoard());
});
```

When step 3's done and nothing's remembered yet, the route only has `const { rows } = await db.query(allCourses); res.json(rows);` in it.

For forgetting when somebody enrols, in the version 2 code, add `board = undefined;` in front of the line that answers 201. In the version 4 code, add `if (status === 201) board = undefined;` after `COMMIT`. It should only forget once it's really on the list. If it forgets too early, the old number gets remembered again.

Numbers for reference, from 30 December 2026, all on one Mac, with the version 2 code, two hundred thousand on the list, and five seconds each time. For the middle column the database was held to two CPUs, like a small machine. For the two on the right it had all twelve cores, and in the boxes is how long half of the people looking waited / how long the slowest twentieth waited, in milliseconds:

| What was changed | Two CPUs, 400 a second: how many of 2000 got an answer | Twelve cores, 400 a second | Twelve cores, 800 a second |
|---|---|---|---|
| Nothing | 691 | 41 / 487 | 3427 / 6769 |
| Only the pool, up to 50 | 604 | 203 / 333 | 2637 / 5306 |
| Only the way of counting | 930 | 11 / 17 | 1285 / 2428 |
| The way of counting, and two seconds | 2000 | 0 / 1 | 0 / 1 |
| The row above, and forget when somebody enrols | 2000 | 1 / 11 | 6 / 11 |

They're a bit different every time, above all right at the edge. The 800 a second in the second-last row was run four times. Once, six people got no answer, and the other three times everybody did. On the same machine, with nothing but an index added on `course_id`, 800 a second gave just the same.

### Common mistakes (for the AI only)

- Not restarting the server between two runs. The people have gone, the work they asked for is still queuing, and the next numbers aren't right.
- Changing two things at once. It's quicker, and you don't know which to thank.
- Enrolling uses the remembered number too. Everybody who comes in those two seconds sees 1 left, and they all get in.
- Remembering it in a variable that each request has for itself, or inside the route. That's the same as not remembering.
- Making it a minute. The numbers look lovely, and nobody believes the places on the page any more.
- Running `node --watch`. Every time a file's saved it restarts, and whatever's being measured is spoilt. For measuring, use `node desk.ts`.

### Explain it back

1. A colleague says: “The log's full of people waiting for a connection. Make the pool ten times bigger and that's that.” Which two things do you ask them to look at first?
2. The page was slow under load. What did you change, and what did you give up?

For the AI only: First whether the database itself is busy, and then how long each query takes and how many rows it looks at. If the database has nothing to do, more lines help. If it's already full, more lines only make it more crowded. For the second: every page view counted the whole list, so I count it once and reuse the answer for two seconds. The page can be two seconds old, but signing up still checks the real number.

### Next

There are numbers, and you've chosen. The last thing is to tell all this to the person who decides.
