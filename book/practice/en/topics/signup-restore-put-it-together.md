---
name: Put it together: the list is gone, and you get it back
line: There’s a backup every day. How many of them have ever been restored?
need: Have the finished enrolment API from version 2, and know how to connect to your own Postgres in the terminal
time: 75 min
out: A backup that’s really been restored once, and one command that tries out every backup you make from now on
where: signup-api
checked: 2026-12-30
---
## Explanation

We were an hour out of town when the tyre went.

No panic, there was a spare. The man who sold us the car had made a point of it. He’d opened the boot, lifted the carpet and patted it. “Brand new,” he said. “You’re right there.” That was seven years ago, and it was still brand new.

Up went the jack, off came the flat one, on went the good one, and down came the car.

The good one was flat too.

### If it’s never been on, it’s a guess

Backups often lie around in a folder like that. There’s one for every day, with neat names, and the sizes look about right. You can’t tell by looking whether it works.

Maybe the disk filled up when it was half written. Maybe it’s a copy of some other database. Or from a certain day on, every one of them’s been empty, and that wasn’t a day when anybody lifted the carpet.

There’s only one way to find out. Take it somewhere empty, put it on, and count the people in it.

### Whoever came after isn’t in there

A backup is a copy of the list at the moment you made it. If somebody comes along later, it’s never heard of them.

Save this as `gap.mjs` and run it with `node gap.mjs`. Four people enrol during the day, and at half past four in the afternoon the list’s gone:

```js
const signups = [
  ['09:10', 'Lin'], ['11:40', 'Priya'], ['14:05', 'Zhou'], ['15:50', 'Omar'],
];
const gone = '16:30';

function whoIsLost(how, backups) {
  const last = backups.filter((time) => time < gone).at(-1);
  const lost = signups.filter(([time]) => time > last && time < gone);
  const names = lost.map(([, name]) => name).join(', ') || 'nobody';
  console.log(how + ': last copy at ' + last + ', lost ' + names);
}

whoIsLost('Once, at midnight', ['00:00']);
whoIsLost('And again at lunch', ['00:00', '13:00']);
whoIsLost('Every hour', ['14:00', '15:00', '16:00']);
```

It prints:

```text
Once, at midnight: last copy at 00:00, lost Lin, Priya, Zhou, Omar
And again at lunch: last copy at 13:00, lost Zhou, Omar
Every hour: last copy at 16:00, lost nobody
```

There’s a bit of luck in that last line. If somebody else had come at ten past four, they’d be gone as well. So “how often do we make a backup” is really another question. On the worst day, how much of the list could you stand to lose, and how are you going to find the people who were on it?

There’s a second number you want to know beforehand, and that’s how long it takes from noticing that something’s wrong until you’re open again. You can’t guess that one. You have to do it once with a clock running.

### The page stays perfectly calm

When the whole list’s empty, the page doesn’t turn red. It counts, the way it always does, and it gets nobody. So it tells you cheerfully that there are 10 places left in English, 3 in Maths and 2 in Coding. Every line’s correct, and every line’s inviting somebody new to come in.

What you want to do now is pour the backup straight back into the old database. Hold on a moment. Nobody’s ever tried that backup. If it turns out to be flat, you’ve just poured it over whatever clues were left in there.

Stop the enrolments first, so that nobody writes any more in it. Then open a new, empty database, put the backup in there, and see if the people are in it. When they are, and not before, you point the program at that one. The old one stays where it is, and nobody touches it.

There’s another good thing about it. If you’ve gone wrong, you only have to take one step back.

### If it goes with the car, it isn’t a backup

A Docker volume keeps the list too, so it’s easy to mistake it for a backup. It depends on what happens:

| What happened | The volume | A backup on the same computer | A backup kept somewhere else |
|---|---|---|---|
| The container’s deleted and started again | The list’s still there | Not needed | Not needed |
| Somebody’s hand slips and the list’s deleted | Gone as well | You get it back | You get it back |
| The computer’s stolen, or the disk dies | Gone | Gone | You get it back |

Keep one somewhere else, and there’s one more place to look after. A backup file has no password. Whoever gets hold of it can open it, and there’s a row of people’s names inside. It doesn’t go into Git, and you don’t drop it in the group chat. Where it is, who can open it and how long it’s kept, all that should be written down, just like whether it works.

In the end a farmer came past on a tractor and lent us his pump. He watched us for a bit. Don’t you ever look at that spare, he asked.

Of course we do, I said. Every time we put the bags in.

## Topic · Put it together: the list is gone, and you get it back

### Before we start

1. Is the API from version 2 finished? Did you go with your own Postgres, or with Docker?
2. Do you have a backup anywhere that you've really restored once?
3. If the list were gone this minute, what's the first thing you'd do?

### Starting code

We carry on with `signup-api`. It needs the finished `desk.ts`, `desk.sql` and `desk.json` from version 2. If you don't have them, do “Put it together: the enrolment API” first. If you've done some of the later versions, those files work just as well.

This time a list really does get deleted, so **we make a separate database to practise on, and don't touch a thing in the old `signup`**. These are the names you'll see:

| Name | What it is |
|---|---|
| `desk_live` | The one that's open for business today. Something's about to happen to it |
| `desk_back` | The one that's restored from the backup |
| `desk_check_` and a row of figures | The program in step 4 makes these itself and deletes them itself |

In `signup-api`, connect the database as usual:

```bash
source ../signup-db/pg.sh
```

If you took the Docker way, there are two more things to do. Set those variables that begin with `PG` the way you did in version 2, because Node.js needs them. Then make `tools.sh`, save it and run `source ./tools.sh`. If your container has another name, change the first line to match:

```bash
export PG_BOX=signup-pg
pg_dump() { docker exec -i -e PGUSER=postgres "$PG_BOX" pg_dump "$@"; }
pg_restore() { docker exec -i -e PGUSER=postgres "$PG_BOX" pg_restore "$@"; }
```

It has to be `-i` here, and not `-it`. With that one extra `t`, a few bytes that don't belong there get slipped into the backup file. There's no error. You find out on the day you restore it.

Look at the versions first. `pg_dump` mustn't be older than the database:

```bash
pg_dump --version
psql -Atc 'SHOW server_version'
```

Now make today's database. Don't leave out the `&&`. If one line fails, the ones after it don't run. With Docker, write the last line as `psql -d desk_live < desk.sql`:

```bash
createdb desk_live &&
psql -d desk_live -c 'CREATE SCHEMA IF NOT EXISTS practice_desk' &&
psql -d desk_live -f desk.sql
```

If it says `already exists`, there's been one by that name all along. Don't go on, because `desk.sql` throws the old tables out first. Choose another name, `desk_live2` for example, and use it everywhere below. If your drawer wasn't called `practice_desk` back then, use your own name for that, here and further down.

Make a folder for the backups that only you can see into, and tell Git not to pick it up:

```bash
mkdir -p backups &&
chmod 700 backups &&
printf '\nbackups/\n' >> .gitignore
```

On Windows `chmod` doesn't do anything, so make sure that the folder's inside your own user folder and isn't shared.

To start the server, put the name of the database in front: `PGDATABASE=desk_live node desk.ts`. Open another terminal for enrolling, and run the `source` line there too. The command's the same as in version 2, and to enrol somebody else you change `desk.json`:

`curl -i -H 'Content-Type: application/json' -d @desk.json http://127.0.0.1:3000/api/signups`

If another program has port 3000, put `PORT=3005` in front as well and change the address to match. Use made-up names only.

### Quick checks

1. (Step 1) Do you have to stop the server to make a backup?
2. (Step 3) Why not restore it straight into the old database?
3. (Step 4) There's a backup file every day, and the size looks normal. Does that show it works?

### Goals

- Make a backup, have an accident, get the list back out of the backup, switch over to it and open again.
- Give two numbers: how much of the list we could lose at most, and how soon we're open again.
- Back up, restore and check with one command that isn't fooled by a broken one or an empty one.
- Say where the backup is, who can open it and how long it's kept.

### Leave out

Running it every day by itself, putting it in the cloud, going back to the minute before the accident, and several databases standing in for each other.

### References

<https://www.postgresql.org/docs/current/backup-dump.html>
<https://www.postgresql.org/docs/current/app-pgdump.html>
<https://www.postgresql.org/docs/current/app-pgrestore.html>
<https://www.postgresql.org/docs/current/continuous-archiving.html>
<https://docs.docker.com/engine/storage/volumes/>
<https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options>

### Steps

| Step | What to do | Evidence |
|---|---|---|
| 1 | Enrol Lin in English, make a backup, and lift the lid to see what's in it | The list has four rows. I've seen Lin's name in the backup without any password. I can say who should look after that file |
| 2 | After the backup, enrol Priya in English and Omar in Maths. Then delete the whole list “by accident”, and see what the page says | The page shows no error. It says English 10, Maths 3 and Coding 2. I did the right thing first, and stopped the enrolments |
| 3 | Restore into a new database, `desk_back`, compare it with what I wrote down, and then point the server at it | Four rows are back, and I can say which two people are missing. After opening again, people can still enrol. I've written down how long it took from stopping to opening |
| 4 | Write `drill.ts`: back up, restore into a spare database, compare, delete the spare one, all with one command | It says the good one passed. It refuses to back up an empty list. A backup with its tail cut off gives an error when it's restored |
| 5 | Write a one-page `rescue.md`, for me on the night when somebody wakes me up | You can get through it by doing what it says. It has the two numbers, where the files are, who can open them, how long they're kept, and the day it was last tried |

### Clean-up

- Stop the server with Ctrl + C first, or the database can't be deleted.
- The two databases I made today can go if I don't want them. It asks first. Look at the name and then type `y`, one at a time:

  ```bash
  dropdb -i desk_live
  ```

  ```bash
  dropdb -i desk_back
  ```

- The old `signup` isn't deleted. It hasn't been touched. From now on, when I start the server without `PGDATABASE` in front, that's the one it uses.
- If `psql -l` still shows one that begins with `desk_check_`, the program was interrupted and left it behind. Compare the row of figures with the names of the backup files, make sure it's one I ran myself today, and only then delete it.
- The names in the backups are all made up, so keep them or delete them. `drill.ts` and `rescue.md` stay.

### Tutor notes and answer key (for the AI only)

With every command that deletes something, have me say first which database and which table it is, and then have me type it myself. Not a letter of `-d desk_live` may be left out. Without it, the command goes to my old database.

**Step 1**

Tell me first: a backup copies the list as it is at that moment into a file. Have me guess: do you have to close the shop while it's copying?

The line for the backup is the same whichever way I went: `pg_dump -Fc -d desk_live > backups/first.dump`, then `chmod 600 backups/first.dump`. `-Fc` is a format of Postgres's own. It's compressed, and you need `pg_restore` to open it.

Be sure to say: the file's caught with a `>`, so even if the command fails, there's an empty file afterwards. Seeing a file doesn't mean the backup worked.

Hints in order: `ls -l backups`, is the size 0? `pg_restore -l < backups/first.dump` lists the tables that are in it. `pg_restore -f - < backups/first.dump`, and look in what it prints for `COPY practice_desk.desk_signups`. The names are right underneath.

Ask before moving on: The file never asked you for a password. What does that mean?

Listen for: Whoever gets the file can see the list. The database has a password, and the copy hasn't. The place where it's kept has to protect it.

**Step 2**

First have me copy down the six rows on the list, who's enrolled in what, on paper or in my notes. I'll need it in step 3. When it really happens, there often isn't a piece of paper.

This line is what the accident looks like, somebody forgot the `WHERE`. First `psql -d desk_live -c 'SELECT current_database()'`, and only when it says `desk_live`, type:

```bash
psql -d desk_live -c 'DELETE FROM practice_desk.desk_signups'
```

When it says `DELETE 6`, look at `/api/courses` again, and have a glance at the server's terminal too. Don't tell me beforehand what I'm going to see.

Be sure to say: there isn't an error anywhere. The program doesn't know how many people “should” be on the list. Somebody else has to remember it, or something has to count it every so often.

Now ask me what I'd do first. Wait until I've answered, and then say: stop the enrolments, Ctrl + C, and write down the time, `date +%T`. If you don't, new people go on being written into the empty list, and later the two are harder to put together.

Ask before moving on: What if you quickly made another backup now, in the panic?

Listen for: You'd get a perfectly good copy of an empty list. And if you used the same file name, it would be written over the good one. That's why backups have the time in their names, and never replace an old one.

**Step 3**

Tell me first: pouring it into the old database means covering the only scene of the accident with something nobody's tried. A new database comes first.

Write the two lines as one, so that if the first fails the second doesn't run:

```bash
createdb desk_back &&
pg_restore -d desk_back --exit-on-error < backups/first.dump
```

Be sure to say: `--exit-on-error` stops at the first error. Without it, it jumps over what's broken and carries on, and leaves you a database with things missing. The `--clean` you often see on the internet deletes what's there first and then pours. We don't need it here, and don't use it.

Hints in order: to see the list, run this twice, and change what comes after `-d`, once for each database:

```bash
psql -d desk_back -c 'SELECT c.name, s.name FROM practice_desk.desk_signups s JOIN practice_desk.desk_courses c ON c.id = s.course_id ORDER BY s.id'
```

Then compare it with my notes. Who's missing? To switch over, only one thing changes: `PGDATABASE=desk_back node desk.ts`.

After switching, look at three things. English 9, Maths 2, Coding 0. Enrol Lin in English again, and it's still “already enrolled”. Enrol Priya again, and it's a 201. The row numbers carry on from where they were, and the rules on the tables are all there. The backup brought them along.

Write down now how long it took from stopping to opening. Today it's only four rows, and restoring takes less than a second. All the time went into thinking and typing. If the list gets longer, time it again.

If I've done “Put it together: you're in, and the letter gets there”: the program that posts letters has to be stopped first as well. After going back, some letters are “not sent yet” again, and may go out a second time.

Ask before moving on: Priya and Omar aren't in the backup. If this were real, how would you know that they're the ones who are missing?

Listen for: You can't see it from the backup. You have to look elsewhere: letters they've had, records of payments, or put up a notice asking everybody who enrolled after a certain time to get in touch. That's why you have to know what time the last backup was made.

**Step 4**

Tell me first: we've just done it by hand, and tomorrow I won't feel like it. Make it one command, so that every backup gets restored once while we're at it.

Have me write down the order of the five things in plain words first, and the code afterwards: note down the list → back up → make a spare database → restore into it and compare → delete the spare one.

You can simply give me the `run` function. Node.js can't make a backup by itself. It has to call `pg_dump`, and with Docker that takes a detour through the container. See “What it looks like when it's done”.

In `tsconfig.json`, add `drill.ts` to `include`, and run `npx tsc` when it's written.

Be sure to say, three places that are easy to miss:

1. Note down the list first, and make the backup afterwards. If somebody enrols in between, the backup has more in it and never less. So what's checked is “is everybody I noted down in there”.
2. A file that hasn't been tried has `.part` at the end of its name, and it only becomes `.dump` once it has. Then whenever I see a `.dump`, I know it's been on once.
3. Only delete the database that was made in this run. `CREATE DATABASE` is outside the `try`, so if that didn't work, it never gets as far as `DROP`.

Hints in order: open the file with `openSync(name, 'wx', 0o600)`. The `x` means that if there's one already, it's an error and nothing's written over. To see whether another program did its job, look if `status` is 0. The spare database has to go whether it worked or not, so put that in `finally`.

When it's written, try it three times:

1. `PGDATABASE=desk_back node drill.ts`. It passes, and says how many rows are all there.
2. `PGDATABASE=desk_live node drill.ts`. That one's empty. It refuses to back it up, and `echo $?` gives 1.
3. Make a broken one by cutting off the last twenty bytes:

   ```bash
   head -c "$(($(wc -c < backups/first.dump) - 20))" backups/first.dump > backups/cut.dump
   ```

`pg_restore -l < backups/cut.dump` still lists every table, exactly like the good one. Then `createdb desk_cut && pg_restore -d desk_cut --exit-on-error < backups/cut.dump`, and only now does it say `could not read from input file: end of file`. When I've seen it, `dropdb -i desk_cut`.

Ask before moving on: It says it passed. What hasn't it checked?

Listen for: It only compared the list, and didn't look at the other tables. Nor whether there's a copy somewhere else. And the users who can sign in to the database and their passwords are something `pg_dump` never copies.

**Step 5**

Tell me first: it mostly happens when you're least awake. Write it for yourself in that state, one thing on each line, and no explanations.

Have me write it, and don't write it for me. It needs at least: what to stop first, where the newest good backup is, the three commands, how to switch over, and how you know it's all right. Then the two numbers, and a date.

The two numbers are called RPO and RTO, and I'll hear those at interviews. One is how much we could stand to lose, and the other is how soon we have to be open again. The first gets smaller if you back up more often, the second if you practise more often.

And say this honestly: `pg_dump` is just right for a small list like this one. The official documentation is quite clear that for a proper, busy database it's mostly not what you use for your regular backups. You want a way of going back to any given moment, or a managed database that has it built in. And even then, you still have to try restoring it.

Somewhere else: these are made-up names, so copying it to a USB stick or another computer once will do. With a real list, decide who can open it before you put it there. It's best encrypted, it doesn't go in a public repository, and it isn't pasted into an AI.

How long it's kept has to be written down too. If somebody asks to be deleted, they're still in the old backups, so those really have to go when their time's up. If you've restored one in the meantime, remember to do that deletion again.

After switching to `desk_back`, that's also the one to back up every day. If it still points at `desk_live`, you'll be making a copy of the empty one day after day.

When it's written, close all the other windows. I only pass if I can look at this one page and say what I'd type at each step.

Ask before moving on: Somebody sends you a backup file and says, “Just restore it and you'll see.” Do you?

Listen for: Only if I trust them. Restoring does what's written in the file, and for practice we're using the most powerful user there is. Look first with `pg_restore -f -` at what's in it, or put it in a database server that has nothing important on it.

### Quick check answers (for the AI only)

1. No. `pg_dump` copies things the way they were at the moment it started, and people can go on enrolling. If they come while it's copying, they aren't in it.
2. Nobody's tried the backup yet. If it's broken, you've lost both. Put it in a new database first, look at it, and then switch.
3. No. Half written, an empty list, the wrong database, you can't see any of that from the file. You have to restore it once.

### What it looks like when it's done (for the AI only)

Only for checking against. Don't hand it to me, except for `run`. `drill.ts`:

```ts
import { spawnSync, type StdioOptions } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, renameSync } from 'node:fs';
import pg from 'pg';

const box = process.env.PG_BOX; // only there if you took the Docker way

function run(tool: string, args: string[], stdio: StdioOptions) {
  const done = box
    ? spawnSync('docker', ['exec', '-i', box, tool, '-U', 'postgres', ...args], { stdio })
    : spawnSync(tool, args, { stdio });
  if (done.status !== 0) throw new Error(tool + ' did not finish. ' + (done.error?.message ?? ''));
}

async function ask(database: string, sql: string) {
  const db = new pg.Client({ database });
  await db.connect();
  try {
    return (await db.query(sql)).rows;
  } finally {
    await db.end();
  }
}

async function list(database: string) {
  const rows = await ask(database, `
    SELECT c.name AS course, s.name
    FROM practice_desk.desk_signups AS s
    JOIN practice_desk.desk_courses AS c ON c.id = s.course_id`);
  return rows.map((row) => row.course + ': ' + row.name);
}

async function drill() {
  const live = process.env.PGDATABASE;
  if (!live) throw new Error('Say which database first: PGDATABASE=desk_live node drill.ts');

  const before = await list(live);
  if (before.length === 0) {
    throw new Error('The list in ' + live + ' is empty, so nothing was backed up. Find out first if something has happened, and keep every old backup.');
  }

  const stamp = new Date().toLocaleString('sv').replace(/\D/g, '');
  const file = 'backups/' + live + '-' + stamp + '.dump';
  if (existsSync(file)) throw new Error('There is one from this very second already. Try again in a moment.');
  mkdirSync('backups', { recursive: true, mode: 0o700 });
  const out = openSync(file + '.part', 'wx', 0o600);
  run('pg_dump', ['-Fc', '-d', live], ['ignore', out, 'inherit']);
  closeSync(out);

  const spare = 'desk_check_' + stamp;
  await ask(live, 'CREATE DATABASE ' + spare);
  try {
    const input = openSync(file + '.part', 'r');
    run('pg_restore', ['-d', spare, '--exit-on-error'], [input, 'inherit', 'inherit']);
    closeSync(input);
    const after = new Set(await list(spare));
    const lost = before.filter((line) => !after.has(line));
    if (lost.length > 0) throw new Error('Missing after the restore: ' + lost.join(', '));
  } finally {
    await ask(live, 'DROP DATABASE ' + spare);
  }

  renameSync(file + '.part', file);
  console.log('Backed up, and restored once: ' + file + '. All ' + before.length + ' rows on the list are there');
}

const started = Date.now();
try {
  await drill();
  console.log('It took ' + ((Date.now() - started) / 1000).toFixed(1) + ' seconds');
} catch (error) {
  console.log('Not done: ' + (error instanceof Error ? error.message : error));
  process.exitCode = 1;
}
```

`stamp` is the date and time at that moment, down to the second and in figures only, so it can go straight into the SQL. The name of a database can't be passed with `$1`. Something that somebody else has typed in must never be joined on like that.

`rescue.md` can look like this. The numbers and places in it are examples, and I have to put in my own, from trying it:

```text
The list is wrong. Do this
1 Stop the server: Ctrl + C. Write down the time.
2 Delete nothing. Don't restore into the old database.
3 Find the newest .dump in backups, from before it happened.
4 createdb desk_back_DATE && pg_restore -d desk_back_DATE --exit-on-error < that file
5 Look at the list. Right number of rows? People I know in it?
6 PGDATABASE=desk_back_DATE node desk.ts. Write down the time.
7 Ask whoever enrolled after the last backup to do it again. From now on, back up the new database.

We lose at most: one day (a backup every night)   Open again in: 12 minutes (last time we tried)
Another copy: USB stick in the drawer             Who can open it: me
Kept for: 30 days                                 Last tried: ____
```

### Common mistakes (for the AI only)

- `command not found: pg_dump`. This terminal hasn't run the `source` line. With Docker, it needs `source ./tools.sh` as well.
- `Not done: pg_dump did not finish. spawnSync pg_dump ENOENT`. With Docker, `PG_BOX` isn't set, so the program went looking outside the container.
- `aborting because of server version mismatch`. `pg_dump` is older than the database, and there are probably two copies of Postgres on the computer. Look at `which pg_dump`.
- Restoring says `schema "practice_desk" already exists`. The database it's going into isn't empty. Don't add `--clean`, choose a new name for the database.
- `database "desk_live" is being accessed by other users`. The server or another `psql` is still connected. Stop the ones I started.
- `could not read from input file: end of file`. The file isn't complete. With Docker, check first whether it says `-it`.
- The backup's in the volume, or was only written inside the container. When the container's deleted, both are gone.

### Explain it back

A friend says, “We have a backup every day, so there's nothing to worry about.” Which three questions do you ask next? And how do you know that your own backups work?

For the AI only: For example, when did you last really restore one? What time was the last one made, and what about whoever came after that? Where is it kept, and who can open it? As for mine, every backup is restored into a spare database and checked against the live list before I count it as good. I also know how much we could lose, and how long it takes to open again.

### Next

The list can go, and we can get it back. Next comes something that happens a lot more often: every time you change the code, have a machine look at it first.
