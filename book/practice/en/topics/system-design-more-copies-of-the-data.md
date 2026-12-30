---
name: More copies of the data, and the one that’s out of date
line: Bar thirty-two, very soft, said the conductor. The timpani didn’t get that.
need: Being able to query Postgres from Node.js, with Docker on your computer
time: about 65 min
out: Two real Postgres databases, one following the other. You’ve measured how late it is and how much goes when the first one dies, and written down who reads from which
where: design-lab
checked: 2026-12-31
---
## Explanation

The orchestra’s rehearsing. The conductor stops and says, bar thirty-two, very soft, please.

Fran, who looks after the music, is sitting at the side. She changes it in the full score. Then she gets up and goes from stand to stand, changing it in every part.

She’s got as far as the cellos when the conductor’s arms go up. From bar twenty-eight.

At bar thirty-two the violins are as soft as a breath. From the back comes one enormous boom.

### Why make so many copies?

There’s only one full score, and seventy people can’t all crowd round it. With a copy on every stand, nobody has to wait for anybody.

And there was the time somebody’s coffee went over the full score, and the fourth movement turned to soup. Fran collected the parts from all the stands, sat up with them for an evening, and put it back together.

Databases get copied the same way. Changes are only made in one of them, called the primary. The others follow it, and whatever it changes they change too. They’re called replicas, or standbys. And it’s for the same two reasons: the people who only want to look can spread out, and if one gets ruined there are others.

### That little bit late

If you’re following, you’re always a little behind. Usually it’s a few milliseconds, because Fran’s quick on her feet. When it’s busy, or something’s blocking the way, it’s seconds, or minutes.

Here are three stands, and the minute each one was changed. In minute five, the conductor’s arms go up:

```js
const copied = { violins: 2, cellos: 4, timpani: 9 };
const minute = 5;

for (const [stand, at] of Object.entries(copied)) {
  console.log(stand + ': ' + (at <= minute ? 'very soft' : 'still very loud'));
}
```

It prints:

```text
violins: very soft
cellos: very soft
timpani: still very loud
```

None of them is broken. The paper’s fine and the writing’s clear. It’s just that the same question gets a different answer depending on who you ask.

### When time runs backwards

It’s odder still when one person asks twice.

You open a page and the score’s three two. You refresh, and it’s two all. You refresh again, and it’s three two.

Nobody’s disallowed a goal. There are two replicas, one that’s keeping up and one that isn’t. The first time you got the quick one, and the second time you got the slow one. As far as you can tell, time went backwards for a moment.

So when somebody says “the data may be a little late”, there’s a next question: late for **whom, and what will they do about it?** Somebody passing by sees two all, and a few seconds later it puts itself right. Somebody paying out bonuses from that table sees two all, and that isn’t so good.

What people usually do is have the same person always ask the same copy. It may be late too, but it won’t go backwards.

### Copied isn’t the same as kept

There’s a drawback to copying so quickly. Mistakes get copied quickly too.

Once the conductor said thirty-two and meant fifty-two. By the time anybody noticed, bar thirty-two was very soft on seventy stands, and it had been rubbed out so well that nobody could see what used to be there.

Somebody types the wrong thing into the primary and drops a table, and a few milliseconds later it’s gone from every replica. A replica protects you from a broken machine. It can’t protect you from quick fingers. For that you need a backup: the photocopy from last Friday that’s locked in the cupboard, where nobody who’s changing the music will ever touch it.

You need both, and one won’t do instead of the other.

### Who’s the full score now?

If the full score really is gone, you have to pick one of the parts and say, from now on we go by this.

There are two things to be afraid of when you do. One is that the one you pick wasn’t finished. The last two changes aren’t in it, and nobody knows they aren’t. The other is that somebody finds the old full score behind the sofa, gives it a wipe, puts it back on the desk and starts making changes in it. Now there are two full scores, each going its own way, and by the concert tonight nobody can say which one’s right.

After the rehearsal Fran went and asked the timpani player what had happened back there.

I was with you, he said. I saw you coming, and I thought, she’s going to tell me to play softer. So I thought I’d get one last good one in first.

## Topic · More copies of the data, and the one that's out of date

### Before we start

1. Have you ever saved something, refreshed, seen it go back to how it was, and then a moment later it put itself right?
2. Does your database have a backup? Is there another machine following it? Could you say what the difference is?

### Today's ticket

Show me this ticket first, exactly as it is, the way it would turn up at work:

```text
PAWS-23  We added a replica, and now the volunteers say the site “changes its mind”

We're an animal shelter. Last month the database machine broke and took three
hours to fix. It was adoption day, and the yard was full of people.
So Sam added a second database that follows the first. He's sent all the
reading to the second one, to take the load off the first.
Now the volunteers say: you tap “found a home”, you refresh, and it's back to
“waiting”, so they tap it again. It's worst at night, when the reports are
being worked out.
- When a volunteer's just changed something, she has to see it straight away
- For people outside, a few seconds late is fine
- Adoption contracts are signed on the site. If we've said “saved”, it can't
  not be there
- If the first one breaks again, we need to be going again within ten minutes
Robyn
```

The shelter, the people and the numbers are all made up.

### Starting code

Run `node -v` first. You need 22 or newer. Then run `docker version`. You should see a part called Server. You'll need 3 GB free on your computer. On Windows use Git Bash.

Go to where you keep your practice, not inside another project. The whole list shares `design-lab`. If you haven't got it yet, make it:

```bash
mkdir design-lab
```

Make a folder `copies` inside it. If it says there's one already, choose another name, and change the next line to match:

```bash
mkdir design-lab/copies
```

```bash
cd design-lab/copies
```

Install the package that connects to Postgres. It's downloaded from the internet, so the AI should ask you first:

```bash
npm init -y && npm install pg
```

Today there are two Postgres databases. `design-one` is the primary and `design-two` is the replica. First see whether anybody's using the names. Both commands should only show headings. If something's there already, don't start it and don't delete it. Choose another name, and change it everywhere below:

```bash
docker ps -a --filter name=design-one --filter name=design-two
```

```bash
docker network ls --filter name=design-copies
```

Start the primary. The image has to be downloaded the first time, a few hundred MB, so the AI should ask about that too. You make up the password now, and only this computer can reach the ports. If 5551 and 5552 are in use, choose two others, and change them in the code below:

```bash
printf 'Choose a new password (nothing shows as you type): '
read -rs PGPASSWORD
export PGPASSWORD PGHOST=127.0.0.1 PGUSER=postgres PGDATABASE=postgres
docker network create design-copies
POSTGRES_PASSWORD=$PGPASSWORD docker run --name design-one --network design-copies -e POSTGRES_PASSWORD -p 127.0.0.1:5551:5432 -d postgres:18-alpine
```

After a few seconds, let the other one copy from it:

```bash
docker exec design-one sh -c 'echo "host replication all all scram-sha-256" >> "$PGDATA/pg_hba.conf"'
docker exec design-one psql -U postgres -c 'SELECT pg_reload_conf()'
```

Start the replica. It copies the whole of the primary once, and then keeps following it:

```bash
docker run --name design-two --network design-copies --user postgres -e PGPASSWORD -p 127.0.0.1:5552:5432 -d postgres:18-alpine sh -c 'pg_basebackup -h design-one -U postgres -D "$PGDATA" -R -X stream && exec postgres'
```

After a few more seconds, ask the primary who's following. When you see a row that says `streaming`, it's ready:

```bash
docker exec design-one psql -U postgres -c 'SELECT state, sync_state FROM pg_stat_replication'
```

The password stays in this terminal, so run everything that starts with `node` in this one. To connect to the primary, the replica keeps a copy of it inside the container. That goes when we clean up.

Create `pets.sql`:

```sql
DROP TABLE IF EXISTS pets, visits, notes;

CREATE TABLE pets (id integer PRIMARY KEY, name text NOT NULL, status text NOT NULL, changed integer NOT NULL DEFAULT 0);
INSERT INTO pets SELECT n, 'Pet ' || n, 'waiting' FROM generate_series(1, 200) AS n;

-- A big table that's worked out again every night. It's here to keep both sides busy
CREATE TABLE visits (id integer PRIMARY KEY, pet integer NOT NULL, minutes integer NOT NULL);
INSERT INTO visits SELECT n, 1 + n % 200, n % 60 FROM generate_series(1, 400000) AS n;

-- Notes the volunteers write, for step 4
CREATE TABLE notes (n integer PRIMARY KEY);
```

Only run it on the primary:

```bash
docker exec -i design-one psql -U postgres < pets.sql
```

Create `read.mjs`. This is the only one to change today:

```js not-run
// Reads one animal's status. one is the primary, two is the replica. For now it always reads from the replica
export async function read(one, two, who, id) {
  return two.query('SELECT status, changed FROM pets WHERE id = $1', [id]);
}

// Somebody has just saved something. For now nobody makes a note of it
export async function saved(one, who) {}
```

Create `refresh.mjs`. It pretends to be three hundred volunteers who each change something and refresh straight away:

```js not-run
import pg from 'pg';
import { read, saved } from './read.mjs';

const busy = process.argv[2] === 'busy';
const one = new pg.Pool({ port: 5551, max: 5 });
const two = new pg.Pool({ port: 5552, max: 5 });
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
await Promise.all([one.query('SELECT 1'), two.query('SELECT 1')]);

let stop = false;
const night = (async () => {
  while (busy && !stop) await one.query('UPDATE visits SET minutes = (minutes + 1) % 60');
})();
if (busy) await wait(1000);

// Three hundred volunteers. Each changes one animal and refreshes straight away. If it's the old one, they keep refreshing until they see it
let old = 0;
let longest = 0;
for (let i = 1; i <= 300; i += 1) {
  const who = 'volunteer ' + i;
  const id = 1 + i % 200;
  const change = await one.query("UPDATE pets SET status = 'found a home', changed = changed + 1 WHERE id = $1 RETURNING changed", [id]);
  await saved(one, who);
  const from = performance.now();
  let first = true;
  while ((await read(one, two, who, id)).rows[0].changed < change.rows[0].changed) {
    if (first) old += 1;
    first = false;
    await wait(1);
  }
  if (!first) longest = Math.max(longest, performance.now() - from);
  await wait(10);
}
stop = true;
await night;
console.log({ changed: 300, 'still old on refresh': old, 'longest until seen (ms)': Math.round(longest) });
await Promise.all([one.end(), two.end()]);
```

Create `write.mjs` for step 4. It keeps writing notes until the primary's gone:

```js not-run
import pg from 'pg';

const one = new pg.Pool({ port: 5551, max: 10 });
one.on('error', () => {});
let n = 0;
let promised = 0; // how many we've said "saved" about
let slowest = 0;
const start = performance.now();

// Ten people writing notes at once, until the primary's gone or five seconds are up
async function hand() {
  while (performance.now() - start < 5000) {
    n += 1;
    const from = performance.now();
    try {
      await one.query('INSERT INTO notes VALUES ($1)', [n]);
    } catch {
      return;
    }
    promised += 1;
    slowest = Math.max(slowest, performance.now() - from);
  }
}
await one.query('TRUNCATE notes');
await Promise.all(Array.from({ length: 10 }, hand));
console.log({ 'said saved': promised, 'average for one (ms)': Number((((performance.now() - start) * 10) / promised).toFixed(1)), slowest: Math.round(slowest) });
process.exit();
```

### Quick checks

Think of an online bookshop for all of these. It also has one primary and one replica.

1. (Step 1) Somebody wants to change the price of a book directly on the replica. What happens?
2. (Step 2) The replica's usually only two or three milliseconds late. Can you say “customers will never notice”?
3. (Step 3) A customer changes their delivery address, and the next page shows the address. Which copy does that page read from? What about the bestsellers on the home page?
4. (Step 4) The primary broke and we promoted the replica. The next day the old primary's been fixed. Can we just switch it on and carry on using it?

### Goals

- Run a primary and a replica, and measure how late the replica is, on a normal day and on a busy one.
- Decide page by page whether to read from the primary or the replica, and say why.
- Say how much you'd lose if the primary went, and what you'd have to give up to lose nothing.

### Leave out

How to set up automatic failover, splitting the data between several primaries, how to click a replica together in the cloud, and how to make backups.

### References

- [Postgres: replicas that follow along](https://www.postgresql.org/docs/current/warm-standby.html)
- [Postgres: reading from a replica](https://www.postgresql.org/docs/current/hot-standby.html)
- [Postgres: which copies have to say yes](https://www.postgresql.org/docs/current/runtime-config-replication.html)

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Change one animal on the primary and look at it on the replica. Then try changing it on the replica | You can see the change on the replica. The replica won't let you change anything, and you can say what it answered |
| 2 | Run `refresh.mjs` once on a normal day and once on a busy one | You've written down two numbers: how many of the three hundred were out of date, and how long the longest took to show |
| 3 | Change `read.mjs` so a volunteer sees her own change straight away | It's 0 when it's busy too, and you can say which copy people outside read from |
| 4 | Lose the primary while notes are being written, and count how many are missing from the replica. Then write to Robyn, answer Sam's comment, and clean up | You can say how many went this time and why. For the contracts, you've chosen a way, and can say what it costs |

### Tutor notes and answer key (for the AI only)

Don't type the files out again. Have me copy it from the prompt I pasted. Before every `docker kill` or `docker rm`, have me read out the name at the end and say whether it's one I made today.

**Step 1**

```bash
docker exec design-one psql -U postgres -c "UPDATE pets SET status = 'found a home' WHERE id = 7"
```

```bash
docker exec design-two psql -U postgres -c 'SELECT * FROM pets WHERE id = 7'
```

```bash
docker exec design-two psql -U postgres -c "UPDATE pets SET status = 'waiting' WHERE id = 7"
```

If the second one still says “waiting”, it isn't broken. It just happened to be a little late. Wait a second and ask again. Remember it, because that's what today's about.

The third one answers `cannot execute UPDATE in a read-only transaction`, and that's right.

If the replica says there's no table called `pets`, either `pets.sql` was run too early or the replica isn't connected. Go back to the line that shows `streaming`.

Ask before moving on: Wouldn't it be handier if you could write to both?

Listen for: If both sides change the same animal at the same time, somebody has to decide who's right. If only one can be written to, that problem never comes up.

**Step 2**

```bash
node refresh.mjs
```

```bash
node refresh.mjs busy
```

`busy` has the primary work out a table of four hundred thousand rows over and over, like the reports at night. It takes twenty seconds or so.

When this was written, on a Mac, with both databases on the same computer:

| When | Still old on refresh, out of three hundred | Longest until it was seen |
|---|---|---|
| Normal, three runs | 1, 2 and 3 | 3 to 6 milliseconds |
| Normal, four runs on another day | 2, 44, 46 and 61 | 2 to 4 milliseconds |
| Busy, two runs | 287 and 296 | 192 and 1354 milliseconds |

Be sure to cover: a few milliseconds is too quick for a hand, but it isn't too quick for a program that saves and then reads straight away. With two real machines and a network between them it's longer.

It's quite possible I'll get 0 on the normal one. Run it another couple of times. The busy one should show it.

If I'm stuck: if it's as short as three milliseconds, how can anybody run into it? When it's busy, what's the replica busy doing? A volunteer sees the old one and taps again. Does it do any harm to tap twice?

Ask before moving on: With a replica ten times as fast, could it get down to 0?

Listen for: There'd be fewer, but it wouldn't be 0. As long as we say yes first and copy it over afterwards, there's always a little while in between.

**Step 3**

Have me come up with ways first. Don't hand me one. There are three usual ones: for ten seconds after she's saved something, she reads from the primary. Or we remember how far the writing had got when she saved, and only use the replica once it's caught up. Or this one page always reads from the primary.

Today we do the first. `saved` notes down who it was and until when. `read` has a look. Before that time it uses `one`, and after it, `two`.

With that in, that Mac got 0, both on a normal day and on a busy one.

Be sure to cover: ten seconds comes from the second and a bit we measured, with room to spare. If the replica's a minute late one day, ten seconds isn't enough. So we have to watch how late it is, and set off an alarm if it's over five seconds.

Be sure to cover: this little list is only in the head of one copy of the program. If four copies are running and she gets a different one next time, it doesn't remember her. Put it in her cookie, or somewhere they can all see it.

If I'm stuck: it matters who just saved, so both functions have to recognise them. How do we throw away the ones whose time is up? People outside haven't saved anything, so which way do they go?

Ask before moving on: Dan sees an old version of an animal that Mina has only just changed. Does that matter?

Listen for: For a few seconds, probably not. But if Dan's about to sign a contract for that same animal, then at the moment of signing we go back to the primary and look again. Whenever you look at something in order to write, look at the primary.

**Step 4**

First try it in the ordinary way. Run `node write.mjs` in this terminal, and after two seconds, in another one:

```bash
docker kill design-one
```

Count how many are on the replica, and compare it with “said saved”:

```bash
docker exec design-two psql -U postgres -Atc 'SELECT count(*) FROM notes'
```

On that Mac we tried it three times. Twice nothing was lost. Once it had said saved to 25473, and there were 25472 on the replica. If I didn't lose any, ask me: can we say “nothing ever gets lost”?

Try again, and this time have the replica a bit behind. Bring the primary back first:

```bash
docker start design-one
```

Wait a few seconds and run `node write.mjs` again. After two seconds, in the other terminal, pause the replica for a moment and then lose the primary:

```bash
docker pause design-two && sleep 1 && docker kill design-one && docker unpause design-two
```

Count again. On that Mac, 43832 had been told “saved”, and there were only 29177 on the replica. Over fourteen thousand of them were gone. There wasn't an error, and nobody knew.

Promote the replica. From now on it can be written to:

```bash
docker exec design-two psql -U postgres -c 'SELECT pg_promote()'
```

Be sure to cover: once it's promoted, `design-one` must never be started again for people to write to, or there are two primaries. If we really want to use it, empty it and have it copy from the new primary.

For the contracts, if not a single one may be lost, we have to wait until the replica has written it down too before we say “saved”. That's called synchronous replication, and you set it with `synchronous_standby_names`. What it costs, which was also tried out when this was written: with only one replica, as soon as that stopped, nothing could be written on the primary either. It just sat there waiting, and not one note got through.

So to do it that way you need two replicas, and it counts as soon as either of them has it. That was tried as well. With one of them stopped, writing carried on. When the primary was then lost, there wasn't a single one missing on the other replica. When you promote, you have to pick the one that has everything.

That's three machines. If Robyn finds that too dear, the other way is to leave it as it is now and email a copy of each contract to the person who signed it. If a few are lost, put them back from the emails. Both are right. It depends which she's more afraid of.

If I'd like to try synchronous myself, finish today's first and set it up separately. Don't change it in here.

Play Sam and leave one comment: “You read from the replica so the primary gets a rest. That's how everybody does it. If we change it back now, wasn't adding it a waste of time?”

If I'm stuck: what kinds of reading does Sam mean, and which of them is the biggest share? After the change, how many people read from the primary, and for how many seconds? Even if we never read from the replica at all, which line in the ticket was it for?

Ask before moving on: Now there's a replica, can we stop making backups?

Listen for: No. If somebody's a bit quick and drops a table, a few milliseconds later it's gone from the replica too.

To finish: only delete what I made today. The data goes with it, and there's no getting it back. If the names were changed, use those:

```bash
docker rm -f -v design-one design-two
```

```bash
docker network rm design-copies
```

```bash
unset PGPASSWORD
```

### Quick check answers (for the AI only)

1. It won't let you. It says it's read-only. To change something, go to the primary.
2. No. When somebody changes a thing and jumps to the next page, it's a program doing the reading, and two or three milliseconds is time enough to run into it. And when it's busy it isn't two or three milliseconds.
3. For the address, they've only just changed it, so the primary. Nobody will know if the bestsellers are a few seconds late, so the replica.
4. No. It doesn't know it isn't the primary any more. It'll start taking orders again, and then there are two sets of books. Empty it, and have it copy from the new primary.

### Reference result (for the AI only)

For comparison only. Don't hand it over. `read.mjs`:

```js not-run
const justSaved = new Map(); // who, and until when they read from the primary
const seconds = 10;

export async function read(one, two, who, id) {
  const db = justSaved.get(who) > Date.now() ? one : two;
  return db.query('SELECT status, changed FROM pets WHERE id = $1', [id]);
}

export async function saved(one, who) {
  justSaved.set(who, Date.now() + seconds * 1000);
  setTimeout(() => justSaved.delete(who), seconds * 1000).unref();
}
```

To Robyn:

```text
The volunteers are right, it does change its mind. They change things on the
first one, and when they refresh they're looking at the second, which is a
little late. Usually it's a few milliseconds. At night, with the reports
running, it's been over a second.
That's fixed. If you've just changed something, you look at the first one for
ten seconds. People outside still look at the second, a few seconds late.
If the second one gets more than five seconds behind, somebody gets woken up.
And we'll move the reports to a different time.
If the first one breaks, we promote the second, following the steps on the
sheet. Under ten minutes. We'll practise it next Tuesday morning.
Contracts: the way it is now, one that's being signed at the moment it breaks
could be lost. For none to be lost ever, we need one more, three machines in all.
Whether we add it is up to you. Until you've decided, we'll email a copy to the
other person as soon as it's signed, and put back any we lose from the emails.
```

To Sam: “It wasn't a waste. Most of the people who come are only looking, and they still go to the replica. The only ones on the primary are people who've just changed something, and only for ten seconds. The main thing it's there for is last month's three hours. Next time it's ten minutes.”

### Common mistakes (for the AI only)

- Waiting a second after saving before you refresh, and calling it fixed. When it's busy a second isn't enough, and the rest of the time you wait for nothing.
- Trying it once or twice without losing any, and telling people nothing gets lost.
- Switching on synchronous with only one replica. When the replica restarts, nobody can save anything on the whole site.
- Promoting the replica and then starting the old primary as well, while you're at it.
- Stopping the backups because there's a replica now.

### Explain it back

1. Take a minute and tell a volunteer: why did it change back when you'd tapped “found a home”?
2. In your own words: what are the trade-offs of read replicas?

For the AI only:

1. The website has two books with the same things in them. You wrote in the first one, and when you refreshed you were looking at the second. Somebody copies everything across, and they're quick, but you were quicker. Now, when you've just written something, we show you the first one.
2. Replicas take read traffic off the primary and give us something to fail over to. The cost is lag: a copy can be a few milliseconds or, under load, seconds behind. So users who just wrote something should read from the primary for a short while. With asynchronous replication we can also lose the last commits if the primary dies. Synchronous replication avoids that, but every write waits for a replica, so I'd want at least two. And a replica isn't a backup.

### Next

There are two copies of the data. What about the program? Should that be split up too, so each part looks after its own?
