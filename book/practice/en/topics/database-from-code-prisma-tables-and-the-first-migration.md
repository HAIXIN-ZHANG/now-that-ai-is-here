---
name: Prisma: write how the tables should look, then read the change
line: All you did was give one column a better name. It was going to throw the column out.
need: Being able to create tables and write simple SQL, and having written TypeScript
time: 60 min
out: A table made from a schema, a drafted migration you can read, and a rename that loses nothing
where: signup-api
checked: 2026-12-31
---
## Explanation

There’s a list on the fridge in the kitchen of a small restaurant. It says what should be in there by the time they open: two dozen eggs, three kilos of capsicums, four blocks of tofu.

The new kitchen hand is very good and needs no telling. He opens the fridge and goes down the list. If something’s short he buys it. If something’s there that isn’t on the list, out it goes.

One day a cook starts who’s just moved over from London, and after the third time of asking, the owner crosses out “capsicums” and writes “peppers”.

That evening she opens the fridge. Three kilos of peppers, lovely and fresh. And the two kilos left from yesterday? There weren’t any capsicums on the list, says the kitchen hand, so I threw them out.

### You write how it should end up

When you write a migration by hand, you write what to do: add a column, change a column, drop a column. With Prisma you write the list on the fridge, which is how the tables should look when it’s finished. It goes in `schema.prisma`:

```prisma
model Food {
  id    Int      @id @default(autoincrement())
  name  String
  eatBy DateTime @db.Date
}
```

How to get there from here is for Prisma to work out. Run `prisma migrate dev`, and this is what it writes:

```sql
CREATE TABLE "Food" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "eatBy" DATE NOT NULL,

    CONSTRAINT "Food_pkey" PRIMARY KEY ("id")
);
```

It’s an ordinary `.sql` file. It lives in `prisma/migrations` and you commit it with your code. Later on, your colleagues’ computers, the test database and the live one all run these files. They don’t run the list. Once a file’s been run you don’t change it. If you need something else, you write another one. That rule’s the same as for migrations written by hand.

### How it knows what’s there now

It doesn’t guess at your database. It opens a second one, temporary and empty, runs all the earlier migrations in it from the beginning, and compares how that turned out with your list. The temporary one’s called a shadow database, and it’s deleted straight after.

While it’s there, it has a look at the database you’re using as well. If somebody’s come in and typed an `ALTER TABLE` by hand, it says `Drift detected`, the two don’t match, and suggests you wipe the database and start again.

It’s only a suggestion. It’s meant for a database you develop with, where nobody would miss what’s in it. That’s why `migrate dev` is only for your own computer. For the live one there’s `prisma migrate deploy`. It runs the files that haven’t been run yet. It doesn’t compare and it doesn’t wipe.

### To Prisma, a new name is two things

Now change `eatBy` to `useBy` and have it draft again:

```sql
ALTER TABLE "Food" DROP COLUMN "eatBy",
ADD COLUMN     "useBy" DATE NOT NULL;
```

One’s gone from the list, and there’s a new one on it. That’s our kitchen hand. He hasn’t made a mistake. Nothing on the list says peppers are capsicums. Only the person who wrote it knows that.

So don’t let it start yet. Add `--create-only`, and it writes the file without running it. Open the file and put what you really meant:

```sql
ALTER TABLE "Food" RENAME COLUMN "eatBy" TO "useBy";
```

Then let it run. Both ways the table ends up looking the same. One way you’ve lost every date in it, and the other way you’ve lost none.

Whenever there’s a `DROP` in the drafted SQL, stop and read it through. Prisma also puts a part called `Warnings` at the very top of the file, and it’s worth reading to the end.

### Two places, two names

In a table people usually write `use_by`. In code they usually write `useBy`. You don’t have to choose. The list can have both:

```prisma
useBy DateTime @map("use_by") @db.Date
```

`@map` says it’s called this in the code and that in the table. It’s handy for something else too. If you only want a different name in the code and the table can stay as it is, one `@map` does it, and you don’t even need a migration.

### What the list has no room for

Some rules can’t be written on the list. “The name can’t be an empty piece of text” is a `CHECK` in Postgres, and Prisma’s schema has no word for it.

So you go by way of a draft again. You can ask for one even when nothing’s changed. It gives you an empty file, and you write in it yourself:

```sql
ALTER TABLE "Food" ADD CONSTRAINT food_name_not_empty CHECK (name <> '');
```

Once that’s run, Prisma won’t say anything’s out of step. It just doesn’t know that the rule is there. When somebody breaks it, the database stops them all the same, and Prisma passes on what the database said. In other words, the migration files have everything, and the list has only the part Prisma can read. Leave a comment next to it, or whoever comes after you will read the list and think that’s all there is.

So when you change a table, there are two things to show people: which line changed on the list, and what SQL came out in the draft. The first is what you were hoping for. The second is what’s going to happen.

### Code made from the list

There’s one more command, `prisma generate`. It takes the list and makes a piece of code just for these tables. Looking something up goes like this:

```ts
const found = await db.food.findMany({
  where: { useBy: { lt: new Date('2027-01-10') } },
  orderBy: { useBy: 'asc' },
});
```

What it sends is this:

```sql
SELECT "public"."Food"."id", "public"."Food"."name", "public"."Food"."useBy" FROM "public"."Food" WHERE "public"."Food"."useBy" < $1 ORDER BY "public"."Food"."useBy" ASC OFFSET $2
```

The value goes as `$1`, and every column is written out by name. Type `useby` for `useBy` and your editor puts a red line under it, because the types come from the list too. When the list changes, you have to generate again, or the code won’t know.

You write the list, and Prisma drafts what to do. The one who nods is still you.

They have a rule in that kitchen now: call out before you change a word on the list. The kitchen hand’s learned something as well. Before he throws anything out, he holds it up.

## Topic · Prisma: write how the tables should look, then read the change

### Before we start

1. Can you read a `CREATE TABLE` and an `ALTER TABLE`? If not, do “Create tables and choose data types” in the SQL list first.
2. Are you on Mac or Windows? Is Postgres installed on the computer, or is it in Docker?

### Starting code

Maths is full at the enrolment school, so people who come late go on a waiting list. The people and phone numbers are made up. Today's ticket:

```text
SIGN-55  The waiting list is empty again

Front desk: I wrote six people down yesterday. This morning there was
nobody on it.
Noor: The list is in the program's memory, and it goes when we restart.
Let's move it into Postgres.
Toby: All our new projects use Prisma. Let's use it here too.
Front desk: One more thing. In “name” on the list, some people put the
child and some put the parent. Can you make it clearer?
```

Done means: people are still there after a restart, whoever came first is first in line, and the same phone number is only written down once for each course; that column is called `student`, and nobody who's already on the list has been lost; and from an empty database, one command builds the same table.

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

Why does every line say `7.10.1`? Prisma 8 came out on 22 December 2026, and without a number you'd get 8. In 8 even the list has a new name, `contract.prisma`. Commands like `generate` and `migrate dev`, and the way `findMany` is written, have all changed too, and nothing on this page would work. Most projects are still on 7 or earlier, and Prisma says it'll look after 7 until June 2028. So learn 7 first. Reading a table and reading a migration will be just as useful in 8.

All three packages need the same version. Check with `npm ls prisma @prisma/client @prisma/adapter-pg`. If you copy an `npx prisma …` from the web and run it in a folder that doesn't have Prisma, it goes and gets the newest one on the spot. That's why today's commands are all in `package.json`. You run them with `npm run`, and it's always the one you installed.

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

Then make a database just for today: `createdb prisma_waitlist`. When something doesn't match, Prisma suggests wiping the whole database and starting again. So it needs one of its own, away from `signup`. If it says `already exists` and it isn't one you made for this topic, choose another name. Once that one's made, run `export WAITLIST_DB=the_new_name`.

Prisma checks now and then for a newer version, and sends a little anonymous usage information while it's at it. If you'd rather it didn't, run `export CHECKPOINT_DISABLE=1`.

In `signup-api`, create `make-waitlist.mjs` and save this in it exactly as it is:

```js
// Makes the files for this topic, all in a folder called prisma-waitlist. The people and phone numbers are made up.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\nNothing was changed.');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('You need Node.js 22.18 or newer. This is ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('Run this inside signup-api');
if (existsSync('prisma-waitlist')) stop('There is already a prisma-waitlist folder here');
const put = (name, text) => {
  mkdirSync(dirname('prisma-waitlist/' + name), { recursive: true });
  writeFileSync('prisma-waitlist/' + name, text);
};

put('package.json', `{
  "name": "prisma-waitlist",
  "private": true,
  "type": "module",
  "scripts": {
    "draft": "prisma migrate dev --create-only",
    "migrate": "prisma migrate dev",
    "generate": "prisma generate",
    "deploy": "prisma migrate deploy",
    "desk": "node desk.ts",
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
  const database = process.env.WAITLIST_DB ?? 'prisma_waitlist';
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
`);

put('waitlist.ts', `export type Entry = { course: string; name: string; phone: string };

const entries: Entry[] = [];

export async function add(entry: Entry) {
  if (entries.some((e) => e.course === entry.course && e.phone === entry.phone)) return 'Already on the list';
  entries.push(entry);
  return 'Written down';
}

// First come, first in line
export async function list(course: string) {
  return entries.filter((e) => e.course === course);
}
`);

put('desk.ts', `import { add, list } from './waitlist.ts';

// For the front desk. Three things after it writes somebody down: course, name, phone. Nothing after it shows the list for Maths
const [course, name, phone] = process.argv.slice(2);
if (course && name && phone) console.log(await add({ course, name, phone }));
console.log('Waiting for Maths:', await list('Maths'));
`);

put('waitlist.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, list } from './waitlist.ts';

test('first come, first in line, and the same phone number only once', async () => {
  const course = 'Test ' + Date.now();
  assert.equal(await add({ course, name: 'Leo', phone: '0400 000 001' }), 'Written down');
  assert.equal(await add({ course, name: 'Aya', phone: '0400 000 002' }), 'Written down');
  assert.equal(await add({ course, name: 'Leo', phone: '0400 000 001' }), 'Already on the list');
  assert.deepEqual((await list(course)).map((e) => e.name), ['Leo', 'Aya']);
});
`);

console.log('Ready. Go in and look: cd prisma-waitlist');
```

Run `node make-waitlist.mjs`. It makes one new folder, `prisma-waitlist`, and touches nothing else. If it says “Nothing was changed”, do what the line above that says. Then run `cd prisma-waitlist`. Everything from here on runs in there:

```text
npm run desk                              shows the list for Maths
npm run desk Maths Leo "0400 000 001"     writes somebody down
npm test                                  checks the types, then runs the tests. 1 is green now
npm run draft -- --name some_name         drafts a migration and doesn't run it
npm run migrate                           runs what's been drafted
npm run generate                          makes code from the schema
npm run deploy                            runs migrations that haven't been run, and drafts nothing
```

`draft` and `migrate` ask you things, so they need a real terminal. If an AI tool runs them for you, it may get stuck and say `environment is non-interactive`. Then type them yourself.

### Quick checks

1. (Step 2) Somebody typed an `ALTER TABLE` into the live database by hand. If you run `migrate deploy`, will it tell you to wipe it and start again?
2. (Step 3) You've only run `prisma generate` and not the migration. You can write the new column in your code. What happens when it runs?
3. (Step 4) You rename a column from `phone` to `mobile`. What will the drafted SQL say?

### Goals

- Write a table in `schema.prisma`, and read the drafted SQL before you say yes.
- Use the generated code to add a row and fetch a list, and see what SQL it sends.
- Rename a column without letting it throw the old one out.

### Leave out

Tables that belong together (that's the next topic), transactions (the one after), bringing in an old project that already has tables (`db pull`), renaming while the old program and the new one are both running (see “Change tables with migrations”), and how it's written in Prisma 8.

### References

- [Prisma 7: starting from nothing with Postgres](https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql)
- [Prisma 7: changing a drafted migration](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/customizing-migrations)
- [Prisma 7: commands for development and for the live one](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)
- [Prisma 7: the shadow database](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database)
- [Prisma 7: error numbers](https://www.prisma.io/docs/orm/v7/reference/error-reference)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write somebody down, then look at the list again. Read `waitlist.ts` and the test | You can say where they went, and why the test is still green |
| 2 | Write `Waiting` in `schema.prisma`, draft it, read the SQL, change two things, then run it | There's a `waiting` table, its time has a time zone, and course and phone together can't repeat |
| 3 | Generate the code, write `db.ts`, and have `waitlist.ts` ask the database | The test is green, people are still there the next time you run it, and you've seen the SQL that's sent |
| 4 | Rename `name` to `student`: draft it, read it, make it a `RENAME`, then run it | Everybody who was on the list still is, and every place `tsc` points at has been changed |
| 5 | Make a database just for tests, build its table with `deploy`, and run the tests there. Write the PR description and answer one comment | Both databases have the same table, and nobody from the tests is in your everyday one |

### Tutor notes and answer key (for the AI only)

`make-waitlist.mjs` isn't short. Don't type it out again. Have me copy it from the prompt I pasted. Any command that wipes a database (`prisma migrate reset`, `dropdb`) is for you to explain only. Don't run it for me, and don't show me how to get round Prisma's questions.

**Step 1**

`npm run desk Maths Leo "0400 000 001"` shows Leo. Run `npm run desk` again and it's empty.

Be sure to cover: those were two programs, and the array went when the first one did. The test does everything inside one program, so it never sees that.

If I'm stuck: where is `entries` made? Where is it when the program's finished?

Ask before moving on: If we saved it in a JSON file, would that be fixed?

Listen for: With one person on the desk and one computer, perhaps. If two people write at the same moment, the later one covers up the earlier one. And “no repeats” would still depend on the code checking for itself.

**Step 2**

Have me write `model Waiting` myself, going by `Entry`: an ID, the course, the name, the phone, when they came, and an `@@unique` for course and phone together. Then `npm run draft -- --name waiting`, and open `migration.sql`.

Ask about two things while reading. The table's called `"Waiting"`, so you'd need the quotes every time in `psql`. And `"createdAt" TIMESTAMP(3)` has no time zone.

Change `schema.prisma`: add `@@map("waiting")`, and on the time line `@map("created_at") @db.Timestamptz(3)`. That draft hasn't been run, so delete its folder, draft again, and then `npm run migrate`.

Be sure to cover: a draft that hasn't been run can be thrown away. One that has can't be changed. Touch it afterwards and Prisma says it `was modified after it was applied` and wants to wipe everything. If that happens, put the file back the way it was. There's no need to wipe anything.

Have a look: `psql -d prisma_waitlist -c '\d waiting'`. There's another table next to it, `_prisma_migrations`, with a note of what's been run.

Ask before moving on: Why not go straight to `npm run migrate` and be done in one step?

Listen for: Then it runs as soon as it's drafted. Reading it first is the cheapest check there is.

**Step 3**

Run `npm run generate`. What it makes is in `generated/`. It isn't committed, and nobody edits it by hand.

Show me `db.ts`. I don't need to know it by heart. `adapter` is the end that really talks to Postgres, and with `log` on you can see the SQL.

Have me write `waitlist.ts` myself, with `create` and `findMany`, `where` and `orderBy`. Don't worry about repeats at first. Run the test, see it throw `P2002`, then catch that and turn it into “Already on the list”. Any other error still gets thrown.

If the tests are done but don't exit for ten seconds, the connection's still open. Add `after(() => db.$disconnect())` to the test, and `await db.$disconnect()` at the end of `desk.ts`.

To see the SQL: `SQL=1 npm run desk`. Then have me type `cuorse` for `course`, see what `tsc` says, and change it back.

Something you may notice: the IDs can skip a few. The one that didn't go in used up a number as well. That's quite normal, so don't use the ID to count people.

Ask before moving on: “Look first, and add them if they aren't there” or “just add them, and deal with a repeat if there is one”. What's the difference?

Listen for: If two people come at the same moment, both look, both find nothing, and both get added. Let the database's rule stop it, and there's no gap in between.

**Step 4**

Have me add two more people first, and count the rows.

In `schema.prisma`, change `name` to `student`, then `npm run draft -- --name student`. It says how many rows there are and that this column will go, and asks `Are you sure you want to create this migration?`. It's only a draft, so `y` is fine.

Open the file. Have me say what those two lines would do, and then replace all of it with `ALTER TABLE "waiting" RENAME COLUMN "name" TO "student";`.

Run `npm run migrate`, then `npm run generate`, then `npx tsc`. It points at `waitlist.ts` and the test. Change them one at a time, and count again. It should be the same number of rows.

Run `npm run migrate` once more and it says `Already in sync`. The file was changed by hand, but it gets to the same place as the list, and that's all Prisma asks.

Be sure to cover: what if we'd run it as it was? We'd have been lucky this time. There are people in the table and the new column can't be empty, so Postgres would have stopped it. If that column were allowed to be empty, everything would have gone without a sound.

Ask before moving on: The front desk's program is on another computer and won't be updated until tomorrow. Can we still change it like this?

Listen for: No, because the old program is still looking for `name`. Either leave the table alone, write `student String @map("name")` and only change the name in the code, or do it in stages: add, copy, remove. “Change tables with migrations” covers that.

**Step 5**

Look at `SELECT DISTINCT course FROM waiting` first. There are several courses that start with “Test”. The tests have been writing people into the database we use every day.

`createdb prisma_waitlist_test`, then `WAITLIST_DB=prisma_waitlist_test npm run deploy`, and both migrations run. Do it again and it says `No pending migrations to apply`.

In `package.json`, change `test` to `"tsc && WAITLIST_DB=prisma_waitlist_test node --test"`. That doesn't work in PowerShell or cmd. On Windows, use Git Bash, `export` it first, and then run the `npm test` that was there. As for the rows the tests left in the everyday database, have me write the `DELETE … WHERE course LIKE 'Test%'` myself, and look with the same `WHERE` before deleting.

The PR description goes in the chat, in four sentences: why, what changed, how it was tried, what wasn't touched. It has to say that one migration was changed by hand, and why.

When you've got the description, play Toby and leave only this comment: “There's a command called `prisma db push`, you know. It pushes the list straight into the database and you don't need migration files at all. For a table this small that'd do, wouldn't it?”

What he's right about: it exists, it's quick when you're on your own trying out shapes, and it suits a database you'll throw away. What he hasn't seen: it leaves no files, so the test database and the live one have nothing to run. And there's nowhere to turn a new name into a `RENAME`. It either refuses or throws the column out.

As Toby, nod when you hear “without files, the other databases can't catch up”.

Ask before moving on: When we put this live, when do `generate` and `deploy` each run?

Listen for: `generate` before the build, and it doesn't touch a database. `deploy` once, before the new program takes over. Not on every machine as it starts.

To finish: have me write down the names of the two databases made today. When I don't want them any more, I'll `dropdb` them myself.

### Quick check answers (for the AI only)

1. No. It doesn't compare. It only runs files that haven't been run. The difference is still there, and you have to look into it yourself.
2. `tsc` is happy. Ask for it, and the database says there's no such column. You need both.
3. Drop `phone`, and add an empty column called `mobile`. You have to change it to `RENAME COLUMN` yourself.

### Reference result (for the AI only)

For comparison only. Don't hand it over. The table in `schema.prisma`:

```prisma
model Waiting {
  id        Int      @id @default(autoincrement())
  course    String
  student   String
  phone     String
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(3)

  @@unique([course, phone])
  @@map("waiting")
}
```

`db.ts`:

```ts
import { PrismaPg } from '@prisma/adapter-pg';
import { dbUrl } from './db-url.ts';
import { PrismaClient } from './generated/prisma/client.ts';

export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: dbUrl() }),
  log: process.env.SQL ? ['query'] : [],
});
```

`waitlist.ts`:

```ts
import { db } from './db.ts';
import { Prisma } from './generated/prisma/client.ts';

export type Entry = { course: string; student: string; phone: string };

export async function add(entry: Entry) {
  try {
    await db.waiting.create({ data: entry });
    return 'Written down';
  } catch (error) {
    // P2002: a duplicate somewhere the database doesn't allow one
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return 'Already on the list';
    throw error;
  }
}

// First come, first in line
export async function list(course: string) {
  return db.waiting.findMany({ where: { course }, orderBy: { id: 'asc' } });
}
```

`name` changes in `waitlist.test.ts` and `desk.ts` too. Both import `db` and call `db.$disconnect()` when they're done.

### Common mistakes (for the AI only)

- Installing without a version, getting 8, and then being told there's no `generate` command. Check with `npm ls prisma`.
- Changing the schema, forgetting to `generate`, and spending ages staring at the old types.
- Seeing `We need to reset` and doing it. Find out who changed what first. Suppose this were connected to somebody else's database?
- Writing the database password in `schema.prisma`, in `prisma7.config.ts`, or in a `.env` that gets committed.
- A `new PrismaClient()` for every request. The whole program shares the one in `db.ts`.

### Explain it back

1. An interviewer asks: “What would you watch out for when you rename a column with Prisma?” What do you say?
2. In your own words: what's the difference between `migrate dev` and `migrate deploy`?

For the AI only:

1. It only compares before and after, and can't see that it's a new name. It drafts dropping one column and adding another. So use `--create-only` first, change the SQL to a `RENAME`, and try it on a database with rows in it before merging. If an old program is still running, use `@map` first, or do it in stages.
2. `migrate dev` is for my own computer. It compares the schema with the migrations, writes a new one, and may ask to wipe the database. `migrate deploy` only runs migrations that haven't been run yet. It never writes one and never wipes anything, so that's the one for going live.

### Next

Prisma: tables that belong together, and only the part you need.
