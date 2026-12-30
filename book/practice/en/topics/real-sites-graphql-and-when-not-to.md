---
name: GraphQL: everything in one go, and when not to
line: The whole page is empty. The developer tools say 200.
need: Have written an Express endpoint and a test or two, can use fetch, and can make a Git branch and commit
time: 60 min
out: The same page written two ways, seven new tests, and a choice you can give reasons for
where: repair-shop
checked: 2026-12-31
---
## Explanation

You’re up a ladder, painting the front room. Your brother’s come over to help. He offers to go to the hardware shop.

“Screws,” you say.

He comes back with screws. “Oh, and filler.” Off he goes again. “And tape. Sorry.”

On the fourth trip he doesn’t come in. He stands on the doorstep with the car keys in his hand.

“Could you tell me all of it at once?”

### Painting day

By the third room you don’t have to say anything. You shout “painting day”, and he knows it’s screws, filler and tape. One trip.

Web pages often go shopping your way, one thing at a time. A page needs three things, so it goes to three addresses, one after another. The easiest cure is to give that page an address of its own. Call it “painting day”. It hands over everything the page needs.

The trouble starts when word gets around. Next there’s “fence day”, and your sister rings up about “bathroom day”. Before long there’s a list on the fridge door, and every time somebody needs one more thing, somebody has to go and change it.

### Write him a note

So make a different rule. Whoever wants something writes a note. A box of screws, two tubs of filler, no bag. He buys what’s on the note, and nothing that isn’t.

That’s GraphQL. First the shop puts up a list of everything it has and what you can ask about each thing. It’s called a **schema**. The page writes its note from that list, puts down only the parts it wants, and sends the lot in one go.

The page on a phone wants three things and the one on a computer wants ten. Each writes its own note, and nobody has to come and ask you for a new address. When there are plenty of people asking, and they all want something different, that’s worth a lot.

### He goes by the note

There’s one note. You can’t tell from the note how many times he had to go.

```js
let trips = 0;
const buy = (things) => {
  trips += 1;
  return things.map((thing) => 'some ' + thing);
};
const list = ['screws', 'filler', 'tape', 'paint'];

for (const thing of list) buy([thing]);
console.log('one trip for each line:', trips);

trips = 0;
buy(list);
console.log('read it all, then go:', trips);
```

It prints:

```text
one trip for each line: 4
read it all, then go: 1
```

From where you’re standing it’s one request. At the other end the database may have been run ragged. Somebody has to teach him to read to the bottom of the note before he starts the car.

### You can write anything on a note

One day the note says, “And whatever next door needs. And whatever their next door needs. And theirs.”

It’s one line, and he’ll be back in March.

If anybody can write a note, somebody has to read it before he sets off. If it goes on too long, don’t take it. Think about what’s on the list as well. If the customers’ phone numbers are up there, anybody can ask for them.

### “All done”

The last one’s the easiest to miss. He comes in and says, “All done.” There are screws in the bag, and tape, and no filler. Under the tape there’s a bit of paper. “No filler left.”

If “all done” is all you hear, you’ll be up the ladder with the knife in your hand before you find out.

GraphQL often answers like that too. The status says 200. What it found is in `data`, and what it couldn’t find is in `errors`. Look in the bag, and read the bit of paper.

Years later you’ve a place of your own, with one small room to paint. Screws, filler and tape.

You get as far as finding a pen. Then you put it down, and get your shoes.

## Topic · GraphQL: everything in one go, and when not to

### Before we start

1. Think of a web page you've made. About how many requests does it send when it opens?
2. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?
3. Are you on a Mac or Windows?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up, and so are the phone numbers. Gus has a phone propped up on the bench with one page open, to see what there is to mend today. Last week Hana moved that page to GraphQL. Today's ticket:

```text
FIX-30  Gus's page is empty

Gus: Opened it Monday morning and there's nothing there. Never mind the
rest, the lamp has to go out today.

Ruby (front counter): On Monday I deleted Mrs Papas's details. She said
we needn't keep them. Has that got anything to do with it?

Hana: I had a look. The request says 200. There's no error.

Done means:
- with one customer's details gone, the other jobs still show
- when there are more jobs, opening this page doesn't look in the
  database more times
- we can say whether this page, and others later on, should use GraphQL
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-30.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-30';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\nNothing was touched');
  process.exit(1);
};

if (!existsSync(root)) {
  mkdirSync(root);
  git(['init', '-q', '-b', branch]);
  git(['config', 'user.name', 'Me']);
  git(['config', 'user.email', 'practice@example.com']);
  git(['config', 'commit.gpgsign', 'false']);
  git(['config', 'core.autocrlf', 'false']);
} else {
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# repair-shop')) stop('The repair-shop here is not the project for this group');
  if (git(['branch', '--list', branch])) stop('There is already a branch called ' + branch + '. To carry on with it: git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('repair-shop has changes that are not committed. Commit them, or undo them with git restore:\n' + left);
  git(['switch', '-q', '--orphan', branch]);
}

const names = [];
const put = (name, text) => {
  mkdirSync(dirname(at(name)), { recursive: true });
  writeFileSync(at(name), text);
  names.push(name);
};
const change = (name, from, to) => put(name, readFileSync(at(name), 'utf8').replace(from, () => to));
const commit = (who, date, ...message) => {
  const time = date + 'T17:40:00+10:00';
  const email = { Hana: 'hana' }[who] ?? 'practice';
  git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
.env
public/uploads/
data/photos/
data/*.log
data/events.json
data/errors.json
data/sms-company.json
`);
put('README.md', `# repair-shop

The website of Back by Lunch Repairs. People drop something off, Gus mends it, and they pick it up when it's done.

Needs Node.js 22.18 or newer. npm install, then npm start, then open the address it prints in the terminal.

Tests: npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.ts",
    "test": "node --test \\"src/*.test.ts\\""
  },
  "dependencies": {
    "express": "^5.3.0"
  }
}
`);

change('package.json', '"express": "^5.3.0"', '"express": "^5.3.0",\n    "graphql": "^17.2.0"');
put('data/shop.json', JSON.stringify({
  customers: [
    { id: 1, name: 'Tom', phone: '0400 000 011' },
    { id: 2, name: 'Mr Okafor', phone: '0400 000 012' },
    { id: 3, name: 'Mrs Papas', phone: '0400 000 013' },
  ],
  repairs: [
    { id: 1, customerId: 1, thing: 'radio' },
    { id: 2, customerId: 2, thing: 'lamp' },
    { id: 3, customerId: 3, thing: 'kettle' },
    { id: 4, customerId: 1, thing: 'alarm clock' },
    { id: 5, customerId: 2, thing: 'fan' },
    { id: 6, customerId: 1, thing: 'umbrella' },
  ],
  updates: [
    { repairId: 1, text: 'We have it' }, { repairId: 1, text: 'All mended' }, { repairId: 2, text: 'Waiting for a lamp holder' },
    { repairId: 3, text: 'We have it' }, { repairId: 4, text: 'New battery in' }, { repairId: 5, text: 'We have it' }, { repairId: 6, text: 'One broken rib' },
  ],
}, null, 2) + '\n');
put('src/store.ts', `import { readFile } from 'node:fs/promises';

export type Customer = { id: number; name: string; phone: string };
export type Repair = { id: number; customerId: number; thing: string };
export type Update = { repairId: number; text: string };

// Plays a database: every function looks once, and count says how many looks there were. Give it some ids and it gives back one thing for each, in the same order
export function openStore(file: string) {
  const store = {
    count: 0,
    async read() {
      store.count += 1;
      return JSON.parse(await readFile(file, 'utf8')) as { customers: Customer[]; repairs: Repair[]; updates: Update[] };
    },
    repairs: async () => (await store.read()).repairs,
    async customers(ids: number[]) {
      const { customers } = await store.read();
      return ids.map((id) => customers.find((c) => c.id === id));
    },
    async repairsOf(customerIds: number[]) {
      const { repairs } = await store.read();
      return customerIds.map((id) => repairs.filter((r) => r.customerId === id));
    },
    async lastUpdates(repairIds: number[]) {
      const { updates } = await store.read();
      return repairIds.map((id) => updates.findLast((u) => u.repairId === id)?.text ?? null);
    },
  };
  return store;
}
export type Store = ReturnType<typeof openStore>;
`);
put('src/server.ts', `import { createApp } from './app.ts';

const url = 'http://127.0.0.1:4000';
createApp('.').listen(4000, '127.0.0.1', () => console.log('Running: ' + url));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder has to have data in it
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/shop.json'));

  // Every answer says how many times this request looked in the database
  app.use((req, res, next) => {
    store.count = 0;
    const json = res.json.bind(res);
    res.json = (body) => {
      res.set('X-Reads', String(store.count));
      return json(body);
    };
    next();
  });
  app.use(express.static(join(folder, 'public')));
  app.use(express.json());

  app.get('/api/repairs', async (req, res) => {
    res.json(await store.repairs());
  });
  app.get('/api/customers/:id', async (req, res) => {
    const [customer] = await store.customers([Number(req.params.id)]);
    if (!customer) return res.status(404).json({ error: 'There is no such customer' });
    res.json(customer);
  });
  app.get('/api/repairs/:id/last-update', async (req, res) => {
    const [text] = await store.lastUpdates([Number(req.params.id)]);
    res.json({ text });
  });

  return app;
}
`);
put('src/app.test.ts', `import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createApp } from './app.ts';

// n jobs, taking turns between three customers
async function open(t: { after(fn: () => void): void }, n = 3, customers = [1, 2, 3]) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  mkdirSync(join(folder, 'data'));
  const ids = Array.from({ length: n }, (_, i) => i + 1);
  writeFileSync(join(folder, 'data/shop.json'), JSON.stringify({
    customers: customers.map((id) => ({ id, name: 'Customer ' + id, phone: '0400 000 01' + id })),
    repairs: ids.map((id) => ({ id, customerId: ((id - 1) % 3) + 1, thing: 'Thing ' + id })),
    updates: ids.map((id) => ({ repairId: id, text: 'We have it' })),
  }));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  return {
    get: (path: string) => fetch(url + path),
    ask: (query: string) => fetch(url + '/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) }),
  };
}

test('lists the jobs', async (t) => {
  const shop = await open(t);
  assert.equal((await (await shop.get('/api/repairs')).json()).length, 3);
});
`);
put('public/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Gus's bench</title>
</head>
<body>
  <h1>On the bench</h1>
  <p id="says" role="status"></p>
  <ul id="list"></ul>
  <script type="module">
    const get = async (path) => (await fetch(path)).json();
    const repairs = await get('/api/repairs');
    const lines = await Promise.all(repairs.map(async (r) => {
      const customer = await get('/api/customers/' + r.customerId);
      const last = await get('/api/repairs/' + r.id + '/last-update');
      return r.thing + ', ' + customer.name + ', ' + last.text;
    }));
    document.querySelector('#list').replaceChildren(...lines.map((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      return li;
    }));
  </script>
</body>
</html>
`);
commit('Hana', '2026-10-13', 'The page on the phone at the bench');

put('src/graphql.ts', `import { buildSchema, graphql } from 'graphql';
import type { Repair, Store } from './store.ts';

const schema = buildSchema(\`
  type Query {
    repairs: [Repair!]!
  }
  type Repair {
    id: Int!
    thing: String!
    lastUpdate: String
    customer: Customer!
  }
  type Customer {
    id: Int!
    name: String!
    phone: String!
    repairs: [Repair!]!
  }
\`);

export function answer(store: Store, query: string) {
  const repair = (r: Repair) => ({
    ...r,
    lastUpdate: async () => (await store.lastUpdates([r.id]))[0],
    customer: () => customer(r.customerId),
  });
  const customer = async (id: number) => {
    const [found] = await store.customers([id]);
    return found && { ...found, repairs: async () => (await store.repairsOf([id]))[0].map(repair) };
  };
  return graphql({ schema, source: query, rootValue: { repairs: async () => (await store.repairs()).map(repair) } });
}
`);
change('src/app.ts', "import { openStore }", "import { answer } from './graphql.ts';\nimport { openStore }");
change('src/app.ts', '  return app;', `  // The page writes down what it wants and gets it in one go
  app.post('/graphql', async (req, res) => {
    res.json(await answer(store, String(req.body.query)));
  });

  return app;`);
const page = readFileSync(at('public/index.html'), 'utf8');
const from = page.indexOf('    const get =');
const to = page.indexOf('    document.querySelector');
put('public/index.html', page.slice(0, from) + `    const query = '{ repairs { thing lastUpdate customer { name } } }';
    const res = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    const { data } = await res.json();
    const lines = data.repairs.map((r) => r.thing + ', ' + r.customer.name + ', ' + r.lastUpdate);
` + page.slice(to));
change('src/app.test.ts', /$/, `
test('jobs, customers and the last message in one go', async (t) => {
  const shop = await open(t);
  const { data } = await (await shop.ask('{ repairs { thing lastUpdate customer { name } } }')).json();
  assert.deepEqual(data.repairs[0], { thing: 'Thing 1', lastUpdate: 'We have it', customer: { name: 'Customer 1' } });
});
`);
put('scripts/ask.mjs', `// Ask /graphql once and say what came back: npm run ask, or npm run ask deep
const deep = (n) => (n ? 'customer { repairs { thing ' + deep(n - 1) + ' } }' : '');
const query = process.argv[2] === 'deep' ? '{ repairs { thing ' + deep(8) + ' } }' : '{ repairs { thing lastUpdate customer { name } } }';
const began = Date.now();
const res = await fetch('http://127.0.0.1:4000/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query }),
});
const text = await res.text();
console.log('Asked with ' + query.length + ' characters');
console.log(res.status + ', ' + text.length + ' characters came back, looked ' + res.headers.get('X-Reads') + ' times, ' + (Date.now() - began) + ' ms');
console.log(text.slice(0, 200));
`);
change('package.json', '"test":', '"ask": "node scripts/ask.mjs",\n    "test":');
commit('Hana', '2026-10-15', 'Move the bench page to GraphQL', 'Opening it used to take 13 requests. Now one is enough. From now on each page writes down what it needs.');

const shop = JSON.parse(readFileSync(at('data/shop.json'), 'utf8'));
shop.customers = shop.customers.filter((c) => c.name !== 'Mrs Papas');
put('data/shop.json', JSON.stringify(shop, null, 2) + '\n');
commit('Ruby', '2026-10-19', 'Mrs Papas says we need not keep her details. Deleted');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-30.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-30`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. There's one more package this time, called `graphql`. `npm test` should give you 2 green. Leave `npm start` running and open the address it prints in your browser. It's empty, which is what Gus sees.

Open another terminal, also inside `repair-shop`:

```text
npm run ask         ask the way Gus's page does, and say how much came back and how often it looked in the database
npm run ask deep    ask for something inside something inside something
```

### Quick checks

1. (Step 1) The status is 200, so why is the page empty?
2. (Step 3) The page sent one request. Why did it look in the database thirteen times?
3. (Step 4) When only one page needs it, what has GraphQL saved?

### Goals

- Make one endpoint for one page that gives it everything at once.
- Read an answer from GraphQL, and add the three things it doesn't look after for you: looking too often, asking too deep, and getting only part of it.
- Say when it's worth having, and when one endpoint will do.

### Leave out

Changing data (mutations), subscriptions, ready-made clients such as Apollo and Relay, deciding who may see which field (see "Who may change this record"), and joining several back ends into one.

### References

<https://graphql.org/learn/response/>
<https://graphql.org/learn/schema/#non-null>
<https://graphql.org/learn/security/>
<https://graphql.org/learn/performance/>
<https://www.graphql-js.org/docs/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Open the developer tools and look at Network and Console. Run `npm run ask` and read the whole answer. Look in the commits for how this page used to get its data | You can say which single character made it empty, how many times it looked, and how many requests it used to send |
| 2 | Make a branch called `fix-30-bench`. Add a `GET /api/bench` that gives this page everything at once, and have the page use it. Tests red first | All six jobs are there, and the kettle says there's no customer on file. It looks only 3 times. All 5 tests are green |
| 3 | Start again from `fix-30` on another branch, `fix-30-graphql`, and mend the GraphQL way: let things be empty, collect and look once, and refuse what goes too deep | `npm run ask` looks 3 times. `npm run ask deep` gets 400 and looks 0 times. All 6 tests are green |
| 4 | Compare the two branches and choose one for this ticket. Then draw a line for "other pages later on". Answer Hana's comment | Three lines of reasons, using words from the ticket and numbers you measured yourself |

### Tutor notes and answer key (for the AI only)

`make-fix-30.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you.

**Step 1**

Read the answer all the way through before anything else. Don't stop at the status.

In the answer `data` is `null`, and `errors` says `Cannot return null for non-nullable field Repair.customer`. The schema says `customer: Customer!`, and the exclamation mark means "there always is one". The kettle's customer has been deleted, so that can't be kept. The empty field gets passed up. The job around it has an exclamation mark, and so has the whole list, so it goes all the way to the top and takes everything with it.

The page gets `null` for `data`, tries to take `repairs` out of it, and stops there. There's red in the Console.

The count: 13. Once for the list, once for each of the six jobs' customers, and once for each last message. The page used to send 13 requests. Now those 13 have moved inside the server.

If I'm stuck: which job does `path` in `errors` mean? Count from 0. `git log -p -- public/index.html` shows how it was written before. `X-Reads` was added for this exercise. In a real project, look in the database's own log.

Ask before moving on: Hana says that with GraphQL "one is enough". Is she right?

Listen for: There are fewer trips over the network, and on a phone with a bad signal that makes a big difference. At the database there isn't one fewer.

**Step 2**

Leave GraphQL alone for now. This page needs four things: the number, the thing, the customer's name and the last message.

Get the list first. Then take all the ids and ask once for the customers and once for the last messages. That's 3 in all, and with thirty jobs it's still 3. The functions in `store` already take a list of ids.

When there's no customer, `who` is `null` and the page says "no customer on file". Give the name only, not the phone number. This page has no use for it.

If I'm stuck: what comes back is in the same order as the ids. Put thirty jobs in a test and look at `X-Reads`. Keep only two customers in a test and look at the third job.

When it's done, have me stop and read the ticket again. The first two points are finished.

Ask before moving on: Next month Ruby's page needs a phone number as well. What then?

Listen for: Make another one for that page, or add to this one. With a page or two neither's any trouble. It gets tiresome when there are many pages and they all want something different.

**Step 3**

Do the three things one at a time, each with a red test first.

- Let things be empty: `customer: Customer`, without the exclamation mark. The page looks at `errors` and says so if there are any. When `customer` is empty, it says "no customer on file". With this change the kettle's back.
- Collect and look once: each job goes to ask for its own customer, and there's no stopping that. But it can wait a moment, until everybody's said what they want, and then go once with all the ids. People usually use a ready-made one called DataLoader. Here we write our own in twenty-odd lines, to see what it does. Use a new one for every request, or it keeps old details, or somebody else's, for the next person.
- Refuse what goes too deep: change only the exclamation mark first, then run `npm run ask deep`. It asks with 270 characters, more than 890,000 characters come back, and it looked more than twenty thousand times. A job has a customer, a customer has jobs, and you can go round like that for ever. Add a rule of our own to `validate`, so that with more than four levels it doesn't go and look.

If I'm stuck: `graphql()` does it all in one step. To get in between, split it into `parse`, `validate` and `execute`. Somebody may break the question into fragments, and those have to be counted too. One of the tests does that. If the question itself is wrong, answer 400. If the question's fine and only part of it was found, answer 200 with `errors`.

Ask before moving on: Now it's limited to four levels, is it safe?

Listen for: No. Instead of going deep, somebody can go wide, and ask for the same thing two hundred times under different names. That's still only four levels. If only our own pages use it, it's safer to accept only questions that have been registered beforehand. If it's open to outsiders, we also have to work out what each question costs and limit how often. Tools that read the whole schema ask deep questions too, and this rule will stop them.

**Step 4**

Both branches have mended Gus's page. Run `git diff fix-30-bench fix-30-graphql --stat`, then count how many new things a person has to understand for each.

For this ticket most people will choose `/api/bench`. It's one page, one person uses it, what it needs doesn't change, and it's about ten lines. GraphQL's fine too, if I can say who would be asking in a different way.

The line for later should be definite. For example: when there are three or four pages, or a phone app and the website both use it, and each wants different fields, we'll bring it back.

Play Hana: "Let's just keep GraphQL. After this, whichever page needs something writes it itself, and the back end never has to change again."

She's half right. For fields that are already in the schema, you can ask in a new way and leave the back end alone, and that's the best thing about it. But something that isn't in the schema has to be added all the same. Who may see which field is still the back end's business, and at the moment anybody can ask for the customers' phone numbers. The three things we've just added are all in the back end, too.

If I'm stuck: have me really ask `{ repairs { customer { name phone } } }` and see what comes back. Start with the half that's right. Use the numbers: 13, 3 and more than twenty thousand.

Ask before moving on: If we choose `/api/bench`, what happens to the address `/graphql`?

Listen for: If nobody uses it, take it away. Left there, it's a door nobody's watching, and anybody can ask through it. Before that, look in the log to make sure nobody really does use it.

### Quick check answers (for the AI only)

1. 200 only says the question's been dealt with. What couldn't be found is written in `errors`, and the page didn't look.
2. Each job goes for its own customer and its own last message. Six jobs make twelve, and the list is one more.
3. Hardly anything. An endpoint of its own gets everything in one go as well, and there's one thing fewer to learn.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. On the branch `fix-30-bench`, add this to `src/app.ts`:

```ts
  // Everything the page on the bench needs, in one go
  app.get('/api/bench', async (req, res) => {
    const repairs = await store.repairs();
    const customers = await store.customers(repairs.map((r) => r.customerId));
    const last = await store.lastUpdates(repairs.map((r) => r.id));
    res.json(repairs.map((r, i) => ({ id: r.id, thing: r.thing, who: customers[i]?.name ?? null, last: last[i] })));
  });
```

`public/index.html` uses it:

```js
const list = await (await fetch('/api/bench')).json();
const lines = list.map((r) => r.thing + ', ' + (r.who ?? 'no customer on file') + ', ' + r.last);
```

Add these three tests:

```ts
test('everything on the bench in one go', async (t) => {
  const shop = await open(t);
  const list = await (await shop.get('/api/bench')).json();
  assert.deepEqual(list[0], { id: 1, thing: 'Thing 1', who: 'Customer 1', last: 'We have it' });
});

test('the customer is gone and the job is still there', async (t) => {
  const shop = await open(t, 3, [1, 2]);
  const list = await (await shop.get('/api/bench')).json();
  assert.deepEqual(list.map((r: { who: string | null }) => r.who), ['Customer 1', 'Customer 2', null]);
});

test('more jobs, but no more looks', async (t) => {
  const shop = await open(t, 30);
  assert.equal((await shop.get('/api/bench')).headers.get('X-Reads'), '3');
});
```

On the branch `fix-30-graphql`, `src/batch.ts`:

```ts
// Collect the ids that are asked for at the same moment and look once. Use a new one for every request, and don't keep it for the next
export function batch<T>(load: (ids: number[]) => Promise<T[]>) {
  const known = new Map<number, Promise<T>>();
  let ids: number[] = [];
  let trip: Promise<T[]> | null = null;

  const go = async () => {
    await new Promise((ready) => setImmediate(ready));
    const asked = ids;
    ids = [];
    trip = null;
    return load(asked);
  };

  return (id: number) => {
    const before = known.get(id);
    if (before) return before;
    const at = ids.push(id) - 1;
    trip ??= go();
    const one = trip.then((list) => list[at]);
    known.set(id, one);
    return one;
  };
}
```

`src/depth.ts`:

```ts
import { type FragmentDefinitionNode, GraphQLError, Kind, type SelectionSetNode, type ValidationRule } from 'graphql';

// How many levels deep a question may go. Fragments are counted too
export const maxDepth = (limit: number): ValidationRule => (context) => {
  const depth = (set: SelectionSetNode | undefined, inside: string[]): number => {
    if (!set) return 0;
    return Math.max(...set.selections.map((one) => {
      if (one.kind === Kind.FIELD) return 1 + depth(one.selectionSet, inside);
      if (one.kind === Kind.INLINE_FRAGMENT) return depth(one.selectionSet, inside);
      const name = one.name.value;
      const found: FragmentDefinitionNode | null | undefined = context.getFragment(name);
      return inside.includes(name) ? 0 : depth(found?.selectionSet, [...inside, name]);
    }));
  };
  return {
    OperationDefinition(node) {
      if (depth(node.selectionSet, []) > limit) context.reportError(new GraphQLError('That goes too deep. ' + limit + ' levels at most', { nodes: node }));
    },
  };
};
```

In `src/graphql.ts`, the schema only loses the exclamation mark in `customer: Customer!`. The rest becomes:

```ts
import { buildSchema, type DocumentNode, execute, GraphQLError, parse, specifiedRules, validate } from 'graphql';
import { batch } from './batch.ts';
import { maxDepth } from './depth.ts';
import type { Repair, Store } from './store.ts';

// The schema goes here

// ok is false when the question itself is wrong and nothing has been looked up
export async function answer(store: Store, query: string) {
  let document: DocumentNode;
  try {
    document = parse(query);
  } catch (error) {
    return { ok: false, body: { errors: [error as GraphQLError] } };
  }
  const errors = validate(schema, document, [...specifiedRules, maxDepth(4)]);
  if (errors.length) return { ok: false, body: { errors } };

  const customers = batch(store.customers);
  const lastUpdates = batch(store.lastUpdates);
  const repairsOf = batch(store.repairsOf);
  const repair = (r: Repair) => ({ ...r, lastUpdate: () => lastUpdates(r.id), customer: () => customer(r.customerId) });
  const customer = async (id: number) => {
    const found = await customers(id);
    return found && { ...found, repairs: async () => (await repairsOf(id)).map(repair) };
  };
  const rootValue = { repairs: async () => (await store.repairs()).map(repair) };
  return { ok: true, body: await execute({ schema, document, rootValue }) };
}
```

The `/graphql` part of `src/app.ts`:

```ts
  // The page writes down what it wants and gets it in one go
  app.post('/graphql', async (req, res) => {
    const { ok, body } = await answer(store, String(req.body?.query ?? ''));
    res.status(ok ? 200 : 400).json(body);
  });
```

In `public/index.html`, `fetch` stays the same, and what comes after it becomes:

```js
const { data, errors } = await res.json();
if (errors) document.querySelector('#says').textContent = 'Some of it is missing. Please refresh once';
const lines = (data?.repairs ?? []).map((r) => r.thing + ', ' + (r.customer?.name ?? 'no customer on file') + ', ' + r.lastUpdate);
```

Add these four tests:

```ts
const bench = '{ repairs { thing lastUpdate customer { name } } }';

test('the customer is gone and the job is still there', async (t) => {
  const shop = await open(t, 3, [1, 2]);
  const { data } = await (await shop.ask(bench)).json();
  assert.deepEqual(data?.repairs.map((r: { customer: { name: string } | null }) => r.customer?.name), ['Customer 1', 'Customer 2', undefined]);
});

test('more jobs, but no more looks', async (t) => {
  const shop = await open(t, 30);
  assert.equal((await shop.ask(bench)).headers.get('X-Reads'), '3');
});

test('too deep is refused without looking', async (t) => {
  const shop = await open(t);
  const deep = (n: number): string => (n ? 'customer { repairs { thing ' + deep(n - 1) + ' } }' : '');
  const res = await shop.ask('{ repairs { ' + deep(4) + ' } }');
  assert.equal(res.status, 400);
  assert.equal(res.headers.get('X-Reads'), '0');
});

test('a question in fragments is counted too', async (t) => {
  const shop = await open(t);
  const res = await shop.ask('{ repairs { ...A } } fragment A on Repair { customer { repairs { ...B } } } fragment B on Repair { customer { repairs { thing } } }');
  assert.equal(res.status, 400);
});
```

To Hana: "You can ask in a new way without touching the back end. I agree with that half, and when a phone app needs it too, that's what we'll lean on. But only Gus looks at this page, and what it needs doesn't change. `/api/bench` is about ten lines and looks 3 times. I've mended the GraphQL one as well, and it's on a branch. It used to look 13 times, and there's a way of asking that makes it look more than twenty thousand times with 270 characters. At the moment anybody can ask for the customers' phone numbers. Before we bring it back, let's settle who may see which field."

### Common mistakes (for the AI only)

- Seeing 200 and looking for the cause somewhere else.
- Putting Mrs Papas's details back, seeing the page work, and closing the ticket.
- Taking the exclamation mark off every field, so the page has to ask everywhere whether it's empty. What we can promise, we should go on promising.
- Making one collector for the whole website, so it still gives old details after they've changed.
- Forgetting fragments when counting how deep it goes.
- Giving "GraphQL is newer" or "big companies use it" as the reason.

### Explain it back

1. Take a minute to tell Gus why the whole page was empty when one customer was missing, and why it won't be now.
2. When would you choose GraphQL over REST, and what would you watch out for?

For the AI only: We'd promised the program that every job has a customer. With one missing, it wouldn't give us the others either. Now we've said there may not be one. That job says there's no customer on file, and the rest show as usual. It can all be said without "non-null". For the second: choose GraphQL when several clients need different shapes of the same data and you don't want a new endpoint for each one. For one page with fixed needs, write one endpoint instead. With GraphQL, watch for N+1 queries and batch them, limit how deep or expensive a query can be, check permissions on each field, and always read the errors, because a response can be 200 and still be partly missing.

### Next

Ruby has a board at the front counter. The top of it says three to mend, the left says two, and the right says four.
