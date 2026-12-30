---
name: Prisma: tables that belong together, and only the part you need
line: Eight lines of writing on a screen. It asked seventeen times and carried back sixty-four thousand bytes.
need: Having made tables and fetched data with Prisma, and knowing what a foreign key is
time: 60 min
out: Seventeen questions down to two, sixty-four thousand bytes down to a few hundred, and tests to keep it there
where: signup-api
checked: 2026-12-31
---
## Explanation

A cupboard door’s come loose, so you go next door to borrow a screwdriver. A Phillips head, if they’ve got one.

Your neighbour’s a generous man. He brings out the whole toolbox. There’s a hammer in it, a tape measure, half a roll of gaffer tape, and the invoice from when they had the pipes done last year, with his name and his number on it and what it cost.

You say you only need the screwdriver. Take the lot, he says, it’ll save you coming back.

### Writing down which tables belong together

An album remembers who made it, and a song remembers which album it’s on. In Prisma, you write that at both ends:

```prisma
model Singer {
  id     Int     @id @default(autoincrement())
  name   String
  bio    String
  albums Album[]
}

model Album {
  id       Int    @id @default(autoincrement())
  title    String
  singerId Int
  singer   Singer @relation(fields: [singerId], references: [id])
  songs    Song[]
}
```

It looks as if there are several new columns, but only one of them is really in a table, and that’s `singerId`. `singer`, `albums` and `songs` aren’t columns. They’re signposts for your code. From this album you can get to the singer, and from the singer to all of their albums.

The line with `@relation` comes out in the draft as a foreign key:

```sql
ALTER TABLE "Album" ADD CONSTRAINT "Album_singerId_fkey" FOREIGN KEY ("singerId") REFERENCES "Singer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
```

`ON DELETE RESTRICT` means a singer who still has albums can’t be deleted. You could write `onDelete: Cascade` on the list, and then when the singer goes, the albums and the songs go too. It’s very convenient and rather frightening, so think before you write it.

There’s one thing it won’t do for you. In Postgres, a foreign key column doesn’t get an index by itself. Finding the songs on an album is something you’ll do every day, so add a line yourself: `@@index([albumId])`.

### include: the whole toolbox

```ts
await db.album.findMany({ include: { singer: true } });
```

However many albums there are, it only asks twice. Without the quotation marks, it goes like this:

```text
SELECT Album.id, Album.title, Album.singerId FROM Album WHERE 1=1 OFFSET $1
SELECT Singer.id, Singer.name, Singer.bio FROM Singer WHERE Singer.id IN ($1,$2) OFFSET $3
```

It gets the albums first, then fetches all the singers it needs in one go, and sorts them into piles at its own end. If you had a habit of asking one at a time in a loop, it’s cured you.

But look at the second line. `bio` came too, all ten thousand words of it. `include` means every column of this table and every column of that one. However many there are today, that’s how many come. If somebody adds a passport number to the singers tomorrow, that comes as well, and you haven’t changed a word of your code.

### select: just the screwdriver

```ts
await db.album.findMany({
  select: { title: true, singer: { select: { name: true } } },
});
```

What comes back:

```text
[{"title":"Evening Wind","singer":{"name":"Alana"}},{"title":"Early Market","singer":{"name":"Alana"}}]
```

What you wrote is what you get. The types get narrower along with it, so if you go on to read `album.singerId`, `tsc` says there’s no such thing.

The two can’t go side by side at the same level. It’ll say ``Please either choose `select` or `include` ``. Inside a `select` you can put another `select`, though, and go down as many levels as you like.

| When | Which |
|---|---|
| Changing one record in the back office, where you need to see all of it and save it again | `include`, or nothing at all |
| A list, a screen, the answer from an API | `select` |
| You’re not sure | `select`. If something’s missing you can add it, and `tsc` will tell you |

### There may not be one

A compilation doesn’t have a singer. It’s ten people with one song each. For albums like that `singerId` has to be allowed to be empty, so you add two question marks to the list:

```prisma
singerId Int?
singer   Singer? @relation(fields: [singerId], references: [id])
```

The types follow. `album.singer.name` gets a red line, because it might be `null`. That red line’s worth a lot. When you write the SQL by hand and pick `JOIN` where you needed `LEFT JOIN`, the compilation quietly disappears from the list. Here it stays, and all it wants is for you to say what the screen shows when there’s no singer.

The rule for deleting a singer has changed as well. The draft now says `ON DELETE SET NULL`: the singer goes, the album stays, and that column’s emptied. You added two question marks and it changed three things. So it’s still worth reading that SQL.

### When all you want is a number

To find out how many songs are on each album, you don’t have to carry the songs home and count them:

```ts
await db.album.findMany({
  select: { title: true, _count: { select: { songs: true } } },
});
```

The database does the counting. What comes back is `{"title":"Evening Wind","_count":{"songs":2}}`. You can put a condition on it too, and only count one kind.

### Fetching less still isn’t the shape you send out

What comes back from a `select` looks a lot like what the page needs, and people often send it straight on. In a small place that’s all right. But a name like `_count.songs` is Prisma’s way of talking. Once the page is written with that in it, then the day you fetch it some other way, the page has to change as well.

Leave a few lines in between that turn what you fetched into the shape you agreed on. How you get it is your business, and what you hand over is a promise. The outgoing one has only the fields you copied into it yourself, and people call it a DTO.

### You still have to listen to what it says

It’s so short to write that you can’t tell how many times it asked or how much it carried. Turn on the `log`, count, and look at the names of the columns.

Say you only want one song from each album, and you put `take: 1` inside `songs`. The result’s right, but there’s no `LIMIT` in the SQL in the log (this is how 7.10.1 does it). It fetched every song there is, picked one from each album and put the rest down. With two albums that doesn’t matter. With twenty thousand it does. Then you either ask in another way or write the SQL yourself.

The toolbox stayed at your place for a week. When you took it back, your neighbour asked whether you’d seen the invoice. You said no. You both knew you had.

## Topic · Prisma: tables that belong together, and only the part you need

### Before we start

1. What's a foreign key for? If you can't say, look at “Primary keys, foreign keys and unique constraints” in the SQL list first.
2. Have you done `prisma-waitlist` from the last topic? You can do this one without it. We'll take the commands more slowly.

### Starting code

It's the screen in the foyer of the enrolment school, with one line for each course. The people, phone numbers and notes are made up. Today's ticket:

```text
SIGN-61  The foyer screen takes ages to load

Front desk: Saturday mornings are the worst. Sundays are quick.
Front desk: And English says 6/6, full, but two of them cancelled last week.
Noor: I had a look at the data that comes back. It's got the parents' phone
numbers and the teachers' planning notes in it, and the screen doesn't show
any of that.
```

Done means: it asks as many times for Saturday as for Sunday; only the five things on the screen get sent; and somebody who's cancelled doesn't take up a seat.

The code for this list goes in the same `signup-api` folder as the Node.js and Express topics. Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use Git Bash.

If you already have `signup-api`, go into it and run these three lines. Running them again does no harm.

```bash
npm install --save-exact @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 &&
npm install --save-dev --save-exact prisma@7.10.1 &&
npm install --save-dev typescript @types/node@24
```

If you don't, go to where you keep your practice, not inside another project, and run this.

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install --save-exact @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 &&
npm install --save-dev --save-exact prisma@7.10.1 &&
npm install --save-dev typescript @types/node@24
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the later commands ran and nothing inside has changed. Look with `ls signup-api`. If it's from your earlier practice, go in and carry on. If it isn't, choose a new name, change it in both places above, and change `signup-api` in the script below to match.

The version's written into the commands because without it you'd get Prisma 8. That came out in December 2026. Its tables are written in `contract.prisma`, its commands and queries are different, and they don't match this page. Prisma says it'll look after 7 until June 2028. When it's installed, run `npm ls prisma @prisma/client @prisma/adapter-pg`. All three should be the same.

Now bring in the database. It's the Postgres you installed in the SQL list. If you haven't got it yet, do “Install Postgres and connect” first. Run this in `signup-api`. If `signup-db` isn't next door, use the path to wherever you put it.

```bash
source ../signup-db/pg.sh
```

If you took the Docker way, Prisma is outside the container and has to be told separately how to connect. Run `docker port signup-pg` first. If the port on the right of the arrow isn't 5432, change it below.

```bash
export PGHOST=127.0.0.1 PGPORT=5432 PGUSER=postgres
printf 'Database password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD
```

Then make a database just for today: `createdb prisma_today`. When something doesn't match, Prisma suggests wiping the whole database and starting again. So it needs one of its own, away from `signup`. If it says `already exists` and it isn't one you made for this topic, choose another name. Once that one's made, run `export TODAY_DB=the_new_name`.

Prisma checks now and then for a newer version, and sends a little anonymous usage information while it's at it. If you'd rather it didn't, run `export CHECKPOINT_DISABLE=1`.

In `signup-api`, create `make-today.mjs` and save this in it exactly as it is:

```js
// Makes the files for this topic, all in a folder called prisma-today. The people, phone numbers and notes are made up.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\nNothing was changed.');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('You need Node.js 22.18 or newer. This is ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('Run this inside signup-api');
if (existsSync('prisma-today')) stop('There is already a prisma-today folder here');
const put = (name, text) => {
  mkdirSync(dirname('prisma-today/' + name), { recursive: true });
  writeFileSync('prisma-today/' + name, text);
};

put('package.json', `{
  "name": "prisma-today",
  "private": true,
  "type": "module",
  "scripts": {
    "draft": "prisma migrate dev --create-only",
    "migrate": "prisma migrate dev",
    "generate": "prisma generate",
    "deploy": "prisma migrate deploy",
    "seed": "node seed.ts",
    "screen": "node screen.ts",
    "test": "tsc && node --test"
  }
}
`);

put('tsconfig.json', `{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "target": "esnext",
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  }
}
`);

put('.gitignore', 'generated/\n');

put('db-url.ts', `import { userInfo } from 'node:os';

// Puts the address together from the PG variables in the terminal, so no password goes in a file. Uses this topic's own database and no other
export function dbUrl() {
  const { PGHOST = 'localhost', PGPORT = '5432', PGUSER = userInfo().username, PGPASSWORD } = process.env;
  const who = encodeURIComponent(PGUSER) + (PGPASSWORD ? ':' + encodeURIComponent(PGPASSWORD) : '');
  const database = process.env.TODAY_DB ?? 'prisma_today';
  return 'postgresql://' + who + '@' + PGHOST + ':' + PGPORT + '/' + database;
}
`);

put('prisma7.config.ts', `import { defineConfig } from 'prisma/config';
import { dbUrl } from './db-url.ts';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: dbUrl() },
});
`);

put('prisma/schema.prisma', `generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model Teacher {
  id    Int    @id @default(autoincrement())
  name  String
  phone String

  @@map("teacher")
}

model Course {
  id        Int    @id @default(autoincrement())
  day       String
  start     String
  title     String
  seats     Int
  planNotes String @map("plan_notes")
  teacherId Int    @map("teacher_id")

  @@map("course")
}

model Signup {
  id          Int       @id @default(autoincrement())
  courseId    Int       @map("course_id")
  student     String
  phone       String
  cancelledAt DateTime? @map("cancelled_at") @db.Timestamptz(3)

  @@map("signup")
}
`);

put('prisma/migrations/migration_lock.toml', `provider = "postgresql"
`);

put('prisma/migrations/20261201090000_first_tables/migration.sql', `-- CreateTable
CREATE TABLE "teacher" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,

    CONSTRAINT "teacher_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "course" (
    "id" SERIAL NOT NULL,
    "day" TEXT NOT NULL,
    "start" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "seats" INTEGER NOT NULL,
    "plan_notes" TEXT NOT NULL,
    "teacher_id" INTEGER NOT NULL,

    CONSTRAINT "course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "signup" (
    "id" SERIAL NOT NULL,
    "course_id" INTEGER NOT NULL,
    "student" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "cancelled_at" TIMESTAMPTZ(3),

    CONSTRAINT "signup_pkey" PRIMARY KEY ("id")
);
`);

put('db.ts', `import { PrismaPg } from '@prisma/adapter-pg';
import { dbUrl } from './db-url.ts';
import { PrismaClient } from './generated/prisma/client.ts';

export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: dbUrl() }),
  log: [{ emit: 'event', level: 'query' }],
});

// Make a note of every SQL statement that's sent
export const asked: string[] = [];
db.$on('query', (e) => asked.push(e.query));
`);

put('seed.ts', `import { db } from './db.ts';

// Starts from the beginning each time: 3 teachers, 8 courses on Saturday and 1 on Sunday
const notes = 'Planning notes, for the teacher only. '.repeat(200);
await db.signup.deleteMany();
await db.course.deleteMany();
await db.teacher.deleteMany();

const teachers = await db.teacher.createManyAndReturn({
  data: ['Ms Park', 'Mr Webb', 'Ms Haddad'].map((name, i) => ({ name, phone: '0400 111 00' + i })),
});
const titles = ['English', 'Maths', 'Coding', 'Drawing', 'Piano', 'Writing', 'Science', 'Chess'];
const courses = await db.course.createManyAndReturn({
  data: [...titles, 'Choir'].map((title, i) => ({
    day: i < titles.length ? 'Saturday' : 'Sunday',
    start: String(9 + i).padStart(2, '0') + ':00',
    title,
    seats: 6,
    planNotes: notes,
    teacherId: teachers[i % 3]!.id,
  })),
});
// English has 6 people and 2 of them have cancelled. Maths has 1, Coding 2, and so on. Nobody's put their name down for Chess
const people = [6, 1, 2, 3, 4, 5, 6, 0, 2];
await db.signup.createMany({
  data: courses.flatMap((course, i) =>
    Array.from({ length: people[i]! }, (_, n) => ({
      courseId: course.id,
      student: 'Student ' + (i + 1) + '-' + (n + 1),
      phone: '0400 222 0' + i + n,
      cancelledAt: i === 0 && n < 2 ? new Date() : null,
    })),
  ),
});
console.log('Ready: ' + courses.length + ' courses');
await db.$disconnect();
`);

put('today.ts', `import { db } from './db.ts';

export async function today(day: string) {
  const courses = await db.course.findMany({ where: { day }, orderBy: { start: 'asc' } });
  const cards = [];
  for (const course of courses) {
    const teacher = await db.teacher.findUnique({ where: { id: course.teacherId } });
    const signups = await db.signup.findMany({ where: { courseId: course.id } });
    cards.push({ ...course, teacher, signups });
  }
  return cards;
}
`);

put('screen.ts', `import { asked, db } from './db.ts';
import { today } from './today.ts';

// The screen in the foyer, one line for each course
const cards = await today('Saturday');
for (const c of cards) console.log(c.start + '  ' + c.title + '  ' + c.teacher?.name + '  ' + c.signups.length + '/' + c.seats);
console.log('Asked ' + asked.length + ' times, sent ' + Buffer.byteLength(JSON.stringify(cards)) + ' bytes');
if (process.env.SQL) console.log(asked.join('\\n'));
await db.$disconnect();
`);

put('today.test.ts', `import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { db } from './db.ts';
import { today } from './today.ts';

after(() => db.$disconnect());

test('eight courses on Saturday, earliest first', async () => {
  const cards = await today('Saturday');
  assert.deepEqual(cards.map((c) => c.title), ['English', 'Maths', 'Coding', 'Drawing', 'Piano', 'Writing', 'Science', 'Chess']);
});
`);

console.log('Ready. Go in and look: cd prisma-today');
```

Run `node make-today.mjs`. It makes one new folder, `prisma-today`, and touches nothing else. If it says “Nothing was changed”, do what the line above that says. Then run `cd prisma-today` and these three in order, the way you would with a project you've just taken over:

```text
npm run deploy      builds the tables from the migrations that are already there
npm run generate    makes code from the schema
npm run seed        puts in 9 courses. Run it again any time to go back to the start
```

You'll need these later:

```text
npm run screen           prints what's on the screen. The last line is how many
                         times it asked and how many bytes
SQL=1 npm run screen     also prints the SQL that was sent
npm test                 checks the types, then runs the tests. 1 is green now
npm run draft -- --name some_name    drafts a migration and doesn't run it
npm run migrate          runs what's been drafted
```

`draft` and `migrate` ask you things, so they need a real terminal.

### Quick checks

1. (Step 2) You write `teacher Teacher @relation(…)`. Does the table get a new column called `teacher`?
2. (Step 3) With `include: { teacher: true }`, how many times does it ask about teachers for eight courses? Which columns does it bring back?
3. (Step 4) You want to know how many people are in each course without fetching the people. How do you write it?

### Goals

- Join two tables up in the schema, read the foreign key in the draft, and know that the index is up to you.
- Turn queries in a loop into two or three with `include` and `select`, and count with `_count`.
- Write a test that counts the questions, so they don't creep back up.

### Leave out

Many-to-many, `connect` and nested writes, pages of results, `relationLoadStrategy` (it's still a preview), and transactions (that's the next topic).

### References

- [Prisma 7: relations between tables](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations)
- [Prisma 7: fetching what's related](https://www.prisma.io/docs/orm/v7/prisma-client/queries/relation-queries)
- [Prisma 7: choosing only a few columns](https://www.prisma.io/docs/orm/v7/prisma-client/queries/select-fields)
- [Prisma 7: what happens on delete](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations/referential-actions)
- [Prisma 7: making queries quicker](https://www.prisma.io/docs/orm/v7/prisma-client/queries/advanced/query-optimization-performance)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npm run screen` and write down the two numbers. Then read the SQL and `today.ts` | You can say where 17 comes from, and which column most of the bytes are in |
| 2 | Join the three tables up in the schema, draft it, read it, add the index, then run it | The migration has two foreign keys and an index, and `npm run screen` still works |
| 3 | Write the test that counts the questions and see it red. Then change the loop to `include` | The test is green, 17 has become 3, and there isn't a byte less |
| 4 | Change it to `select` and `_count`, leaving out anyone who's cancelled | It asks twice, sends less than a thousand bytes, and English is 4/6 |
| 5 | Add the few lines that turn it into the agreed shape, and write one more test. Write the PR description and answer one comment | All 3 tests are green. Fetch a phone number as well, and it still isn't in the answer |

### Tutor notes and answer key (for the AI only)

`make-today.mjs` isn't short. Don't type it out again. Have me copy it from the prompt I pasted. Any command that wipes a database is for you to explain only. Don't run it for me.

**Step 1**

What I should see: `Asked 17 times, sent 64597 bytes`. Once for the courses, and then for each of the 8, once for the teacher and once for the sign-ups. Ms Park teaches three of them, so it asked about her three times.

Have me change `Saturday` in `screen.ts` to `Sunday` and run it: 3 times. Then change it back. That's why Sunday isn't slow.

If I'm stuck: which statements look the same? What does `...course` bring with it?

Be sure to cover: on your own computer each question takes less than a millisecond, so it doesn't feel slow. With the database on another machine, there and back is anything from a few milliseconds to a few dozen. Multiply that by how often it asks, and it hurts.

Ask before moving on: How much of it is planning notes? How can you tell?

Listen for: Over seven thousand bytes for each course, so about sixty thousand for eight. It's nearly all of it.

**Step 2**

Have me write it myself. In `Teacher`: `courses Course[]`. In `Course`: `teacher Teacher @relation(fields: [teacherId], references: [id])` and `signups Signup[]`. In `Signup`: `course Course @relation(fields: [courseId], references: [id])`.

First `npm run draft -- --name relations`, and read it: two lines of `ADD CONSTRAINT … FOREIGN KEY`, no new columns, and no index. Add `@@index([courseId])` to `Signup`, delete the folder of that draft, which hasn't been run, and draft again. Now there's a `CREATE INDEX` as well. Then `npm run migrate` and `npm run generate`.

Be sure to cover: the tables had no foreign keys, so nobody's ever been stopped from signing up for a course that doesn't exist. Real old data may well have rows like that, and then this fails, and you have to find them and deal with them first. Today's data is clean.

Ask before moving on: We didn't write `onDelete`. What happens if you delete Ms Park?

Listen for: You can't. She still has courses. That's usually what you want.

**Step 3**

Write the test first, “one course or eight, it asks the same number of times”. Set `asked.length = 0`, ask for Sunday, write the number down, set it to zero again, ask for Saturday, and the two should be equal. Now they're 3 and 17, so it's red.

Turn `today.ts` into a single `findMany` with `include: { teacher: true, signups: true }`. The test's green, with 3 both times.

Stop and look at the bytes: still 64597. Be sure to cover: how often and how much are two different things. Fixing one doesn't fix the other.

Ask before moving on: If you'd changed the loop to `Promise.all`, would this test be green?

Listen for: No. Run it and it's 10. When several `findUnique` are asked at the same moment, Prisma joins them into one by itself. The ones for sign-ups are still one for each course, so it still grows with the courses.

**Step 4**

Change it to `select`: `start`, `title`, `seats`, `teacher: { select: { name: true } }`, and then `_count: { select: { signups: { where: { cancelledAt: null } } } }`.

`tsc` points at `c.signups.length` in `screen.ts`. Change it to `c._count.signups`.

What I should see: `Asked 2 times, sent 782 bytes`, and English at 4/6.

Look at the SQL. The counting is done in the database. Have me look closely: does the small query inside say “only count Saturday's courses”? It doesn't. It counts every sign-up that hasn't been cancelled, and matches them up afterwards. With 27 people that doesn't matter. With millions of rows you'd look at it with `EXPLAIN`, and perhaps write the SQL yourself.

Ask before moving on: Could we use `taken >= seats` to stop people signing up when it's full?

Listen for: No. That was the number when somebody looked. By the time they sign up it may have changed. The next topic's about that.

**Step 5**

Have me write `type Card` with five things in it: `start`, `title`, `teacher`, `taken`, `seats`. `today` returns `Promise<Card[]>`, and inside, `rows.map(…)` writes them out one by one, without `...row`. `screen.ts` changes to `c.teacher` and `c.taken`.

Then write one more test, comparing the whole of the first card with `deepEqual`. One field too many or too few and it's red.

Try something: add `phone: true` for the teacher in the `select`. The tests stay green, because the lines after it don't pass it on. Then change `teacher: row.teacher.name` to `teacher: row.teacher`, and `tsc` goes red on the spot. Change it back after you've looked.

The PR description goes in the chat, in four sentences: why, what changed, how it was tried, what wasn't touched. Put in how often it asked and how many bytes, before and after.

When you've got the description, play Toby and leave only this comment: “`select` only fetches those few fields already. Isn't the `map` after it pointless? Return it straight away and save five lines.”

What he's right about: today the only difference is in the names, and nothing's leaking. What he hasn't seen: the page would have to say `_count.signups`, which ties it to how we fetch things. And the day somebody fetches the phone number as well, to sort by, it goes straight out.

As Toby, nod when you hear “how we fetch it will change, and the page shouldn't have to”.

Ask before moving on: When could you really leave those five lines out?

Listen for: When the result's only used in this file and isn't sent anywhere.

To finish: have me write down the name of the database made today. When I don't want it any more, I'll `dropdb` it myself.

### Quick check answers (for the AI only)

1. No. The table only has `teacher_id`. `teacher` is a way for the code to get there.
2. Once, handing over all the IDs together with `IN`. It brings every column of the teacher table, phone number included.
3. `_count: { select: { signups: true } }`. For a condition, change `true` to `{ where: … }`.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `today.ts`:

```ts
import { db } from './db.ts';

export type Card = { start: string; title: string; teacher: string; taken: number; seats: number };

export async function today(day: string): Promise<Card[]> {
  const rows = await db.course.findMany({
    where: { day },
    orderBy: { start: 'asc' },
    select: {
      start: true,
      title: true,
      seats: true,
      teacher: { select: { name: true } },
      _count: { select: { signups: { where: { cancelledAt: null } } } },
    },
  });
  return rows.map((row) => ({
    start: row.start,
    title: row.title,
    teacher: row.teacher.name,
    taken: row._count.signups,
    seats: row.seats,
  }));
}
```

`today.test.ts` also imports `asked` from `./db.ts`, and gets these:

```ts
test("a card has only the five things the screen shows, and people who cancelled don't take a seat", async () => {
  const [english] = await today('Saturday');
  assert.deepEqual(english, { start: '09:00', title: 'English', teacher: 'Ms Park', taken: 4, seats: 6 });
});

test('one course or eight, it asks the same number of times', async () => {
  asked.length = 0;
  await today('Sunday');
  const one = asked.length;
  asked.length = 0;
  await today('Saturday');
  assert.equal(asked.length, one);
});
```

### Common mistakes (for the AI only)

- Changing the schema and not running `generate`. The `teacher` after `include` stays red.
- An `include` inside an `include` inside an `include`, and one page brings home half the database.
- Taking the phone number out with `omit` and calling it done. That's one column gone today, and the one somebody adds tomorrow still comes. For anything that goes outside, write which ones you want.
- Writing one very long SQL statement to save a query. Two or one makes hardly any difference. Two or seventeen does.
- Writing the test as “exactly 2”. Another version may ask in another way. What matters is that it doesn't grow with the courses.

### Explain it back

1. An interviewer asks: “A page that uses an ORM is slow. Where do you start looking?” What do you say?
2. In your own words: when do you use `include`, and when do you use `select`?

For the AI only:

1. Turn on the SQL log first, count the questions and look at the column names. If the number grows with the rows, something's asking in a loop, so fetch it all in one go. If it doesn't ask often but it's big, it's fetching columns nobody uses, so change to `select`. If it's neither, take the slowest statement and look at it with `EXPLAIN`.
2. `include` brings every column of both tables, so use it inside the back end when you need the whole record. For a list or an API's answer use `select`, so a new column never gets out by accident. After that, still turn the result into the shape you promised.

### Next

Prisma: all of it or none of it.
