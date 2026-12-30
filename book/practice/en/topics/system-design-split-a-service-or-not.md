---
name: Two services, or leave it as one?
line: The garage moved the spray painting out the back, and left the screws where they were.
need: Being able to write an API in Node.js, and knowing what a transaction is
time: about 55 min
out: One service you really split out, which saved the whole site, one you tried and put back, and the numbers that decided it
where: design-lab
checked: 2026-12-31
---
## Explanation

There’s a garage on the edge of town. It’s one big shed, and everything happens in it.

One person does tyres, one beats out dents and one does the painting. When the painter starts spraying, the whole shed coughs. When the hammer starts on a dent, the dust goes up and comes down on paint that isn’t dry, and a red car comes out looking like a strawberry.

The owner squats in front of it for a while. Then a lean-to goes up out the back, and the painting moves into it.

### Which wall was right

That wall was right. Painting needs a breeze, and nobody else wants one. Painting can’t have dust, and the others always make some. It needs different things from everybody else, and when they’re together they do each other harm.

And now that it’s outside, if the lean-to ever catches fire, you can still get your tyres changed at the front.

The owner likes how that went. A month later, finding screws and turning them have been made into two rooms as well.

The one who’s turning them walks over and says, a number twelve, please. Walks back, does it up, and finds it needs a washer. Walks over again.

At the end of the day they’ve walked three kilometres and mended one car.

### Walking over, and reaching out your hand

When a program’s all in one place and one part calls another, that’s reaching out your hand. It’s so quick you don’t count it, and you never get halfway there and find your arm’s gone.

When it’s two services, every call goes over the network. Being a bit slower is the small part. The trouble is that walking over can turn out in several new ways: there’s nobody there. There’s somebody there, but they’re very slow. They handed it over and it got dropped on the way back, so you don’t know whether they ever gave it to you.

You have to write code for every one of those. Before you split it, they didn’t exist.

### One after another, and they all have to be there

Here’s something else to work out. Each service has one bad day in a hundred, which sounds pretty good. But if a job has to go through them one after another, it can’t be done when any of them is away:

```js
for (const services of [1, 3, 5, 10]) {
  const fine = 0.99 ** services * 100;
  console.log('through ' + services + ': fine on ' + fine.toFixed(1) + ' days out of a hundred');
}
```

It prints:

```text
through 1: fine on 99.0 days out of a hundred
through 3: fine on 97.0 days out of a hundred
through 5: fine on 95.1 days out of a hundred
through 10: fine on 90.4 days out of a hundred
```

That’s if each one breaks down on its own. Real ones drag each other down, so it’s probably a bit worse.

So whether it’s steadier after a split depends on which way the work goes. If the lean-to’s shut, the tyres don’t have to wait for it, and that split makes things steadier. If the screw room’s shut, nobody can do up anything, and that split makes things shakier.

### Draw the line first, then build the wall

Does the big shed just stay a mess, then? Not necessarily.

What a lot of garages do is paint lines on the floor. This part’s for dents, that part’s for tyres, and everybody keeps their own tools in it. If you want something of somebody else’s, you ask. You don’t go through their drawers. Not one wall’s been built, but if you ever do need one, you build it along the line.

You can do that with code. It’s still one program, with several parts inside it. Each part is only entered by the few doors that have been agreed on, and no other part is allowed to go straight to its tables. It’s called a modular monolith.

If you build the walls without drawing the lines, what you get in the end is a wall, and people on both sides climbing through the window all day.

### See what moves together

Where do the lines go? Here’s a handy way to look at it. Go back over what’s been changed in the last six months, and see **which things always change together**. If they always change together, don’t separate them.

When a different kind of car comes in, finding screws and turning them both have to change. That’s one job. When the painter gets a new spray gun, nobody at the front even knows.

People count too. When ten of them are in one room bumping shoulders all day, a wall is for the people. If there are only three of you and five rooms, two of them are always empty with the lights on.

In the end the owner knocks down the wall of the screw room. It isn’t until that day that somebody thinks of the painter, and says, it’s been ages since anyone’s seen you.

The painter comes in from the back, smelling of thinners, and asks if anybody’s got a number twelve.

## Topic · Two services, or leave it as one?

### Before we start

1. In a project you've worked on, was there one part that took everything else down when it went wrong?
2. Are there two places that you always have to change together?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

```text
CAMP-41  The whole site went down on Saturday again. Do we split it up?

We hire out tents at the foot of the mountains. The website's one program, and
everything's in it: hiring, stock, payments, members and photo albums.
When people get home they can tap once and have their photos from the weekend
made into an album.
On Saturday somebody made one with four hundred photos and the whole site went.
It was raining, and the people at the door couldn't hire a tent.
Marcus says we should have gone to microservices long ago. He wants five:
orders, stock, payments, members and albums.
There are three of us writing the code.
Do we split it? Which parts? We have to decide at Friday's meeting.
Barb
```

The camp, the people and the numbers are all made up.

### Starting code

Run `node -v` first. You need 22.18 or newer. If there's nothing or it's too old, install the LTS version from the official site, then close the terminal and open a new one. On Windows use PowerShell or Git Bash. There are no other packages to install. The database is the SQLite that comes with Node.js.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `split` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/split
```

```bash
cd design-lab/split
```

Create `album.mjs`. It makes albums, and it's hungry for memory:

```js not-run
// The camp album: takes out all the photos from a weekend and makes one book of them. They're all in memory, so it takes up a lot of room
export function makeAlbum(photos = 400) {
  const pages = [];
  for (let i = 0; i < photos; i += 1) pages.push(Array.from({ length: 40_000 }, (_, at) => at * i));
  return 'An album with ' + pages.length + ' pages';
}
```

Create `shop.mjs`. That's the website as it is now, and it's the main one to change today:

```js not-run
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { makeAlbum } from './album.mjs';

const db = new DatabaseSync('shop.db');
db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY); CREATE TABLE IF NOT EXISTS stock (taken INTEGER NOT NULL)');
db.exec('INSERT INTO stock VALUES (0)');

// Hire out one tent: one entry in the stock, one in the orders
async function order() {
  if (process.env.STOCK) {
    // The stock has moved to another service, so we have to walk over and ask
    const answer = await fetch('http://127.0.0.1:4202/take', { method: 'POST', signal: AbortSignal.timeout(1000) });
    if (!answer.ok) throw new Error('The stock service said no');
    db.exec('INSERT INTO orders DEFAULT VALUES');
    return;
  }
  // Both entries go in one transaction, so it's both or neither
  db.exec('BEGIN');
  try {
    db.exec('UPDATE stock SET taken = taken + 1');
    stumble();
    db.exec('INSERT INTO orders DEFAULT VALUES');
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

// One time in a hundred, something goes wrong halfway
let steps = 0;
function stumble() {
  steps += 1;
  if (steps % 100 === 0) throw new Error('Something went wrong halfway');
}

async function album() {
  return makeAlbum();
}

http.createServer(async (req, res) => {
  try {
    if (req.url === '/order') { await order(); res.end('Hired'); }
    else if (req.url === '/album') res.end(await album());
    else { res.statusCode = 404; res.end(); }
  } catch (error) {
    res.statusCode = 503;
    res.end(error.message);
  }
}).listen(4200, '127.0.0.1');
```

Create `stock.mjs`. That's the stock service Marcus tried splitting out:

```js not-run
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync('stock.db');
db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS stock (taken INTEGER NOT NULL)');
db.exec('INSERT INTO stock VALUES (0)');

let steps = 0;
http.createServer((req, res) => {
  db.exec('UPDATE stock SET taken = taken + 1');
  steps += 1;
  // One time in a hundred it's written down, and then the line drops on the way back with the answer
  if (steps % 100 === 0) req.socket.destroy();
  else res.end('ok');
}).listen(4202, '127.0.0.1');
```

Create `day.mjs`. It starts the website, pretends to be a thousand people hiring tents, counts up and shuts it down again. Each time it begins, it deletes `shop.db` and `stock.db` in this folder and starts afresh:

```js not-run
import { spawn } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const others = process.argv.slice(2).filter((name) => name.includes('.mjs')); // other services to start. After the colon is how many MB of memory it gets
const withAlbum = process.argv.includes('album'); // whether somebody asks for an album in the middle
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

for (const name of ['shop.db', 'stock.db']) for (const tail of ['', '-wal', '-shm']) rmSync(name + tail, { force: true });
// Unless it says otherwise, each program gets 100 MB of memory at most, like a cheap little machine
const open = (name, env = {}) => {
  const [file, megabytes = 100] = name.split(':');
  return spawn(process.execPath, ['--no-warnings', '--max-old-space-size=' + megabytes, file], { env: { ...process.env, ...env }, stdio: ['ignore', 'inherit', 'ignore'] });
};
const running = [...others.map((file) => open(file)), open('shop.mjs', others.includes('stock.mjs') ? { STOCK: '1' } : {})];
await wait(1000);

let good = 0;
let bad = 0;
let spent = 0;
let albumSaid = 'nobody asked';
const all = [];
for (let i = 0; i < 1000; i += 1) {
  if (withAlbum && i === 300) all.push(fetch('http://127.0.0.1:4200/album').then((res) => res.text(), () => 'not made').then((text) => { albumSaid = text; }));
  const from = performance.now();
  all.push(fetch('http://127.0.0.1:4200/order', { method: 'POST', signal: AbortSignal.timeout(5000) }).then(
    (res) => { if (res.ok) { good += 1; spent += performance.now() - from; } else bad += 1; },
    () => { bad += 1; },
  ));
  await wait(10);
}
await Promise.all(all);
for (const child of running) child.kill();
await wait(300);

const count = (file, sql) => { const db = new DatabaseSync(file); const row = db.prepare(sql).get(); db.close(); return row.n; };
const orders = count('shop.db', 'SELECT count(*) AS n FROM orders');
const taken = count(existsSync('stock.db') ? 'stock.db' : 'shop.db', 'SELECT sum(taken) AS n FROM stock');
console.log({ hired: good, 'not hired': bad, 'average (ms)': Number((spent / good).toFixed(1)), orders, 'taken from stock': taken, 'out by': taken - orders, album: albumSaid });
process.exit();
```

Run `node --no-warnings day.mjs` once. It takes ten seconds or so, and you should see `hired` 990 and `not hired` 10. Those 10 are on purpose. One time in a hundred something goes wrong halfway, so we can see how it cleans up. If it says 4200 is in use, change 4200 in all of the files.

### Quick checks

Think of a dentist's website for all of these. It has bookings, patient records and reminder texts, and right now it's one program.

1. (Step 1) Somebody says “bookings and records are two tables, so they should be two services”. Is that a good enough reason?
2. (Step 2) The company that sends the texts is slow, and when it is, the booking page won't open either. Which part do you split out?
3. (Step 3) Bookings has been split out. The dentist's side has crossed off three o'clock, and the bookings side never wrote it down. Before the split, what kept this from happening?
4. (Step 4) For the parts you're not splitting now, what do you write down, so that later on you'll know when it's time?

### Goals

- Use numbers you measured to tell which part makes things steadier when it's split out and which makes them shakier.
- Really split one out, and when it falls over the front carries on as usual.
- For the parts you don't split, say where the boundary is and when you'd talk about it again.

### Leave out

How to pack it into containers, how services find each other, how to pass a sign-in along, and how to keep both sides in step after a split.

### References

- [Martin Fowler: what you gain and what you pay when you split](https://martinfowler.com/articles/microservice-trade-offs.html)
- [Martin Fowler: start with one whole thing](https://martinfowler.com/bliki/MonolithFirst.html)
- [Node.js: SQLite](https://nodejs.org/api/sqlite.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Write a line for each of the five parts: does it need different things from the others, what happens to the others when it falls over, and what does it always change together with? Guess first which ones to split | There are five lines, with your guess next to each |
| 2 | Watch how an album takes the whole site down, then split albums out | When somebody wants an album, 990 people can still hire |
| 3 | Try the stock service Marcus split out, and compare it with not splitting | You can say what `out by` is, which side has too many, and how it happened |
| 4 | Write Barb an answer, and reply to Marcus's comment | Each of the five parts has a sentence that says split or don't, followed by a number or something you could see happen |

### Tutor notes and answer key (for the AI only)

Don't type the files out again. Have me copy it from the prompt I pasted.

**Step 1**

Don't run anything yet. The question that matters most in those five lines is: when this part falls over, can people still hire a tent?

If I write “because that's how the big companies do it”, have me swap it for something that happens at this camp.

If I'm stuck: which part eats memory? To hire one tent, which two parts have to change at the same time? With three people and five services, who's watching which ones at night?

Ask before moving on: Could you split it by database table, one table to a service?

Listen for: Usually not. One job often touches several tables. With a service for each, every job means several trips.

**Step 2**

First watch it fall over:

```bash
node --no-warnings day.mjs album
```

When this was written, on a Mac, 297 were hired, 703 weren't, and the album didn't get made either. Shortly after the three hundredth person, the website was gone. `day.mjs` gives each program 100 MB of memory at most, like a cheap little machine.

Have me split it: create `album-service.mjs`, listening on port 4201, with nothing in it but making albums. Change `album()` in `shop.mjs` to go and ask it. Then run:

```bash
node --no-warnings day.mjs album album-service.mjs
```

On that Mac, 990 were hired. The album still didn't get made. The album service fell over by itself, and this time nothing else did.

Then give it a bit more memory. After the colon is how many MB:

```bash
node --no-warnings day.mjs album album-service.mjs:600
```

The album gets made, and it's still 990 tents.

Be sure to cover: once they're apart, each side can have what it needs. Albums want a lot of memory, so they get it, and the front carries on with a little.

If I'm stuck: is there still an `import` for albums in `shop.mjs`? If the other side never answers, how long does the front wait? When the album isn't made, what does the customer see?

Ask before moving on: What if we didn't split it, and just gave the website 600 MB?

Listen for: That gets you through four hundred photos. Next time it's eight hundred, or two people tap at once, and it goes down again. You could still use it to get through this Saturday. Just say plainly that that's what it's for.

**Step 3**

Not split: `node --no-warnings day.mjs`. Split out:

```bash
node --no-warnings day.mjs stock.mjs
```

Both times 990 were hired and 10 weren't. On that Mac:

| Where the stock is | Orders | Taken from stock | Out by |
|---|---|---|---|
| One program, one transaction | 990 | 990 | 0 |
| Split out | 990 | 1000 | 10 |

Those 10 extra tents are sitting in the shed, and the website says they're hired. Nobody saw an error. It'll only turn up when somebody counts the stock.

Have a look at the average speed as well. Over several runs, it was 0.3 to 1.2 milliseconds in one program and 0.9 to 2 when split. Nobody hiring a tent can feel that, so it can't be the reason for not splitting.

Be sure to cover: in the one program, those 10 went wrong halfway too. But they were rolled back, and both entries were gone. Once it's split, no transaction covers both sides.

I've already changed `shop.mjs`, and that's fine here. The part about stock hasn't been touched.

If I'm stuck: those 10 times, did the stock write it down? The answer got dropped on the way back, so what does the front think happened? If it asks again, will another tent get taken?

Ask before moving on: If we really had to split it, what would we do about those 10 tents?

Listen for: Give every order a number first, and send it along when you take the stock. If there's no answer, ask again with the same number. The stock service recognises it and doesn't take a second one. On top of that, compare the two sides every night. All of that can be done, and all of it has to be written, and somebody has to look after it.

**Step 4**

What to compare with: split one, albums. Stock and orders stay together. For payments, another company already takes the money, and the little bit in our program stays. There's no reason to split members, so don't, and draw a clear boundary in the code.

Even once albums are out, it's better not to make people wait. Say “got it, we'll tell you when it's ready”, and take your time over it.

Play Marcus and leave one comment: “Splitting one is still splitting. We may as well do them all while we're at it, and save going through this again when there are more people.”

If I'm stuck: when he says “more people”, does he mean customers, or people writing code? Do those two need the same thing? Five services, and each one needs to be released, have its logs read, and wake somebody at night. How many jobs is that altogether? What could we do now that would make it easiest if we really did split later?

Ask before moving on: What would have to happen for you to come back and say, it's time to split out members?

Listen for: Something like: we've taken on two more people just for members, and every release they have to wait for everyone else. Or the camp on the other side of the mountain wants to use the same members.

### Quick check answers (for the AI only)

1. No. Look at whether they change together, and which one drags the other down when it falls over.
2. The texts. Or don't split it yet, and send them in the background, so that bookings don't wait for them.
3. One transaction. Either both sides get written down or neither does.
4. Something you could see happen, such as “another practice needs to use the records” or “every time we change the texts, bookings have to stop”. Not “when we're bigger”.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `album-service.mjs`:

```js not-run
import http from 'node:http';
import { makeAlbum } from './album.mjs';

http.createServer((req, res) => res.end(makeAlbum())).listen(4201, '127.0.0.1');
```

In `shop.mjs`, take out the `import { makeAlbum }` line, and change `album()` to:

```js not-run
async function album() {
  const answer = await fetch('http://127.0.0.1:4201/', { signal: AbortSignal.timeout(20_000) });
  return answer.text();
}
```

To Barb:

```text
Split one: albums. We can have it done this week.
Albums: split. It eats memory. With one album of four hundred photos, seven
hundred out of a thousand people couldn't hire a tent. I tried it again with
albums split out. It fell over, and not one tent fewer was hired.
Stock: don't split. It stays with orders. I tried it, and in a thousand goes
there were ten tents taken off with no order. We'd only find out by counting.
Payments: don't split. The payment company takes the money anyway.
Members: don't split. It gets its own folder in the code, and nothing else is
allowed to go straight to its tables.
If we ever take on people just for members, or a second camp needs to use it,
let's talk again.
```

To Marcus: “You're right about albums. We're splitting them, and we should have done it long ago. I tried the stock service the way you wrote it. Every time the line drops, which is once in a hundred, it takes one tent too many. To mend that we'd need order numbers, retries and a check every night. With three of us, I'd like to save that for now. I'm drawing the boundaries in the code first, so if the day comes we can cut along the line.”

### Common mistakes (for the AI only)

- Splitting albums out and leaving the `import` line in `shop.mjs`, or asking the service without a time limit.
- Seeing that it's a millisecond slower when split and using that as the reason. The real reason is that the two sides don't agree.
- Two services that are still connected to the same table in the same database. The wall's up and the window's open.
- Writing “microservices are too complicated” in the answer, without a single number.
- Not splitting this time, and so not drawing the boundaries either.

### Explain it back

1. Take a minute and tell Barb: why split out albums and not stock?
2. In your own words: when would you split a service out of a monolith?

For the AI only:

1. When the album one overdoes it and falls down, it lands on everybody in the shop. Give it a room of its own in the back, and it's the only one on the floor. Stock and orders are two sides of the same account. When you write one, you have to write the other. Put them in two rooms, and one time the shout doesn't get heard, and then the books don't balance.
2. When one part has different needs or fails in a way that takes everything else down, or when a separate team has to release it on its own. For example, I'd move a memory-hungry export job out so a crash can't stop orders. I'd keep things that must change together in one service, because a single transaction is much simpler than keeping two systems in step. Until then, I'd keep clear module boundaries inside one app.

### Next

You've asked, done the sums, measured, and split something. One thing's left: explaining it in forty minutes to somebody who's never heard of it.
