---
name: Where the seconds go: measure a slow page before you fix it
line: It opens in a blink on your own computer. Mr Lee sat on the bus for well over ten seconds.
need: Having written React components, and making branches and commits in Git. You need Chrome too
time: 60 min
out: A page that’s quick on a slow network and doesn’t jump, with the numbers from before and after
where: alley-screens
checked: 2026-12-31
---
## Explanation

You ask a friend round for homemade pizza at six.

He’s there at six and sits down, and he gets his first slice at about seven.

The trouble, he says, is your oven.

So you buy a pizza oven. It does four hundred degrees and it cost more than the couch. The next time he comes round, he gets his first slice at about seven.

### An hour isn’t all one thing

A wait is several waits joined end to end. Somebody answers the door. Somebody goes out for the cheese. It bakes, and it comes to the table. A new oven only makes the baking shorter.

A web page is the same. In the few seconds people spend waiting, some of the time goes on the page itself coming back. In some of it the browser doesn’t know yet what it needs. Some things are on their way, and at the end it’s all drawn. If you only know the total, everybody will blame the part they know best.

```js
const evening = { 'answering the door': 2, 'realising there is no cheese, and going to get some': 38, baking: 15, 'bringing it to the table': 3 };
const total = Object.values(evening).reduce((a, b) => a + b);
const [name, minutes] = Object.entries(evening).sort((a, b) => b[1] - a[1])[0];

console.log('Altogether: ' + total + ' minutes');
console.log('Longest part: ' + name + ', ' + minutes + ' minutes');
console.log('With an oven twice as fast: ' + (total - evening.baking / 2) + ' minutes');
```

It prints:

```text
Altogether: 58 minutes
Longest part: realising there is no cheese, and going to get some, 38 minutes
With an oven twice as fast: 50.5 minutes
```

There’s nothing wrong with the pizza oven. You bought it a bit early, that’s all.

### When has dinner arrived?

Not when the door opens. Not when there are plates on the table either, or a bowl of olives. The pizza lands in the middle, and that’s when your friend feels he’s having dinner.

Web pages have a moment like that. It’s when the biggest thing in the part you can see, a picture or a block of text, has been drawn. It’s called LCP, and 2.5 seconds or less is good.

The next one isn’t about speed. Your friend’s reaching for a slice when you say hang on, and slide the whole board along to make room for the salad. He gets a handful of tablecloth.

Pages do that too. You’re about to press something, a line of writing turns up above it, and you’ve pressed something else. How much it jumped is kept as a number called CLS, and 0.1 or less is good.

The third is INP: how long it takes for anything to happen after you press. 200 milliseconds or less is good. If nobody presses anything, you can’t measure it.

### Whose place are you measuring at?

On your own, you never wait for pizza. The cheese is in the fridge and you’re standing next to the oven.

Opening your own page on your own computer is like that. Everything’s in the one machine, and the parts that happen on the road come to nearly nothing. So you have to play the visitor, with a slower phone and a slower network, and go through it that way. That’s what Lighthouse does.

It’s only playing one visitor, though. Some of the real ones are up in the hills, and some have a phone that’s six years old. To know how long they waited, you have to measure it where they are.

Your friend came again last week. This time you’d been to the shop in the morning, and when he walked in there was a pizza on the table, still bubbling.

He didn’t say it was quick. He said, “You’ve finally got the hang of that oven.”

## Topic · Where the seconds go: measure a slow page before you fix it

### Before we start

1. When a page feels slow, how do you usually look into it? Have you opened the Network panel in the browser?
2. Have you got Chrome? The measuring uses it, and opens and closes it by itself, out of sight.
3. Are you on Mac or Windows?

### Starting code

`alley-screens` is the big screen in the foyer of The Alley, a small cinema. You can open it on a phone too. If you still have the folder from the last topic, that's fine. This one gets a branch of its own. The cinema, the films and the people are made up, and a script draws the poster. Today's ticket:

```text
CIN-34  What's on tonight takes ages on a phone

Mr Lee: I was on the bus and wanted to see what's on tonight. The heading came up
with nothing under it. I waited well over ten seconds, and then the poster came
down a strip at a time.

Tess (front desk): I was just about to press a film when a yellow line popped up
at the top about borrowing umbrellas. I pressed the wrong one.

The owner: It isn't slow on my phone. (He's sitting next to the router.)

Jay: It opens straight away on my computer too. And I put loading="lazy" on the
picture specially. Everyone says it makes things faster.

Done means:
- measured as an ordinary phone on a slow network, the biggest piece takes
  about 2.5 seconds
- nothing jumps after the page opens
- the poster still looks sharp on the big screen
- the merge note has the numbers from before and after, and says how
  they were measured
```

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash.

Go to the folder that has `alley-screens` in it. If you haven't got one, go to wherever you keep your practice, not inside another project. Create `make-cin-34.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'alley-screens';
const branch = 'cin-34';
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
put('index.html', html('What’s on tonight · The Alley', 'lobby-main'));
const main = (name) => `import { createRoot } from 'react-dom/client';
import './app.css';
import { ${name} } from './${name}.tsx';

createRoot(document.getElementById('root')!).render(<${name} />);
`;
put('src/lobby-main.tsx', main('Lobby'));

put('README.md', `# alley-screens

The big screen in the foyer of The Alley, where people see what’s on tonight

\`npm install\`, then \`npm run dev\`, and open the address it gives you
`);
put('test/look.ts', `import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// Draw one screen as HTML, without a browser
export async function draw(name: 'Lobby') {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  try {
    return renderToStaticMarkup(createElement((await vite.ssrLoadModule('/src/' + name + '.tsx'))[name]));
  } finally {
    await vite.close();
  }
}
`);
change('package.json', '"check":', '"measure": "node scripts/measure.mjs",\n    "poster": "node scripts/poster.mjs",\n    "check":');
change('package.json', '"tailwindcss":', '"lighthouse": "^13.9.1",\n    "tailwindcss":');
put('.gitignore', readFileSync(at('.gitignore'), 'utf8') + 'reports/\n');
put('src/app.css', `@import "tailwindcss";

@theme {
  --color-brand: #1d4ed8;
}
`);
put('public/films.json', JSON.stringify([
  { id: 1, title: 'The Borrowed Umbrella', when: '14:00', left: 31 },
  { id: 2, title: 'The Second Streetlight', when: '19:30', left: 12 },
  { id: 3, title: 'The Night Bus', when: '22:15', left: 6 },
], null, 2) + '\n');
put('public/notice.json', '{ "says": "Raining? Borrow an umbrella at the door. Just bring it back." }\n');
put('src/films.ts', `export type Film = { id: number; title: string; when: string; left: number };
`);
put('src/Lobby.tsx', `import { useEffect, useState } from 'react';
import type { Film } from './films.ts';

export function Lobby() {
  const [films, setFilms] = useState<Film[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    fetch('/films.json').then((res) => res.json()).then(setFilms);
    // The notice is on another machine and always takes a bit longer
    setTimeout(() => fetch('/notice.json').then((res) => res.json()).then((data) => setNotice(data.says)), 1200);
  }, []);

  if (films.length === 0) return <p className="p-6">Loading…</p>;
  return (
    <main className="mx-auto max-w-5xl p-6">
      {notice && <p className="mb-4 rounded-lg bg-amber-100 p-4 text-amber-900">{notice}</p>}
      <h1 className="text-3xl font-bold">What’s on tonight</h1>
      <img className="mt-4 w-full rounded-xl" src="/poster.png" alt="The poster for The Second Streetlight: rain, and a streetlight that is on" loading="lazy" />
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-4">
            <h2 className="text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{film.when}, {film.left} seats left</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
`);
put('scripts/poster.mjs', `// Draws a poster with rain and a lit streetlight. npm run poster 800 draws one 800 wide, public/poster-800.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const width = Number(process.argv[2] ?? 2400);
const height = Math.round((width * 9) / 16);
let seed = 7;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const rows = Buffer.alloc((width * 3 + 1) * height);
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const [u, v] = [x / width, y / height];
    const lamp = Math.exp(-((u - 0.68) ** 2 * 3 + (v - 0.3) ** 2) * 14);
    const rain = Math.sin((u * 1.6 + v * 0.25) * 260) > 0.93 ? 14 : 0;
    const grain = (random() - 0.5) * 3 * (width / 2400) ** 3; // the grain fades as the picture gets smaller
    const at = y * (width * 3 + 1) + 1 + x * 3;
    [18 + 220 * lamp, 24 + 170 * lamp, 48 + 60 * lamp + 20 * v].forEach((color, i) => { rows[at + i] = Math.max(0, Math.min(255, color + rain + grain)); });
  }
}
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
const head = Buffer.alloc(13);
head.writeUInt32BE(width, 0);
head.writeUInt32BE(height, 4);
head.set([8, 2, 0, 0, 0], 8);
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
const name = process.argv[2] ? 'poster-' + width + '.png' : 'poster.png';
mkdirSync('public', { recursive: true });
writeFileSync('public/' + name, png);
console.log('public/' + name + ', ' + width + ' × ' + height + ', ' + Math.round(png.length / 1024) + ' KB');
`);
put('scripts/measure.mjs', `// Run npm run build first. This starts the built site, plays an ordinary phone on an ordinary mobile network, measures three times and takes the middle one
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const site = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore' });
process.on('exit', () => site.kill());
for (let i = 0; i < 50 && !(await fetch('http://localhost:4173').catch(() => null)); i += 1) await new Promise((done) => setTimeout(done, 100));

mkdirSync('reports', { recursive: true });
const seconds = (ms) => (ms / 1000).toFixed(1) + ' s';
const runs = [];
for (const n of [1, 2, 3]) {
  // It really does slow the network down. The reports only go into reports and are not sent anywhere
  execFileSync(process.execPath, ['node_modules/lighthouse/cli/index.js', 'http://localhost:4173/', '--quiet', '--no-enable-error-reporting', '--only-categories=performance',
    '--throttling-method=devtools', '--chrome-flags=--headless=new', '--output=json', '--output=html', '--output-path=reports/' + n], { stdio: ['ignore', 'ignore', 'inherit'] });
  const { audits } = JSON.parse(readFileSync('reports/' + n + '.report.json', 'utf8'));
  const parts = audits['lcp-breakdown-insight'].details.items.flatMap((item) => item.items ?? []).map((item) => item.duration);
  const run = { lcp: audits['largest-contentful-paint'].numericValue, cls: audits['cumulative-layout-shift'].numericValue, parts };
  runs.push(run);
  console.log('Run ' + n + '  biggest piece ' + seconds(run.lcp) + ', shift ' + run.cls.toFixed(2));
}
const middle = runs.sort((a, b) => a.lcp - b.lcp)[1];
console.log('Middle one  biggest piece ' + seconds(middle.lcp) + ' (2.5 s or less is good), shift ' + middle.cls.toFixed(2) + ' (0.1 or less is good)');
if (middle.parts.length === 4) {
  const [page, idle, load, paint] = middle.parts.map(seconds);
  console.log('Where it went: waiting for the page ' + page + ', not fetching the image yet ' + idle + ', fetching the image ' + load + ', drawing it ' + paint);
}
process.exit(0);
`);
put('test/look.test.ts', `import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('tonight has all three films', () => {
  assert.equal(JSON.parse(readFileSync('dist/films.json', 'utf8')).length, 3);
});
`);
execFileSync(process.execPath, ['scripts/poster.mjs'], { cwd: root, stdio: 'ignore' });
names.push('public/poster.png');
commit('Jay', '2026-12-22', 'Put tonight’s poster in the foyer, and a notice when it rains');
console.log('Ready. Go in and look: cd ' + root + '. You are on the branch ' + branch);
```

Run `node make-cin-34.mjs`. If there's no `alley-screens`, it makes one. If there is, it starts a separate branch in there called `cin-34`, not joined to the earlier ones, and what you did last time is still on its own branch. If it says “Nothing was changed”, do what the line above that says. If a site from last time is still running, stop it first.

Then `cd alley-screens` and `npm install`. It needs the internet and it's free. On a Mac it came to about 180 MB, and more than half of that is Lighthouse. `npm test` should show 1 test, green.

Run `npm run build`, then `npm run measure`. It starts the built site and measures it three times. That takes anything from ten-odd seconds to a minute or two, and longer when the page is slower. The reports stay in `reports` on your own computer and aren't sent anywhere.

### Quick checks

1. (Step 1) `npm run dev` gives you an address. Why not measure that one?
2. (Step 2) With a smaller picture, there's still over a second when the browser isn't fetching the picture at all. What's it waiting for?
3. (Step 3) With a width and a height on the `<img>`, the page doesn't jump even before the picture arrives. Why not?

### Goals

- Say what LCP, CLS and INP each tell you, and what counts as good.
- Split “slow” into four parts, fix the longest first, and measure after each change.
- Get the picture that matters most started sooner, and keep a space for anything that comes late.

### Leave out

A server that's slow to answer, splitting up a program that's too big, turning pictures into WebP or AVIF, fonts, and measuring pages in automatic checks.

### References

- [Web Vitals](https://web.dev/articles/vitals)
- [Getting the biggest piece out sooner](https://web.dev/articles/optimize-lcp)
- [Stopping the page from jumping](https://web.dev/articles/optimize-cls)
- [Asking for the right picture early](https://web.dev/articles/preload-responsive-images)
- [What you measure and what visitors get](https://web.dev/articles/lab-and-field-data-differences)
- [How Lighthouse slows the network down](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md)

This topic was written with Lighthouse 13. The seconds in the text were measured on one Mac, and yours will be different. What matters is how far they move between before and after, and which part is longest.

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | `npm run build`, then `npm run measure`. Write down the total and the four parts, and have a look at `reports/2.report.html` | You can say which part is longest and what you'll change first |
| 2 | Make a branch, `fix-34`. Make two smaller posters, so that a phone takes the small one and a big screen takes the big one. Measure again | The part spent fetching the picture is shorter, and the big screen still gets the one that's 1600 wide |
| 3 | Write three tests, then make the change: the poster doesn't wait for the API, its space is kept, and `index.html` asks for the right one early. Measure again | All 4 tests are green, and “not fetching the image yet” is close to 0 |
| 4 | Keep a space for the notice and the three films. Measure again and look at it in the browser. Write the merge note and answer Jay's comment | The shift is 0 or very near it, and the note has the numbers from before and after |

### Tutor notes and answer key (for the AI only)

`make-cin-34.mjs` is long. Don't type it out again. Have me copy it from the prompt I pasted.

These were measured when the topic was written. They're only for comparison. Don't treat them as my results:

| After | Biggest piece | Not fetching the image yet | Fetching the image | Shift |
|---|---|---|---|---|
| Nothing changed | 19.0 s | 1.6 s | 16.8 s | 0.21 |
| Step 2 | 3.7 s | 1.6 s | 1.5 s | 0.21 |
| Step 3 | 2.5 s | 0.0 s | 1.9 s | 0.08 |
| Step 4 | 2.5 s | 0.0 s | 1.9 s | 0.00 |

**Step 1**

Nothing's been changed yet, so measure first. Without the numbers from before, you can't say afterwards whether it helped.

The four parts are waiting for the page, not fetching the image yet, fetching the image, and drawing it. Have me say which is longest before I say what I'd change.

It measures three times and takes the middle one, because each run is a little different. Don't run anything heavy at the same time.

If I'm stuck: how big is the poster in `public`, and how many KB? How wide is a phone's screen? Jay and the owner say it isn't slow. Are they making it up?

Ask before moving on: The report also has one overall score. Should that be the goal?

Listen for: It's fine to look at. But it's several things added together, so it doesn't show which part is slow, and nobody on the bus can feel a score. The ticket talks about seconds and jumping, so watch those two.

**Step 2**

Take the longest part first. Change one thing, then measure.

`npm run poster 800` and `npm run poster 1600` put two more pictures in `public`. The first one was 2400 wide and isn't needed any more, so delete it.

`srcSet` says which pictures there are and how wide each is. `sizes` says how wide the picture will be on the page, and the browser chooses. Work `sizes` out from the layout: on a phone it's the full width less the space at the sides, and on a big screen it's never more than 61rem.

Be sure to cover: on many phones one dot is made of two or three smaller ones. So for a phone 375 wide, the 800 one is about right and not a waste.

If I'm stuck: `currentSrc` on the `img`, in the browser, says which one it took. Look on a small screen first and then make it wider, and it changes to the big one. The other way round it often doesn't, because it already has the big one.

Ask before moving on: There are still three or four seconds left. Which parts are longest now?

Listen for: Fetching the picture and not fetching it yet are about the same. Making the picture smaller again only helps with the first of them.

**Step 3**

The heading could have been drawn long ago, and we've always known which poster it is, but everything's waiting for `films.json`. Write three tests that go red first.

`draw` in `test/look.ts` only does the very first drawing, before the API has answered. That's just right for seeing what's there at the start.

There are three things to change. In the component: stop holding up the whole page for `films` and draw the poster straight away, take out `loading="lazy"`, and put in `width`, `height` and `fetchPriority="high"`. In `index.html`: add a line with `<link rel="preload" as="image">`, and make `imagesrcset` and `imagesizes` match the component to the letter.

Be sure to cover: nothing on this page can be drawn until the JavaScript arrives. If `index.html` asks early, the browser can go and get the picture as soon as it reads that line. With that line taken out again, “not fetching the image yet” went back up to 1.0 second.

Be sure to cover: if the two are written differently it may fetch two different pictures, one of them for nothing. That's what the third test is watching.

If I'm stuck: `width={1600} height={900}` gives the proportions. The CSS still decides the actual size, so it needs `h-auto` as well. There's nothing wrong with `loading="lazy"`. It's for pictures further down that nobody can see yet.

Ask before moving on: Fetching the picture went from 1.5 to 1.9 seconds. Did I break something?

Listen for: No. It's on the road at the same time as the JavaScript now, and they share one network, so its own part got a little longer. But it set off sooner and the total's shorter. Look at every part, and go by the total.

**Step 4**

The seconds are fine now, but there's still what Tess said. Have me say first which two things still arrive late.

The notice: draw its box from the start with “Checking for a notice…” in it, and use `min-h` to leave room for the lines it'll need. The films: put out three empty places of the same height.

How much room to leave depends on how many lines the real sentence takes on a phone. Look, don't guess.

Be sure to cover: on a day with no notice you can't take the box away either, because that's a jump too. An everyday sentence could go there. Ask the owner which.

In the browser, look at it at 375 wide and on the big screen. Refresh, keep your eyes on the rows of films, and see whether they move.

Play Jay and leave this comment: “`fetchPriority="high"` works a treat. I'll put it on all the pictures, and then they'll all be fast.”

Be sure to cover: he's half right. It did send the poster to the front. But the network's only so wide, and if every picture says it's the most urgent, that's the same as saying nothing. Keep it for the biggest one.

Ask before moving on: It measures 2.5 seconds. Can we tell Mr Lee that's what he'll get?

Listen for: No. That's one pretend phone, for comparing before and after. To know Mr Lee's seconds you have to measure in real visitors' browsers, and see whether three out of four are within 2.5. And INP can't be measured at all until real people press something.

### Quick check answers (for the AI only)

1. In development the files aren't bundled and squeezed, and there's extra code to help while you're editing. It isn't what visitors get. Measure the built one.
2. For the JavaScript to arrive and run, then for `films.json` to come back, and only then is the `<img>` drawn. It says `lazy` on it too, so the browser lays out the page and makes sure it can be seen before fetching it.
3. The width and height give the browser the proportions, so it keeps a space of that shape until the picture comes.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `src/Lobby.tsx`:

```tsx
import { useEffect, useState } from 'react';
import type { Film } from './films.ts';

// Until they arrive, put out three empty places of the same height
const waiting: Film[] = [1, 2, 3].map((id) => ({ id, title: '…', when: '…', left: 0 }));

export function Lobby() {
  const [films, setFilms] = useState(waiting);
  const [notice, setNotice] = useState('Checking for a notice…');
  useEffect(() => {
    fetch('/films.json').then((res) => res.json()).then(setFilms);
    // The notice is on another machine and always takes a bit longer
    setTimeout(() => fetch('/notice.json').then((res) => res.json()).then((data) => setNotice(data.says)), 1200);
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <p className="mb-4 min-h-20 rounded-lg bg-amber-100 p-4 text-amber-900 sm:min-h-14">{notice}</p>
      <h1 className="text-3xl font-bold">What’s on tonight</h1>
      <img
        className="mt-4 h-auto w-full rounded-xl"
        src="/poster-1600.png"
        srcSet="/poster-800.png 800w, /poster-1600.png 1600w"
        sizes="(min-width: 64rem) 61rem, calc(100vw - 3rem)"
        width={1600}
        height={900}
        fetchPriority="high"
        alt="The poster for The Second Streetlight: rain, and a streetlight that is on"
      />
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {films.map((film) => (
          <li key={film.id} className="rounded-xl border border-slate-200 p-4">
            <h2 className="text-xl font-semibold">{film.title}</h2>
            <p className="text-slate-600">{films === waiting ? 'Loading…' : `${film.when}, ${film.left} seats left`}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

`index.html`:

```html
<!doctype html>
<html lang="en-AU">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="preload" as="image" imagesrcset="/poster-800.png 800w, /poster-1600.png 1600w" imagesizes="(min-width: 64rem) 61rem, calc(100vw - 3rem)" fetchpriority="high" />
    <title>What’s on tonight · The Alley</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/lobby-main.tsx"></script>
  </body>
</html>
```

`test/look.test.ts`:

```ts
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { draw } from './look.ts';

test('tonight has all three films', () => {
  assert.equal(JSON.parse(readFileSync('dist/films.json', 'utf8')).length, 3);
});

// The poster on the page before the API has answered
const poster = async () => /<img[^>]*>/.exec(await draw('Lobby'))?.[0] ?? '';

test('the poster is there from the start, with its space kept, and doesn’t wait for the API', async () => {
  const img = await poster();
  assert.ok(img, 'there is no poster at the start');
  assert.match(img, / width="\d+"/);
  assert.match(img, / height="\d+"/);
  assert.ok(!img.includes('loading="lazy"'), 'the one that matters most cannot wait');
});

test('a phone gets a poster of 200 KB or less', async () => {
  const small = /srcSet="([^ ]+) /i.exec(await poster())?.[1] ?? /src="([^"]+)"/.exec(await poster())?.[1] ?? '/poster.png';
  assert.ok(statSync('dist' + small).size < 200 * 1024, small + ' is too big');
});

test('index.html asks for the poster early, and it is the one the page uses', async () => {
  const preload = /<link rel="preload" as="image"[^>]*>/.exec(readFileSync('dist/index.html', 'utf8'))?.[0] ?? '';
  const of = (tag: string, name: string) => new RegExp(name + '="([^"]*)"', 'i').exec(tag)?.[1];
  assert.ok(of(preload, 'imagesrcset'), 'nothing asks for it early');
  assert.equal(of(preload, 'imagesrcset'), of(await poster(), 'srcset'));
  assert.equal(of(preload, 'imagesizes'), of(await poster(), 'sizes'));
});
```

`public` has `poster-800.png` and `poster-1600.png` and no `poster.png`. `reports` isn't committed.

The answer to Jay: “It's on the poster, and it did help. I've left it off the others for now. If they all say they're the most urgent, none of them is. `lazy` isn't wrong either. Once there are photos of the cast further down, that's the place for it.”

### Common mistakes (for the AI only)

- Refreshing a few times on your own computer, feeling it's faster, and writing “optimised”.
- Changing five things at once. The number gets better, and nobody knows which one did it.
- `loading="lazy"` on the biggest picture at the top of the page.
- Watching only the overall score. The score goes up, and Tess still presses the wrong film.
- Having a site of your own running on 4173 and measuring that one. Stop it, then measure.
- Comparing Lighthouse's usual numbers with the ones here. Normally it opens the page quickly and works out how long a slow network would have taken. The script here really does slow the network down. Either's fine, but don't mix them.

### Explain it back

1. Take a minute and tell the owner why it needs changing when it isn't slow on his phone.
2. How would you find out why a page feels slow?

For the AI only:

1. The owner's next to the router and Mr Lee's on the bus. They aren't on the same network. Measured on a slow one, it used to take well over ten seconds, nearly all of it waiting for one very big poster. With one the right size, fetched sooner, it takes two or three. Use the numbers you measured. It can be said without any technical words.
2. I'd measure first, on the production build with a slow network and a slower CPU, because it always feels fast on my own machine. Lighthouse gives me LCP and layout shift, and I break LCP into parts to see whether we're waiting for the server, for the browser to discover the image, or for the download. I fix the longest part, measure again, and then check real-user data, because one simulated phone isn't our customers.

### Next

That's the end of this list. The poster comes down quickly now, and Mr Lee can see it properly. Oh, he says. The streetlight's on.
