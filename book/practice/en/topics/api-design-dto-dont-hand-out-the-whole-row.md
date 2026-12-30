---
name: DTO: don’t hand out the whole row
line: He renamed one column in a table, and the parents’ page said “undefined, Maths”.
need: Have written an Express API in TypeScript, and seen Zod
time: 60 min
out: What comes in, what’s kept and what goes out each have their own shape, and when the table changes the page doesn’t have to
where: signup-api
checked: 2026-12-31
---
## Explanation

Aunty Shirin has introduced half the suburb to the other half. She keeps a notebook, one page to a person.

Nathan came to be put in it and filled in three things: his name, his height, a hundred and eighty centimetres, and that he likes hiking. When he’d gone, she wrote a bit more underneath. Number seven. Looks like a hundred and seventy-four to me. Forty minutes late for our first meeting.

Two days later it was time to introduce Nathan to somebody. Jordan, who’d only just started helping, saved some time by taking a photo of the page and sending that.

### One man, three shapes

Jordan didn’t get a single letter wrong. That’s exactly what the page said. The mistake was taking a notebook for a letter of introduction.

In this business the same Nathan comes in three shapes:

- **What comes in**: the few things he can fill in himself.
- **What’s kept**: the whole page in the notebook, with the number, the guess and the remarks.
- **What goes out**: the few things the other person ought to see.

An API’s the same. A row in the database is the notebook, a POST takes in the form, and a GET sends the letter. The two shapes written just for handing things over are called DTOs, short for Data Transfer Object.

In the beginning the point was to save trips, by putting everything somebody needed in one parcel. When people say it now, they mostly mean this: write down separately what goes in and out of the door, and don’t use the row from the table as it stands.

### Copy it out

There’s nothing grand about writing one. It’s a function that copies out the things you’re willing to say:

```js
const row = { id: 7, name: 'Nathan', height_said: 180, height_seen: 174, hobby: 'hiking', note: 'forty minutes late for our first meeting' };

function toCard(row) {
  return { name: row.name, height: row.height_said, hobby: row.hobby };
}

console.log(Object.keys(row).length + ' fields');
console.log(JSON.stringify(toCard(row)));
```

```text
6 fields
{"name":"Nathan","height":180,"hobby":"hiking"}
```

Those few lines have done two things for you on the side.

If Aunty Shirin adds “smokes?” to her notebook tomorrow, the letter doesn’t grow a line by itself. If other people are to know, somebody has to come here and add it.

And if she gets tired of the name `height_said` one day and changes it in the notebook, only what’s on the right of the colon has to change here. The `height` on the left is for the people outside, and they don’t have to change a thing.

### You wrote the type. Out it went anyway

This is where people using TypeScript often relax too soon. The shape’s written, it’s been put on, and there isn’t a red line in the editor. Carry on with the same `row`:

```ts
type Card = { name: string; hobby: string };
const card: Card = row;
console.log(Object.keys(card).join(' '));
```

It prints:

```text
id name height_said height_seen hobby note
```

All six are there. TypeScript only asks whether what should be there is there. It isn’t bothered about extras, and by the time the program runs the types have been rubbed out anyway. `: Card` is something you wrote on the envelope. What’s inside is still that photo.

For there really to be fewer, somebody has to do the copying. Then say that what the function hands over is a `Card`, and the types can help. Copy one too few, or put one too many inside the curly brackets, and there’s a red line.

### Don’t swallow whatever comes in, either

There are only three lines on the form. If somebody adds one of their own at the bottom, “Shirin says: easily a hundred and eighty”, and Jordan copies that into the notebook too, then Aunty Shirin needn’t have bothered looking.

What you often see in code is `{ ...req.body }`. Whatever arrives gets kept. If there’s an `is_admin` column in the table, all somebody has to do is send one more field, `"is_admin": true`, and they’re an administrator. It has a name, mass assignment, and the people who write security checklists have given it a page of its own. The first cure on it is to write a separate shape for what comes in.

### Zod, and the types from an ORM

The three shapes use different tools.

| Shape | Who writes it | Why |
|---|---|---|
| What comes in | Zod, with `z.infer` for the type | It’s from outside, so it really has to be checked while the program’s running |
| What’s kept | The type an ORM gives you from the table, or your own | It says what’s in the table |
| What goes out | A type, and a function that copies | It’s your own. As long as it’s copied right, that’s enough |

`z.object` usually drops the fields it doesn’t know, so you can use Zod to copy what goes out as well.

The one that’s easy to mix up is the middle one. Drizzle and Prisma give you a ready-made type from the table. It’s handy, and so handy that you use it for the shape of the API too. Then the table’s the API, and changing one is changing the other.

You’ll meet the word in other places. Projects in C# and Java often have a whole folder of things like `UserDto`. In the NestJS examples the file’s even called `create-cat.dto.ts`. In a TypeScript project it may be `CreateUserInput` and `UserResponse`. They’re different names for the same job.

### When you needn’t bother

Copying every field from here to there really is tedious. In these cases, don’t:

- A script you wrote for yourself.
- One function handing something to another inside the same program.
- The table’s only the names and numbers of some cities, nothing in it minds being seen, and the page that uses it is yours as well, so you can change both together.

Write it when the table gets its first field you’d rather nobody saw, or when the first person starts using it whose code you can’t change. That’s soon enough. It’s only a function.

Jordan learnt to write letters of introduction in the end. With Nathan’s, there was a long pause over the notebook, and then a question. “Which height do I put?”

“The one he gave,” said Aunty Shirin. “She’ll have her own eyes with her.”

## Topic · DTO: don't hand out the whole row

### Before we start

1. In the APIs you've written, does the row from the database go straight into `res.json`, or do you pick things out first?
2. Are you on a Mac or Windows?

### Starting code

Course sign-up has two endpoints, one for looking at a sign-up and one for sending one in. A colleague called Owen wrote them. Parents open the link they've been sent and see what they signed up for. The school, the parents and the sign-ups are made up. Today's ticket:

```text
SIGN-41  student_name in the table has to become name, to match the accounts
Owen: I changed it yesterday. The types had nothing to say. One test went red, so I changed
      the name in the test as well, it was all green, and I put it up.
      This morning the parents' page said "undefined, Maths". I've put the old one back.
      Could somebody else have a look?
Holly: The page, and the two bookshops that take sign-ups for us, all use the name it has now.
      Nobody has time to change them this week.
      Also, a parent has sent us a screenshot and would like to know who "haggles" is about.
```

Done when: the table says `name`. Not a letter of the page has changed, and it still shows the name. Sign-ups sent in the old way are still accepted.

This group shares the folder `signup-api` with the Node.js and Express group. Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again. On Windows, use Git Bash.

If there's already a `signup-api`, go into it and run these two lines. If you've installed them before, typing it once more does no harm:

```bash
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

If not, go to wherever you keep your practice folders, not inside another project, and run this:

```bash
mkdir signup-api &&
cd signup-api &&
npm init -y &&
npm pkg set type=module &&
npm install express zod &&
npm install --save-dev typescript @types/node@24 @types/express
```

If the terminal says `File exists`, there's already a `signup-api` here. None of the commands after that ran, and the files in it weren't touched. Look inside with `ls signup-api`. If it's the one from last time, go into it and carry on. If it isn't, choose a new name, change both places in that block that say `signup-api`, and change it in the script below as well.

In `signup-api`, make a new file called `make-dto.mjs` and save this in it exactly as it is:

```js
// Makes the files for this topic, all of them in a folder called dto. The parents and the sign-ups are made up
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

function stop(why) {
  console.error(why + '\nNothing was touched.');
  process.exit(1);
}

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) stop('Node.js 22.18 or newer is needed. This is ' + process.version);
if (!existsSync('package.json') || JSON.parse(readFileSync('package.json', 'utf8')).name !== 'signup-api') stop('Please run this in signup-api');
if (existsSync('dto')) stop('There is already a dto folder here');
mkdirSync('dto');
const put = (name, text) => writeFileSync('dto/' + name, text);

put('package.json', `{
  "name": "dto",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "tsc && node server.ts",
    "ask": "node ask.ts",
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

put('store.ts', `import { DatabaseSync } from 'node:sqlite';
import * as z from 'zod';

// What a sign-up looks like. Everything uses this one
export const Signup = z.object({
  student_name: z.string().trim().min(1).max(20),
  phone: z.string().trim().min(6).max(20),
  course: z.string().trim().min(1).max(20),
  people: z.int().min(1).max(4),
  paid: z.int().min(0).max(1).default(0),
  staff_note: z.string().default(''),
});
export type Signup = z.infer<typeof Signup>;
export type SignupRow = Signup & { id: number; created_at: string };

export function openStore() {
  // A small database in memory. It is gone when you stop, and new every time you start
  const db = new DatabaseSync(':memory:');
  db.exec(\`
    CREATE TABLE signups (
      id integer PRIMARY KEY,
      student_name text NOT NULL,
      phone text NOT NULL,
      course text NOT NULL,
      people integer NOT NULL,
      paid integer NOT NULL DEFAULT 0,
      staff_note text NOT NULL DEFAULT '',
      created_at text NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    INSERT INTO signups (student_name, phone, course, people, staff_note)
    VALUES ('Lin', '0400 000 001', 'Maths', 2, 'Mum haggles, start with the full price');
  \`);
  const insert = db.prepare(\`
    INSERT INTO signups (student_name, phone, course, people, paid, staff_note)
    VALUES (?, ?, ?, ?, ?, ?) RETURNING *
  \`);
  const byId = db.prepare('SELECT * FROM signups WHERE id = ?');

  function add(s: Signup) {
    return insert.get(s.student_name, s.phone, s.course, s.people, s.paid, s.staff_note) as SignupRow;
  }
  function find(id: number) {
    return byId.get(id) as SignupRow | undefined;
  }
  return { add, find };
}
`);

put('app.ts', `import { readFileSync } from 'node:fs';
import express from 'express';
import { openStore, Signup } from './store.ts';

const page = readFileSync(new URL('./page.html', import.meta.url), 'utf8');

export function createApp(store = openStore()) {
  const app = express();
  app.use(express.json());

  app.get('/', (req, res) => {
    res.type('html').send(page);
  });

  app.get('/signups/:id', (req, res) => {
    const row = store.find(Number(req.params.id));
    if (!row) {
      res.status(404).json({ error: 'No such sign-up' });
      return;
    }
    res.json(row);
  });

  app.post('/signups', (req, res) => {
    const result = Signup.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: 'Something is not filled in correctly' });
      return;
    }
    const row = store.add(result.data);
    res.status(201).json(row);
  });

  return app;
}
`);

put('server.ts', `import { createApp } from './app.ts';

const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Running: http://127.0.0.1:' + port);
});
`);

put('page.html', `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>My sign-up</title>
<p id="mine">...</p>
<script type="module">
  const res = await fetch('/signups/1');
  const s = await res.json();
  document.querySelector('#mine').textContent =
    s.student_name + ', ' + s.course + ', ' + s.people + ' places, ' + (s.paid ? 'paid' : 'not paid yet');
</script>
</html>
`);

put('ask.ts', `// Asks the two endpoints without opening the page
import { createApp } from './app.ts';

const server = createApp().listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('It did not start');
const url = 'http://127.0.0.1:' + address.port + '/signups';

console.log('Sign-up number 1:');
console.log(await (await fetch(url + '/1')).json());

const body = JSON.stringify({ student_name: 'Yara', phone: '0400 000 002', course: 'English', people: 1, paid: 1, staff_note: 'related to the principal, no fee' });
const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
console.log('Somebody sent in one they wrote themselves. The answer is ' + res.status + ':');
console.log(await res.json());
server.close();
`);

put('app.test.ts', `import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { createApp } from './app.ts';
import { openStore } from './store.ts';

async function open(t: TestContext) {
  const store = openStore();
  const server = createApp(store).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const url = 'http://127.0.0.1:' + address.port + '/signups';
  const send = (body: unknown) => fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return { store, url, send };
}

const good = { student_name: 'Yara', phone: '0400 000 002', course: 'English', people: 1 };

test('people can see their own sign-up', async (t) => {
  const { url } = await open(t);
  const res = await fetch(url + '/1');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).course, 'Maths');
});

test('signing up works and gives a number', async (t) => {
  const { send } = await open(t);
  const res = await send(good);
  assert.equal(res.status, 201);
  assert.equal((await res.json()).id, 2);
});
`);

console.log('Done. Go in and have a look: cd dto');
```

Run `node make-dto.mjs`. It only makes a new folder called `dto`, and touches nothing else. If it says "Nothing was touched", do what the line before that says. Then type `cd dto`. All the commands below are run in there:

```text
npm test       checks the types, then runs the tests. At the moment 2 are green
npm run ask    asks the two endpoints for you and prints what comes back
npm start      starts it. Open the address it prints in a browser, and that's the page parents see
```

Never mind the line that says `ExperimentalWarning: SQLite…`. SQLite is a small database that comes with Node.js, which saves installing another one for practice. The data's only in memory, and it's gone when you stop.

If `npm start` says `EADDRINUSE`, there's already another program on that port. Don't close it. Use another: `PORT=3005 npm start`.

### Quick checks

1. (Step 2) You write `const out: SignupOut = row` and `tsc` doesn't complain. Does what goes out have fewer fields?
2. (Step 3) Somebody signing up adds `"paid": 1` to the request. How do you make sure it doesn't count?
3. (Step 4) A column in the table gets a new name. Why is it best to leave the name that goes out alone?

### Goals

- Write one shape each for what comes in, what's kept and what goes out.
- Rename a column by changing one line of the copying, so that nobody using the API knows.
- Say what a DTO, Zod and the types from an ORM each look after, and when not to bother.

### Leave out

Who may see which sign-up (here anybody can look at any number. On a real site, people have to sign in and you check that it's theirs), renaming a column in a real database step by step, OpenAPI, and DTOs written as classes.

### References

<https://martinfowler.com/eaaCatalog/dataTransferObject.html>
<https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html>
<https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/>
<https://www.typescriptlang.org/docs/handbook/type-compatibility.html>
<https://zod.dev/api#objects>
<https://docs.nestjs.com/controllers#request-payloads>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Run `npm run ask` and look at the page in a browser. Then rename the column the way Owen did, watch it break, and put it back | I can name three things that are wrong: what's sent that shouldn't be, what's taken in that shouldn't be, and why renaming a column breaks the page |
| 2 | First write a test that only the five fields the page needs go out. Then write `dto.ts` and use it in both endpoints | The test's red and then green. The note and the phone number aren't in `npm run ask` |
| 3 | Write another test: a "paid" and a note that people add themselves don't count. Give what comes in a Zod shape of its own | It still answers 201, `paid` is 0 and the note's empty. 4 tests are green |
| 4 | Change `student_name` in the table to `name` | Not a letter of the tests or the page has changed, and all 4 are green. I can say how many places I changed, and which line `tsc` pointed to |
| 5 | Write the PR description and answer Owen's comment | Four clear sentences, and I've agreed with the half he's right about |

### Tutor notes and answer key (for the AI only)

`make-dto.mjs` isn't short. Don't type it out again. Have me copy it straight from what I pasted to you.

**Step 1**

Don't change anything yet, only look. `npm run ask` prints two parts: sign-up number 1, and somebody sending in one they've written themselves.

What I should see: the first part has 8 fields. The page only uses the name, the course, how many people, and whether it's paid. `phone`, `staff_note` and `created_at` have gone out with them, and "haggles" is in there. In the second, the request had `paid: 1` and "no fee" in it. It answered 201 and kept them just as they were.

The way Owen did it: change every `student_name` in `store.ts` to `name`. `npx tsc` doesn't say a word. `npm test` has one red, `400 !== 201`. Change `student_name` in `good` in the test to `name` as well, and it's all green. `npm start` and open the page, and it says "undefined, Maths, 2 places, not paid yet".

Then put both files back. If I'm not using Git, use the editor's undo, or delete the `dto` folder and make it again. Before deleting, make sure it's the `dto` inside `signup-api`.

One `Signup` was doing three jobs at once: what to take in, what to keep and what to send. Change the table and all three change together. So the types had nothing to say, and they really do still agree with each other. What they don't agree with any more is what we told the people outside.

If I'm stuck: which names after `s.` does the page use? Which files use `Signup`? The test that went red, who was it speaking for?

Ask before moving on: The test went red, and Owen changed the test. When may you change a test, and when not?

Listen for: Change it when what we agreed has really changed. This time what we'd told people outside hadn't changed, and the red one was saying exactly that: sign-ups sent in the old way aren't accepted any more.

**Step 2**

See what the page needs first, and then write what goes out. Don't start from the table and take things away. Five fields: `id`, `student_name`, `course`, `people`, `paid`.

Write the test first, with `assert.deepEqual` on the whole answer, for both endpoints, and run it once to see it red. "There's no `staff_note`" isn't enough. With one more column tomorrow, it's leaking again.

Then have me try the laziest way first. Write `SignupOut`, and in `app.ts` write `const out: SignupOut = row; res.json(out);`. `npx tsc` has no objection, and in `npm run ask` the note's still there.

TypeScript only checks that what should be there is there, and doesn't mind extras. And when the program runs, the types have gone. To have fewer fields I have to copy out a new one.

If I'm stuck: `export function toSignupOut(row: SignupRow): SignupOut { return { … }; }`. If I add `staff_note: row.staff_note` inside the curly brackets, `tsc` says `Object literal may only specify known properties`. Have me try that once and take it out again. The POST needs it too.

`paid` is 0 and 1, and it looks ugly. Don't change it to `true` and `false` in this ticket. That would also be changing what we agreed.

Ask before moving on: Why not write "the whole row, without `staff_note` and `phone`"?

Listen for: Then every new column in the table goes out unless somebody remembers to come here and take it off. If I write what may go out, a new one stays at home.

**Step 3**

First have me say which ones the person signing up can fill in. There are four: `student_name`, `phone`, `course`, `people`. `paid` and `staff_note` are the school's business.

The test: send `{ ...good, paid: 1, staff_note: 'no fee' }`, expect 201, and look at what was kept with `store.find(2)`. `paid` is 0 and the note's empty. The note doesn't go out any more, so I have to look in the table.

If I'm stuck: write `SignupIn` in `dto.ts`, then `z.infer`. Take the old `Signup` out of `store.ts`, write all 8 fields of `SignupRow` by hand, and `add` takes a `SignupIn`. Take the `paid` and `staff_note` columns out of the `INSERT`, and two of the question marks. The table has defaults of its own.

There are two things to do with extra fields, and I should choose. `z.object` drops them quietly, and whoever sent them doesn't know. `z.strictObject` answers 400, so they know at once it's wrong. But somebody who's always sent a few extra, and got away with it, can't sign up today. This ticket says that sign-ups sent in the old way are still accepted, so use `z.object`. For a new endpoint, the strict one's better.

Ask before moving on: `SignupIn` uses Zod, and `SignupOut` is only a type. Why?

Listen for: What comes in was written by somebody else. We only find out what it is while running, so it really has to be checked. What goes out I've copied from the table myself, and if I get it wrong, `tsc` and the tests see it. Writing what goes out with Zod is fine as well, and handy if the documentation's going to be made from it one day.

**Step 4**

Guess first. How many places have to change this time?

Have me change only the SQL to begin with: once where the table's made, once in each of the two `INSERT`s, and leave the types. `npx tsc` says nothing. `npm test` has one red, with the `student_name` line missing. `row.student_name` has become `undefined`, and in the `JSON` it isn't there at all.

`as SignupRow` is something you told TypeScript. It never went to look at the table. With an ORM, that type comes from its own description of the table, and if the description doesn't match the real one, it'll mislead you just the same.

Then change it in `SignupRow` too, and `tsc` points to a line at once: `Property 'student_name' does not exist on type 'SignupRow'`, inside `toSignupOut`. Change it to `student_name: row.name`, and it's all green.

`s.student_name` in `add` stays. That's the name of what comes in.

Count them: 5 places in all. Three in the SQL, one in `SignupRow`, one in the copying. The tests and `page.html` haven't been touched.

Ask before moving on: Next month Holly has time, and wants the page to use `name` as well. How do we do that without a break?

Listen for: Send both names for a while. When the page has changed over and I'm sure nobody uses the old one, take `student_name` away.

**Step 5**

The PR description goes in the chat, in four sentences: why, what changed, how I tried it, what I left alone. The note has already been sent to parents. Tell Holly about that separately. "Fixed that too" isn't enough.

When you've got the description, play Owen and leave only this comment: "One `student_name`, and now it's written out in three places. To add a field you'll have to change it everywhere. Isn't that a pain? One was so much less trouble."

He's half right. If you add a field that parents fill in, that's kept, and that's shown to them, the table and all three shapes have to change. That's the price. If it's only for us, only the table and `SignupRow` change, and outside nothing does. Whether to take it in and whether to send it, somebody has to nod each time. That nod is what we were saving before.

Have me say as well when Owen's right: when there's nothing in the table that minds being seen, and everybody who uses it can change their own code, there's no need to split it.

As Owen, agree when you hear who has to nod, and what it costs. If all I say is "it's cleaner", ask again whether it isn't a pain.

Ask before moving on: Holly says the page at the front desk needs the note, so let's add `?staff=1` and send it then. Is that all right?

Listen for: No. Anybody can add those few letters to an address. Make another endpoint for the front desk, where people have to sign in, with a shape of its own. Each gets their own.

### Quick check answers (for the AI only)

1. No, not one fewer. TypeScript doesn't mind extras, and types aren't there when it runs. I really have to copy out a new one.
2. Write a separate Zod shape for what comes in, without `paid`, and when saving, use only the fields that have been checked.
3. Other people have built their pages on it. The table's our own business, but the name's something we agreed with others. One line of copying in between is all it takes.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `dto.ts`:

```ts
import * as z from 'zod';
import type { SignupRow } from './store.ts';

// What comes in: the four fields people can fill in when they sign up
export const SignupIn = z.object({
  student_name: z.string().trim().min(1).max(20),
  phone: z.string().trim().min(6).max(20),
  course: z.string().trim().min(1).max(20),
  people: z.int().min(1).max(4),
});
export type SignupIn = z.infer<typeof SignupIn>;

// What goes out: the five fields the page needs
export type SignupOut = { id: number; student_name: string; course: string; people: number; paid: number };

export function toSignupOut(row: SignupRow): SignupOut {
  return { id: row.id, student_name: row.name, course: row.course, people: row.people, paid: row.paid };
}
```

The beginning of `store.ts` becomes this. `import * as z` and the old `Signup` both go:

```ts
import type { SignupIn } from './dto.ts';

// What's kept: whatever is in a row of the table is here
export type SignupRow = {
  id: number;
  name: string;
  phone: string;
  course: string;
  people: number;
  paid: number;
  staff_note: string;
  created_at: string;
};
```

Where the table's made, and in the `INSERT` with `Lin` in it, `student_name` becomes `name`. `insert` and `add`:

```ts
  const insert = db.prepare(`
    INSERT INTO signups (name, phone, course, people)
    VALUES (?, ?, ?, ?) RETURNING *
  `);

  function add(s: SignupIn) {
    return insert.get(s.student_name, s.phone, s.course, s.people) as SignupRow;
  }
```

`app.ts`: import `SignupIn` and `toSignupOut`, change `Signup.safeParse` to `SignupIn.safeParse`, keep `openStore`, and put `toSignupOut(row)` round both `row`s before they go out.

Add to `app.test.ts`:

```ts
test('only the five fields we agreed go out', async (t) => {
  const { url, send } = await open(t);
  assert.deepEqual(await (await fetch(url + '/1')).json(), { id: 1, student_name: 'Lin', course: 'Maths', people: 2, paid: 0 });
  assert.deepEqual(await (await send(good)).json(), { id: 2, student_name: 'Yara', course: 'English', people: 1, paid: 0 });
});

test('a paid and a note that people add themselves do not count', async (t) => {
  const { store, send } = await open(t);
  const res = await send({ ...good, paid: 1, staff_note: 'no fee' });
  assert.equal(res.status, 201);
  const row = store.find(2);
  assert.equal(row?.paid, 0);
  assert.equal(row?.staff_note, '');
});
```

### Common mistakes (for the AI only)

- Labelling it `as SignupOut` or `Omit<SignupRow, 'staff_note'>` and leaving it at that. That's a label on the type. The whole row still goes out.
- Writing `{ ...row, staff_note: undefined }`. You can't see it today, and tomorrow's new column goes out.
- Changing the name that goes out to `name` or `studentName` while you're at it, and breaking the page.
- Only checking `res.status` in the tests, and never looking at what was sent.
- Giving every function in the program its own DTO and copying back and forth. They only belong at the door.

### Explain it back

1. A colleague says, "We've got TypeScript, and all the return types are written. We won't send anything extra." What do you say?
2. Why not just return the database row from your API?

For the AI only: Types only check that what should be there is there. They don't complain about extras, and they aren't there when it runs. Have them open Network in the developer tools and look at what's really sent, then add a test that compares the whole answer. For the second: the row belongs to us, but the response is a promise to whoever uses the API. If they're the same thing, renaming a column breaks the page, and a private note goes out with it. So I map the row to a small response type.

### Next

Describe an API with OpenAPI: the shape's settled, and now it gets written down so that both sides can read it.
