---
name: shadcn/ui: copy the code in and it’s yours
line: A box asks “Are you sure?” Esc won’t close it, and pressing Cancel doesn’t cancel the ticket.
need: Having written React components, having seen Tailwind class names, and making branches and commits in Git. You need Chrome too
time: 60 min
out: A confirmation box that works with only a keyboard, and a component in your own project that you’ve changed in two places
where: alley-screens
checked: 2026-12-31
---
## Explanation

A friend has a dress and you’d like one like it. It’s got pockets.

There are two ways to go about it. You can go to the shop she bought it from and buy the same one. Or she’s got the paper pattern, and you lay some tracing paper over it, copy it, and go home and make your own.

Buying’s the least trouble, and if the shop improves the dress, the next one you buy is the improved one. But say you’d like it shorter. You ask the shop, and the shop says it comes in that length.

### Once it’s traced, it’s yours

When you need a button, a pop-up box or a drop-down menu that somebody else has already written, you usually go to the shop. You install a package and use it. The package lives in `node_modules`, where it’s hard to change anything inside, so you work through whatever openings it left you, one request at a time.

shadcn/ui is the tracing paper. You ask for a button, and it puts the source code of a button into your own `src`. There’s no package called “button”. Those few dozen lines are yours. If you want it shorter, open the file and shorten it.

You still buy the zip, though. How a box opens and where the keyboard goes are difficult, and nobody sees them, and those parts sit in another package that you install and upgrade the usual way. If the zip sticks, the factory makes a better one. If the dress is too long, that’s your department.

### Her pattern changes too

Six months later she decides a one-centimetre seam allowance is too narrow, because the seams come apart after a few washes. She makes it wider on her own pattern. The seam allowance is the strip of fabric left over outside the stitching.

The one you traced doesn’t move.

```js
const hers = { length: 110, 'seam allowance': 1, 'pocket depth': 20 };
const mine = { ...hers };

mine.length = 95; // I like it shorter
hers['seam allowance'] = 1.5; // she changed this later, 1 cm kept coming apart

for (const name of Object.keys(mine)) {
  if (mine[name] !== hers[name]) console.log(name + ': mine ' + mine[name] + ' cm, hers ' + hers[name] + ' cm');
}
```

It prints:

```text
length: mine 95 cm, hers 110 cm
seam allowance: mine 1 cm, hers 1.5 cm
```

Two things are different. With the seam allowance she fixed something that was wrong, and you’ll most likely want that too. The length is how you wanted it, so leave it alone. Nothing in those two lines says which is which. You have to go through them yourself.

That’s what tracing costs. People who bought theirs at the shop never have to think about it.

### Read it before you cut

The pattern says how to cut and how to sew. It doesn’t say to wash the fabric first. She thought everybody knew. You make the dress, it goes through the wash, and it comes out three centimetres shorter.

It’s the same with a component you’ve copied in. It looks as if it’s all there, and one or two things have been left for you. The source is right in front of you, so read it through before you use it. It takes a few minutes.

You wear the dress round to show her, with your hands in the pockets. She turns up the hem and has a look. “Ah,” she says. “You’ve got the old one.”

## Topic · shadcn/ui: copy the code in and it's yours

### Before we start

1. When you need a button or a pop-up box, do you write it yourself or use a ready-made one?
2. Have you ever used a web page with only the keyboard? Tab, Enter and Esc?
3. Are you on Mac or Windows? Have you got Chrome? The tests use it. They open and close it by themselves, out of sight.

### Starting code

`alley-screens` is the refund screen on the front desk at The Alley, a small cinema. Tess uses it. If you still have the folder from the last topic, that's fine. This one gets a branch of its own. The cinema, the tickets and the people are made up, and nobody really gets any money back. Today's ticket:

```text
CIN-31  The box that asks before a refund gets people pressing the wrong thing

Tess (front desk): Mr Lee said he'd like to cancel, so I pressed “Cancel”.
The box closed and nothing was cancelled. He waited outside for ten minutes,
then came back in and asked where his money was.

Tess: I press Esc to get out of anything. It doesn't work on this one.

The owner: I use the keyboard when Tess isn't here. The box was still open,
and on the third Tab I was down on Mrs Rossi's row, behind it.

Tess: On the tablet those two buttons are tiny and right up against each other.
I've hit the wrong one.

Jay: I wrote that box. It's thirty lines. Shall I add a bit that listens for Esc?

Done means:
- Esc closes it and the ticket's still there. Afterwards the keyboard is back
  on the button it came from
- while the box is open, Tab can't get to what's behind it
- it says whose ticket, which film and how much, and no button is called “Cancel”
- the buttons in the box are 44 high, and “Refund” is still our blue
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-screens` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-31.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-screens';
const branch = 'cin-31';
const at = (name) => join(root, name);
const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
const stop = (why) => {
  console.log(why + '\nNothing was changed');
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
  if (!existsSync(at('.git')) || !existsSync(at('README.md')) || !readFileSync(at('README.md'), 'utf8').startsWith('# alley-screens')) stop('The alley-screens here is not the project for this list');
  if (git(['branch', '--list', branch])) stop('There is already a branch called ' + branch + '. Go in and carry on: git switch ' + branch);
  const left = git(['status', '--short', '--untracked-files=no']);
  if (left) stop('alley-screens has changes that are not committed. Commit them first, or put them back with git restore:\n' + left);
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
  const time = date + 'T17:40:00+11:00';
  const email = { Jay: 'jay', Tess: 'tess' }[who] ?? 'practice';
  if (names.length) git(['add', '--', ...names]);
  git(['commit', '-q', ...message.flatMap((part) => ['-m', part])], {
    GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: email + '@example.com', GIT_AUTHOR_DATE: time,
    GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: email + '@example.com', GIT_COMMITTER_DATE: time,
  });
  names.length = 0;
};

put('.gitignore', `node_modules/
dist/
*.tsbuildinfo
.env
`);
put('package.json', JSON.stringify({
  name: 'alley-screens', private: true, type: 'module',
  scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview', check: 'tsc', test: 'vite build --logLevel warn && node --test "test/*.test.ts"' },
  dependencies: { react: '^19.3.1', 'react-dom': '^19.3.1' },
  devDependencies: {
    '@tailwindcss/vite': '^4.3.5', '@types/node': '^24.19.2', '@types/react': '^19.3.0', '@types/react-dom': '^19.3.0',
    tailwindcss: '^4.3.5', typescript: '^6.0.3', vite: '^8.4.6',
  },
}, null, 2) + '\n');
put('tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: 'ES2023', lib: ['dom', 'dom.iterable', 'esnext'], types: ['node', 'vite/client'], strict: true, noEmit: true, skipLibCheck: true,
    module: 'esnext', moduleResolution: 'bundler', isolatedModules: true, jsx: 'react-jsx', allowImportingTsExtensions: true,
  },
  include: ['src', 'test', 'vite.config.ts'],
}, null, 2) + '\n');
put('vite.config.ts', `import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
});
`);
const html = (title, entry) => `<!doctype html>
<html lang="en-AU">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/${entry}.tsx"></script>
  </body>
</html>
`;
const main = (name) => `import { createRoot } from 'react-dom/client';
import './app.css';
import { ${name} } from './${name}.tsx';

createRoot(document.getElementById('root')!).render(<${name} />);
`;

put('README.md', `# alley-screens

The refund screen on the front desk at The Alley, for Tess

\`npm install\`, then \`npm run dev\`, and open the address it gives you
`);
// @/ means src/. The files shadcn brings in are all written that way
change('tsconfig.json', '"allowImportingTsExtensions": true', '"allowImportingTsExtensions": true,\n    "paths": {\n      "@/*": [\n        "./src/*"\n      ]\n    }');
put('vite.config.ts', `import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
`);
put('index.html', html('Refunds · The Alley', 'main'));
put('src/main.tsx', main('Refunds'));
put('src/app.css', `@import "tailwindcss";

@theme {
  --color-brand: #1d4ed8;
}
`);
put('src/Refunds.tsx', `import { useState } from 'react';
import { RefundDialog } from './RefundDialog.tsx';

export type Ticket = { id: number; who: string; film: string; when: string; seats: number; paid: number; refunded: boolean };

const today: Ticket[] = [
  { id: 1, who: 'Mr Lee', film: 'The Second Streetlight', when: '19:30', seats: 2, paid: 48, refunded: false },
  { id: 2, who: 'Mrs Rossi', film: 'The Borrowed Umbrella', when: '14:00', seats: 1, paid: 15, refunded: false },
  { id: 3, who: 'Mia', film: 'The Night Bus', when: '22:15', seats: 3, paid: 72, refunded: false },
];

export function Refunds() {
  const [tickets, setTickets] = useState(today);
  const refund = (id: number) => setTickets((all) => all.map((one) => (one.id === id ? { ...one, refunded: true } : one)));

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Refunds</h1>
      <ul className="mt-4 divide-y divide-slate-200">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="flex items-center gap-4 py-4">
            <div className="grow">
              <p className="font-semibold">{ticket.who}</p>
              <p className="text-slate-600">{ticket.film}, {ticket.when}, seats: {ticket.seats}</p>
            </div>
            {ticket.refunded ? <p>Refunded</p> : <RefundDialog ticket={ticket} onRefund={() => refund(ticket.id)} />}
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('src/RefundDialog.tsx', `import { useState } from 'react';
import type { Ticket } from './Refunds.tsx';

export function RefundDialog({ ticket, onRefund }: { ticket: Ticket; onRefund: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="rounded-lg bg-brand px-4 py-3 font-semibold text-white" onClick={() => setOpen(true)}>Refund</button>
      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40">
          <div className="w-72 rounded-xl bg-white p-6">
            <p className="text-lg font-semibold">Are you sure?</p>
            <p className="mt-1 text-slate-600">{ticket.film}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="rounded-lg border border-slate-300 px-3 py-1" onClick={() => setOpen(false)}>Cancel</button>
              <button type="button" className="rounded-lg bg-brand px-3 py-1 text-white" onClick={() => { onRefund(); setOpen(false); }}>Refund it</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`);
put('test/browser.ts', `// Open the built page in this computer's Chrome, out of sight, and click and press keys the way a person would
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const places: Record<string, string> = {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const keys = { Escape: 27, Tab: 9, Enter: 13 };

export async function openBrowser() {
  const site = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4174', '--strictPort'], { stdio: 'ignore' });
  const home = mkdtempSync(join(tmpdir(), 'alley-'));
  // If Chrome is installed somewhere else, put CHROME=where it is in front of the command
  const chrome = spawn(process.env.CHROME ?? places[process.platform] ?? 'google-chrome',
    ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--user-data-dir=' + home, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise<string>((found, failed) => {
    let said = '';
    chrome.once('error', failed);
    chrome.stderr.on('data', (part) => {
      said += part;
      const url = /ws:\\S+/.exec(said)?.[0];
      if (url) found(url);
    });
  });
  const line = new WebSocket(address);
  await new Promise((done) => line.addEventListener('open', done, { once: true }));
  let count = 0;
  const waiting = new Map<number, (result: any) => void>();
  line.addEventListener('message', ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result);
    waiting.delete(id);
  });
  let sessionId: string | undefined;
  const send = (method: string, params = {}) => new Promise<any>((done) => {
    waiting.set((count += 1), done);
    line.send(JSON.stringify({ id: count, method, params, sessionId }));
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  sessionId = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId;

  // Work out one line inside the page and bring back the answer
  const ask = async (what: string) => (await send('Runtime.evaluate', { expression: what, returnByValue: true })).result.value;
  return {
    ask,
    async visit() {
      for (let i = 0; i < 50 && !(await fetch('http://localhost:4174').catch(() => null)); i += 1) await wait(100);
      await send('Page.navigate', { url: 'http://localhost:4174/' });
      for (let i = 0; i < 50 && !(await ask('document.querySelectorAll("button").length')); i += 1) await wait(100);
    },
    async click(text: string) {
      const spot = await ask(\`(() => {
        const box = [...document.querySelectorAll('button')].find((one) => one.textContent.trim() === '\${text}')?.getBoundingClientRect();
        return box && { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      })()\`);
      if (!spot) throw new Error('No such button: ' + text);
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, ...spot, button: 'left', clickCount: 1 });
      await wait(300);
    },
    async press(key: keyof typeof keys) {
      const what = { key, code: key, windowsVirtualKeyCode: keys[key], ...(key === 'Enter' && { text: '\\r' }) };
      await send('Input.dispatchKeyEvent', { type: 'keyDown', ...what });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', ...what });
      await wait(300);
    },
    async close() {
      const gone = new Promise((done) => chrome.once('exit', done));
      line.close();
      chrome.kill();
      site.kill();
      await gone;
      rmSync(home, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
`);
put('test/refund.test.ts', `import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { openBrowser } from './browser.ts';

let page: Awaited<ReturnType<typeof openBrowser>>;
before(async () => { page = await openBrowser(); });
after(() => page.close());
beforeEach(() => page.visit());

// The page only has a “Refund it” button while the box is open
const opened = () => page.ask('[...document.querySelectorAll("button")].some((one) => one.textContent.trim() === "Refund it")');

test('after a refund it says Refunded, and the box closes', async () => {
  await page.click('Refund');
  assert.equal(await opened(), true);
  await page.click('Refund it');
  assert.match(await page.ask('document.querySelector("li").innerText'), /Refunded/);
  assert.equal(await opened(), false);
});
`);
commit('Jay', '2026-12-18', 'Ask before a refund');
console.log('Ready. Go in and look: cd ' + root + '. You are on the branch ' + branch);
```

Run `node make-cin-31.mjs`. If there's no `alley-screens`, it makes one. If there is, it starts a separate branch in there called `cin-31`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-screens` and `npm install`. It needs the internet and it's free. Step 2 installs a few more things, and on a Mac it came to about 240 MB altogether. `npm test` builds the site, opens Chrome out of sight and really clicks. It should show 1 test, green.

### Quick checks

1. (Step 1) Esc does nothing. Which line of code is wrong?
2. (Step 2) Why commit the files you've fetched exactly as they came, before you change anything?
3. (Step 3) The buttons aren't tall enough. What's the difference between changing `button.tsx` and giving each of the two buttons in the box a class of its own?

### Goals

- Fetch a component with `shadcn`, and say which parts are now your own code and which are still an installed package.
- Say what a confirmation box has to do besides being visible, and try each thing with the keyboard.
- Change your copy of a component, compare it with the original, and decide whether to bring an update in.

### Leave out

Writing a box from an unstyled component (see “Use a ready-made component with no styles”), why focus matters (see “Where focus should go”), dark mode, forms and drop-down menus, and making a set of components for other people to fetch.

### References

- [What shadcn/ui is](https://ui.shadcn.com/docs)
- [Installing it with Vite](https://ui.shadcn.com/docs/installation/vite)
- [The commands](https://ui.shadcn.com/docs/cli)
- [Colours](https://ui.shadcn.com/docs/theming)
- [Alert Dialog](https://ui.shadcn.com/docs/components/base/alert-dialog)
- [The layer underneath: Base UI](https://base-ui.com/react/components/alert-dialog)
- [How a confirmation box should behave](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)
- [How big a button has to be](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)

This topic was written with shadcn 4.24, with Base UI chosen as the layer underneath. The command has a version in it, but the component's source comes off the internet on the day. If yours differs a little from what's here, go by yours. A lot of older articles use Radix underneath, and a few things are written differently there.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | `npm run dev`, take your hand off the mouse and refund a ticket with only the keyboard. Then read `RefundDialog.tsx` | You can list what this box doesn't do |
| 2 | Make a branch, `fix-31`. Fetch `button` and `alert-dialog`, see which files were touched, and commit them exactly as they came | You can say which parts are your code and which are installed packages |
| 3 | Write five tests first, then replace the box. Change the colour and the button height in your own files | All 6 tests are green, and `npm run check` has nothing to say |
| 4 | Use `--diff` to see how yours differs from the original. Go through it with the keyboard in the browser. Write the merge note and answer Jay's comment | You can say what you'd do the day you want to update it |

### Tutor notes and answer key (for the AI only)

`make-cin-31.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

**Step 1**

Don't change anything yet. Go through it with the keyboard and run into each of the things on the ticket.

The way to do it: Tab to Mr Lee's “Refund”, press Enter and the box opens. Press Tab three times and see where you are. Then press Esc.

If I'm stuck: when the box opens, where's the keyboard? How would the browser know this `div` is a box? Would somebody who can't see the screen hear that it had opened?

Ask before moving on: Jay offers to add a bit that listens for Esc. How many of the things on the ticket would that fix?

Listen for: Only Esc. That still leaves moving the keyboard into the box, keeping it there, putting it back afterwards, and telling a screen reader that this is a box. None of them is hard, but together they add up, and they have to be tried in every browser. That layer is worth taking from somebody who's tried it many times over.

**Step 2**

There are two commands and both change files. Make sure everything's committed before running them.

First `npx shadcn@4.24.1 init -t vite -b base -p nova`, then `npx shadcn@4.24.1 add alert-dialog`. The first time, `npx` asks whether to install it. Answer y.

`init` needs the project to understand `@/` already. The starting code has it set up, in `tsconfig.json` and `vite.config.ts`. In a project that hasn't, it says so.

Afterwards have me look at `git status` and `git diff package.json src/app.css` and say what's new.

Be sure to cover: what's in `src/components/ui` is your own code. It goes in Git and you change it. `@base-ui/react`, new in `package.json`, is an installed package that looks after opening, closing and the keyboard. There are icons, a font and a few small helpers too. `src/app.css` has gained a long stretch of colours.

If I'm stuck: which parts of `alert-dialog.tsx` come from `@base-ui/react`? Is our own `--color-brand` still there? For one small box, is it worth installing all this?

Ask before moving on: What's your answer to that last one?

Listen for: For this box alone, the browser's own `<dialog>` does most of it with nothing to install. If drop-downs, dates and menus are coming next, it's worth it. This time do what the ticket needs and put the reason in the merge note.

**Step 3**

Write the tests first. `page` in the tests is a real Chrome. `click` takes the words on a button, `press` presses a key, and `ask` works out one line inside the page.

All five go red. Apart from the real faults there's one more reason: the old box never said it was a box, so the tests can't find it with `[role=alertdialog]`.

Put the box together from the ready-made pieces. `AlertDialogTrigger` becomes our button with `render={<Button />}`. The title goes in `AlertDialogTitle`, and a screen reader reads it out when the box opens.

Be sure to cover the wording: people call a refund “cancelling”, so with a button called “Cancel” nobody can tell what it does. Write what's going to happen: “Refund it” and “Keep it”. The title says whose ticket and which film.

After the change, `npm test` and `npm run build` print dozens of warnings first, starting with `[MODULE_LEVEL_DIRECTIVE]`. They say that `"use client"` in `@base-ui/react` may not survive the build. They're warnings, not errors. That line is there for server components, and there aren't any here. Scroll down to the test results.

After that only the button height should still be red, at 32. Open `button.tsx`, and in the `default` line change `h-8` to `h-11` and the `px-2.5` at the sides to `px-4`. `cva` is just a table of which look goes with which string of classes.

The colour: in `:root` in `src/app.css`, `--primary` is black at the moment. Make it `var(--color-brand)` and everything that uses it changes. No test checks this one, so use your eyes.

If I'm stuck: it's the line in `:root` that changes. There's another with the same name in `.dark`, and it can wait. When the box opens, the keyboard's on “Keep it”. Why is that a good place?

Ask before moving on: Look in `alert-dialog.tsx`. What's the difference between `AlertDialogAction` and `AlertDialogCancel`? So who closes the box after “Refund it”?

Listen for: `Cancel` is wrapped in the piece that closes the box. `Action` is only an ordinary button and doesn't close anything. It closes now because after a refund the row changes to “Refunded”, and the box goes with it. When the box was kept in place as a try, pressing “Refund it” left it open. If it really had to wait for a bank one day, you'd look after `open` and `onOpenChange` yourself, close it when the refund goes through, and say so in the box if it doesn't.

**Step 4**

`npx shadcn@4.24.1 add button --diff` only looks. It doesn't touch any files.

What it shows today should be the one line you changed. A few months from now there'll be two kinds mixed together: what you changed, and what they've changed since.

Play Jay and leave this comment: “`components/ui` is theirs. You've changed `button.tsx`, and the next update will wipe that out. Leave it alone, and if you want it taller put a `className` on it from outside.”

Be sure to cover: he's half right. Updating with `--overwrite` does wipe it out. But it never updates by itself. If nobody runs the command, it stays as it is for the rest of its life. It was fetched so that it could be changed. If every button on the site should be taller, change it here. If only one spot is special, then put it on from outside. When you update, look at `--diff` first and bring over the lines you want.

Be sure to cover the other side too: when they fix a fault, nobody comes to tell us. `@base-ui/react` underneath is still a package and is upgraded the usual way.

Refund one more ticket with the keyboard in the browser. This time choose “Refund it” with Enter, then press Tab once.

Ask before moving on: After the refund, where's the keyboard? Is that good?

Listen for: The “Refund” button isn't there any more, so it has nowhere to go back to and lands on the page as a whole. Press Tab again and in Chrome it carries on to Mrs Rossi's row. No other browser was tried. Today's ticket doesn't ask for this. If you'd like to go one better, send it to the button in the next row, or to the word “Refunded”. Either way it belongs in the merge note. Don't act as if you hadn't seen it.

### Quick check answers (for the AI only)

1. No line is wrong. Nobody wrote one. All the browser sees is a `div`, and it doesn't know that's a box, so Esc has nothing to do with it.
2. That commit draws a line, and everything after it is ours. `git diff` shows it at a glance. Put it all in one commit and you can't find your two changes among several hundred lines.
3. The first changes every button on the site, and new ones come out right too. The second covers only these two. The next box needs it written again, and somebody will forget.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `src/RefundDialog.tsx`:

```tsx
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { Ticket } from './Refunds.tsx';

export function RefundDialog({ ticket, onRefund }: { ticket: Ticket; onRefund: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button />}>Refund</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Refund {ticket.film} for {ticket.who}?</AlertDialogTitle>
          <AlertDialogDescription>
            {ticket.when}, seats: {ticket.seats}. ${ticket.paid} goes back to the card it was paid with. After that the seats can be sold to someone else straight away.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onRefund}>Refund it</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

Two more changes, both in the files that were fetched:

```diff
--- src/app.css, in :root
-  --primary: oklch(0.205 0 0);
+  --primary: var(--color-brand);
--- src/components/ui/button.tsx, default under size
-          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
+          "h-11 gap-1.5 px-4 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
```

`test/refund.test.ts`:

```ts
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { openBrowser } from './browser.ts';

let page: Awaited<ReturnType<typeof openBrowser>>;
before(async () => { page = await openBrowser(); });
after(() => page.close());
beforeEach(() => page.visit());

// The page only has a “Refund it” button while the box is open
const opened = () => page.ask('[...document.querySelectorAll("button")].some((one) => one.textContent.trim() === "Refund it")');

test('after a refund it says Refunded, and the box closes', async () => {
  await page.click('Refund');
  assert.equal(await opened(), true);
  await page.click('Refund it');
  assert.match(await page.ask('document.querySelector("li").innerText'), /Refunded/);
  assert.equal(await opened(), false);
});

test('Esc closes the box and the ticket is still there', async () => {
  await page.click('Refund');
  await page.press('Escape');
  assert.equal(await opened(), false);
  assert.doesNotMatch(await page.ask('document.querySelector("li").innerText'), /Refunded/);
});

test('with the box open, Tab stays inside it', async () => {
  await page.click('Refund');
  for (let i = 0; i < 4; i += 1) {
    await page.press('Tab');
    assert.equal(await page.ask('Boolean(document.activeElement.closest("[role=alertdialog]"))'), true, 'press ' + (i + 1) + ' landed outside the box');
  }
});

test('after changing your mind, the keyboard is back on the button you came from', async () => {
  await page.click('Refund');
  await page.press('Tab');
  await page.press('Escape');
  assert.equal(await page.ask('document.activeElement === document.querySelector("li button")'), true);
});

test('it says whose ticket and which one, and nothing is called Cancel', async () => {
  await page.click('Refund');
  const says = await page.ask('document.querySelector("[role=alertdialog]")?.innerText ?? ""');
  for (const word of ['Mr Lee', 'The Second Streetlight', '$48']) assert.ok(says.includes(word), 'it never says ' + word);
  assert.doesNotMatch(says, /cancel/i);
});

test('the buttons in the box are 44 high, so a finger can hit them', async () => {
  await page.click('Refund');
  const heights: number[] = await page.ask('[...document.querySelectorAll("[role=alertdialog] button")].map((one) => one.offsetHeight)');
  assert.equal(heights.length, 2);
  assert.ok(Math.min(...heights) >= 44, 'they are ' + heights.join(' and '));
});
```

`src/components/ui/alert-dialog.tsx`, `src/lib/utils.ts` and `components.json` stay exactly as they came, and they're committed too.

The answer to Jay: “You're right that it can be wiped out, so we look at `--diff` before updating. But it was put in our `src` so that we could change it. Every button on the site gets taller, and it's one line. Your thirty lines weren't wasted. You were the one who thought to ask before a refund.”

### Common mistakes (for the AI only)

- Running `init` with changes that aren't committed. Afterwards you can't tell which are its changes.
- Seeing that it looks right on a phone and calling it done, without pressing Tab once.
- Writing `className="h-11"` everywhere there's a button.
- Following an older article and writing `asChild`. That goes with Radix underneath. Here it's `render`.
- Thinking `AlertDialogAction` closes the box by itself.
- Having a site of your own running on 4174. The tests will click on that one. Stop it, then run them.
- Opening a box for something that does no harm if you press it by mistake. A refund can't be undone, so it's worth asking.

### Explain it back

1. Take a minute and tell Tess how the new box is different from the old one.
2. What does it mean that you own the code with shadcn/ui, and what does it cost you?

For the AI only:

1. Esc closes it and the ticket's still there. It says whose ticket, which film and how much. One button's called “Refund it” and the other “Keep it”, so nobody mixes them up again. The buttons are bigger and easier to hit on the tablet. It can be said without the word “component”.
2. The CLI copies the component source into our repo, so we change it directly instead of overriding a package. The hard parts, like focus and keyboard behaviour, still come from a normal dependency, Base UI. The cost is that upstream fixes don't arrive on their own: I commit the original first, keep our edits small, and check the diff before I pull anything in.

### Next

Where the seconds go: measure a slow page before you fix it. Mr Lee's on the bus and wants to see what's on tonight. The heading's there with nothing under it. He's gone two stops past his.
