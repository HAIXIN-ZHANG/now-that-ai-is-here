---
name: Prisma: all of it or none of it
line: The move didn’t go through. The course they were leaving got an extra seat anyway.
need: Having changed data with Prisma, and knowing what a transaction is
time: about 75 min
out: Moves that either happen completely or not at all, even when several people click at once, and one piece of SQL you wrote yourself
where: signup-api
checked: 2026-12-31
---
## Explanation

At the end of the bar in the bowls club there’s a shelf of mugs with the club’s crest on. Thirty points on your card gets you one.

Mum’s friend Val has fifty. The bloke behind the bar taps away at the till, the points come off, and he turns round to get the mug. The shelf’s empty. The last one’s just gone to the man in front of her.

Oh, sorry about that, he says. The till says she’s got twenty left.

### Tied together

Taking the points and taking a mug are two SQL statements. To make them count as one thing, you tie them together, and in Prisma that looks like this:

```ts
await db.$transaction(async (tx) => {
  await tx.member.update({ where: { id }, data: { points: { decrement: 30 } } });
  const mug = await tx.gift.updateMany({
    where: { id: giftId, left: { gt: 0 } },
    data: { left: { decrement: 1 } },
  });
  if (mug.count === 0) throw new Error('no mugs left');
});
```

Run it when there are no mugs, and Val still has her fifty points.

Inside the curly brackets it’s `tx`, not `db`. `tx` is this bundle’s own line to the database, and `db` is the one outside. If one statement in there says `db.member.update` out of habit, it isn’t in the bundle, and when the rest is undone, it stays. `tsc` can’t tell. The two look exactly alike to it.

### return doesn’t undo anything

Swap the `throw` line for `return 'no mugs left'`. It sounds more polite. Run it again, and the answer’s right, and Val has twenty points.

Prisma only looks at one thing to decide whether the bundle worked: did an error come out of it? If you `return` nicely, it takes it that you’re finished, and commits. So if you change your mind halfway, you have to `throw`. Catch it outside, and turn it into the words you want people to see.

There’s a shorter way too, with the statements in an array:

```ts
await db.$transaction([takePoints, takeMug]);
```

If any of them fails, they’re all undone. But “no mugs left” isn’t a failure. It’s an update that didn’t find a row to change. It comes back with `{ count: 0 }`, the whole lot’s committed, and the points are gone just the same. If you need to see one result before you decide on the next statement, use the first way.

### Look and change in the same breath

Some people check first whether there’s a mug left, and take one off if there is. Putting that in a transaction doesn’t help. Two tills check at the same moment, both see one mug, and both go ahead.

The `updateMany` up there has “is there one left” in its `where`. The database only looks when it’s changing that row. Whoever comes second has to wait for the first to finish, and then it’s checked again. By now it’s 0, so no row gets changed.

Why `updateMany` for one row? When `update` can’t find its row it throws `P2025`. `updateMany` just tells you how many it changed, and that number’s exactly what you want to decide with.

### Two people waiting for each other

Say one till has hold of the last mug and is waiting to get at Val’s points. The other till has hold of Val’s points and is waiting for the mug. Each has what the other one needs. Nobody’s going anywhere.

After about a second the database notices, picks one of them and calls it off. In Prisma that arrives as `P2034`, and the message couldn’t be plainer: `Please retry your transaction`. The one that was called off has left nothing behind, so it can start again from the top. If it still doesn’t work after two or three goes, tell the person to try again later.

You can also make it happen less. Have everybody do things in the same order, smaller ID first. If every till takes the points first and then the mug, nobody’s ever standing there with a mug in their hand, waiting.

Some rules don’t fit in one `where`, like “no more than four mugs to a family”. You can put `{ isolationLevel: 'Serializable' }` after the `$transaction` and ask the database to keep an eye on it. The result has to look as if they’d all queued up and gone one at a time. If it doesn’t, that’s a `P2034` as well. So if you write it this way, you have to write the retry too.

### In and out

By default a bundle gets five seconds. After that it’s `P2028`, and everything’s undone. Five seconds is a very long time to a database. If it isn’t enough, you’re probably doing something else in there: sending an email, calling somebody else’s API, waiting for a person to click OK.

Take all of that outside. For one thing, other people are waiting for the row you’re holding. For another, once an email’s been sent, there’s no undoing it.

### When to write the SQL yourself

For adding a record, changing one, or bringing a few tables along, Prisma’s way is fine. For a ranking, a comparison with last month, or a total in several parts, plain SQL is clearer:

```ts
const rows = await db.$queryRaw<{ name: string; people: bigint }[]>`
  SELECT name, count(*) AS people FROM swaps WHERE month = ${month} GROUP BY name`;
```

The `${month}` between the backticks goes as a parameter. It isn’t pasted into the text, so you needn’t worry. There’s another one called `$queryRawUnsafe`, which takes one long string you’ve put together yourself. The name’s already told you what you need to know.

Two things are different from usual. The type in the angle brackets is just your word for it. Nobody checks, and if it’s wrong there’s no red line. And when Postgres counts something, it arrives here as a `bigint`. It prints as `4n`, and if you give it to `JSON.stringify` it stops with `Do not know how to serialize a BigInt`. If the number’s never going to be enormous, write `count(*)::int` in the SQL and that’s that.

## Topic · Prisma: all of it or none of it

### Before we start

1. What do `BEGIN`, `COMMIT` and `ROLLBACK` do? If you can't say, look at “Transactions: all of it or none of it” in the SQL list first.
2. Have you done the two Prisma topics before this one? You can do this one without them. The tables and migrations are ready-made.

### Starting code

The enrolment school has a new button for moving to another course. The people and courses are made up. Today's ticket:

```text
SIGN-67  The seats are wrong after somebody moves

Front desk: Omar wanted to move from Saturday Piano to Sunday English.
English was full, so he couldn't. But Piano ended up with an extra seat,
somebody else took it, and now there's one more child than there are chairs.
Front desk: And last week two people moved into the last seat at the same time.
Noor: I checked. Seats left plus people on the list doesn't come to the total
for quite a few courses.
Front desk: While you're there, could I have a list of which Saturday course
has the most people, in order?
```

Done means: if a move works, everything changes, and if it doesn't, nothing does; when several people click at once there's never a seat too many or too few; and the ranking can go to the page as JSON.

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

The version's written into the commands because without it you'd get Prisma 8. That came out in December 2026. In 8, `$transaction` has become `db.transaction`, numbers like `P2034` are gone, and it doesn't match this page. Prisma says it'll look after 7 until June 2028. When it's installed, run `npm ls prisma @prisma/client @prisma/adapter-pg`. All three should be the same.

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

Then make a database just for today: `createdb prisma_move`. Every time the tests run, they empty the courses and lists in it and start again. So it needs one of its own, away from `signup`. If it says `already exists` and it isn't one you made for this topic, choose another name. Once that one's made, run `export MOVE_DB=the_new_name`.

Prisma checks now and then for a newer version, and sends a little anonymous usage information while it's at it. If you'd rather it didn't, run `export CHECKPOINT_DISABLE=1`.

In `signup-api`, create `make-move.mjs` and save this in it exactly as it is:

```js
// Makes the files for this topic, all in a folder called prisma-move. The people and courses are made up.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function stop(why) {
  console.error(why + '\nNothing was changed.');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('You need Node.js 22.18 or newer. This is ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('Run this inside signup-api');
if (existsSync('prisma-move')) stop('There is already a prisma-move folder here');
const put = (name, text) => {
  mkdirSync(dirname('prisma-move/' + name), { recursive: true });
  writeFileSync('prisma-move/' + name, text);
};

put('package.json', `{
  "name": "prisma-move",
  "private": true,
  "type": "module",
  "scripts": {
    "generate": "prisma generate",
    "deploy": "prisma migrate deploy",
    "seed": "node seed.ts",
    "books": "node books.ts",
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
  const database = process.env.MOVE_DB ?? 'prisma_move';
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

model Course {
  id      Int      @id @default(autoincrement())
  day     String
  title   String
  seats   Int
  left    Int
  signups Signup[]

  @@map("course")
}

model Signup {
  id       Int    @id @default(autoincrement())
  student  String
  courseId Int    @map("course_id")
  course   Course @relation(fields: [courseId], references: [id])

  @@index([courseId])
  @@map("signup")
}
`);

put('prisma/migrations/migration_lock.toml', `provider = "postgresql"
`);

put('prisma/migrations/20261205090000_first_tables/migration.sql', `-- CreateTable
CREATE TABLE "course" (
    "id" SERIAL NOT NULL,
    "day" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "seats" INTEGER NOT NULL,
    "left" INTEGER NOT NULL,

    CONSTRAINT "course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "signup" (
    "id" SERIAL NOT NULL,
    "student" TEXT NOT NULL,
    "course_id" INTEGER NOT NULL,

    CONSTRAINT "signup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "signup_course_id_idx" ON "signup"("course_id");

-- AddForeignKey
ALTER TABLE "signup" ADD CONSTRAINT "signup_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
`);

put('db.ts', `import { PrismaPg } from '@prisma/adapter-pg';
import { dbUrl } from './db-url.ts';
import { PrismaClient } from './generated/prisma/client.ts';

export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: dbUrl() }),
  log: process.env.SQL ? ['query'] : [],
});
`);

put('books.ts', `import { pathToFileURL } from 'node:url';
import { db } from './db.ts';

// Starts from the beginning. people is how many are in each course. As many numbers as you give it, that's how many courses there are, with 6 seats each
export async function reset(...people: number[]) {
  await db.signup.deleteMany();
  await db.course.deleteMany();
  const ids: number[] = [];
  for (const [i, n] of people.entries()) {
    const course = await db.course.create({
      data: {
        day: i % 2 ? 'Sunday' : 'Saturday',
        title: ['Piano', 'English', 'Drawing', 'Chess'][i % 4]!,
        seats: 6,
        left: 6 - n,
        signups: { create: Array.from({ length: n }, (_, k) => ({ student: 'Student ' + (i + 1) + '-' + (k + 1) })) },
      },
    });
    ids.push(course.id);
  }
  return ids;
}

// Checks the books: seats left plus people on the list should come to the total
export async function wrong() {
  const courses = await db.course.findMany({ orderBy: { id: 'asc' }, include: { _count: { select: { signups: true } } } });
  return courses
    .filter((c) => c.left + c._count.signups !== c.seats)
    .map((c) => c.day + ' ' + c.title + ': ' + c.seats + ' seats, ' + c._count.signups + ' on the list, but it says ' + c.left + ' left');
}

export const firstOf = (courseId: number) => db.signup.findFirstOrThrow({ where: { courseId }, orderBy: { id: 'asc' } });

if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  const bad = await wrong();
  console.log(bad.length ? bad.join('\\n') : 'The books balance');
  await db.$disconnect();
}
`);

put('seed.ts', `import { reset } from './books.ts';
import { db } from './db.ts';

await reset(4, 6, 2);
console.log('Ready: 3 courses');
await db.$disconnect();
`);

put('move.ts', `import { db } from './db.ts';

// Moves somebody from the course they're in to another one
export async function move(signupId: number, toId: number) {
  const signup = await db.signup.findUniqueOrThrow({ where: { id: signupId } });
  const to = await db.course.findUniqueOrThrow({ where: { id: toId } });
  await db.course.update({ where: { id: signup.courseId }, data: { left: { increment: 1 } } });
  if (to.left === 0) return 'Full';
  await db.course.update({ where: { id: toId }, data: { left: to.left - 1 } });
  await db.signup.update({ where: { id: signupId }, data: { courseId: toId } });
  return 'Moved';
}
`);

put('move.test.ts', `import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { firstOf, reset, wrong } from './books.ts';
import { db } from './db.ts';
import { move } from './move.ts';

after(() => db.$disconnect());

test("there's a seat, so they move", async () => {
  const [piano, english] = await reset(4, 5);
  const signup = await firstOf(piano!);
  assert.equal(await move(signup.id, english!), 'Moved');
  assert.deepEqual(await wrong(), []);
});
`);

console.log('Ready. Go in and look: cd prisma-move');
```

Run `node make-move.mjs`. It makes one new folder, `prisma-move`, and touches nothing else. If it says “Nothing was changed”, do what the line above that says. Then run `cd prisma-move` and these three in order:

```text
npm run deploy      builds the tables from the migrations that are already there
npm run generate    makes code from the schema
npm run seed        puts in 3 courses with 6 seats each
```

You'll need these later:

```text
npm run books       checks the books: do the seats left plus the people on
                    the list come to the total?
npm test            checks the types, then runs the tests. 1 is green now
SQL=1 npm test      also prints the SQL that was sent
```

There are three things in `books.ts` for your tests to use. `reset(4, 6)` starts again with two courses, one with 4 people and one with 6, and gives you back the IDs of both. `firstOf(courseId)` gets the first person on that list. `wrong()` returns the courses whose books don't balance, and it's empty if there aren't any. `npm run books` runs that last one for you.

### Quick checks

1. (Step 2) Something throws inside `$transaction`, and you `catch` it in there and don't throw again. Are the earlier changes undone?
2. (Step 3) The condition's in the `updateMany`, and it comes back with `{ count: 0 }`. The code doesn't look at that number and carries on. What happens?
3. (Step 5) You wrote `people: number` in the angle brackets of `$queryRaw`, and the SQL still says `count(*)`. Does `tsc` warn you, and what do you get?

### Goals

- Tie several statements together with `$transaction`, and know what will undo them and what won't.
- Go for a seat with an `updateMany` that has a condition, and start again on `P2034`.
- Write SQL with `$queryRaw` when it's called for, and get the numbers back in one piece.

### Leave out

How transactions and locks work underneath (the SQL list covers that), how to try again after a lost connection without signing somebody up twice, TypedSQL, and transactions across two databases.

### References

- [Prisma 7: transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions)
- [Prisma 7: writing SQL yourself](https://www.prisma.io/docs/orm/v7/prisma-client/using-raw-sql/raw-queries)
- [Prisma 7: error numbers](https://www.prisma.io/docs/orm/v7/reference/error-reference)
- [Postgres: locks and deadlocks](https://www.postgresql.org/docs/18/explicit-locking.html)
- [Postgres: isolation levels](https://www.postgresql.org/docs/18/transaction-iso.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Read `move.ts` and write a test: after trying to move to a full course, the books should balance | The test is red, and you can say which two statements it stopped between |
| 2 | Put it in a `$transaction`, with `return` first and then with `throw` | The first way is still red, the second is green, and you can say why |
| 3 | Write two more tests: five people going for the last seat, and one person clicking twice. Put the look and the change in one statement | Both go from red to green, and stay green three times in a row |
| 4 | Write another one: two people swapping places. Add the retry, then get the order right | You see `P2034` first. With the retry it's green but takes several seconds. With the order right it's quick |
| 5 | Write the ranking with `$queryRaw`. Write the PR description and answer one comment | All 6 tests are green, and the ranking can be turned into JSON |

### Tutor notes and answer key (for the AI only)

`make-move.mjs` isn't short. Don't type it out again. Have me copy it from the prompt I pasted. The tests empty the courses and lists in `prisma_move`, so before running them, make sure we're connected to the database made today.

**Step 1**

Have me say first how many things change in a move: the old course gets one back, the new one loses one, and the course ID on the list changes.

The test: `reset(4, 6)`, take the first person in Piano, `move` them to English, the answer is “Full”, and `wrong()` is empty. It's red. It says Piano has 6 seats, 4 on the list, but it says 3 left.

If I'm stuck: by the time it gets to `return 'Full'`, which statement has already run? And if we moved that `if` up a line, wouldn't that fix it?

Be sure to cover: moving it does turn this test green, and it's worth doing. But if the connection drops or the program's shut down halfway, it still stops between two statements.

Ask before moving on: Why check the books, and not whether any step gave an error?

Listen for: When it stopped halfway there wasn't a single error. You only see it in how the numbers are supposed to fit together.

**Step 2**

Have me put the whole thing in `db.$transaction(async (tx) => { … })` and change every `db` inside to `tx`, leaving `return 'Full'` for now. Still red.

Stop and ask me why. Then change it to `throw new Stop('Full')`, with `class Stop extends Error {}`, catch it outside and return the message. Anything that isn't a `Stop` still gets thrown.

Try something: in the statement that gives the old course its seat back, change `tx` back to `db`. `tsc` says nothing, and the test goes red. Change it back after you've looked.

Ask before moving on: What if we call a function in another file from in there, and that function uses `db`?

Listen for: Those statements aren't in the bundle. You have to pass `tx` in, and its type is `Prisma.TransactionClient`.

**Step 3**

The test with five people needs to go round several times. The example does twenty. One round often doesn't catch it. Red looks like this: more than one person was moved, or the books don't balance.

The list needs the same care: `tx.signup.updateMany({ where: { id, courseId: the old course }, data: { courseId: the new course } })`. If `count` is 0, somebody's already moved them. Add one more line: if they're already in that course, just say so.

The seat: `where: { id: toId, left: { gt: 0 } }`, `data: { left: { decrement: 1 } }`. If `count` is 0, it's full. The earlier `findUniqueOrThrow` for the new course can go.

Be sure to cover: `left: to.left - 1` works it out from the number we saw a moment ago. `decrement` asks the database to work it out from the number it has now.

Ask before moving on: What if the table had no `left` column, and all we could do was count the list?

Listen for: Lock the course first and then count, or use `Serializable` with a retry. Keeping `left` is less trouble. The price is that the books always have to balance.

**Step 4**

The test: one person moves from Piano to English and another from English to Piano, at the same moment, five rounds. It's red, with `P2034`, `write conflict or a deadlock`.

Have me draw it. The first has changed Piano and is waiting for English. The second has changed English and is waiting for Piano.

Add the retry first: a loop outside, three goes at most, and only for `P2034`. Anything else still gets thrown. It's green now. Look at the time, though: over five seconds. Each time they collide, the database waits a second before it notices.

Then the order: of the two courses, always change the one with the smaller ID first. This test drops to a few hundredths of a second. Keep the retry, because other code may collide with this one day.

Be sure to cover: we can start again because everything in the bundle is the database's work, and it's undone cleanly. If there were an email in there, starting again would send it twice.

Ask before moving on: So which line does the “You've been moved” email go after?

Listen for: After the `$transaction` has finished. If the email fails, the move's still been made, and we can send it again.

**Step 5**

Have me write the SQL myself: the course, how many people, and its place, for one day only. A course with nobody in it still has to be there. If I can't get it all, leave the place out at first.

Don't write `::int` the first time. Try `JSON.stringify`, watch it stop at `Do not know how to serialize a BigInt`, and then fix it.

Then have me pass `x' OR '1'='1` as the `day`. It comes back empty. Ask me what would happen with `$queryRawUnsafe` and a string stuck together: all three courses come out. Just talk about it. It doesn't need to stay in the code.

The PR description goes in the chat, in four sentences: why, what changed, how it was tried, what wasn't touched. It has to say that the courses on the live site whose books are already wrong haven't been fixed, and need looking into separately.

When you've got the description, play Toby and leave only this comment: “Just set the isolation level to `Serializable` and you don't need any of those conditions in the `where`. Half the code. Why not do that?”

What he's right about: it really does stop people grabbing the same seat, and when the rules get complicated it's the thing to use. What he hasn't seen: more people collide, and every one of them has to start again. And it can't stop a mistake in what we meant. Click twice, and the second click becomes a move from English to English. We still have to say what should happen there.

As Toby, nod when you hear “if one condition can say it, start with the condition”.

Ask before moving on: What do we do about the courses that are already wrong?

Listen for: List them first with a query like `wrong()`, and have the front desk say which side is right. Then write one `UPDATE`, run it in a transaction, and look at how many rows it changed before committing. Don't start by recalculating everything from the lists.

To finish: have me write down the name of the database made today. When I don't want it any more, I'll `dropdb` it myself.

### Quick check answers (for the AI only)

1. No. From outside it looks as if it finished happily, so it's committed. (If it was the database that gave the error, Postgres has already given up on the whole bundle, and the next statement fails.)
2. There's one more person on the list, and no seat's been taken off. When you see 0, you have to `throw`.
3. It doesn't warn you. It takes your word for it. You get a `bigint`. Write `::int` in the SQL.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `move.ts`:

```ts
import { db } from './db.ts';
import { Prisma } from './generated/prisma/client.ts';

class Stop extends Error {}

export async function move(signupId: number, toId: number) {
  for (let left = 3; ; left--) {
    try {
      await db.$transaction((tx) => moveIn(tx, signupId, toId));
      return 'Moved';
    } catch (error) {
      if (error instanceof Stop) return error.message;
      // P2034: ran into somebody else. This go has been undone completely, so it can start again
      const clash = error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034';
      if (!clash || left === 1) throw error;
    }
  }
}

async function moveIn(tx: Prisma.TransactionClient, signupId: number, toId: number) {
  const { courseId: fromId } = await tx.signup.findUniqueOrThrow({ where: { id: signupId } });
  if (fromId === toId) throw new Stop('Already in that one');
  const mine = await tx.signup.updateMany({ where: { id: signupId, courseId: fromId }, data: { courseId: toId } });
  if (mine.count === 0) throw new Stop('Already moved');

  const giveBack = () => tx.course.update({ where: { id: fromId }, data: { left: { increment: 1 } } });
  const takeSeat = async () => {
    const seat = await tx.course.updateMany({ where: { id: toId, left: { gt: 0 } }, data: { left: { decrement: 1 } } });
    if (seat.count === 0) throw new Stop('Full');
  };
  // Everybody changes the course with the smaller ID first, so nobody ends up waiting for each other
  if (fromId < toId) {
    await giveBack();
    await takeSeat();
  } else {
    await takeSeat();
    await giveBack();
  }
}
```

`report.ts`:

```ts
import { db } from './db.ts';

export type Row = { title: string; people: number; place: number };

export function busiest(day: string) {
  return db.$queryRaw<Row[]>`
    SELECT c.title,
           count(s.id)::int AS people,
           rank() OVER (ORDER BY count(s.id) DESC)::int AS place
    FROM course c LEFT JOIN signup s ON s.course_id = c.id
    WHERE c.day = ${day}
    GROUP BY c.id
    ORDER BY place, c.title`;
}
```

`move.test.ts` also imports `busiest`, and gets these:

```ts
test("if it's full nobody moves, and neither side's books change", async () => {
  const [piano, english] = await reset(4, 6);
  const signup = await firstOf(piano!);
  assert.equal(await move(signup.id, english!), 'Full');
  assert.deepEqual(await wrong(), []);
});

test('five people go for the last seat at once, and only one gets it', async () => {
  for (let round = 0; round < 20; round++) {
    const [piano, english] = await reset(5, 5);
    const signups = await db.signup.findMany({ where: { courseId: piano! } });
    const answers = await Promise.all(signups.map((s) => move(s.id, english!)));
    assert.deepEqual([answers.filter((a) => a === 'Moved').length, await wrong()], [1, []]);
  }
});

test('the same person clicks twice and only moves once', async () => {
  const [piano, english] = await reset(4, 2);
  const signup = await firstOf(piano!);
  await Promise.all([move(signup.id, english!), move(signup.id, english!)]);
  assert.deepEqual(await wrong(), []);
});

test('two people swap places, and both of them get there', async () => {
  for (let round = 0; round < 5; round++) {
    const [piano, english] = await reset(5, 5);
    const [a, b] = [await firstOf(piano!), await firstOf(english!)];
    assert.deepEqual(await Promise.all([move(a.id, english!), move(b.id, piano!)]), ['Moved', 'Moved']);
  }
  assert.deepEqual(await wrong(), []);
});

test('which Saturday course has the most people', async () => {
  await reset(4, 6, 2);
  const rows = [{ title: 'Piano', people: 4, place: 1 }, { title: 'Drawing', people: 2, place: 2 }];
  assert.equal(JSON.stringify(await busiest('Saturday')), JSON.stringify(rows));
});
```

### Common mistakes (for the AI only)

- Using `try` on a database error inside the bundle and carrying on. Postgres has already given up on this one, and every statement after it fails.
- Retrying without looking at the number, so every error gets three goes. “There's no such person” will still be true after ten.
- Turning `timeout` up to a minute. Look first at whether something in there is waiting for somebody else's API.
- Running one round and saying the last seat is safe.
- Joining the text up with plus signs before giving it to `$queryRaw`. It has to be written straight between the backticks.

### Explain it back

1. An interviewer asks: “Two customers buy the last one at the same moment. How does your code make sure it's only sold once?” What do you say?
2. In your own words: what makes an interactive transaction in Prisma roll back?

For the AI only:

1. Don't look first and change afterwards. Put “there's one left” in the condition of the update, and see how many rows changed. 0 means it's sold out. Taking the stock off and writing the order go in one transaction, and if the condition fails, throw, so both are undone. Test it with a lot of requests at once, and check the books afterwards.
2. It rolls back when the callback throws, or when it runs past the timeout, which is five seconds by default. A plain `return` commits, so if I change my mind halfway I have to throw. And every query inside has to use `tx`, not the client outside.

### Next

Choosing between a document database and a relational one: you can keep things without tables, too.
