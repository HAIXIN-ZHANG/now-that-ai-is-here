---
name: Take in a photo, and nothing else
line: Open Mr Okafor’s lamp and there’s Mrs Papas’s kettle.
need: Have written an Express endpoint and a test or two, and can make a Git branch and commit
time: 60 min
out: An upload that takes only photos, doesn’t mix them up and doesn’t fill the disk, with four tests watching it
where: repair-shop
checked: 2026-12-31
---
## Explanation

Your flight isn’t until nine tonight. The hotel says it’ll mind your bag.

“Which one’s yours?”

“The black one.”

The man at the desk writes “the black one” on a tag, ties it on and wheels it into the back room. You get a look in as the door swings. It’s all black ones, wall to wall.

### The name was their idea

Everybody thinks they’ve made themselves clear. So does your phone. It calls a photo `IMG_0001.jpg`, and so does everybody else’s.

```js
const room = new Map();
const keep = (label, bag) => room.set(label, bag);

keep('the black one', 'yours');
keep('the black one', 'somebody else\'s');
console.log(room.get('the black one'), room.size);
```

It prints:

```text
somebody else's 1
```

There’s no error, and nobody’s had an argument. There’s one bag fewer in the back room, and you won’t find out until tonight.

That’s why a hotel that’s done this before hands you a number. They make the numbers up themselves, and there’s only one 47. You can call your bag whatever you like. They’ll nod, and it won’t go on the tag.

A number keeps out another sort of guest as well. This one says, mine’s called “the one on the manager’s desk”. Go by that name when you put it away, and that’s where it ends up. A `../` in a file name says exactly that. It means “go up one floor”.

### See for yourself what’s inside

“Just clothes in there?”

“Just clothes.”

It nearly always is. He still unzips it and has a quick look, because if it isn’t, it’s his back room that goes up in smoke.

If your page says you can only choose pictures, that’s a sign on the front door, for people who come in by the front door. A request doesn’t have to come from your page. Anybody can change the ending of a file name, and the type is only what the sender says it is. To know whether something’s a photo, look at the thing. The first three bytes of a JPG are always `FF D8 FF`. The first eight of a PNG are always the same, too. A web page that’s been renamed `cat.jpg` starts with `<`.

After looking at the start, all you can say is that it looks like a photo. You can’t tell what else might be tucked in behind. So one look isn’t enough. It also matters where you put it, and how you hand it back.

### Put the frame by the gate

At the airport there’s a metal frame, and if your case fits into it, you can take it on board. It stands at the gate. It isn’t on the plane.

Measure the size on the way in as well. If you take in all fifty megabytes, write them down, and only then say it’s too big, your disk has already said yes for you. Count as it comes in. Once it’s over the line, stop, and keep none of it.

Where the line goes depends on what you’re taking in. A photo from a phone is a few megabytes. Five is a better answer than “that should be enough”, because when somebody asks, you can say why.

### Keep it behind the desk

If the bags were kept out in the lobby, anybody walking past could have a rummage. Worse, somebody could leave a thing of their own there, and it’d look as if the hotel had put it out.

The folder your website shows to everybody is the lobby. Say somebody uploads a web page and it goes in there. Opened from your address, the program in it runs in your name, and it can see whatever your visitors can see.

So what people send you goes behind the desk. When it’s wanted, your program goes and gets it, and says clearly what it is. This is a photo. Browser, please treat it as a photo, and don’t go guessing.

You’re back at six, and you hand over number 47. He doesn’t even look at you. He turns round, reaches in and wheels out a black suitcase.

It’s yours. The little bear on the zip still has only one eye.

## Topic · Take in a photo, and nothing else

### Before we start

1. Have you ever made an upload? Where did the file end up, and what was it called?
2. Are you on a Mac or Windows?
3. Can you open a terminal inside your editor?

### Starting code

`repair-shop` is the website of Back by Lunch Repairs. The shop and the people are made up. People take a photo of whatever's broken, and Gus has a look and says whether it can be mended. Hana wrote the upload last week. Today's ticket:

```text
FIX-14  The photos are mixed up

Ruby (front counter): Mr Okafor rang. He says the photo on his lamp is a
kettle. I looked, and Mrs Papas has the same kettle on hers. They both
sent theirs in today.

Gus: While you're there, see what other rubbish people can send up.
The computer in the shop hasn't got much of a disk.

Done means:
- each of them has their own photo
- anything that isn't a photo, or is far too big, can't be sent, and the
  page says why
- the photos from before still show
```

The log:

```text
{"at":"2026-09-17T02:11:08.402Z","id":2,"name":"IMG_0001.jpg","bytes":323}
{"at":"2026-09-17T02:36:51.977Z","id":3,"name":"IMG_0001.jpg","bytes":323}
```

Type `node -v` first. It has to be 22.18 or newer. If it's missing or too old, install the LTS version from the official site, close the terminal and open it again.

Go to wherever you keep your practice folders, not inside another project. Make a new file called `make-fix-14.mjs` and save this in it exactly as it is:

```js
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = 'repair-shop';
const branch = 'fix-14';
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
put('data/repairs.json', JSON.stringify([
  { id: 1, who: 'Tom', thing: 'radio', photo: 'radio.jpg' },
  { id: 2, who: 'Mr Okafor', thing: 'lamp', photo: null },
  { id: 3, who: 'Mrs Papas', thing: 'kettle', photo: null },
], null, 2) + '\n');
put('src/store.ts', `import { readFileSync, writeFileSync } from 'node:fs';

export type Repair = { id: number; who: string; thing: string; photo: string | null };

export function openStore(file: string) {
  const all = (): Repair[] => JSON.parse(readFileSync(file, 'utf8'));
  return {
    all,
    find: (id: number) => all().find((r) => r.id === id),
    setPhoto(id: number, photo: string) {
      const list = all().map((r) => (r.id === id ? { ...r, photo } : r));
      writeFileSync(file, JSON.stringify(list, null, 2) + '\\n');
    },
  };
}
`);
put('src/server.ts', `import { createApp } from './app.ts';

const port = Number(process.env.PORT ?? 4000);
createApp('.').listen(port, '127.0.0.1', () => console.log('Running: http://127.0.0.1:' + port));
`);
put('src/app.ts', `import express from 'express';
import { join } from 'node:path';
import { openStore } from './store.ts';

// folder has to have data and public in it
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  app.use(express.static(join(folder, 'public')));

  app.get('/api/repairs', (req, res) => {
    res.json(store.all());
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

// Each test gets a new temporary folder and a new server
async function open(t: { after(fn: () => void): void }) {
  const folder = mkdtempSync(join(tmpdir(), 'repair-shop-'));
  for (const name of ['data', 'public/uploads']) mkdirSync(join(folder, name), { recursive: true });
  writeFileSync(join(folder, 'data/repairs.json'), JSON.stringify([
    { id: 1, who: 'Ana', thing: 'umbrella', photo: null },
    { id: 2, who: 'Ben', thing: 'clock', photo: null },
  ]));
  const server = createApp(folder).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  t.after(() => server.close());
  return { folder, url: 'http://127.0.0.1:' + (server.address() as AddressInfo).port };
}

test('lists the jobs', async (t) => {
  const { url } = await open(t);
  const list = await (await fetch(url + '/api/repairs')).json();
  assert.equal(list.length, 2);
});
`);
put('public/index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Back by Lunch Repairs</title>
</head>
<body>
  <h1>Back by Lunch Repairs</h1>
  <ul id="list"></ul>
  <script type="module">
    const list = await (await fetch('/api/repairs')).json();
    document.querySelector('#list').replaceChildren(...list.map((r) => {
      const li = document.createElement('li');
      li.textContent = 'No. ' + r.id + ', ' + r.who + ', ' + r.thing;
      return li;
    }));
  </script>
</body>
</html>
`);
commit('Hana', '2026-09-03', 'The shop website. You can see the jobs, to begin with');

change('src/app.ts', "import { join } from 'node:path';\n", `import { createWriteStream, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
`);
change('src/app.ts', "  app.use(express.static(", `  const uploads = join(folder, 'public/uploads');
  mkdirSync(uploads, { recursive: true });

  app.use(express.static(`);
change('src/app.ts', "  return app;", `  // The content of the request is the photo itself, one at a time
  app.post('/api/repairs/:id/photo', async (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: 'There is no such job' });
    const name = String(req.query.name);
    const file = createWriteStream(join(uploads, name));
    await pipeline(req, file);
    store.setPhoto(id, name);
    console.log(JSON.stringify({ at: new Date().toISOString(), id, name, bytes: file.bytesWritten }));
    res.status(201).json({ photo: name });
  });

  return app;`);
change('src/app.test.ts', /$/, `
test('send a photo and the job has it', async (t) => {
  const { url } = await open(t);
  const res = await fetch(url + '/api/repairs/1/photo?name=umbrella.jpg', { method: 'POST', body: 'photo' });
  assert.equal(res.status, 201);
  const [first] = await (await fetch(url + '/api/repairs')).json();
  assert.equal(first.photo, 'umbrella.jpg');
});

test('no such job, no photo', async (t) => {
  const { url } = await open(t);
  const res = await fetch(url + '/api/repairs/9/photo?name=umbrella.jpg', { method: 'POST', body: 'photo' });
  assert.equal(res.status, 404);
});
`);
change('public/index.html', "      li.textContent = 'No. ' + r.id + ', ' + r.who + ', ' + r.thing;\n      return li;\n", `      li.append('No. ' + r.id + ', ' + r.who + ', ' + r.thing + ' ');
      if (r.photo) {
        const img = document.createElement('img');
        img.src = '/uploads/' + r.photo;
        img.alt = 'Photo of the ' + r.thing;
        img.width = 120;
        li.append(img);
      }
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.ariaLabel = 'Send a photo of the ' + r.thing;
      input.addEventListener('change', () => send(r.id, input.files[0]));
      li.append(input);
      return li;
`);
change('public/index.html', "    const list = await", `    async function send(id, file) {
      const res = await fetch('/api/repairs/' + id + '/photo?name=' + encodeURIComponent(file.name), { method: 'POST', body: file });
      if (res.ok) return location.reload();
      const { error } = await res.json().catch(() => ({ error: 'It could not be sent' }));
      document.querySelector('#says').textContent = error;
    }

    const list = await`);
change('public/index.html', '  <ul id="list"></ul>\n', '  <p id="says" role="status"></p>\n  <ul id="list"></ul>\n');
commit('Hana', '2026-09-10', 'Send a photo for a job', 'Straight into public for now, to save time. Anybody with the address can see it.\nThe page only lets you choose pictures.');

// People who don't use the page can send one too
put('scripts/send.mjs', `// Send a file without the page: node scripts/send.mjs job file name
import { readFileSync } from 'node:fs';

const [id, file, name] = process.argv.slice(2);
const url = 'http://127.0.0.1:4000/api/repairs/' + id + '/photo?name=' + encodeURIComponent(name);
const res = await fetch(url, { method: 'POST', body: readFileSync(file) });
console.log(res.status, (await res.text()).slice(0, 200));
`);
const photo = (text) => Buffer.from(text, 'base64');
const blue = photo('/9j/2wBDABQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////2wBDARQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////wgARCAAMABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAVAQEBAAAAAAAAAAAAAAAAAAAEBf/aAAwDAQACEAMQAAAAiD53/8QAFBABAAAAAAAAAAAAAAAAAAAAIP/aAAgBAQABPwAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwB//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwB//9k=');
const red = photo('/9j/2wBDABQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////2wBDARQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////wgARCAAMABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAVAQEBAAAAAAAAAAAAAAAAAAAEBf/aAAwDAQACEAMQAAAAiA7n/8QAFBABAAAAAAAAAAAAAAAAAAAAIP/aAAgBAQABPwAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwB//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwB//9k=');
const green = photo('/9j/2wBDABQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////2wBDARQUFBQVFBcZGRcfIh4iHy4rJycrLkYyNjI2MkZqQk5CQk5Cal5yXVZdcl6phXZ2hanDpJukw+zT0+z/////////wgARCAAMABADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAVAQEBAAAAAAAAAAAAAAAAAAADBf/aAAwDAQACEAMQAAAAiBTf/8QAFBABAAAAAAAAAAAAAAAAAAAAIP/aAAgBAQABPwAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwB//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwB//9k=');
put('samples/okafor/IMG_0001.jpg', blue);
put('samples/papas/IMG_0001.jpg', red);
put('samples/hi.html', `<!doctype html>
<meta charset="utf-8" />
<p id="p"></p>
<script>document.querySelector('#p').textContent = 'I am running inside ' + location.host + '';</script>
`);
commit('Hana', '2026-09-11', 'A few files for trying things out');

// One that was sent last week. It stays out of the repository
mkdirSync(at('public/uploads'), { recursive: true });
writeFileSync(at('public/uploads/radio.jpg'), green);
console.log('Done. Have a look inside: cd repair-shop. You are on the branch ' + branch);
```

Run `node make-fix-14.mjs`, and it makes a folder called `repair-shop`. If it says `Nothing was touched`, do what it tells you just before that.

Then `cd repair-shop` and `npm install`, which needs the internet and costs nothing. `npm test` should give you 3 green. Run `npm start` and open the address it prints in the terminal. You'll see three jobs. Only the radio has a photo, a small green block.

You can also send a photo without the page. Open another terminal, `cd repair-shop`, and use this little script. The three things after it are the job number, the file and the name:

```bash
node scripts/send.mjs 2 samples/okafor/IMG_0001.jpg IMG_0001.jpg
```

### Quick checks

1. (Step 1) A page checks that a video is under 100 MB before it sends it. Somebody sends 2 GB. Is it stopped?
2. (Step 2) Would it be enough to put the time in front of the file name?
3. (Step 3) You've looked at the first bytes and it looks like a photo. Why still not keep it in `public`?

### Goals

- Follow the log to mix up two photos yourself, then find out what else can be sent up.
- On the way in: make up the name yourself, look at what's inside and measure the size, with a test for each that has been red.
- On the way out: keep photos out of public view, send them through your own endpoint, and move the old ones over.

### Leave out

Who may see or change which job (see "Who may change this record"), sending many photos at once, sending files of hundreds of megabytes straight to the cloud, making photos smaller or removing where they were taken, and checking for viruses.

### References

<https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html>
<https://expressjs.com/en/5x/api.html#express.raw>
<https://expressjs.com/en/5x/api.html#res.sendFile>
<https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options>
<https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Send two photos the way the log shows and see them mixed up. Then be somebody who doesn't use the page, and try three things: a web page, a 50 MB file, and a name with `../` in it | Four lines: what you sent, what came back, what was left behind, and why it matters |
| 2 | Make a branch called `fix-14-photos` and change the way in: make up the name yourself, look at the first few bytes, and take 5 MB at most. Write the test first each time, and see it red | Try all four again, and none of them gets through. The page says why something wasn't taken |
| 3 | Change the way out: keep photos in `data/photos` and send them through `GET /api/repairs/:id/photo`. Move the old photo over and clear out `public/uploads` | All three jobs show the right photo. The web page from Step 1 can't be opened any more. All 6 tests are green |
| 4 | Write a description of the change, and answer a comment from Hana | The description has the cause, what changed, how it was tried and what wasn't done. The answer agrees with the half of the comment that's right, and shows a result for the half that isn't |

### Tutor notes and answer key (for the AI only)

`make-fix-14.mjs` is long. Don't type it out again. Have me copy it from what I pasted to you. In every step let me try first, then explain. The bad files in Step 1 only go to this exercise on my own computer. Nobody else's website gets them.

**Step 1**

The two lines in the log have the same name. Do what they did: send `samples/okafor/IMG_0001.jpg` to job 2 and `samples/papas/IMG_0001.jpg` to job 3, both under the name `IMG_0001.jpg`. Refresh the page, and both show the red block, the kettle.

There's only one `IMG_0001.jpg` in the folder. The later one was written over the earlier one. Mr Okafor's is gone, and he'll have to be asked to send it again.

Then three more:

- `node scripts/send.mjs 1 samples/hi.html hi.html`, then open `http://127.0.0.1:4000/uploads/hi.html`. The program in it runs, and it can even say which address it's at.
- Make a big one: `node -e "require('fs').writeFileSync('big.jpg', Buffer.alloc(50 * 1024 * 1024))"`. Send it up and you get 201, and the disk has 50 MB less. When I've seen it, delete `big.jpg` and `public/uploads/big.jpg`.
- `node scripts/send.mjs 1 samples/hi.html ../../data/repairs.json`. Every job on the website is gone, and `data/repairs.json` has turned into a web page. `git restore data` brings it back. After that the photos for 2 and 3 have to be sent again.

If I'm stuck: which folder does the name in the address get added to? `../` goes up one floor, so where do two of them get you? What did Hana write in the commit of 10 September?

Ask before moving on: Hana put `accept="image/*"` on the page. How did all three get in?

Listen for: That only looks after the box where you choose a file on the page. The script didn't go through the page, and the server didn't look either.

**Step 2**

Start with one question. Of everything that comes in, what does the sender get to decide? The name, the type and the size, all of it.

Put `express.raw({ type: () => true, limit: '5mb' })` in front of this endpoint. It counts as it reads, and once it's over the line it stops, with no half a file left behind. What it took in is in `req.body`, as bytes.

The name comes from `randomUUID()`. The ending comes from the kind we saw for ourselves, not from the sender.

One old test goes red. It wants the name that comes back to be `umbrella.jpg`, and the content it sends is the five letters `photo`. That's the very thing this ticket changes, so change the test. Don't bend the code to suit it. Have me say so before I touch it.

If I'm stuck: a JPG starts with `ff d8 ff`, and a PNG with `89 50 4e 47 0d 0a 1a 0a`. When it's too big, Express throws an error whose `type` is `entity.too.large`. Catch it at the end and send 413 with a sentence people can read. When a request has no content, `req.body` is `undefined`, so try that once too.

Ask before moving on: Where did five megabytes come from?

Listen for: Any reason will do, such as that a phone photo is usually a few megabytes. It also belongs in the sentence the customer sees. How much room to leave on the shop's computer is a question for Gus.

**Step 3**

Anything in `public` can be opened by anybody who knows the address, and the browser runs it according to its ending.

The endpoint takes only a job number and looks up the file name on the job, so the sender never gets near a file name. `res.sendFile` works out the type from the ending. Add `X-Content-Type-Options: nosniff`, so the browser doesn't guess for itself.

The old ones: `radio.jpg` in `public/uploads` is fine. Move it to `data/photos`. The name can stay, because it's what the job says. The `hi.html` from Step 1 is lying there too. Changing the code doesn't stop it from opening, so it has to be deleted.

If I'm stuck: the address of the picture on the page has to change as well. The radio's photo has gone? See which folder it's in. If there were thousands of old ones, how would I move them? Look at the first few bytes, then move them, and put any I don't recognise to one side for a person to look at.

Ask before moving on: Could anybody change the 2 in the address to a 3 and see Mrs Papas's photo?

Listen for: Yes. This website has no sign-in yet, and it lists every job anyway. Put that in the description and open another ticket. Don't let it pass for safe.

**Step 4**

Write the description for somebody who hasn't seen the ticket. The first sentence says why.

Play Hana, and when you have it, leave this: "Couldn't you just put the time in front of the name? Then they'd never be the same, and it's one line. I've already limited the type on the page, so they can't even choose anything else. This feels a bit heavy."

She's half right. With the time in front, the photos really don't get mixed up. And `accept` should stay, because it saves people who are choosing properly from choosing the wrong thing.

Have me really try it her way. Commit my own work first, only `src` and `public`. `git switch fix-14` goes back to the old code. Put `Date.now() + '-'` in front of the name and restart the server. `../../data/repairs.json` can't be sent up any more, and it looks cured. Try `x/../../../data/repairs.json`, and the jobs are gone again. Afterwards `git restore src data`, and go back to my own branch.

If I'm stuck: start with the half that's right. Give her the name I tried. Tell her which test watches it.

Ask before moving on: iPhones take HEIC photos. Do we take those now?

Listen for: No. The customer sees "We only take JPG and PNG photos". Some phones turn them into JPG as they send, and some don't. It needs trying with a real phone, and until then I shouldn't promise anything. It goes under "not done" in the description.

### Quick check answers (for the AI only)

1. No. A request doesn't have to come from the page. The server has to measure it.
2. They don't get mixed up any more, but the sender still decides the name, and a `../` in it can still go somewhere else.
3. Looking like a photo doesn't mean it's only a photo. There could be more behind it, and anybody can open what's in a public place. When it's sent out, we have to say what type it is.

### What it looks like when it's done (for the AI only)

Use this to compare. Don't hand it over. `src/photo.ts`:

```ts
// We only take these two. Go by the first few bytes of the file, not by its name
const kinds = [
  { ext: 'jpg', head: [0xff, 0xd8, 0xff] },
  { ext: 'png', head: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

export const extOf = (bytes: Uint8Array) => kinds.find((k) => k.head.every((b, i) => bytes[i] === b))?.ext;
```

`src/app.ts`:

```ts
import express, { type ErrorRequestHandler } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { extOf } from './photo.ts';
import { openStore } from './store.ts';

// folder has to have data and public in it
export function createApp(folder: string) {
  const app = express();
  const store = openStore(join(folder, 'data/repairs.json'));

  const photos = resolve(folder, 'data/photos');
  mkdirSync(photos, { recursive: true });

  app.use(express.static(join(folder, 'public')));

  app.get('/api/repairs', (req, res) => {
    res.json(store.all());
  });

  // The content of the request is the photo itself, one at a time
  const body = express.raw({ type: () => true, limit: '5mb' });
  app.post('/api/repairs/:id/photo', body, (req, res) => {
    const id = Number(req.params.id);
    if (!store.find(id)) return res.status(404).json({ error: 'There is no such job' });
    const ext = extOf(req.body ?? []);
    if (!ext) return res.status(415).json({ error: 'We only take JPG and PNG photos' });
    const name = randomUUID() + '.' + ext;
    writeFileSync(join(photos, name), req.body);
    store.setPhoto(id, name);
    console.log(JSON.stringify({ at: new Date().toISOString(), id, name, bytes: req.body.length }));
    res.status(201).json({ photo: name });
  });

  app.get('/api/repairs/:id/photo', (req, res) => {
    const photo = store.find(Number(req.params.id))?.photo;
    if (!photo) return res.status(404).json({ error: 'There is no photo' });
    res.sendFile(photo, { root: photos, headers: { 'X-Content-Type-Options': 'nosniff' } });
  });

  const onError: ErrorRequestHandler = (err, req, res, next) => {
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That photo is too big. 5 MB at most' });
    next(err);
  };
  app.use(onError);

  return app;
}
```

Two changes in `public/index.html`. The address of the picture is `img.src = '/api/repairs/' + r.id + '/photo?' + r.photo;`. The file name goes on the end so that the browser fetches it again when the photo changes. The address for sending loses its `?name=` part.

In `src/app.test.ts`, add `readdirSync` and `readFileSync` to the `import`, and replace "send a photo and the job has it" with these:

```ts
const jpg = (last: number) => Buffer.from([0xff, 0xd8, 0xff, 0xe0, last]);
const send = (url: string, id: number, name: string, body: BodyInit) =>
  fetch(url + '/api/repairs/' + id + '/photo?name=' + encodeURIComponent(name), { method: 'POST', body });

test('two photos with the same name stay separate', async (t) => {
  const { url } = await open(t);
  assert.equal((await send(url, 1, 'IMG_0001.jpg', jpg(1))).status, 201);
  assert.equal((await send(url, 2, 'IMG_0001.jpg', jpg(2))).status, 201);
  const back = await fetch(url + '/api/repairs/1/photo');
  assert.equal(back.headers.get('content-type'), 'image/jpeg');
  assert.deepEqual(Buffer.from(await back.arrayBuffer()), jpg(1));
});

test('a web page with a new name is not taken', async (t) => {
  const { url } = await open(t);
  assert.equal((await send(url, 1, 'cat.jpg', '<script></script>')).status, 415);
});

test('a name with ../ in it cannot write anywhere else', async (t) => {
  const { folder, url } = await open(t);
  const file = join(folder, 'data/repairs.json');
  const count = JSON.parse(readFileSync(file, 'utf8')).length;
  await send(url, 1, '../../data/repairs.json', jpg(1));
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).length, count);
});

test('too big is not taken, and nothing is left behind', async (t) => {
  const { folder, url } = await open(t);
  const big = Buffer.concat([jpg(1), Buffer.alloc(5 * 1024 * 1024)]);
  assert.equal((await send(url, 1, 'big.jpg', big)).status, 413);
  assert.deepEqual(readdirSync(join(folder, 'data/photos')), []);
});
```

The description:

```text
FIX-14 Photos don't get mixed up any more, and only photos are taken

Why: the file name was the one the customer's phone made up. Two people both had IMG_0001.jpg, and the second was written over the first.
Changed: the server makes up the name. It looks at the first bytes and takes only JPG and PNG, 5 MB at most. They're kept in data/photos and sent through an endpoint, not in public any more. The old photo has been moved over.
Tried: four new tests, all red on the old code. Sent two photos with the same name from the page, and each job has its own.
Not done: who may see which job. HEIC. When a photo's replaced, the old one stays on the disk.
Mr Okafor's photo is gone, so Ruby, could you ask him to send it again?
```

To Hana: "You're right that the time stops them getting mixed up, and I've kept `accept`. But a script doesn't have to go through the page. I tried it your way, and with the name `x/../../../data/repairs.json` the jobs still get written over. The test 'a name with ../ in it cannot write anywhere else' watches for that. Put the old line back and you'll see it go red."

### Common mistakes (for the AI only)

- Curing only the mix-up, putting the time in front of the name and closing the ticket without trying the other three.
- Looking at the ending or the `Content-Type` and calling that looking inside.
- Taking it all in and writing it to disk, and only then measuring it.
- Mending the code and leaving the bad files from before open in `public/uploads`.
- Taking `../` out of the name and calling it done, then guessing at all the other ways to write it. Just don't use their name.
- Seeing an old test go red and changing the code back to make it green.

### Explain it back

1. Take a minute to tell Gus why the photos got mixed up, and what can't be sent up any more.
2. How do you handle file uploads safely?

For the AI only: Two phones gave their photos the same name, and the second was written over the first. Now we make up the names. Anything that isn't a photo, or is too big, is stopped at the door, and the customer sees why. It can all be said without "path traversal". For the second: don't trust anything the sender says about the file. Make up the name on the server, check the first bytes against the types you take, and stop reading once it's past the limit. Keep files outside the public folder, and serve them through your own route with a fixed content type. Test each of those, and check who's allowed to see the file.

### Next

The photo's in, Gus has named a price, and the customer wants to pay. Whether they have or not is something somebody else will have to tell you.
