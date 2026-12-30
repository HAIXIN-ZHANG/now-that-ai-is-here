---
name: Tailwind CSS: write class names in full and set a colour once
line: Jay deleted a file nobody was using, and the labels lost their colours.
need: A little CSS, having written React components, and making branches and commits in Git
time: 60 min
out: Two screens in the same colours that work on a phone too, and three new tests
where: alley-screens
checked: 2026-12-31
---
## Explanation

You’re stuck at work and going straight to the airport, so your housemate’s packing your bag.

You send a list. Toothbrush, charger, black shirt. He stands at the wardrobe and goes down it one line at a time. He’s very quick.

Another weekend you write: toothbrush, and the same shirt as last time.

The bag has a toothbrush in it.

“Where’s the shirt?”

“There wasn’t one called that.”

### He goes by the words

The old way to write styles is to give a thing a name first, “card”, say, or “big button”, and then go to another file and write down what a card looks like.

Tailwind does it differently. It already has a name for every small thing. `p-4` leaves a bit of room round the edge, `rounded-lg` rounds the corners, `text-white` makes the writing white. You put them straight on the tag. There’s no other file to run off to and nothing to think up a name for.

There are thousands upon thousands of those names, far too many to send to everybody who opens the page. So when the site’s built, Tailwind reads through your files. If it sees a name, it packs the style for it. If it doesn’t, it doesn’t.

And it reads the way your housemate does. It doesn’t run your code and it doesn’t guess what you had in mind. It goes by what’s written there.

```js
const wardrobe = ['toothbrush', 'charger', 'white shirt', 'black shirt'];
const pack = (list) => wardrobe.filter((thing) => list.includes(thing)).join(', ');

console.log('Half written:', pack('toothbrush, ${colour} shirt'));
console.log('Written in full:', pack('toothbrush, black shirt'));
```

It prints:

```text
Half written: toothbrush
Written in full: toothbrush, black shirt
```

You know `${colour}` is going to turn into “black”. But he’s at the wardrobe now, and the word isn’t on the list yet.

The worst of it is that nobody tells you. There’s no error and no red line. You find out in the hotel room.

### Sometimes it’s right by accident

For a while the shirt was always there.

It turned out there was an old list taped inside the wardrobe door, from a trip last winter, and it said “black shirt”. He’d been reading both.

One Sunday you had a clean-up and threw the old one out.

Tailwind doesn’t only read the file you’re working on either. It reads the others in the project too.

### Say the colour once

There was one more thing on the list: blue ribbon for the suitcases, so you can spot them at the airport. He came home with a darker one the first time and a lighter one the next. Both were blue. Then the two cases came round the carousel together, and one looked as if it belonged to somebody else.

So now there’s such a thing as “our blue”. It’s written at the top of the list, with the brand and the number, and everything underneath just says “our blue”. If you go off it, you change the top line.

In Tailwind the top line goes in `@theme`. Write `--color-brand` there and you get `bg-brand` and `text-brand` to go with it, and the rest of the project uses only those.

He’s very good at packing now. Last month you put “something to read” at the bottom. He put in the list.

## Topic · Tailwind CSS: write class names in full and set a colour once

### Before we start

1. Where do you usually write styles? In CSS files, in the components, or with Tailwind already?
2. Did you do the two programs in the last topic? This one uses a new folder, so it doesn't matter if you didn't.
3. Are you on Mac or Windows?

### Starting code

`alley-screens` is two screens for The Alley, a small cinema. One's in the foyer, where people see what's on tonight. The other's on the front desk, for Tess. The cinema, the films and the people are made up, and the buttons don't really sell anything. Today's ticket:

```text
CIN-28  The two screens don't look like the same place

Tess (front desk): The little labels for the late show and the seniors session
had colours on Wednesday. On Friday they didn't. Nobody's touched the labels.

Tess: I held my phone up next to the screen. My blue and the foyer's blue
aren't the same blue.

Mr Lee: On my phone the three films are squashed into three strips, and
“Buy a ticket” is broken over three lines.

Jay: All I did on Friday was delete a file nobody was using. I searched.
Nothing imported it.

Done means:
- the three labels have their colours back, and deleting an unused file
  can't lose them again
- the buttons on both screens are the same blue, and it's changed in one place
- on a phone the films are in one column, and on the big screen still in three
- press Tab, and you can see which button the keyboard is on
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-screens` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-28.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-screens';
const branch = 'cin-28';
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
put('README.md', `# alley-screens

Two screens for The Alley, a small cinema:

- the big one in the foyer, index.html, where people see what’s on tonight
- the small one on the front desk, desk.html, for Tess

\`npm install\`, then \`npm run dev\`, and open the address it gives you. For the front desk, add /desk.html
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
  build: { rolldownOptions: { input: ['index.html', 'desk.html'] } },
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
put('index.html', html('What’s on tonight · The Alley', 'lobby-main'));
put('desk.html', html('Front desk · The Alley', 'desk-main'));
const main = (name) => `import { createRoot } from 'react-dom/client';
import './app.css';
import { ${name} } from './${name}.tsx';

createRoot(document.getElementById('root')!).render(<${name} />);
`;
put('src/lobby-main.tsx', main('Lobby'));
put('src/desk-main.tsx', main('Desk'));
put('src/films.ts', `export type Kind = 'regular' | 'late' | 'seniors';
export type Film = { id: number; title: string; when: string; kind: Kind; left: number };

export const films: Film[] = [
  { id: 1, title: 'The Borrowed Umbrella', when: '14:00', kind: 'seniors', left: 31 },
  { id: 2, title: 'The Second Streetlight', when: '19:30', kind: 'regular', left: 12 },
  { id: 3, title: 'The Night Bus', when: '22:15', kind: 'late', left: 6 },
];
`);
put('test/look.ts', `import { readdirSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// Draw one screen as HTML, without a browser
export async function draw(name: 'Lobby' | 'Desk') {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  try {
    return renderToStaticMarkup(createElement((await vite.ssrLoadModule('/src/' + name + '.tsx'))[name]));
  } finally {
    await vite.close();
  }
}

// The built stylesheet
export const css = () => readdirSync('dist/assets').filter((name) => name.endsWith('.css')).map((name) => readFileSync('dist/assets/' + name, 'utf8')).join('');

// The class names on one kind of tag in the page. Leave out the tag for all of them
export const classes = (page: string, tag = '[a-z0-9]+') =>
  [...page.matchAll(new RegExp('<' + tag + '\\\\b[^>]*? class="([^"]*)"', 'g'))].flatMap((found) => found[1].replaceAll('&amp;', '&').split(/\\s+/).filter(Boolean));

// What the stylesheet says about one class name, or null if it says nothing
export function ruleOf(sheet: string, name: string) {
  const selector = '.' + name.replace(/[^\\w-]/g, (letter) => '\\\\' + letter);
  for (let from = sheet.indexOf(selector); from >= 0; from = sheet.indexOf(selector, from + 1)) {
    const next = sheet[from + selector.length];
    if (!/[\\w\\\\-]/.test(next)) return sheet.slice(sheet.indexOf('{', from) + 1, sheet.indexOf('}', from));
  }
  return null;
}
`);

put('src/app.css', `@import "tailwindcss";
`);
put('src/Tag.tsx', `import type { Kind } from './films.ts';

const color: Record<Kind, string> = { regular: 'slate', late: 'violet', seniors: 'amber' };

export function Tag({ kind }: { kind: Kind }) {
  return <span className={\`rounded-full px-2 py-0.5 text-sm bg-\${color[kind]}-100 text-\${color[kind]}-800\`}>{kind}</span>;
}
`);
put('src/Colors.tsx', `// Used while we were choosing colours. Nothing imports it
export const Colors = () => (
  <>
    <p className="bg-slate-100 text-slate-800">regular</p>
    <p className="bg-violet-100 text-violet-800">late</p>
    <p className="bg-amber-100 text-amber-800">seniors</p>
  </>
);
`);
put('src/Lobby.tsx', `import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Lobby() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">What’s on tonight</h1>
      <ul className="mt-6 grid grid-cols-3 gap-[13px]">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-[18px]">
            <Tag kind={film.kind} />
            <h2 className="mt-2 text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{film.when}, {film.left} seats left</p>
            <button className="mt-4 w-full rounded-lg bg-[#2563eb] px-4 py-2 text-white outline-none hover:bg-[#1d4ed8]">Buy a ticket</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('src/Desk.tsx', `import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Desk() {
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-xl font-bold">Front desk</h1>
      <ul className="mt-4 divide-y divide-slate-200">
        {films.map((film) => (
          <li key={film.id} className="flex items-center gap-3 py-3">
            <span className="w-14 text-slate-600">{film.when}</span>
            <span className="flex-1 font-semibold">{film.title}</span>
            <Tag kind={film.kind} />
            <button className="rounded-md bg-[#1e4fd6] px-4 py-2 text-white outline-none hover:bg-[#1e40af]">Sell one</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('test/look.test.ts', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { draw } from './look.ts';

test('all three films are on both screens', async () => {
  for (const name of ['Lobby', 'Desk'] as const) {
    const page = await draw(name);
    for (const title of ['The Borrowed Umbrella', 'The Second Streetlight', 'The Night Bus']) assert.ok(page.includes(title), title + ' is missing from ' + name);
  }
});
`);
commit('Jay', '2026-12-16', 'Move both screens to Tailwind');
git(['rm', '-q', 'src/Colors.tsx']);
commit('Jay', '2026-12-18', 'Delete Colors.tsx, which nobody uses');
console.log('Ready. Go in and look: cd ' + root + '. You are on the branch ' + branch);
```

Run `node make-cin-28.mjs`. If there's no `alley-screens`, it makes one. If there is, it starts a separate branch in there called `cin-28`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-screens` and `npm install`. It needs the internet and it's free. On a Mac it came to about 90 MB. `npm test` builds the site first and then looks at the built styles. It takes a few seconds and should show 1 test, green.

Leave `npm run dev` running and open the address it gives you. That's the foyer. Add `/desk.html` for the front desk.

### Quick checks

1. (Step 1) Nothing imported `Colors.tsx`. Why did deleting it take the colours off the labels?
2. (Step 2) `bg-${color}-100` comes out right when the page runs. Why is there no style for it?
3. (Step 3) What's the difference between `grid-cols-3` and `sm:grid-cols-3`?

### Goals

- Say how Tailwind decides which styles to include, and stop when you see a class name being put together.
- Keep colours in `@theme`, and keep a long repeated string of classes in a component.
- Write the phone layout first, then say what changes when there's more room. Make it plain where the keyboard is.

### Leave out

Flexbox and Grid themselves (see the CSS list), dark mode, animation, moving up from an older Tailwind, and whether it's better than other ways of writing CSS.

### References

- [Tailwind: How classes are detected](https://tailwindcss.com/docs/detecting-classes-in-source-files)
- [Tailwind: @theme](https://tailwindcss.com/docs/theme)
- [Tailwind: Managing duplication](https://tailwindcss.com/docs/styling-with-utility-classes)
- [Tailwind: Phones and big screens](https://tailwindcss.com/docs/responsive-design)
- [Tailwind: Using it with Vite](https://tailwindcss.com/docs/installation/using-vite)

This topic was written with Tailwind CSS 4.3. Version 3 keeps its settings in `tailwind.config.js`, which isn't how it's done here. When you find advice online, check which version it's about.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Look at the commits. Build once as it was before Friday and once after, and search the stylesheet in `dist` for `bg-violet-100` each time | You can say what the unused file had been doing for you |
| 2 | Make a branch, `fix-28`. Write a test first: every class name on the page is in the stylesheet. Then change `Tag.tsx` | The test goes from red to green, and all three labels have colours |
| 3 | Write two more tests: the buttons on both screens have the same background, and on a phone the films are in one column. Put the colours in `@theme`, turn the button into a component and change the foyer layout | All 4 tests are green. Change `--color-brand` in one place and both screens change |
| 4 | Go through it in the browser at 375 wide, on the big screen, and with only the keyboard. Write the merge note and answer Jay's comment | You've looked at all three and can say what you saw each time |

### Tutor notes and answer key (for the AI only)

`make-cin-28.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

**Step 1**

Jay's telling the truth. Nothing did import that file. Don't put it back yet.

`git log --oneline`, and the top one is Friday. To see the one before, `git switch --detach HEAD~1`, then `npx vite build`, then search the `.css` file in `dist/assets` for `bg-violet-100`. It's there. `git switch cin-28`, build again, and it's gone.

If I'm stuck: `git show HEAD`. What words were in the deleted file? Is `bg-violet-100` written out in full anywhere in `Tag.tsx`? Did the build or the tests say a word about it?

Ask before moving on: What about putting `Colors.tsx` back with a comment saying “don't delete”?

Listen for: It'd work today. But whoever adds a fourth label won't know to write it here as well, and it'll lose its colour just as quietly.

**Step 2**

Get it to go red first. A missing style gives no error, so you have to write something that does.

`test/look.ts` is already there. `draw` turns a screen into HTML, `classes` picks out the class names and `ruleOf` looks one up in the stylesheet.

When the test's red it lists six names, such as `bg-amber-100` and `text-amber-800`.

Be sure to cover: Tailwind only reads the letters and never runs the code. So match each kind of label to its whole string of classes, not to half a colour name.

Be sure to cover: it reads the tests and the notes as well. Write `'bg-violet-100'` in a test and those letters alone will bring the style in, and the test proves nothing. That's why this one takes the names from the drawn page and doesn't write any itself.

If I'm stuck: keep `Record<Kind, string>`. Leave out a kind and `npm run check` says so. If a colour really could be anything, say one the customer picks, use `style` and don't build a class name.

Ask before moving on: What else looks complete but is really being put together?

Listen for: `'text-' + size`, a template string with a variable in it, a class name that comes back from an API. The same test works for all of them. If you can't find the whole name by searching the code, Tailwind can't either.

**Step 3**

Write both tests together. Both go red. The one about buttons compares the background each button ends up with, whatever the class is called.

The foyer has `bg-[#2563eb]` and the front desk has `bg-[#1e4fd6]`. You can put any value in square brackets. It's handy in a pinch. Do it a lot and everyone has a blue of their own.

`@theme` goes in `src/app.css` with two colours in it: `--color-brand`, and `--color-brand-strong`, a darker one for when the mouse is over it. That gives you `bg-brand` and `hover:bg-brand-strong`.

Both screens use the button, so make it `Button.tsx`. Be sure to cover: it takes `wide` and doesn't take `className`. If anyone could pass in `bg-red-600`, both backgrounds would be on the tag, and the one that wins is whichever comes later in the stylesheet, not whichever you wrote last. In the built stylesheet `bg-red-600` came after `bg-brand`, so it was red whichever way round they were written.

On a phone: a class with nothing in front counts all the time, and `sm:` means once it's wide enough, not “on small screens”. So write one column first, then `sm:grid-cols-3`.

`outline-none` took away the ring that shows where the keyboard is. Use `focus-visible:outline-2` and the two that go with it instead.

If I'm stuck: swap `gap-[13px]` and `p-[18px]` for the ready-made `gap-3` and `p-4`. Nobody will see a pixel or two, and nobody has to guess later. Put `type="button"` on a `<button>`, so it doesn't submit a form it finds itself in.

Ask before moving on: Tomorrow the owner wants green buttons. How many places do you change?

Listen for: Two lines in `app.css`. It's called `brand` and not `blue` for exactly that day.

**Step 4**

The tests can't tell you whether it looks any good. This step is for your eyes.

At 375 wide, three cards in one column with a button right across each. On the big screen, three columns. With the keyboard, press Tab and there's a ring round the button. Check both screens.

Play Jay and leave this comment: “Who can read a tag with that much on it? I'll write a `.card` and move it all into the CSS with `@apply`. Then the tags are clean. Let's do them all like that.”

Be sure to cover: he's half right. If the same long string has been copied three times, it should be collected somewhere. But put it in `.card` and you're back to thinking up names, running between two files and being afraid to delete anything. In a project that already has components, a component is a better place, because it collects the structure too. For something that's one small tag used all over the place, a class is reasonable, and the official guide has an example like that.

Ask before moving on: Should the card in the foyer be a component too?

Listen for: Only one place uses it, and inside `map` it's already written just once, so no. If the front desk wants cards one day, look at it again.

### Quick check answers (for the AI only)

1. Tailwind reads the project's files as text, whether or not anything imports them. Those names were written out in full in that one file. With the file gone, it couldn't find them.
2. At build time all it saw was `bg-${color}-100`. There's no such name, so it made no style. The name comes out right when the page runs, but there's still nothing for it in the stylesheet.
3. The first is three columns all the time, on a phone too. The second is three columns only once the screen's wide enough.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `src/app.css`:

```css
@import "tailwindcss";

@theme {
  --color-brand: #1d4ed8;
  --color-brand-strong: #1e3a8a;
}
```

`src/Tag.tsx`:

```tsx
import type { Kind } from './films.ts';

// Write class names out in full. Tailwind only reads the letters and will not put them together for us
const look: Record<Kind, string> = {
  regular: 'bg-slate-100 text-slate-800',
  late: 'bg-violet-100 text-violet-800',
  seniors: 'bg-amber-100 text-amber-800',
};

export function Tag({ kind }: { kind: Kind }) {
  return <span className={'rounded-full px-2 py-0.5 text-sm ' + look[kind]}>{kind}</span>;
}
```

`src/Button.tsx`:

```tsx
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'button'>, 'className'> & { wide?: boolean };

export function Button({ wide = false, ...rest }: Props) {
  return (
    <button
      type="button"
      className={'rounded-lg bg-brand px-4 py-2 text-white hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand' + (wide ? ' w-full' : '')}
      {...rest}
    />
  );
}
```

`src/Lobby.tsx`:

```tsx
import { Button } from './Button.tsx';
import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Lobby() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">What’s on tonight</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-4">
            <Tag kind={film.kind} />
            <h2 className="mt-2 text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{film.when}, {film.left} seats left</p>
            <div className="mt-4"><Button wide>Buy a ticket</Button></div>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

`src/Desk.tsx`:

```tsx
import { Button } from './Button.tsx';
import { films } from './films.ts';
import { Tag } from './Tag.tsx';

export function Desk() {
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-xl font-bold">Front desk</h1>
      <ul className="mt-4 divide-y divide-slate-200">
        {films.map((film) => (
          <li key={film.id} className="flex items-center gap-3 py-3">
            <span className="w-14 text-slate-600">{film.when}</span>
            <span className="flex-1 font-semibold">{film.title}</span>
            <Tag kind={film.kind} />
            <Button>Sell one</Button>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

`test/look.test.ts`:

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classes, css, draw, ruleOf } from './look.ts';

test('all three films are on both screens', async () => {
  for (const name of ['Lobby', 'Desk'] as const) {
    const page = await draw(name);
    for (const title of ['The Borrowed Umbrella', 'The Second Streetlight', 'The Night Bus']) assert.ok(page.includes(title), title + ' is missing from ' + name);
  }
});

test('every class name on the page is in the stylesheet', async () => {
  const sheet = css();
  const missing = new Set((await draw('Lobby') + await draw('Desk')).match(/class="[^"]*"/g)!.flatMap((all) => classes('<p ' + all)).filter((name) => ruleOf(sheet, name) === null));
  assert.deepEqual([...missing], []);
});

test('the buttons on both screens have the same background', async () => {
  const background = async (name: 'Lobby' | 'Desk') => {
    const rules = classes(await draw(name), 'button').map((one) => ruleOf(css(), one) ?? '');
    return new Set(rules.flatMap((rule) => /(?:^|;)background-color:([^;]+)/.exec(rule)?.[1] ?? []));
  };
  const lobby = await background('Lobby');
  assert.ok(lobby.size > 0, 'the foyer buttons have no background');
  assert.deepEqual(await background('Desk'), lobby);
});

test('on a phone, the foyer films are in one column', async () => {
  // Without something like sm: in front, a class already counts on a phone
  const always = classes(await draw('Lobby'), 'ul').filter((one) => !one.includes(':')).map((one) => ruleOf(css(), one) ?? '');
  assert.ok(!always.some((rule) => rule.includes('grid-template-columns')), 'there are columns on a phone too');
});
```

The answer to Jay: “I don't like long strings copied about either. The button's a component now, `Button`, and both screens use it. Let's leave `.card` for now. In a component the structure and the styles are in one place, and you're not afraid to delete it. And you weren't wrong about that file. The labels should never have been leaning on it.”

### Common mistakes (for the AI only)

- Putting `Colors.tsx` back with a comment saying “don't delete”.
- Writing the full class names in a test or a comment. The styles come back and it looks fixed.
- Thinking `sm:` means “on a small screen”, and getting the phone and the big screen the wrong way round.
- Putting a colour in `@theme` and calling it `--color-blue-button`. It's awkward the day it goes green.
- Taking off the `outline` because it looks nicer, and putting nothing in its place.

### Explain it back

1. Take a minute and tell Tess how the labels lost their colours when nobody had touched them.
2. Why shouldn't you build Tailwind class names from variables?

For the AI only:

1. The tool that makes the styles reads through first to see which colours we've written down, and brings only those. The labels never had theirs written out in full. An old file nearby happened to have them. Throw the old file out and they don't come. Now they're written where the labels are. It can be said without the word “build”.
2. Tailwind scans the source files as plain text at build time and only generates CSS for class names it can see in full. It never runs the code, so a name built from a variable isn't there to find, and nothing warns you. I map each variant to a complete string of classes instead, and I keep shared colours in the theme so there's one place to change them.

### Next

shadcn/ui: copy the code in and it's yours. Tess wants a little box that asks “Are you sure?” before a refund. Jay's made one. Press Esc and it stays right where it is.
