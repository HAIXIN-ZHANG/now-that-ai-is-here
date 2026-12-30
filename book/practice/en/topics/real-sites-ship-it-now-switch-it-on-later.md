---
name: The code goes up now, and gets turned on later: feature switches
line: The lights went up in the middle of November. Nobody knew.
need: Can write functions and a few tests, and can make a Git branch and commit
time: 50 min
out: A new feature customers can’t see yet, that you can turn on for whoever you like, and take the switch out of when you’re done
where: repair-shop
checked: 2026-12-31
---
## Explanation

The big Christmas tree in the shopping centre, the one that reaches up to level two, had its lights on by the middle of November.

They put them up at night. Two people on ladders went round and round it with the wire. They switched it on once, to see, and switched it off again. For two weeks everybody walked past it with their trolleys, and nobody knew where those wires went.

On the first of December at six o’clock, somebody in a little room at the back pushed a switch.

### Hanging them isn’t lighting them

People who write code often treat those as one job. It’s finished, so it gets merged, it goes live, and the customers see it. If it isn’t time yet, it has to wait on a branch of its own.

Wait three weeks, and everybody else’s code has moved on by three weeks. The day you merge, there are conflicts everywhere. Several hundred lines arrive at once, and if something breaks, you can’t say which line did it.

A feature switch is the one in the little room. You write a bit and merge a bit, and it goes live along with everybody else’s, wrapped in “is it on?”. While it’s off, nobody can see it. On the day, you push the switch.

### Show your own people first

Each switch looks after one thing and has a name on it. A bakery’s about to sell birthday cakes on its website:

```js
const switches = { cakes: true };

console.log(switches.cakes === true, switches.caeks === true);
```

It prints:

```text
true false
```

The second one’s a spelling mistake. There’s no error. You can push that switch all day, and no light comes on.

You don’t have to turn it on for everybody at once, either. Start with the people who work in the shop.

When they’ve used it for a few days and nothing’s gone wrong, turn it on for a few customers, and then for everybody. While it’s only on for some of them, the same person has to get the same answer every time. If there’s a cake in the morning and no cake in the afternoon, they’ll think they dreamt it. So work it out from their customer number. Don’t roll a dice every time.

### A black cloth isn’t off

There was one person who knew about the tree before the first of December. She was about four. She squatted down on the tiles, followed the wire with her finger as far as the wall, and told her dad it was going to light up.

Not showing on the page isn’t the same as being off. If it doesn’t show, somebody’s put a black cloth over it, and there may still be power in the wire. To know whether it’s off, follow the wire from one end to the other and see all the places it goes.

### Where the switch goes

There are three places for it. You can write it into the code, and then to push it you change the code and release again. You can put it in an environment variable. The code doesn’t change, but a program mostly reads those once, when it starts, so it has to be restarted. If it was printed into the web page when that was built, a restart won’t do it either, and it has to be built again. Or you can put it in a file, a database, or a service made for switches. The program looks whenever it needs to, and when you push it, it changes.

Each one’s quicker than the one before, and gives you one more thing to look after. Which to choose depends on who’s going to push this switch, and how much of a hurry they’ll be in.

There’s one thing it doesn’t do. A switch says “are we open yet?”. It doesn’t say “are you allowed in?”. Who can see whose job is still a matter for signing in.

### Still up in February

In some shopping centres the tree’s still there in February. It hasn’t been lit for weeks. Nobody wants to be the one to pull the wire out, because nobody knows what else is on it.

They’ve asked around. The man who hung the lights left last year.

## Topic · The code goes up now, and gets turned on later: feature switches

### Before we start

1. Have you ever had a branch wait a long time to be merged, because people weren't allowed to see it yet?
2. If you had to turn off a feature that was causing trouble right now, how would you do it, and how long would it take?
3. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up. Today's ticket:

```text
FIX-40  Collecting from people's homes. Don't let customers see it yet

Hana's finished it. When people send in a job they write what time
they'll be home, and Gus goes to fetch it in the van. The van's being
repaired, though. They say Monday. It could be Wednesday.

- merge the code this time. No more leaving it on a branch
- on Monday, try it with Mr Okafor and nobody else. He lives opposite
- if the van breaks down again, Gus has to be able to turn it off
  himself, without waiting for us to release anything
- once everybody has it, take the switch out
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-40.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-40';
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
data/switches.json
`);
put('README.md', `# repair-shop

The website of Back by Lunch Repairs. People drop something off, Gus mends it, and they pick it up when it's done.

Needs Node.js 22.18 or newer. npm start, then open the address it prints in the terminal. There is nothing to install.

Tests: npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node src/server.ts",
    "test": "node --test \\"src/*.test.ts\\""
  }
}
`);
put('src/shop.ts', `export type Order = { id: number; who: string; thing: string };
export type Ask = { method: string; path: string; who: string; form: URLSearchParams };
export type Reply = { status: number; html: string };

const safe = (text: string) => text.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

export function answer(ask: Ask, orders: Order[]): Reply {
  if (ask.path === '/' && ask.method === 'GET') {
    return { status: 200, html: '<h1>Send in a job</h1><p>Hello, ' + safe(ask.who) + '</p><form method="post" action="/orders?who=' + encodeURIComponent(ask.who) + '">' +
      '<p><label>What needs mending? <input name="thing" required /></label></p>' +
      '<button>Send</button></form>' };
  }
  if (ask.path === '/orders' && ask.method === 'POST') {
    const thing = ask.form.get('thing')?.trim();
    if (!thing) return { status: 400, html: '<p>What needs mending? You have not said yet</p>' };
    orders.push({ id: orders.length + 1, who: ask.who, thing });
    return { status: 201, html: '<p>We have it</p>' };
  }
  if (ask.path === '/list' && ask.method === 'GET') {
    return { status: 200, html: '<h1>The list for Gus</h1><ul>' + orders.map((o) =>
      '<li>' + safe(o.who + ', ' + o.thing) + '</li>').join('') + '</ul>' };
  }
  return { status: 404, html: '<p>There is no such page</p>' };
}
`);
put('src/shop.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer, type Order } from './shop.ts';

const get = (path: string, who = 'Mrs Papas') => ({ method: 'GET', path, who, form: new URLSearchParams() });
const post = (form: Record<string, string>, who = 'Mrs Papas') => ({ method: 'POST', path: '/orders', who, form: new URLSearchParams(form) });

test('send in a job, and Gus can see it', () => {
  const orders: Order[] = [];
  assert.equal(answer(post({ thing: 'kettle' }), orders).status, 201);
  assert.match(answer(get('/list'), orders).html, /Mrs Papas, kettle/);
});
`);
put('src/server.ts', `import http from 'node:http';
import { answer, type Order } from './shop.ts';

const orders: Order[] = [];

http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  let body = '';
  for await (const chunk of req) body += chunk;
  // On a real website, who somebody is comes from signing in, never from the address. This is a shortcut
  const who = url.searchParams.get('who') ?? 'customer';
  const reply = answer({ method: req.method ?? 'GET', path: url.pathname, who, form: new URLSearchParams(body) }, orders);
  res.writeHead(reply.status, { 'content-type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><meta charset="utf-8" /><title>Back by Lunch Repairs</title>' + reply.html);
}).listen(4000, '127.0.0.1', () => console.log('Running: http://127.0.0.1:4000'));
`);
commit('Hana', '2026-11-23', 'Send in a job, and the list for Gus');

change('src/shop.ts', 'thing: string };', 'thing: string; pickup: string | null };');
change('src/shop.ts', `required /></label></p>' +
`, `required /></label></p>' +
      '<p><label>Collect it from me. I am home at <input name="pickup" /></label></p>' +
`);
change('src/shop.ts', `who: ask.who, thing });`, `who: ask.who, thing, pickup: ask.form.get('pickup')?.trim() || null });`);
change('src/shop.ts', `safe(o.who + ', ' + o.thing)`, `safe(o.who + ', ' + o.thing + (o.pickup ? ', collect at ' + o.pickup : ''))`);
change('src/shop.test.ts', `/Mrs Papas, kettle/);
});
`, `/Mrs Papas, kettle/);
});

test('give a time, and Gus can see he has to collect it', () => {
  const orders: Order[] = [];
  answer(post({ thing: 'kettle', pickup: '3 pm' }), orders);
  assert.match(answer(get('/list'), orders).html, /kettle, collect at 3 pm/);
});
`);
commit('Hana', '2026-12-14', 'Collect from people at home', 'This branch waited three weeks, and there were two more conflicts when I merged it today. The van is still being repaired, so customers should not see this yet.');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-40.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-40`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop`. There's nothing to install. `npm test` should give you 2 green. Run `npm start` and open `http://127.0.0.1:4000`. You'll see a box that says "Collect it from me. I am home at", and that's what customers shouldn't see yet. Gus's list is at `http://127.0.0.1:4000/list`. Put `?who=Mr Okafor` on the end of the address, and it's as if Mr Okafor had come. On a real website, who somebody is comes from signing in, never from the address.

### Quick checks

1. (Step 1) The file with the switches is lost, or it's broken. Should that count as on or off?
2. (Step 2) The box on the page is already hidden. Why does the place that takes the job have to look again?
3. (Step 3) After it's turned off, should the job that was arranged yesterday still say it's to be collected?
4. (Step 4) Everybody has it, and the switch is always on. What's wrong with leaving it there?

### Goals

- Merge a feature before its day, without customers seeing it.
- Turn it on for a few people only, and turn it off at once, without a restart.
- Have tests for both on and off, and take the switch out cleanly when you're done.

### Leave out

Turning it on for a percentage of people, comparing two versions to see which does better, and connecting a ready-made switch service.

### References

<https://martinfowler.com/articles/feature-toggles.html>
<https://trunkbaseddevelopment.com/feature-flags/>
<https://openfeature.dev/docs/reference/intro/>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Make a branch called `fix-40-switch`. Write `src/switches.ts`, which reads `data/switches.json` and can say whether a switch is on for a person | If there's no such file, if it's broken, or if the name's misspelt, it counts as off, and the website keeps running |
| 2 | Use it in both places: on the page, and where the job's taken in | When it's off the page has no box, and somebody who sends a time anyway is refused and told why. Change the file, refresh, and it's different, with no restart |
| 3 | Add tests: off, on, only for Mr Okafor, and old jobs still there after it's turned off. Make it a commit of its own | All 5 tests are green. You can write Gus one sentence on how to turn it off when the van breaks down |
| 4 | Pretend a month has gone by and everybody uses it. Take the switch out. Then answer Hana's comment | `git grep home-pickup` finds nothing, the tests are green, and everybody can see collecting |

### Tutor notes and answer key (for the AI only)

`make-fix-40.mjs` is rather long. Don't type it out again. Have me copy it from what I pasted to you.

**Step 1**

Decide first what off looks like. When it's off, everything has to be exactly the way it was without the feature.

In the file, `{ "home-pickup": ["Mr Okafor"] }` means only him, and `"on"` means everybody. Anything else counts as off. The name says which feature it is. Don't call it `new-feature`. In two months nobody will know which one was new.

`data/switches.json` doesn't go into Git. Every machine has its own. If there's no `data` folder, make one.

If I'm stuck: write two functions, one that only reads the file and one that only answers whether it's on. If it can't be read, write a line in the log and treat it as empty. Use `includes` to see whether somebody's on the list.

Ask before moving on: Is there a kind of switch that should count as on when it can't be read?

Listen for: Yes. The kind that's always on and only gets turned off when there's trouble. If that one went off whenever it couldn't be read, we'd be shutting our own shop. Think about each one, and write beside it which way it falls.

**Step 2**

`answer` takes one more thing, `switches`. `server.ts` reads them again for every request and passes them in. Ask once at the start, keep it as `pickupOn`, and use that from then on. Don't ask twice within one request.

Hide it on the page. Where the job's taken in, if there's a time and it isn't on, answer 409 with a sentence in plain words, and don't take the job. Don't quietly drop the time, or the customer sits at home all afternoon waiting.

- Try it: leave the server running, change `data/switches.json` and refresh. Mr Okafor can see it, and somebody with no name can't.
- Try the back door: turn it on, open the page and fill in a time, but don't press the button. Turn the switch off, and then press it.

If I'm stuck: in this whole file, in how many places can a customer see or use collecting? Does Gus's list need to do anything about it? The page hasn't changed? See whether that line is in the terminal. There's most likely a quote or a bracket missing in the JSON.

Ask before moving on: It reads a file on every request. Isn't that too slow?

Listen for: For a website this small it doesn't matter. With more people, read it every few seconds and keep it in memory. With several machines, it has to be somewhere they can all read, and not one file on each.

**Step 3**

With a switch there are two versions of everything, and both have to be tried. Of the two old tests, give one the switch off and the other the switch on.

In a test, write the switches as an object and pass it in. Don't change the real file, or whether the tests pass depends on who's touched it today.

The sentence for Gus: in `data/switches.json`, change what comes after `"home-pickup"` to `"off"`, save it, and refresh to check. The ones already arranged are still on the list, and you'll have to ring them yourself.

If I'm stuck: in the test for off, look at three things. There's no box, the answer is 409, and the list is still empty. Mrs Papas isn't on the list of names, so what should she see? Keep only the switch in this commit, and it'll be easier to take out.

Ask before moving on: With five switches, do we have to try every combination?

Listen for: No, that's thirty-two. Try what's really in use now, what we're going to turn on next, and everything off. If a few of them affect one another, think about those separately.

**Step 4**

Make sure everybody really has it on, and then take it out. What goes is the "if". What stays is the way things are when it's on.

Step 3 was a commit of its own, so `git revert` that one here, and we're back to before there was a switch, which happens to be everybody having it. In a real project, a month later other things will have changed in between, and mostly it's done by hand. First take out the "if", then delete the test for off, `switches.ts`, and the line in the file.

Play Hana, and leave this: "Couldn't we use an environment variable, change it and restart? Why read a file every time?"

She's half right. If only we ever touched it, once a month, an environment variable would be simpler. In this ticket Gus has to turn it off himself, at once, and that's why it's in a file.

If I'm stuck: `git grep home-pickup`, and count how many places are left. When it's out, open the page. You should see it without giving a name. `data/switches.json` isn't looked after by Git, so delete it yourself.

On the day a switch goes in, open the ticket for taking it out, with a date and a name on it. Otherwise nobody will remember.

Ask before moving on: Which comes first, releasing the new code or deleting the line in the file?

Listen for: Release the code without the "if" first, make sure it's up, and then delete the line. The other way round, the old code can't find it and counts it as off, and collecting disappears in front of everybody.

### Quick check answers (for the AI only)

1. For this kind, off. Things stay as they were, with a line in the log.
2. The page may have been opened before it was turned off, or somebody may send a job in directly.
3. Yes. The switch stops new ones. It doesn't rub out what's been promised.
4. Every place has two ways through it, and both have to be tried and understood. One day somebody turns it off by mistake, and that'll be a surprise.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `src/switches.ts`:

```ts
import { readFileSync } from 'node:fs';

// 'on' is on for everybody, a list is only for these people, and anything else counts as off
export type Switches = Record<string, unknown>;

export const isOn = (switches: Switches, name: string, who: string) => {
  const value = switches[name];
  return value === 'on' || (Array.isArray(value) && value.includes(who));
};

export function readSwitches(file = 'data/switches.json'): Switches {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) ?? {};
  } catch (error) {
    console.error('Could not read the switches, so they all count as off: ' + (error as Error).message);
    return {};
  }
}
```

There are four changes in `src/shop.ts`. It imports `isOn` and `Switches`, `answer` takes one more parameter, the box on the page depends on `pickupOn`, and there's one more question where the job's taken in.

```ts
export function answer(ask: Ask, orders: Order[], switches: Switches): Reply {
  const pickupOn = isOn(switches, 'home-pickup', ask.who);
```

```ts
    const pickup = ask.form.get('pickup')?.trim() || null;
    if (pickup && !pickupOn) return { status: 409, html: '<p>We cannot collect at the moment. Please bring it to the shop. This job has not been sent</p>' };
    orders.push({ id: orders.length + 1, who: ask.who, thing, pickup });
```

In `src/server.ts`, pass one more thing at the end when calling `answer`: `readSwitches()`. The three new tests:

```ts
test('when it is off, it is not on the page and it is refused if sent anyway', () => {
  const orders: Order[] = [];
  assert.doesNotMatch(answer(get('/'), orders, off).html, /Collect/);
  assert.equal(answer(post({ thing: 'kettle', pickup: '3 pm' }), orders, off).status, 409);
  assert.equal(orders.length, 0);
});

test('only for people on the list', () => {
  const some = { 'home-pickup': ['Mr Okafor'] };
  assert.match(answer(get('/', 'Mr Okafor'), [], some).html, /Collect/);
  assert.doesNotMatch(answer(get('/', 'Mrs Papas'), [], some).html, /Collect/);
});

test('after it is turned off, the ones already arranged are still there', () => {
  const orders: Order[] = [];
  answer(post({ thing: 'kettle', pickup: '3 pm' }), orders, on);
  assert.match(answer(get('/list'), orders, off).html, /collect at 3 pm/);
});
```

To Hana: "If it were only us, an environment variable would do. I agree. This time Gus has to turn it off himself, and he isn't going to restart anything, so it's in a file. He saves it and it counts. Once everybody has it, the switch comes out. I've opened the ticket, for the 15th of next month, with my name on it."

### Common mistakes (for the AI only)

- Hiding only the box, and not looking where the job's taken in.
- When it's off, quietly dropping the time the customer wrote, and still saying "We have it".
- Putting Gus's list behind the switch too, so the ones already arranged disappear.
- Using a switch as permission, with the admin page behind one.
- Calling a switch `test2` or `new`, without writing down who looks after it and when it comes out.

### Explain it back

1. Take a minute to tell Gus why the code's already on the website and customers can't see it, and how to turn it off when something breaks.
2. How would you release a risky feature?

For the AI only: The lights are up and nobody's pushed the switch. On Monday we push it for Mr Okafor only, and if nothing goes wrong, for everybody. If the van breaks down, change that word to off and save, and it's off. The ones already arranged are still on the list, so somebody has to ring them. For the second: merge it in small pieces behind a flag that's off by default. Turn it on for your own team first, then for a small group, and watch the errors. If something's wrong, switch it off without a deploy. Once everyone has it, remove the flag.

### Next

Of the nine tickets, pick the one that gave you the most trouble. Leave it for two days, then do it again, and don't look at the answers this time.
