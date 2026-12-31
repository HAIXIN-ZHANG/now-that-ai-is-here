---
name: Three panels, three numbers: lift it up first, then ask about Redux
line: Three at the top, two on the left, four on the right. So how many are there?
need: Can write React components with useState and props, and can make a Git branch and commit
time: 60 min
out: Two ways of doing it that are both right, a Redux Toolkit store with tests, and a choice you can explain
where: repair-shop
checked: 2026-12-31
---
## Explanation

“How many biscuits are left in the tin?”

Six, says Dad. He looked this morning. Four, says Mum. The man who came about the gutters had two with his tea. Three, you say, with a crumb on your chin. You hadn’t mentioned that one.

Nobody’s making it up. Each of them is telling you the last number they saw.

### Put it on the tin

So you stick a label on the lid with the number on it. Whoever takes one changes the number, and whoever wants to know reads the lid. You don’t ask around any more.

There won’t be another argument. Nobody’s memory has got any better. There’s just one place left to remember it in.

Components are like that. Three parts of a page each keep a list with their own `useState`. All three start out the same. Then somebody changes theirs, and the others don’t know. Lift the list up a level, into the parent they share, and pass it down, and there’s only one number. Most of the time you can stop there.

### Write what happened

When more people live in the house, a number on its own isn’t enough. It was six this morning, and it’s thirteen tonight. What went on in between?

So write it another way. Each time, put down one line saying what happened, and work out the number from the lines:

```js
const next = (biscuits, what) => {
  if (what.type === 'baked') return biscuits + what.n;
  if (what.type === 'ate') return biscuits - what.n;
  return biscuits;
};

const today = [{ type: 'ate', n: 2 }, { type: 'baked', n: 10 }, { type: 'ate', n: 1 }];
console.log(today.reduce(next, 6));
```

It prints:

```text
13
```

That’s the whole idea of Redux. The line is called an **action**. The function that works out the next number is the **reducer**, and the label on the tin is the **store**. Redux Toolkit is the way the people who make Redux tell you to write it. What used to take four or five files now sits in one place.

You only see the good of it when there’s a crowd. Any part of the page can read the lid for itself, and nothing has to be handed down from one to the next. If the number’s wrong, read through today’s lines and you’ll find the one where it went wrong.

It isn’t free, either. There’s another thing to install, there are a few words to learn, and changing one number means going the long way round.

### What doesn’t go on the lid

“I was thinking I might make another batch. Maybe with ginger.” You don’t write that on the tin. While you’re still thinking about it, it’s your own business. Half a word in a search box stays with the component it’s in, and so does whether a drawer’s open.

Don’t write “how many altogether” as well, on a separate label. You can count them. A second label sooner or later says something different from the tin.

Then there’s how many they’ve got left at the bakery. That number isn’t yours to keep. You can copy it down, but it’s only what it was when you looked, and what matters is when you look again. Data from a server is like that, and there are tools made for it.

### On your own

You live by yourself. You buy a tin and a label and a pen on a string. Every time you eat a biscuit you walk over, write down that you ate a biscuit, and read what it says.

There’s no law against it.

## Topic · Three panels, three numbers: lift it up first, then ask about Redux

### Before we start

1. Have you used Redux, Zustand or Context? What was it for?
2. Have you done the earlier topics in this group, and do you still have the `repair-shop` folder?
3. Are you on a Mac or Windows?

### Starting code

`repair-shop` is Back by Lunch Repairs. The shop and the people are made up. This time it's the board Ruby uses at the front counter. It's written in React, and for now the data's kept in the page, with no server behind it. Today's ticket:

```text
FIX-33  The board shows three different numbers

Ruby (front counter): They all said three this morning. I clicked one
as mended on the left and took a new one in on the right. Now the top
says three, the left says two and the right says four. How many have we
actually got to mend?

Gus: There are five more panels coming next month. Parts, people who've
rung to ask, what has to go out today. The new person's writing those.
When a number's wrong, I want to be able to find out who changed it.

Done means:
- wherever you click, the three numbers are the same
- we can say why we do or don't use Redux
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to the folder that has `repair-shop` in it. If you haven't done those topics, go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-33.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-33';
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

The board at the front counter of Back by Lunch Repairs. For now the data is kept in the page, with no server behind it, and a refresh takes it back to the start.

Needs Node.js 22.18 or newer. npm install, then npm start, then open the address it prints in the terminal.

Tests: npm test
`);
put('package.json', `{
  "name": "repair-shop",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "vite --port 4000 --strictPort",
    "test": "node --test \\"src/*.test.ts\\""
  },
  "dependencies": {
    "@reduxjs/toolkit": "^2.17.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-redux": "^9.3.3"
  },
  "devDependencies": {
    "vite": "^8.4.3"
  }
}
`);
put('index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>The front counter</title>
  <style>main { display: grid; grid-template-columns: 1fr 1fr; gap: 24px } header { grid-column: 1 / -1 }</style>
</head>
<body>
  <main id="root"></main>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
`);
put('src/repairs.ts', `export type Repair = { id: number; who: string; thing: string; fixed: boolean };

export const start: Repair[] = [
  { id: 1, who: 'Tom', thing: 'radio', fixed: true },
  { id: 2, who: 'Mr Okafor', thing: 'lamp', fixed: false },
  { id: 3, who: 'Mrs Papas', thing: 'kettle', fixed: false },
  { id: 4, who: 'Len', thing: 'fan', fixed: false },
];

export const unfixed = (list: Repair[]) => list.filter((r) => !r.fixed);
`);
put('src/repairs.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { start, unfixed } from './repairs.ts';

test('what is mended does not count as still to mend', () => {
  assert.deepEqual(unfixed(start).map((r) => r.thing), ['lamp', 'kettle', 'fan']);
});
`);
put('src/main.tsx', `import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';

createRoot(document.querySelector('#root')!).render(<App />);
`);
put('src/App.tsx', `import { Intake } from './Intake.tsx';
import { Queue } from './Queue.tsx';
import { TopBar } from './TopBar.tsx';

export function App() {
  return (
    <>
      <TopBar />
      <Queue />
      <Intake />
    </>
  );
}
`);
put('src/TopBar.tsx', `import { useState } from 'react';
import { start, unfixed } from './repairs.ts';

export function TopBar() {
  const [repairs] = useState(start);
  return (
    <header>
      <h1>Back by Lunch Repairs: {unfixed(repairs).length} to mend</h1>
    </header>
  );
}
`);
put('src/Queue.tsx', `import { useState } from 'react';
import { start, unfixed } from './repairs.ts';

export function Queue() {
  const [repairs, setRepairs] = useState(start);
  const [text, setText] = useState('');

  const fix = (id: number) => setRepairs(repairs.map((r) => (r.id === id ? { ...r, fixed: true } : r)));

  return (
    <section>
      <h2>In the queue: {unfixed(repairs).length}</h2>
      <label>
        Find <input value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <ul>
        {unfixed(repairs).filter((r) => (r.who + ' ' + r.thing).toLowerCase().includes(text.toLowerCase())).map((r) => (
          <li key={r.id}>
            {r.who}, {r.thing} <button onClick={() => fix(r.id)}>Mended</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
`);
put('src/Intake.tsx', `import { useState } from 'react';
import { start, unfixed } from './repairs.ts';

export function Intake() {
  const [repairs, setRepairs] = useState(start);
  const [who, setWho] = useState('');
  const [thing, setThing] = useState('');

  const receive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!who || !thing) return;
    setRepairs([...repairs, { id: repairs.length + 1, who, thing, fixed: false }]);
    setWho('');
    setThing('');
  };

  return (
    <section>
      <h2>New ones. In the shop now: {unfixed(repairs).length}</h2>
      <form onSubmit={receive}>
        <label>
          Whose <input value={who} onChange={(e) => setWho(e.target.value)} />
        </label>
        <label>
          What <input value={thing} onChange={(e) => setThing(e.target.value)} />
        </label>
        <button>Take it in</button>
      </form>
    </section>
  );
}
`);
commit('Hana', '2026-10-19', 'The front counter board, three panels to begin with', 'Each panel does its own thing for now, to see how it looks. The data can wait.');
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-33.mjs`. If there's no `repair-shop`, it makes one. If there is, it starts a separate branch inside it called `fix-33`, which isn't connected to the earlier ones. Your work from last time is still on its own branch. If it says `Nothing was touched`, do what it tells you just before that. If a server from last time is still running, stop it first.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. This branch needs different packages from the earlier tickets, so it has to be installed again. `npm test` should give you 1 green. Run `npm start` and open the address it prints in your browser. You'll see the three panels.

### Quick checks

1. (Step 1) All three panels start with the same `start`. Why are they different later?
2. (Step 2) All three numbers are right. Is there still any need for Redux?
3. (Step 4) Somebody's taking in a new job and has typed two letters of what it is. Should that go in the store?

### Goals

- Find out how many copies of the same thing are being kept, and bring it down to one.
- Write a slice with Redux Toolkit, a selector that remembers its result, and tests for them.
- Say when lifting it up is enough, when a store is worth having, and what shouldn't go in it.

### Leave out

Data from a server (see "Server data with TanStack Query"), RTK Query, asynchronous actions, and saving the store to disk.

### References

<https://redux.js.org/faq/general#when-should-i-use-redux>
<https://redux-toolkit.js.org/tutorials/quick-start>
<https://redux.js.org/usage/deriving-data-selectors>
<https://react.dev/learn/sharing-state-between-components>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Click what Ruby clicked and see 3, 2 and 4. Then make a table: which pieces of state there are in these files, and who has each one | You can say how many copies of the list there are, and the table says where each piece of state belongs |
| 2 | Make a branch called `fix-33-one-list`. Leave Redux alone for now, even though it's installed. Just lift the list into `App` and pass it down. Commit | Wherever you click, the three numbers are the same |
| 3 | Make another branch, `fix-33-store`, starting from `fix-33`. Write it with Redux Toolkit, tests first | The three numbers are the same. All 4 tests are green. There's no yellow in the Console of the developer tools |
| 4 | Put the two branches side by side, choose one and write three lines of reasons. Then answer Hana's comment | The reasons use words from the ticket, and not "everybody uses it" |

### Tutor notes and answer key (for the AI only)

`make-fix-33.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. Don't start with Redux. Leave it until Step 2 is done.

**Step 1**

Click first. On the left, click "Mended" for the lamp. On the right, take in an alarm clock from Noah.

What the table should have in it:

| State | Where it is now | Where it belongs |
|---|---|---|
| The list | One copy in each of three components | One copy only |
| How many to mend | Counted from each one's own list | Counted from the one list, not stored separately |
| What's in the search box | `Queue` | Leave it there |
| Whose, and what | `Intake` | Leave it there. It only becomes part of the list when it's taken in |

If I'm stuck: search for `useState(start)`. Which bits of text will no other panel ever need? Can you see the alarm clock on the left after taking it in on the right?

Ask before moving on: Could we put a `useEffect` in every panel, so that they tell one another?

Listen for: Three copies are still three copies, with three more wires to remember to connect. By eight panels nobody can count the wires.

**Step 2**

Find the parent they share, which is `App`. The list goes there, with the two functions that change it.

The left needs the jobs still to mend, and "Mended". The right needs the number, and "Take it in". The top only needs the number. Give each one what it needs.

If I'm stuck: there should be no `useState(start)` left in the child components. Don't lift the search box along with it.

When it's done, have me stop and read the ticket again. If there were only these three panels, would this ticket be finished? Yes.

Ask before moving on: What will `App` look like next month, with five more panels?

Listen for: There'll be a long row of things to pass down. With a few more levels in between, components that are only on the way have to help carry them. Context would save the carrying too. What a store adds is that every change has a name, and you can look it up.

**Step 3**

List the things that happen. There are only two: one is taken in, one is mended. Write empty reducers first, see the tests red, and then fill them in.

- In `createSlice` it looks as if you're changing the list directly with `list.push(...)`. It's really using Immer, which notes what you changed and makes a new copy. Don't write like that outside a slice.
- Every `filter` gives a new array. `useSelector` sees a new one and thinks something has changed, and there's yellow in the Console saying it returned a different result. Use `createSelector` to remember the last result, and as long as the list hasn't changed it gives back the same one.
- The tests use `makeStore()`, a new one for each test, so they don't get in each other's way, and no page has to be opened.

If I'm stuck: `Provider` goes round it in `main.tsx`. Write `(state) => unfixed(state.repairs)` on purpose first, look at the yellow in the Console, then change it. If I have Redux DevTools, open it and see which line is added with each click. If I haven't, skip that.

Ask before moving on: Gus wants to find out who changed it. Can he now?

Listen for: He can see what sort of thing happened, when, and what came with it. He can't see which person, because there's no sign-in here. After a refresh it's gone as well. If it really matters, the server has to keep the record.

**Step 4**

Both are right. Run `git diff fix-33-one-list fix-33-store --stat` to see how different they are, then count how many new words you need to know.

Either choice is fine, as long as the reasons come from the ticket. For the store: five more panels are coming, somebody else is writing them, and changes have to be looked up. For lifting it up: there are only three panels today, the five haven't come yet, and there's time to change when they do.

Play Hana: "Now that we've got a store, let's put everything in it. What's in the search box, the number, all in one place. Easy to find."

She's half right. What everybody needs should be in one place. But only the left panel uses what's in the search box. Put it in, and every letter typed adds a line to the record, and the few lines Gus wants are buried. The number's worked out from the list. Keep another copy, and we're back at today's ticket.

If I'm stuck: ask whether any other panel needs it, and whether it can be worked out from something else.

Ask before moving on: Later on the list will come from a server. Does it still go in this store?

Listen for: Think first. By then it's a copy of what the server has, and what has to be looked after is when to fetch it again and what to do when that fails. A tool made for that is less trouble. Keep the store for the page's own business.

### Quick check answers (for the AI only)

1. `useState` only uses it once, at the start. After that each one changes its own.
2. Not with only three panels. It depends on how many more are coming, and who's writing them.
3. No. It hasn't been taken in yet and only that panel needs it, so it stays with the component.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. Lifted up, `src/App.tsx`:

```tsx
import { useState } from 'react';
import { Intake } from './Intake.tsx';
import { Queue } from './Queue.tsx';
import { start, unfixed } from './repairs.ts';
import { TopBar } from './TopBar.tsx';

export function App() {
  const [repairs, setRepairs] = useState(start);
  const waiting = unfixed(repairs);

  const fix = (id: number) => setRepairs(repairs.map((r) => (r.id === id ? { ...r, fixed: true } : r)));
  const receive = (who: string, thing: string) => setRepairs([...repairs, { id: repairs.length + 1, who, thing, fixed: false }]);

  return (
    <>
      <TopBar count={waiting.length} />
      <Queue waiting={waiting} onFix={fix} />
      <Intake count={waiting.length} onReceive={receive} />
    </>
  );
}
```

With a store, `src/store.ts`:

```ts
import { configureStore, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { start, unfixed } from './repairs.ts';

const repairs = createSlice({
  name: 'repairs',
  initialState: start,
  reducers: {
    received(list, action: PayloadAction<{ who: string; thing: string }>) {
      list.push({ id: list.length + 1, ...action.payload, fixed: false });
    },
    fixed(list, action: PayloadAction<number>) {
      const repair = list.find((r) => r.id === action.payload);
      if (repair) repair.fixed = true;
    },
  },
});

export const { received, fixed } = repairs.actions;

export const makeStore = () => configureStore({ reducer: { repairs: repairs.reducer } });
export type State = ReturnType<ReturnType<typeof makeStore>['getState']>;

// Still to mend. While the list hasn't changed, it gives back the same array and doesn't work it out again
export const selectWaiting = createSelector([(state: State) => state.repairs], unfixed);
```

`src/main.tsx` puts `<Provider store={makeStore()}>` round `<App />`. All three components have `const waiting = useSelector(selectWaiting);`. The left does `dispatch(fixed(r.id))` and the right does `dispatch(received({ who, thing }))`. `src/store.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixed, makeStore, received, selectWaiting } from './store.ts';

const things = (store: ReturnType<typeof makeStore>) => selectWaiting(store.getState()).map((r) => r.thing);

test('mend one, and there is one fewer to mend', () => {
  const store = makeStore();
  store.dispatch(fixed(2));
  assert.deepEqual(things(store), ['kettle', 'fan']);
});

test('take one in, and there is one more to mend', () => {
  const store = makeStore();
  store.dispatch(received({ who: 'Noah', thing: 'alarm clock' }));
  assert.deepEqual(things(store), ['lamp', 'kettle', 'fan', 'alarm clock']);
});

test('the list has not changed, so it is the same array', () => {
  const store = makeStore();
  assert.equal(selectWaiting(store.getState()), selectWaiting(store.getState()));
});
```

To Hana: "The list goes in the store, because everybody needs it. What's in the search box I'm leaving with the panel on the left. Otherwise every letter adds a line, and Gus won't find the ones he's looking for. I'm not storing the number either. It's counted from the list. We only have this ticket because there were two copies too many."

### Common mistakes (for the AI only)

- Installing Redux without noticing how many copies there are, and still having three lists.
- Copying the store's list into `useState` in every component.
- Writing the number into the store as well.
- Seeing the yellow in the Console and turning the check off.
- Writing `state.repairs.push(...)` straight into a component.
- Giving "big companies all use it" as the reason.

### Explain it back

1. Take a minute to tell Ruby why there were three numbers, and why there won't be now.
2. When would you use Redux, and when wouldn't you?

For the AI only: Three places each kept their own copy, and each changed its own. Now there's one copy and they all look at that. It can all be said without the word "state". For the second: start with local state and lift it to the nearest shared parent. Reach for Redux Toolkit when many separate parts of the page read and change the same data, several people work on them, and you want a clear record of each change. Don't use it for one form, for values you can calculate, or as a copy of server data, because a data-fetching library handles that better.

### Next

Mrs Papas says she hasn't been able to open her job for three days. It was in the log on the first day. Nobody looked.
